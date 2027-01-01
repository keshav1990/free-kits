"""Hides personal and payment details. Everything Claude is shown goes through SafeEmail.

Presidio finds names, places, companies and the patterns below. Then a word list hides every word it doesn't know.
"""
import re
import unicodedata
from functools import lru_cache
from typing import Annotated

from pydantic import AfterValidator, BaseModel

from .model import MODEL
from .settings import PACKAGE, read_rules

RULES = read_rules()
# Only everyday English words pass. The list holds names with a capital ("Mark"), so those are hidden.
WORDS = set((PACKAGE / "words.txt").read_text(encoding="utf-8").splitlines()[1:])
WORDS -= {"john", "jack", "jimmy", "johnny", "harry", "bob", "bobby", "peter", "nick", "sally", "jenny", "tom", "billy", "kelly"}
# Words that are always fine to show. Your own go in rules.toml.
KEEP = set(
    "i i'm i'd i'll i've ai crm seo hvac ceo api app apps saas b2b chatbot chatbots voicemail whatsapp google facebook instagram linkedin "
    "zapier make n8n gohighlevel ghl salesforce shopify wordpress quickbooks zoom claude chatgpt openai canada ontario usa english french "
    "monday tuesday wednesday thursday friday saturday sunday re fwd vs pm am ok faq pdf website websites online automations "
    "workflows receptionists plumber plumbers realtor realtors dental signup onboarding backend frontend freelancer freelancers "
    "24/7 1st 2nd 3rd".split()
) | set(RULES["always_show"])
FREE_MAIL = {"gmail", "outlook", "hotmail", "yahoo", "icloud", "live", "proton", "protonmail", "aol"}
NAMES = r"(?:[^\W\d_a-z][\w'-]*[ \t]?){1,3}"
MONTH = r"(?:jan(?:uary)?|feb(?:ruary)?|apr(?:il)?|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)"

# What Presidio finds by itself, and the mark Claude sees instead.
FOUND = {
    "PERSON": "NAME", "LOCATION": "NAME", "ORGANIZATION": "NAME", "NRP": "NAME",
    "PHONE_NUMBER": "NUMBER", "CREDIT_CARD": "NUMBER", "IBAN_CODE": "NUMBER", "IP_ADDRESS": "NUMBER", "US_SSN": "NUMBER",
}
# What it is taught on top.
TAUGHT = {
    "EMAIL": r"[^\s<>()@:]+@[^\s<>()@]+",
    "LINK": r"https?:\S+|www\.\S+|\b[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\b(?:/\S*)?",
    "ADDRESS": (
        r"\b\d+[a-z]?[ \t]+(?:[\w'.-]+[ \t]+){1,4}"
        r"(?:street|st|road|rd|avenue|ave|drive|dr|lane|ln|court|ct|crescent|cres|boulevard|blvd|way|place|highway|hwy)\b"
        r"|\b[a-z]\d[a-z][ -]?\d[a-z]\d\b"
    ),
    "DATE": (
        rf"\b(?:\d{{1,2}}(?:st|nd|rd|th)?[ \t]+(?:of[ \t]+)?)?(?:{MONTH}\b|(?:march|may)(?=[ \t]+\d))\.?"
        r"(?:[ \t]+\d{1,2}(?:st|nd|rd|th)?\b)?(?:,?[ \t]+\d{4}\b)?|\b\d{1,2}(?:st|nd|rd|th)?[ \t]+(?:of[ \t]+)?(?:march|may)\b"
    ),
    "AMOUNT": (
        r"(?:[$€£₹]|\b(?:cad|usd|inr|eur|gbp|rs)\b\.?)[ \t]?\d(?:[\d.,]*\d)?(?:[ \t]?(?:k|m|million|thousand)\b)?"
        r"|\b\d[\d.,]*[ \t]?(?:k\b|[$€£₹]|(?:thousand[ \t]+)?(?:dollars?|bucks|cad|usd|inr|eur|euros?|gbp|pounds|rupees)\b)"
        r"|\b(?:(?:a|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety"
        r"|hundred|thousand|million|and)[ \t-]+)+(?:dollars?|bucks|euros?|pounds|rupees)\b"
    ),
    "NUMBER": r"\+?\(?\d(?:[ \t().-]{0,3}\d){6,}",
}
MARK = re.compile(r"\[(?:SENDER|NAME|EMAIL|LINK|ADDRESS|DATE|AMOUNT|NUMBER)\]")
TOKEN = re.compile(MARK.pattern + r"|[\w/#-]*\d[\w/#-]*|[^\W\d_]+(?:'[^\W\d_]+)?")
INTRODUCES = re.compile(
    rf"((?i:my name is|this is|i am|i'm|name:|hi|hello|hey|dear|regards,|thanks,|thank you,|cheers,|sincerely,|best,)\s+){NAMES}"
)

# Emails about money or sign-ins stay on this computer.
PRIVATE = re.compile(
    r"\b(?:your (?:invoice|receipt|payment|statement|refund|payout|bill|subscription)"
    r"|invoice (?:number|no\b|#|from|is|for|[a-z]*\d)|receipt (?:for|from|number|#)|payment (?:received|failed|due|declined|confirmation|reminder)"
    r"|amount due|balance due|total (?:paid|due)|past due|card ending|account number|e-?transfer|direct deposit|bank transfer|wire transfer"
    r"|verification code|security (?:code|alert)|one-time (?:code|password)|passcode|password is|my password|reset your password|password reset|new sign-?in"
    r"|sign-in attempt|social insurance|passport number)", re.I)
ORDER = re.compile(r"\byour order\b|\border (?:confirmation|number|#)", re.I)
CARD = re.compile(r"\b\d(?:[ -]?\d){12,18}\b")


def is_everyday(word):
    small = word.lower().replace("’", "'")
    base = small[:-2] if small.endswith("'s") else small
    if small in KEEP or base in KEEP:
        return True
    return (small in WORDS or base in WORDS) and (word == small or base.capitalize() not in WORDS)


def hide_token(match):
    token = match[0]
    if token.startswith("["):
        return token
    if any(c.isdigit() for c in token):
        return token if token.isdigit() and len(token) < 3 or token.lower() in KEEP else "[NUMBER]"
    return token if is_everyday(token) else "[NAME]"


@lru_cache
def presidio():
    # Loading takes a few seconds, so it only happens when there is an email to read.
    from presidio_analyzer import AnalyzerEngine, Pattern, PatternRecognizer
    from presidio_analyzer.nlp_engine import NlpEngineProvider

    language = {"nlp_engine_name": "spacy", "models": [{"lang_code": "en", "model_name": str(MODEL)}]}
    engine = AnalyzerEngine(nlp_engine=NlpEngineProvider(nlp_configuration=language).create_engine())
    for mark, pattern in TAUGHT.items():
        engine.registry.add_recognizer(PatternRecognizer(supported_entity=mark, patterns=[Pattern(mark, pattern, 1)]))
    return engine


def hide_found(text):
    spans = [(m.start(), m.end(), m[0][1:-1]) for m in MARK.finditer(text)]
    for found in presidio().analyze(text, "en", entities=[*FOUND, *TAUGHT]):
        if not set(text[found.start:found.end].lower().split()) <= KEEP:
            spans.append((found.start, found.end, FOUND.get(found.entity_type, found.entity_type)))
    parts, done = [], 0
    for start, end, mark in sorted(spans, key=lambda span: (span[0], -span[1])):
        if start >= done:
            parts += [text[done:start], f"[{mark}]"]
        done = max(done, end)
    return "".join(parts) + text[done:]


def hide(text):
    text = unicodedata.normalize("NFKC", text).replace("’", "'")
    text = "".join(c for c in text if unicodedata.category(c) != "Cf")
    text = hide_found(text)
    text = re.sub(r"\b(Will|May)(?= (?:you|we|i|it|this|the|there|that|your|they)\b)", lambda m: m[0].lower(), text, flags=re.I)
    text = INTRODUCES.sub(r"\1[NAME] ", text)
    return re.sub(r"\[NAME\](?:[ \t]*\[NAME\])+", "[NAME]", TOKEN.sub(hide_token, text))


Hidden = Annotated[str, AfterValidator(hide)]


class SafeEmail(BaseModel):
    sender: Hidden
    subject: Hidden
    text: Hidden


def safe_email(name, address, subject, text):
    user, _, domain = address.lower().partition("@")
    if re.search(r"no-?reply|notification|mailer", user):
        sender = "an automatic address"
    else:
        sender = "a personal mailbox" if domain.split(".")[0] in FREE_MAIL else "a company mailbox"

    parts = {p for p in re.split(r"[\W\d_]+", f"{name} {user} {domain.split('.')[0]}") if len(p) > 2 and p.lower() not in KEEP}
    if parts:
        known = re.compile(rf"\b(?:{'|'.join(map(re.escape, parts))})\b", re.I)
        # Links and email addresses first, or their remains would no longer look like one.
        subject, text = (known.sub("[NAME]", hide(part)) for part in (subject, text))
    return SafeEmail(sender=sender, subject=subject, text=text)


def is_private(subject, text):
    about_order = ORDER.search(f"{subject}\n{text}") and not RULES["read_orders"]
    return bool(about_order or PRIVATE.search(f"{subject}\n{text}") or CARD.search(text))


def is_readable(text):
    """False for other languages, where nearly every word would be hidden."""
    words = re.findall(r"\b[a-zà-ÿ]{2,}\b", text)
    return sum(map(is_everyday, words)) >= len(words) * 0.7


def first_name(name):
    words = name.split()
    is_person = len(words) > 1 and words[0].isalpha() and not re.search(r"\b(team|support|sales|service|info|inc|ltd)\b", name, re.I)
    return words[0].title() if is_person else ""
