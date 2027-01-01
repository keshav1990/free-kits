"""Writes page.html, the screen that shows what was sorted."""
from datetime import datetime
from html import escape
from typing import List

from pydantic import BaseModel


class Row(BaseModel):
    date: str
    sender: str
    subject: str
    group: str = "Read yourself"
    folder: str = ""
    summary: str = ""
    shown: str = ""
    done: List[str] = []


STYLE = """
:root { color-scheme: light dark; --line: light-dark(#d9dde3, #363c45); --soft: light-dark(#5a6472, #a3adba);
  --card: light-dark(#fff, #1d2126); --blue: light-dark(#1f5fbf, #86b4f5) }
body { margin: 0; background: light-dark(#f4f6f8, #14171a); color: light-dark(#1b2026, #e8ebee);
  font: 16px/1.5 -apple-system, "Segoe UI", sans-serif }
main { max-width: 760px; margin: auto; padding: 32px 16px }
h1 { font-size: 26px; margin: 0 }
h2 { font-size: 17px; margin: 2px 0; overflow-wrap: anywhere }
p { margin: 4px 0 } .soft { color: var(--soft); overflow-wrap: anywhere } .group { color: var(--blue); font-weight: 600 }
article { background: var(--card); border: 1px solid var(--line); border-radius: 8px; padding: 14px 16px; margin: 12px 0 }
summary { cursor: pointer; color: var(--blue); margin-top: 8px }
pre { white-space: pre-wrap; overflow-wrap: anywhere; font: 14px/1.5 ui-monospace, monospace; max-height: 300px; overflow: auto }
.note { border-left: 3px solid var(--blue); padding-left: 12px; margin: 16px 0 }
"""


def card(row):
    shown = f"<pre>{escape(row.shown)}</pre>" if row.shown else "<p>Nothing. This email stayed on your computer.</p>"
    return f"""<article>
<p class="group">{escape(row.group)}</p>
<h2>{escape(row.subject or "(no subject)")}</h2>
<p class="soft">{escape(row.sender)}, {escape(row.date[:10])}</p>
<p>{escape(row.summary)}</p>
<p class="soft">{escape("; ".join(row.done))}</p>
<details><summary>What Claude was shown</summary>{shown}</details>
</article>"""


def write_page(path, address, rows, real):
    groups = [row.group for row in rows]
    counts = ", ".join(f"{groups.count(g)} {escape(g)}" for g in sorted(set(groups), key=groups.count, reverse=True))
    note = "" if real else '<p class="note">This is a trial. Nothing in your mailbox was changed.</p>'
    cards = "\n".join(card(row) for row in reversed(rows)) or "<p>No emails sorted yet.</p>"
    path.write_text(f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<meta http-equiv="refresh" content="300"><title>Sorted emails</title><style>{STYLE}</style></head><body><main>
<h1>Sorted emails</h1>
<p class="soft">{escape(address)}. Last checked {datetime.now():%b %d, %H:%M}.</p>
<p>{counts}</p>{note}
{cards}
</main></body></html>""", encoding="utf-8")
