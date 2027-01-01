"""The small language model Presidio uses. It isn't on PyPI, so setup downloads it once."""
import hashlib
import io
import zipfile
from urllib.request import urlopen

from .settings import HOME, TLS

NAME = "en_core_web_sm-3.8.0"
URL = f"https://github.com/explosion/spacy-models/releases/download/{NAME}/{NAME}-py3-none-any.whl"
SHA256 = "1932429db727d4bff3deed6b34cfc05df17794f4a52eeb26cf8928f7c1a0fb85"
MODEL = HOME / "model" / "en_core_web_sm" / NAME


def download_model():
    if MODEL.exists():
        return
    print("Getting the privacy filter ready (13 MB, only the first time).")
    with urlopen(URL, timeout=120, context=TLS) as answer:
        data = answer.read()
    if hashlib.sha256(data).hexdigest() != SHA256:
        raise SystemExit("The download was damaged. Please run setup again.")
    zipfile.ZipFile(io.BytesIO(data)).extractall(HOME / "model")
