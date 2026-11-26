#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""The at-cap keyword sorter (reference) and its accuracy on the test notes, offline.

    uv run scripts/seed/rules_eval.py              # accuracy on web/content/test-notes/notes.json (and the seed reports)
    uv run scripts/seed/rules_eval.py -v           # every miss

The reference rule (the API lane may reimplement it; this is the worst case, so a smarter matcher can only do better):
lower-case and NFC-normalise the text and every keyword; a keyword counts once when it occurs anywhere in the text
(plain substring, no word boundaries); the kind with the most distinct keywords wins; a tie goes to the kind that comes
first in KINDS (garbage, safety, water, road, crowd, event, place, other); no keyword at all gives 'other'.
Also importable: `from rules_eval import sort_text`.
"""
from __future__ import annotations

import json
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
KINDS = ["garbage", "safety", "water", "road", "crowd", "event", "place", "other"]


def _norm(s: str) -> str:
    return unicodedata.normalize("NFC", s).lower()


def load_rules(path: Path | None = None) -> dict[str, list[str]]:
    return json.loads((path or ROOT / "web" / "content" / "rules.json").read_text())


def sort_text(text: str, rules: dict[str, list[str]]) -> str:
    t = _norm(text)
    best, best_score = "other", 0
    for kind in KINDS:
        score = len({_norm(k) for k in rules.get(kind, []) if k and _norm(k) in t})
        if score > best_score:
            best, best_score = kind, score
    return best


def accuracy(rows: list[tuple[str, str, str]], rules: dict[str, list[str]]) -> tuple[float, list[tuple[str, str, str, str]]]:
    """rows = (id, text, expected_kind). Returns the share right and the misses (id, text, expected, got)."""
    misses = []
    for id_, text, want in rows:
        got = sort_text(text, rules)
        if got != want:
            misses.append((id_, text, want, got))
    return (1 - len(misses) / len(rows)) if rows else 0.0, misses


def note_rows() -> list[tuple[str, str, str]]:
    notes = json.loads((ROOT / "web" / "content" / "test-notes" / "notes.json").read_text())
    return [(n["id"], n["text"], n["expected"]["kind"]) for n in notes if n["expected"].get("is_report") and n["expected"].get("kind")]


def seed_rows() -> list[tuple[str, str, str]]:
    rows = []
    for name in ("city.json", "last-event.json"):
        for r in json.loads((ROOT / "web" / "content" / "seed" / name).read_text())["reports"]:
            rows.append((r["id"], r["text"], r["kind"]))
    return rows


def main() -> None:
    rules, verbose = load_rules(), "-v" in sys.argv
    for label, rows in (("test notes", note_rows()), ("seed reports", seed_rows())):
        acc, misses = accuracy(rows, rules)
        print(f"{label}: {acc * 100:.0f} percent right ({len(rows) - len(misses)} of {len(rows)})")
        if verbose:
            for id_, text, want, got in misses:
                print(f"  {id_}: wanted {want}, got {got}: {text}")


if __name__ == "__main__":
    main()
