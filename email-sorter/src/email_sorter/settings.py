"""The folder ~/email-sorter: the settings in .env and the groups in rules.toml."""
import shutil
import ssl
import tomllib
from pathlib import Path
from typing import Literal

import certifi
from dotenv import set_key
from pydantic_settings import BaseSettings, SettingsConfigDict

HOME = Path.home() / "email-sorter"
ENV = HOME / ".env"
PACKAGE = Path(__file__).parent

TLS = ssl.create_default_context()
TLS.load_verify_locations(certifi.where())  # some Macs have no certificates for Python


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=ENV, env_ignore_empty=True, extra="ignore")

    mailbox: Literal["", "gmail", "outlook", "hostinger", "yahoo", "icloud", "other"] = ""
    email_address: str = ""
    app_password: str = ""
    imap_server: str = ""
    hostinger_token: str = ""
    microsoft_app_id: str = ""
    microsoft_key: str = ""

    company_name: str = ""
    company_does: str = ""
    first_step: str = ""
    prices: str = ""
    sign_off: str = ""

    claude_model: str = "sonnet"
    claude_code_oauth_token: str = ""


def prepare_home():
    HOME.mkdir(exist_ok=True)
    for source, target in (("env.example", ENV), ("rules.toml", HOME / "rules.toml")):
        if not target.exists():
            shutil.copyfile(PACKAGE / source, target)
    ENV.chmod(0o600)


def read_rules():
    return tomllib.loads((HOME / "rules.toml").read_text(encoding="utf-8"))


def save(name, value):
    set_key(ENV, name.upper(), value)
