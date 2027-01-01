"""The folder ~/email-sorter: the settings in .env and the groups in rules.toml."""
import shutil
import tomllib
from pathlib import Path
from typing import Literal

from dotenv import set_key
from pydantic_settings import BaseSettings, SettingsConfigDict

HOME = Path.home() / "email-sorter"
ENV = HOME / ".env"
RULES = HOME / "rules.toml"
PACKAGE = Path(__file__).parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=ENV, env_ignore_empty=True, extra="ignore")

    mailbox: Literal["", "gmail", "outlook", "hostinger", "yahoo", "icloud", "other"] = ""
    email_address: str = ""
    app_password: str = ""
    imap_server: str = ""
    hostinger_token: str = ""
    microsoft_app_id: str = ""

    company_name: str = ""
    company_does: str = ""
    first_step: str = ""
    prices: str = ""
    sign_off: str = ""

    claude_model: str = "sonnet"
    claude_code_oauth_token: str = ""


def prepare_home():
    HOME.mkdir(exist_ok=True)
    if not ENV.exists():
        shutil.copyfile(PACKAGE / "env.example", ENV)
    ENV.chmod(0o600)


def choose_rules(business):
    shutil.copyfile(PACKAGE / "rules" / f"{business}.toml", RULES)


def read_rules():
    return tomllib.loads(RULES.read_text(encoding="utf-8"))


def save(name, value):
    set_key(ENV, name.upper(), value)
