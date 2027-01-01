"""The mailboxes it can use. None of them has a way to send or delete."""
import ssl
import time
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from urllib.parse import quote

import msal
import requests
from bs4 import BeautifulSoup
from imap_tools import AND, MailBox, MailboxLoginError
from pydantic import BaseModel

from .settings import HOME

NEWEST = 50
DAYS = 14  # older emails are left alone
KEYS = HOME / "microsoft.json"
MAY = ["User.Read", "Mail.ReadWrite"]


class Mail(BaseModel):
    uid: str
    message_id: str
    date: str
    name: str
    address: str
    reply_to: str
    to: list[str]
    subject: str


class WrongLogin(Exception):
    pass


def call(url, headers, body=None):
    answer = requests.request("POST" if body else "GET", url, headers=headers, json=body, timeout=60)
    if answer.status_code == 401:
        raise WrongLogin("The mailbox didn't accept the login.")
    answer.raise_for_status()
    return answer.json() if answer.content else {}


def plain(html):
    return BeautifulSoup(html, "html.parser").get_text(" ", strip=True)


def oldest():
    return datetime.now(timezone.utc) - timedelta(days=DAYS)


def recent(mails):
    return [mail for mail in mails if mail.date >= oldest().isoformat()]


class Hostinger:
    url = "https://api.mail.hostinger.com"
    pause = 3.1  # it allows 20 requests a minute
    inbox = "INBOX"

    def __init__(self, settings):
        self.headers = {"Authorization": f"Bearer {settings.hostinger_token}"}
        box = self.api("/me")["mailboxes"][0]
        self.address = box["address"]
        self.path = f"/mailboxes/{box['resourceId']}"
        self.read_folders()
        self.drafts = self.folders["Drafts"]

    def api(self, path, body=None):
        time.sleep(self.pause)
        return call(f"{self.url}/api/v1{path}", self.headers, body).get("data")

    def read_folders(self):
        self.folders = {f["name"]: f["path"] for f in self.api(f"{self.path}/folders?perPage=100")}

    def list(self, folder):
        return recent(
            Mail(
                uid=str(m["uid"]), message_id=m["messageId"], date=m["date"], subject=m["subject"],
                name=m["from"]["name"] or "", address=m["from"]["address"],
                reply_to=(m["replyTo"] or [m["from"]])[0]["address"], to=[t["address"] for t in m["to"]],
            )
            for m in self.api(f"{self.path}/folders/{quote(folder, safe='')}/messages?perPage={NEWEST}")
        )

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
        # Google shows its app password with spaces that are not part of it.
        password = settings.app_password.replace(" ", "") if settings.mailbox == "gmail" else settings.app_password
        self.box = MailBox(server, int(port or 993), timeout=60, ssl_context=ssl.create_default_context())
        try:
            self.box.login(self.address, password)
        except MailboxLoginError as error:
            raise WrongLogin(f"The mailbox didn't accept the login: {error}") from None
        folders = self.box.folder.list()
        self.folders = {f.name for f in folders}
        self.drafts = next((f.name for f in folders if "\\Drafts" in f.flags or f.name == "INBOX.Drafts"), "Drafts")
        self.prefix = "INBOX." if self.drafts.startswith("INBOX.") else ""

    def list(self, folder):
        self.box.folder.set(folder)
        since = AND(date_gte=oldest().date())
        return [
            Mail(
                uid=m.uid, message_id="".join(m.headers.get("message-id", [f"{folder} {m.uid}"])).strip(),
                date=m.date.isoformat(), name=m.from_values.name if m.from_values else "", address=m.from_,
                reply_to=next(filter(None, m.reply_to), m.from_), to=m.to, subject=m.subject,
            )
            for m in self.box.fetch(since, limit=NEWEST, reverse=True, headers_only=True, mark_seen=False)
        ]

    def text(self, mail):
        self.box.folder.set(self.inbox)
        message = next(self.box.fetch(uid_list=mail.uid, mark_seen=False))
        return message.text.strip() or plain(message.html)

    def move(self, mail, name):
        path = self.prefix + name
        if path not in self.folders:
            self.box.folder.create(path)
            self.folders.add(path)
        self.box.folder.set(self.inbox)
        self.box.move(mail.uid, path, uid_expunge=True)

    def save_draft(self, to, subject, text):
        draft = EmailMessage()
        draft["From"], draft["To"], draft["Subject"] = self.address, to, subject
        draft.set_content(text)
        self.box.append(draft.as_bytes(), self.drafts, flag_set=r"\Draft")


def microsoft(app_id):
    keys = msal.SerializableTokenCache()
    if KEYS.exists():
        keys.deserialize(KEYS.read_text())
    return msal.PublicClientApplication(app_id, authority="https://login.microsoftonline.com/common", token_cache=keys)


def sign_in_to_microsoft(app_id):
    """Shows a code to type on Microsoft's page and keeps the key it gives back."""
    app = microsoft(app_id)
    start = app.initiate_device_flow(MAY)
    if "message" in start:
        print(f"\n{start['message']}\n")
        start = app.acquire_token_by_device_flow(start)
    if "error" in start:
        raise WrongLogin(start["error_description"])
    KEYS.write_text(app.token_cache.serialize())


class Outlook:
    """Outlook.com and Microsoft 365."""
    url = "https://graph.microsoft.com/v1.0"
    inbox = "inbox"
    drafts = "drafts"

    def __init__(self, settings):
        app = microsoft(settings.microsoft_app_id)
        token = app.acquire_token_silent(MAY, next(iter(app.get_accounts()), None))
        if not token:
            raise WrongLogin("Microsoft wants you to sign in again.")
        KEYS.write_text(app.token_cache.serialize())
        self.headers = {"Authorization": f"Bearer {token['access_token']}", "Prefer": 'outlook.body-content-type="text"'}
        me = self.api("/me?$select=mail,userPrincipalName")
        self.address = me["mail"] or me["userPrincipalName"]
        self.folders = {f["displayName"]: f["id"] for f in self.api("/me/mailFolders?$top=100")["value"]}

    def api(self, path, body=None):
        return call(f"{self.url}{path}", self.headers, body)

    def list(self, folder):
        fields = "id,internetMessageId,receivedDateTime,from,replyTo,toRecipients,subject"
        order = quote("receivedDateTime desc")
        mails = self.api(f"/me/mailFolders/{folder}/messages?$top={NEWEST}&$orderby={order}&$select={fields}")["value"]
        return recent(self.read(m) for m in mails)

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
