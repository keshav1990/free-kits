"""Writes page.html, the screen that shows what was sorted."""
from collections import Counter
from datetime import datetime

from jinja2 import Template
from pydantic import BaseModel

from .settings import PACKAGE


class Row(BaseModel):
    date: str
    sender: str
    subject: str
    group: str = "Read yourself"
    folder: str = ""
    summary: str = ""
    shown: str = ""
    done: list[str] = []


def write_page(path, address, rows, real):
    template = Template((PACKAGE / "page.html").read_text(encoding="utf-8"), autoescape=True)
    counts = Counter(row.group for row in rows).most_common()
    page = template.render(address=address, checked=f"{datetime.now():%b %d, %H:%M}", counts=counts, rows=rows, real=real)
    path.write_text(page, encoding="utf-8")
