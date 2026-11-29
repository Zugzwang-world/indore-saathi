"""The number check, a faithful Python port of web/server/memory/check.ts (contract/README.md, Memory; architecture rule 3):
every number a text states must already be in what code counted.

  * Every digit run in the text must appear among the allowed sources' digit runs (Devanagari digits normalised first;
    leading zeros ignored, so "09" matches "9" and "00" matches "0").
  * Number words fail outright: English one to twenty, Hindi एक to बीस. Numbers are written as numerals.

`scripts/model/check_numbers.mjs` runs the real check.ts with Node's type stripping; `run.py check` shows the two agree
on five cases (docs/story/lanes/model.md).
"""
from __future__ import annotations

import json
import re
import unicodedata

DEVANAGARI_DIGITS = "०१२३४५६७८९"

NUMBER_WORDS_EN = [
    "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
    "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty",
]
NUMBER_WORDS_HI = [
    "एक", "दो", "तीन", "चार", "पांच", "पाँच", "छह", "छः", "छे", "सात", "आठ", "नौ", "दस",
    "ग्यारह", "बारह", "तेरह", "चौदह", "पंद्रह", "पन्द्रह", "सोलह", "सत्रह", "अठारह", "उन्नीस", "बीस",
]
_WORDS = {unicodedata.normalize("NFC", w) for w in NUMBER_WORDS_EN + NUMBER_WORDS_HI}


def normalise_digits(s: str) -> str:
    return "".join(str(DEVANAGARI_DIGITS.index(ch)) if ch in DEVANAGARI_DIGITS else ch for ch in s)


def _canon(run: str) -> str:
    return re.sub(r"^0+(?=[0-9])", "", run)


def digit_runs(s: str) -> list[str]:
    return [_canon(m) for m in re.findall(r"[0-9]+", normalise_digits(s))]


def number_words(s: str) -> list[str]:
    """Number words in the text, as whole words ("someone" is fine, "no one" is not). A word is a run of letters and marks."""
    t = unicodedata.normalize("NFC", s).lower()
    tokens, cur = [], []
    for ch in t:
        if unicodedata.category(ch)[0] in ("L", "M"):
            cur.append(ch)
        else:
            if cur:
                tokens.append("".join(cur))
            cur = []
    if cur:
        tokens.append("".join(cur))
    out: list[str] = []
    for tok in tokens:
        if tok in _WORDS and tok not in out:
            out.append(tok)
    return out


def allowed_runs(sources: list) -> set[str]:
    out: set[str] = set()
    for s in sources:
        for r in digit_runs(s if isinstance(s, str) else json.dumps(s, ensure_ascii=False)):
            out.add(r)
    return out


def check_numbers(text: str, allowed: set[str]) -> dict:
    bad: list[str] = []
    for r in digit_runs(text):
        if r not in allowed and r not in bad:
            bad.append(r)
    words = number_words(text)
    return {"ok": not bad and not words, "bad_numbers": bad, "number_words": words}


def describe_fail(c: dict) -> str:
    parts = []
    if c["bad_numbers"]:
        parts.append("numbers not in the data: " + ", ".join(c["bad_numbers"]))
    if c["number_words"]:
        parts.append("number words: " + ", ".join(c["number_words"]))
    return "; ".join(parts)


CASES = [
    # (text, sources)
    ("Send 3 crews to Rajwada at 22:00.", ["3", "22:00"]),
    ("Send 9 crews to Rajwada.", ["3", "22:00"]),
    ("Put one crew at Sarafa.", ["1"]),
    ("२३ दिन की रिपोर्टें, 09 बजे।", ["23", "9"]),
    ("No one is waiting; expect 2.5 reports in 21-24.", ["2.5", "21-24"]),
]
