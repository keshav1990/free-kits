"""Asks for whatever is still empty in .env."""
import typer

from .mailboxes import KEYS, WrongLogin, connect, sign_in_to_microsoft
from .settings import RULES, Settings, choose_rules, save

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
MAILBOXES = {
    "gmail": "Gmail or Google Workspace", "outlook": "Outlook.com or Microsoft 365", "hostinger": "Hostinger",
    "yahoo": "Yahoo", "icloud": "iCloud", "other": "Another mailbox",
}
BUSINESSES = {
    "general": "Services, agency or other", "freight": "Freight or trucking", "car-shop": "Car shop",
    "tickets": "Online shop or support tickets",
}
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
        if not getattr(Settings(), name):
            hide = name in HIDDEN
            save(name, typer.prompt(f"{question} (it stays hidden)" if hide else question, hide_input=hide).strip())


def choose(question, choices):
    """Shows a numbered list and returns the key of the chosen line."""
    print(f"\n{question}")
    for number, label in enumerate(choices.values(), 1):
        print(f"  {number}  {label}")
    number = 0
    while number not in range(1, len(choices) + 1):
        number = typer.prompt(f"Type a number from 1 to {len(choices)}", type=int)
    return list(choices)[number - 1]


def fill_login():
    if not Settings().mailbox:
        save("mailbox", choose("Which mailbox should it sort?", MAILBOXES))
    settings = Settings()
    questions = LOGINS.get(settings.mailbox, LOGIN)
    if not all(getattr(settings, name) for name in questions):
        print(f"\n{STEPS[settings.mailbox]}\n")
    fill(questions)
    if settings.mailbox == "outlook" and not KEYS.exists():
        sign_in_to_microsoft(Settings().microsoft_app_id)


def forget_login():
    for name in ("mailbox", "email_address", "app_password", "imap_server", "hostinger_token", "microsoft_app_id"):
        save(name, "")
    KEYS.unlink(missing_ok=True)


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
    if not RULES.exists():
        choose_rules(choose("What kind of business is it? You can change the groups later.", BUSINESSES))
    fill(COMPANY)
