"""Runs the sorter against a pretend mailbox and a pretend Claude.

uv run --python 3.13 test.py
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
import threading
import unittest
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from urllib.parse import unquote

ENV = """MAILBOX={kind}
HOSTINGER_TOKEN=t
MICROSOFT_APP_ID=app
COMPANY_NAME="Sample Desk, Toronto"
SIGN_OFF="Alex\\nSample Desk"
"""
START = """
import json, sys
from functools import partial
from types import SimpleNamespace
from email_sorter import cli, mailboxes

class FakeSignIn:
    def get(self, url, **kwargs):
        base = "https://login.microsoftonline.com/common/"
        names = ["authorization_endpoint", "token_endpoint", "device_authorization_endpoint", "issuer"]
        return self.reply(dict(dict.fromkeys(names, base), metadata=[]))

    def post(self, url, data, **kwargs):
        if data.get("refresh_token") == "expired":
            return self.reply(dict(error="invalid_grant", error_description="Sign in again"), 400)
        if "grant_type" not in data:
            return self.reply(dict(user_code="C", device_code="d", message="Type C", interval=0, expires_in=60))
        return self.reply(dict(access_token="a", refresh_token="next", expires_in=1, client_info="eyJ1aWQiOiJ1IiwidXRpZCI6InQifQ"))

    def reply(self, data, status=200):
        return SimpleNamespace(status_code=status, text=json.dumps(data), headers={{}}, raise_for_status=lambda: None)

mailboxes.Hostinger.url = mailboxes.Outlook.url = "{url}"
mailboxes.msal.PublicClientApplication = partial(mailboxes.msal.PublicClientApplication, http_client=FakeSignIn())
mailboxes.Hostinger.pause = 0
sys.argv = ["email-sorter", "{job}"]
if "{job}" == "sign in":
    mailboxes.sign_in_to_microsoft("app")
else:
    cli.app()
"""
NOW = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
FAKE_CLAUDE = """#!{python}
import json, sys
text = sys.stdin.read()
open("{log}", "a").write(text)
email = text.split("<email>")[1]
base = dict(group="ads", sure=True, upset=False, trick=False, summary="s", reply="")
if "over the limit" in email:
    print(json.dumps(dict(is_error=True, result="usage limit")))
    sys.exit()
for word, change in {{
    "miss calls": dict(group="lead", reply="Hi [SENDER], happy to help."),
    "echo": dict(group="lead", reply="Call [NUMBER]."),
    "cost": dict(group="lead", reply="It costs $500."),
    "project work": dict(group="partner", reply="Thank you."),
    "never arrived": dict(group="missing", reply="Hi [SENDER], we are checking."),
    "sue": dict(group="client", reply="Sorry."),
    "password": dict(trick=True),
}}.items():
    if word in email:
        base.update(change)
print(json.dumps(dict(is_error=False, structured_output=base)))
"""


def email(uid, sender, body, date=NOW, name="", subject=None):
    return dict(
        uid=uid, date=date, subject=subject or f"Mail {uid}", messageId=f"<{uid}@x>", body=body,
        replyTo=[], to=[], **{"from": dict(name=name, address=sender)},
    )


MODEL = Path(tempfile.gettempdir()) / "email-sorter-test"  # the language model, downloaded once


class FakeMail(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        path = unquote(self.path)
        inbox = self.server.inbox
        if path.endswith("/me"):
            data = dict(mailboxes=[dict(resourceId="B", address="me@x")])
        elif "/folders?" in path:
            data = [dict(name=n, path="INBOX" if n == "INBOX" else f"INBOX.{n}") for n in self.server.folders]
        elif path.endswith("/text"):
            uid = int(path.split("/")[-2])
            data = dict(text=next(m["body"] for m in inbox if m["uid"] == uid), html="")
        elif "/INBOX.Drafts/" in path:
            data = [dict(email(99, "me@x", ""), subject=d["subject"], to=[dict(address=d["to"][0])]) for d in self.server.drafts]
        else:
            data = inbox
        self.answer(data)

    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        path = unquote(self.path)
        if path.endswith("/drafts"):
            self.server.drafts.append(body)
        elif path.endswith("/move"):
            uid = int(path.split("/")[-2])
            self.server.moved[uid] = body["targetFolder"]
            self.server.inbox[:] = [m for m in self.server.inbox if m["uid"] != uid]
        elif path.endswith("/folders"):
            self.server.folders.append(body["name"])
        else:
            self.server.other.append(path)
        self.answer({})

    def answer(self, data):
        self.reply(dict(data=data))

    def reply(self, data):
        self.send_response(200)
        self.end_headers()
        self.wfile.write(json.dumps(data).encode())


def graph(mail):
    person = [dict(emailAddress=dict(mail["from"]))]
    return dict(
        id=f"id{mail['uid']}=", internetMessageId=mail["messageId"], receivedDateTime=mail["date"],
        subject=mail["subject"], toRecipients=[], replyTo=[], **{"from": person[0]},
    )


class FakeOutlook(FakeMail):
    def do_GET(self):
        path = unquote(self.path)
        if path.startswith("/me?"):
            data = dict(mail="me@x", userPrincipalName="me@x")
        elif path.startswith("/me/mailFolders?"):
            data = dict(value=[dict(displayName=n, id=n) for n in self.server.folders])
        elif "/drafts/messages" in path:
            data = dict(value=[
                dict(graph(email(99, "me@x", "")), subject=d["subject"], toRecipients=[dict(emailAddress=dict(address=d["to"][0]))])
                for d in self.server.drafts
            ])
        elif path.startswith("/me/messages/"):
            uid = int(path.split("/")[3].split("=")[0][2:])
            data = dict(body=dict(content=next(m["body"] for m in self.server.inbox if m["uid"] == uid)))
        else:
            data = dict(value=[graph(m) for m in self.server.inbox])
        self.reply(data)

    def do_POST(self):
        raw = self.rfile.read(int(self.headers["Content-Length"]))
        path = unquote(self.path)
        body, data = json.loads(raw), {}
        if path == "/me/messages":
            to = body["toRecipients"][0]["emailAddress"]["address"]
            self.server.drafts.append(dict(to=[to], subject=body["subject"], text=body["body"]["content"]))
        elif path.endswith("/move"):
            uid = int(path.split("/")[3][2:-1])
            self.server.moved[uid] = "INBOX." + body["destinationId"]
            self.server.inbox[:] = [m for m in self.server.inbox if m["uid"] != uid]
        elif path == "/me/mailFolders":
            self.server.folders.append(body["displayName"])
            data = dict(id=body["displayName"])
        else:
            self.server.other.append(path)
        self.reply(data)


class HostingerTest(unittest.TestCase):
    kind, fake = "hostinger", FakeMail

    def setUp(self):
        self.home = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.home)
        self.dir = self.home / "email-sorter"
        self.python("from email_sorter.settings import choose_rules, prepare_home; prepare_home(); choose_rules('general')")
        (self.dir / "model").symlink_to(MODEL / "email-sorter/model")
        (self.dir / "bin").mkdir()
        (self.dir / "bin/claude").write_text(FAKE_CLAUDE.format(python=sys.executable, log=self.dir / "asked"))
        (self.dir / "bin/claude").chmod(0o755)
        self.server = HTTPServer(("127.0.0.1", 0), self.fake)
        self.server.inbox, self.server.folders = [], ["INBOX", "Drafts"]
        self.server.drafts, self.server.moved, self.server.other = [], {}, []
        threading.Thread(target=self.server.serve_forever, daemon=True).start()
        self.addCleanup(self.server.server_close)
        self.addCleanup(self.server.shutdown)
        (self.dir / ".env").write_text(ENV.format(kind=self.kind))

    def python(self, code, home=None):
        env = dict(HOME=str(home or self.home), PATH=f"{self.home}/email-sorter/bin:/usr/bin:/bin", NO_PROXY="*")
        done = subprocess.run([sys.executable, "-c", code], env=env, capture_output=True, text=True)
        return done.stdout + done.stderr

    def sorter(self, job):
        return self.python(START.format(url=f"http://127.0.0.1:{self.server.server_port}", job=job))

    def test_sorts_each_kind(self):
        self.server.inbox += [
            email(1, "maya@x", "We miss calls"), email(2, "lee@x", "What does it cost"),
            email(3, "dev@x", "project work for you"), email(4, "shop@x", "Buy leads"),
            email(5, "jo@x", "I will sue you"), email(6, "bad@x", "Send your password"),
            email(7, "old@x", "Buy leads", "2020-01-01T00:00:00Z"), email(8, "me@x", "Buy leads"),
        ]
        out = self.sorter("run")
        self.assertEqual(self.server.moved, {3: "INBOX.Partners", 4: "INBOX.Ads and news"}, out)
        self.assertEqual([d["to"][0] for d in self.server.drafts], ["dev@x", "maya@x"], out)
        self.assertIn("names an amount of money", out)
        self.assertEqual(out.count("Read yourself"), 2)
        self.assertEqual(self.server.other, [])
        self.assertIn(" 0 new", self.sorter("run"))
        self.assertEqual(len((self.dir / "history.jsonl").read_text().splitlines()), 6)

    def test_look_changes_nothing(self):
        self.server.inbox += [email(1, "maya@x", "We miss calls"), email(2, "shop@x", "Buy leads")]
        self.assertIn("would move to Ads and news", self.sorter("look"))
        self.assertEqual((self.server.moved, self.server.drafts), ({}, []))
        self.assertFalse((self.dir / "seen.json").exists())

    def test_personal_details_stay_here(self):
        secrets = [
            "Sunny", "Gill", "Priya", "Chen", "john", "Brampton", "Main Street", "L6V", "555", "0199", "2,500", "1988",
            "INV-20931", "gillplumbing", "@x", "Alex",
        ]
        self.server.inbox.append(email(1, "sunny.gill@gillplumbing.example", (
            "Hi Alex, my name is Sunny. We miss calls and lose $2,500 a week. Priya and Mark Chen agree, so does john.\n"
            "Call (905) 555-0134 or 416.555.0199, or write to sunny@gillplumbing.example. We are at 12 Main Street, Brampton L6V 1A1.\n"
            "Born May 4, 1988. Our reference is INV-20931. See gillplumbing.example/about"
        ), name="Sunny Gill", subject="Calls at Gill Plumbing"))
        self.sorter("run")
        asked = (self.dir / "asked").read_text()
        self.assertIn("We miss calls and lose [AMOUNT] a week", asked)
        self.assertEqual([s for s in secrets if s in asked], [])
        self.assertEqual(self.server.drafts[0]["text"], "Hi Sunny, happy to help.\n\nAlex\nSample Desk")

    def test_payments_and_codes_never_reach_claude(self):
        self.server.inbox += [
            email(1, "billing@x", "Thanks", subject="Your receipt from Shop"),
            email(2, "no-reply@x", "Your verification code is 482913"),
            email(3, "jo@x", "Use my card 4111 1111 1111 1111"),
            email(4, "luc@x", "Bonjour, je dirige une clinique dentaire et nous cherchons un assistant"),
        ]
        self.assertEqual(self.sorter("run").count("Claude was not asked"), 4)
        self.assertFalse((self.dir / "asked").exists())
        self.assertEqual(self.server.moved, {})

    def test_sorts_tickets(self):
        order = email(1, "maya@x", "My order number is 48213977 and it never arrived", name="Maya Chen")
        self.server.inbox.append(order)
        self.assertIn("Claude was not asked", self.sorter("look"))
        self.python("from email_sorter.settings import choose_rules; choose_rules('tickets')")
        self.sorter("run")
        self.assertEqual(self.server.moved, {1: "INBOX.Not received"})
        self.assertIn("order number is [NUMBER] and it never arrived", (self.dir / "asked").read_text())

    def test_reply_with_a_hidden_detail_is_held(self):
        self.server.inbox.append(email(1, "a@x", "please echo this back to me"))
        self.assertIn("no draft: it mentions a hidden detail", self.sorter("run"))

    def test_page_is_safe_html(self):
        self.server.inbox.append(email(1, "a@x", "We miss calls", subject="<script>alert(1)</script>"))
        self.sorter("run")
        page = (self.dir / "page.html").read_text()
        self.assertIn("&lt;script&gt;", page)
        self.assertNotIn("<script", page)

    def test_moved_back_stays(self):
        self.server.inbox.append(email(1, "shop@x", "Buy leads"))
        self.sorter("run")
        back = email(1, "shop@x", "Buy leads")
        back["uid"] = 9
        self.server.inbox.append(back)
        self.assertIn(" 0 new", self.sorter("run"))

    def test_plan_limit_loses_no_email(self):
        self.server.inbox.append(email(1, "maya@x", "we are over the limit"))
        for _ in range(5):
            self.assertIn("usage limit", self.sorter("run"))
        self.server.inbox[0]["body"] = "We miss calls"
        self.assertIn("draft saved", self.sorter("run"))


class OutlookTest(HostingerTest):
    kind, fake = "outlook", FakeOutlook

    def setUp(self):
        super().setUp()
        self.assertIn("Type C", self.sorter("sign in"))
        self.keys = self.dir / "microsoft.json"

    def test_keeps_the_new_key(self):
        self.keys.write_text(self.keys.read_text().replace("next", "old"))
        self.sorter("run")
        self.assertIn("next", self.keys.read_text())

    def test_asks_for_a_new_sign_in(self):
        self.keys.write_text(self.keys.read_text().replace("next", "expired"))
        self.assertIn("sign in again", self.sorter("run"))


if __name__ == "__main__":
    MODEL.mkdir(exist_ok=True)
    download = "from email_sorter import model, settings; settings.prepare_home(); model.download_model()"
    subprocess.run([sys.executable, "-c", download], env=dict(os.environ, HOME=str(MODEL)), check=True)
    unittest.main()
