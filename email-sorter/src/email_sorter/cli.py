"""The commands."""
import os
import shutil
import sys

import typer

from . import timer
from .settings import ENV, HOME, prepare_home

app = typer.Typer(
    help="Sorts new emails and saves replies as drafts. It never sends.",
    no_args_is_help=True, add_completion=False, pretty_exceptions_enable=False,
)


def start_sorting(real):
    if not ENV.exists():
        sys.exit("Please run this first: email-sorter setup")
    from .sorter import sort

    sort(real)


def ask(new):
    from .ask import fill_everything
    from .model import download_model

    prepare_home()
    download_model()
    fill_everything(new)
    look()


@app.callback()
def keep_files_private():
    os.umask(0o077)


@app.command()
def setup():
    """Asks the questions, then shows what it would do."""
    ask(new=False)


@app.command()
def new():
    """Asks for the mailbox again."""
    ask(new=True)


@app.command()
def look():
    """Shows what it would do and changes nothing."""
    start_sorting(real=False)
    page()
    name = "email-sorter" if shutil.which("email-sorter") else "~/.local/bin/email-sorter"
    print(f"\nNothing was changed. If this looks right, switch it on:  {name} on")


@app.command(hidden=True)
def run():
    """Sorts once. The timer uses this."""
    start_sorting(real=True)


@app.command()
def on():
    """Sorts by itself every 5 minutes."""
    if not ENV.exists():
        sys.exit("Please run this first: email-sorter setup")
    timer.on()
    print(f"On. It checks every 5 minutes. Log: {timer.LOG}")


@app.command()
def off():
    """Stops it."""
    timer.off()
    print("Off.")


@app.command()
def page():
    """Opens the page with the results."""
    path = HOME / "page.html"
    if sys.platform == "darwin":
        typer.launch(str(path))
    print(f"The results: {path}")
