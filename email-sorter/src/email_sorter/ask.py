"""Asks for whatever is still empty in .env."""
from getpass import getpass

from .mailboxes import WrongLogin, connect, sign_in_to_microsoft
from .settings import Settings, save

STEPS = {
    "gmail": """1. Turn on 2-Step Verification: https://myaccount.google.com/signinoptions/two-step-verification
2. Create an app password: https://myaccount.google.com/apppasswords
3. Copy the 16 letters.""",
    "outlook": """1. Open https://entra.microsoft.com, then Entra ID, App registrations, New registration.
2. Choose "Any Entra ID Tenant + Personal Microsoft accounts" and press Register.
3. Copy the Application (client) ID.
4. Under Authentication, set "Allow public client flows" to Yes and save.""",
    "hostinger": """1. In Hostinger, open Emails and your domain.
2. Choose Agentic Mail, then API access.
3. Create a token for one mailbox and copy it.""",
    "yahoo": "In your Yahoo account's security settings, create an app password and copy it.",
    "icloud": "At https://account.apple.com, under Sign-In and Security, create an app-specific password and copy it.",
    "other": "Ask your email company for the IMAP server name, and whether you need an app password.",
}
MAILBOXES = ["gmail", "outlook", "hostinger", "yahoo", "icloud", "other"]
LOGINS = {
    "outlook": {"microsoft_app_id": "Application (client) ID"},
    "hostinger": {"hostinger_token": "Mailbox token"},
    "other": {
        "imap_server": "Incoming mail server (IMAP), such as imap.example.com",
        "email_address": "Email address", "app_password": "App password",
    },
}
LOGIN = {"email_address": "Email address", "app_password": "App password"}
HIDDEN = {"hostinger_token", "app_password"}
COMPANY = {
    "company_name": "Company name and city",
    "company_does": "What do you do, in one sentence?",
    "first_step": "What should a new client do first? You can add a booking link",
    "prices": "What may it say about prices? For example: we agree the price on the call",
    "sign_off": "Name to sign replies with",
}


def fill(questions):
    for name, question in questions.items():
        answer = getattr(Settings(), name)
        while not answer:
            answer = (getpass(f"{question} (it stays hidden): ") if name in HIDDEN else input(f"{question}\n> ")).strip()
        save(name, answer)


def fill_login():
    if not Settings().mailbox:
        print("""
Which mailbox should it sort?
  1  Gmail or Google Workspace
  2  Outlook.com or Microsoft 365
  3  Hostinger
  4  Yahoo
  5  iCloud
  6  Another mailbox""")
        choice = ""
        while choice not in list("123456"):
            choice = input("Type a number from 1 to 6\n> ").strip() or "?"
        save("mailbox", MAILBOXES[int(choice) - 1])
    settings = Settings()
    questions = LOGINS.get(settings.mailbox, LOGIN)
    if not all(getattr(settings, name) for name in questions):
        print(f"\n{STEPS[settings.mailbox]}\n")
    fill(questions)
    if settings.mailbox == "outlook" and not settings.microsoft_key:
        save("microsoft_key", sign_in_to_microsoft(Settings().microsoft_app_id))


def forget_login():
    for name in ("mailbox", "email_address", "app_password", "imap_server", "hostinger_token", "microsoft_app_id", "microsoft_key"):
        save(name, "")


def fill_everything(new):
    if new:
        forget_login()
    while True:
        try:
            fill_login()
            print(f"\nConnected to {connect(Settings()).address}.")
            break
        except WrongLogin as error:
            forget_login()
            print(f"\n{error}\nPlease try again.")
    fill(COMPANY)
