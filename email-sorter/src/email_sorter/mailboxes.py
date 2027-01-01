"""The mailboxes it can use. None of them has a way to send or delete."""
import email
import imaplib
import json
import re
import time
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from email.policy import default
from email.utils import getaddresses
from html import unescape
from typing import List
from urllib.error import HTTPError
from urllib.parse import quote, urlencode
from urllib.request import Request, urlopen

from pydantic import BaseModel

from .settings import TLS, save

NEWEST = 50
DAYS = 14  # older emails are left alone
SIGN_IN = "https://login.microsoftonline.com/common/oauth2/v2.0"
MAY = "offline_access User.Read Mail.ReadWrite"


class Mail(BaseModel):
    uid: str
    message_id: str
    date: str
    name: str
    address: str
    reply_to: str
    to: List[str]
    subject: str


class WrongLogin(Exception):
    pass


def call(url, headers, body=None):
    request = Request(url, data=body, headers={"User-Agent": "email-sorter", "Accept": "application/json", **headers})
    try:
        with urlopen(request, timeout=60, context=TLS) as answer:
            return json.loads(answer.read() or "{}")
    except HTTPError as error:
        if error.code == 401:
            raise WrongLogin("The mailbox didn't accept the login.") from None
        raise


def plain(html):
    return unescape(re.sub(r"(?s)<(style|script).*?</\1>|<[^>]+>", " ", html))


class Hostinger:
    url = "https://api.mail.hostinger.com"
    pause = 3.1  # it allows 20 requests a minute
    inbox = "INBOX"

    def __init__(self, settings):
        self.headers = {"Authorization": f"Bearer {settings.hostinger_token}", "Content-Type": "application/json"}
        box = self.api("/me")["mailboxes"][0]
        self.address = box["address"]
        self.path = f"/mailboxes/{box['resourceId']}"
        self.read_folders()
        self.drafts = self.folders["Drafts"]

    def api(self, path, body=None):
        time.sleep(self.pause)
        return call(f"{self.url}/api/v1{path}", self.headers, json.dumps(body).encode() if body else None).get("data")

    def read_folders(self):
        self.folders = {f["name"]: f["path"] for f in self.api(f"{self.path}/folders?perPage=100")}

    def list(self, folder):
        return [
            Mail(
                uid=str(m["uid"]), message_id=m["messageId"], date=m["date"], subject=m["subject"],
                name=m["from"]["name"] or "", address=m["from"]["address"],
                reply_to=(m["replyTo"] or [m["from"]])[0]["address"], to=[t["address"] for t in m["to"]],
            )
            for m in self.api(f"{self.path}/folders/{quote(folder, safe='')}/messages?perPage={NEWEST}")
        ]

    def text(self, mail):
        content = self.api(f"{self.path}/folders/INBOX/messages/{mail.uid}/text")
        return content["text"].strip() or plain(content["html"])

    def move(self, mail, name):
        if name not in self.folders:
            self.api(f"{self.path}/folders", {"name": name})
            self.read_folders()
        self.api(f"{self.path}/folders/INBOX/messages/{mail.uid}/move", {"targetFolder": self.folders[name]})

    def save_draft(self, to, subject, text):
        self.api(f"{self.path}/drafts", {"to": [to], "subject": subject, "text": text})


class Imap:
    """Gmail, Yahoo, iCloud and most company mailboxes."""
    inbox = "INBOX"
    servers = {"gmail": "imap.gmail.com", "yahoo": "imap.mail.yahoo.com", "icloud": "imap.mail.me.com"}

    def __init__(self, settings):
        self.address = settings.email_address
        server, _, port = self.servers.get(settings.mailbox, settings.imap_server).partition(":")
        self.box = imaplib.IMAP4_SSL(server, int(port or 993), ssl_context=TLS)
        try:
            # Google shows its app password with spaces that are not part of it.
            password = settings.app_password.replace(" ", "") if settings.mailbox == "gmail" else settings.app_password
            self.box.login(self.address, password)
        except imaplib.IMAP4.error as error:
            raise WrongLogin(f"The mailbox didn't accept the login: {error}") from None
        self.folders, self.drafts = set(), "Drafts"
        for line in self.check(self.box.list()):
            flags, name = re.match(rb'\((.*?)\) (?:"[^"]*"|NIL) (.+)', line).groups()
            name = name.decode().strip('"')
            self.folders.add(name)
            if b"\\Drafts" in flags or name == "INBOX.Drafts":
                self.drafts = name
        self.prefix = "INBOX." if self.drafts.startswith("INBOX.") else ""

    def check(self, answer):
        status, data = answer
        if status != "OK":
            raise ValueError(f"The mailbox refused: {data}")
        return data

    def list(self, folder):
        self.check(self.box.select(f'"{folder}"'))
        since = (datetime.now(timezone.utc) - timedelta(days=DAYS)).strftime("%d-%b-%Y")
        uids = self.check(self.box.uid("SEARCH", "SINCE", since))[0].split()[-NEWEST:]
        return [self.read_header(folder, uid.decode()) for uid in reversed(uids)]

    def read_header(self, folder, uid):
        about, raw = self.check(self.box.uid("FETCH", uid, "(INTERNALDATE BODY.PEEK[HEADER])"))[0]
        header = email.message_from_bytes(raw, policy=default)
        people = {
            part: [(name, address) for name, address in getaddresses([str(header[part] or "")]) if address]
            for part in ("from", "reply-to", "to")
        }
        name, address = people["from"][0] if people["from"] else ("", "")
        return Mail(
            uid=uid, message_id=(header["message-id"] or f"{folder} {uid}").strip(), name=name, address=address,
            date=time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(time.mktime(imaplib.Internaldate2tuple(about)))),
            reply_to=people["reply-to"][0][1] if people["reply-to"] else address,
            to=[to for _, to in people["to"]], subject=str(header["subject"] or ""),
        )

    def text(self, mail):
        # The start is enough to sort it, and PEEK keeps it unread.
        self.check(self.box.select(self.inbox))
        raw = self.check(self.box.uid("FETCH", mail.uid, "(BODY.PEEK[]<0.300000>)"))[0][1]
        body = email.message_from_bytes(raw, policy=default).get_body(("plain", "html"))
        if not body:
            return ""
        return plain(body.get_content()) if body.get_content_subtype() == "html" else body.get_content().strip()

    def move(self, mail, name):
        path = self.prefix + name
        if path not in self.folders:
            self.check(self.box.create(f'"{path}"'))
            self.folders.add(path)
        self.check(self.box.select(self.inbox))
        if "MOVE" in self.box.capabilities:
            self.check(self.box.uid("MOVE", mail.uid, f'"{path}"'))
        else:
            self.check(self.box.uid("COPY", mail.uid, f'"{path}"'))
            self.check(self.box.uid("STORE", mail.uid, "+FLAGS", r"(\Deleted)"))
            self.check(self.box.uid("EXPUNGE", mail.uid))

    def save_draft(self, to, subject, text):
        draft = EmailMessage()
        draft["From"], draft["To"], draft["Subject"] = self.address, to, subject
        draft.set_content(text)
        self.check(self.box.append(f'"{self.drafts}"', r"(\Draft)", None, draft.as_bytes()))


def sign_in_to_microsoft(app_id):
    """Shows a code to type on Microsoft's page and returns the key it gives back."""
    form = {"client_id": app_id, "scope": MAY}
    start = call(f"{SIGN_IN}/devicecode", {}, urlencode(form).encode())
    print(f"\n{start['message']}\n")
    form = {
        "client_id": app_id, "device_code": start["device_code"],
        "grant_type": "urn:ietf:params:oauth:grant-type:device_code",
    }
    while True:
        time.sleep(start["interval"])
        try:
            return call(f"{SIGN_IN}/token", {}, urlencode(form).encode())["refresh_token"]
        except HTTPError as error:
            answer = json.loads(error.read())
            if answer["error"] != "authorization_pending":
                raise WrongLogin(answer["error_description"]) from None


class Outlook:
    """Outlook.com and Microsoft 365."""
    url = "https://graph.microsoft.com/v1.0"
    inbox = "inbox"
    drafts = "drafts"

    def __init__(self, settings):
        form = {
            "client_id": settings.microsoft_app_id, "scope": MAY,
            "grant_type": "refresh_token", "refresh_token": settings.microsoft_key,
        }
        try:
            keys = call(f"{SIGN_IN}/token", {}, urlencode(form).encode())
        except HTTPError as error:
            raise WrongLogin(json.loads(error.read())["error_description"]) from None
        save("microsoft_key", keys["refresh_token"])
        self.headers = {
            "Authorization": f"Bearer {keys['access_token']}", "Content-Type": "application/json",
            "Prefer": 'outlook.body-content-type="text"',
        }
        me = self.api("/me?$select=mail,userPrincipalName")
        self.address = me["mail"] or me["userPrincipalName"]
        self.folders = {f["displayName"]: f["id"] for f in self.api("/me/mailFolders?$top=100")["value"]}

    def api(self, path, body=None):
        return call(f"{self.url}{path}", self.headers, json.dumps(body).encode() if body else None)

    def list(self, folder):
        fields = "id,internetMessageId,receivedDateTime,from,replyTo,toRecipients,subject"
        order = quote("receivedDateTime desc")
        mails = self.api(f"/me/mailFolders/{folder}/messages?$top={NEWEST}&$orderby={order}&$select={fields}")["value"]
        return [self.read(m) for m in mails]

    def read(self, m):
        sender = m.get("from", {}).get("emailAddress", {})
        address = sender.get("address", "")
        return Mail(
            uid=m["id"], message_id=m.get("internetMessageId", m["id"]), date=m["receivedDateTime"],
            name=sender.get("name", ""), address=address, subject=m["subject"] or "",
            reply_to=m["replyTo"][0]["emailAddress"]["address"] if m["replyTo"] else address,
            to=[t["emailAddress"]["address"] for t in m["toRecipients"]],
        )

    def text(self, mail):
        return self.api(f"/me/messages/{quote(mail.uid)}?$select=body")["body"]["content"].strip()

    def move(self, mail, name):
        if name not in self.folders:
            self.folders[name] = self.api("/me/mailFolders", {"displayName": name})["id"]
        self.api(f"/me/messages/{quote(mail.uid)}/move", {"destinationId": self.folders[name]})

    def save_draft(self, to, subject, text):
        self.api("/me/messages", {
            "subject": subject, "body": {"contentType": "text", "content": text},
            "toRecipients": [{"emailAddress": {"address": to}}],
        })


def connect(settings):
    return {"hostinger": Hostinger, "outlook": Outlook}.get(settings.mailbox, Imap)(settings)
