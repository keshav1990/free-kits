"""Sorts new emails and saves replies as drafts. It never sends.

email-sorter setup   asks the questions, then shows what it would do
email-sorter new     asks for the mailbox again
email-sorter look    shows what it would do and changes nothing
email-sorter on      sorts by itself every 5 minutes
email-sorter off     stops it
email-sorter page    opens the page with the results
"""
import os
import shutil
import subprocess
import sys

from . import timer
from .settings import HOME, prepare_home


def open_page():
    page = HOME / "page.html"
    if sys.platform == "darwin":
        subprocess.run(["open", str(page)])
    print(f"The results: {page}")


def look():
    from .sorter import sort

    sort(real=False)
    open_page()
    name = "email-sorter" if shutil.which("email-sorter") else "~/.local/bin/email-sorter"
    print(f"\nNothing was changed. If this looks right, switch it on:  {name} on")


def main():
    job = sys.argv[1] if len(sys.argv) == 2 else ""
    os.umask(0o077)
    if job in ("setup", "new"):
        from .ask import fill_everything
        from .model import download_model

        prepare_home()
        download_model()
        fill_everything(new=job == "new")
        look()
    elif job in ("look", "run", "on") and not (HOME / ".env").exists():
        sys.exit("Please run this first: email-sorter setup")
    elif job == "look":
        look()
    elif job == "run":
        from .sorter import sort

        sort(real=True)
    elif job == "on":
        timer.on()
        print(f"On. It checks every 5 minutes. Log: {timer.LOG}")
    elif job == "off":
        timer.off()
        print("Off.")
    elif job == "page":
        open_page()
    else:
        sys.exit(__doc__)
