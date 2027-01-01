"""Runs the sorter every 5 minutes: launchd on a Mac, cron on Linux."""
import os
import plistlib
import subprocess
import sys
from pathlib import Path

from .settings import HOME

JOB = "ca.agenticgrowth.email-sorter"
PLIST = Path.home() / "Library/LaunchAgents" / f"{JOB}.plist"
COMMAND = [sys.executable, "-u", "-m", "email_sorter", "run"]
LOG = HOME / "log.txt"


def read_cron():
    lines = subprocess.run(["crontab", "-l"], capture_output=True, text=True).stdout.splitlines()
    return [line for line in lines if "-m email_sorter run" not in line]


def write_cron(lines):
    subprocess.run(["crontab", "-"], input="".join(f"{line}\n" for line in lines), text=True, check=True)


def off():
    if sys.platform == "darwin":
        subprocess.run(["launchctl", "bootout", f"gui/{os.getuid()}/{JOB}"], capture_output=True)
        PLIST.unlink(missing_ok=True)
    else:
        write_cron(read_cron())


def on():
    off()
    if sys.platform == "darwin":
        PLIST.parent.mkdir(parents=True, exist_ok=True)
        PLIST.write_bytes(plistlib.dumps({
            "Label": JOB, "ProgramArguments": COMMAND, "StartInterval": 300, "RunAtLoad": True,
            "StandardOutPath": str(LOG), "StandardErrorPath": str(LOG),
        }))
        subprocess.run(["launchctl", "bootstrap", f"gui/{os.getuid()}", str(PLIST)], check=True)
    else:
        write_cron([*read_cron(), f"*/5 * * * * {' '.join(COMMAND)} >> {LOG} 2>&1"])
