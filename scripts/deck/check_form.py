#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Check the submission form's text fields against their character limits.

    uv run scripts/deck/check_form.py [docs/submission.md] [--crlf] [--final]

docs/submission.md (written by scripts/deck/fill.py from docs/deck/form.md.tpl) has one heading per form field, named as the
portal names it, with its limit, for example "## Prototype Brief (max 1024 characters)". A field's text is everything under its
heading up to the next heading, without HTML comments and without the blank lines around it: exactly what is pasted.

Counting is what a browser text box does: JavaScript's string length, so UTF-16 code units (a character outside the Basic
Multilingual Plane, such as an emoji, counts 2), spaces included, a line break counted as 1. Some portals submit line breaks as
CRLF and count 2: the output always shows that count too, and --crlf makes it the one that must fit. Keep the text plain ASCII
where you can.

A {{KEY}} with no value yet (the benchmark has not written web/content/numbers.json) is counted at a typical width (6 characters,
11 for a date) and the field is marked provisional: run scripts/deck/fill.py again once the numbers exist, then this again.

--final is the check before submitting: it also fails while any `{{` is left anywhere in the form or in the README.md beside docs/
(a placeholder, such as {{VIDEO_URL}} before the video is uploaded, must never reach the portal or a reader). Without it that is
only reported as a note, because the video's link comes after the upload.

Prints PASS or FAIL per field. Exit 1 if a field is over its limit or empty (or, with --final, a `{{` is left), 2 if the file has no
field headings.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

HEAD = re.compile(r"^#{1,6}\s+(.+?)\s*\(\s*max\s+([\d,]+)\s+char(?:acter)?s?\s*\)\s*$", re.I)
ANY_HEAD = re.compile(r"^#{1,6}\s")
COMMENT = re.compile(r"<!--.*?-->", re.S)
KEY = re.compile(r"\{\{([A-Z][A-Z0-9_]*)\}\}")
WIDTH = {"BENCH_DATE": 11}  # a date such as "27 Nov 2026"; every other number is counted at 6


def fields(text: str) -> list[tuple[str, int, str]]:
    out, name, limit, buf = [], None, 0, []
    for line in text.splitlines():
        if ANY_HEAD.match(line):
            if name is not None:
                out.append((name, limit, "\n".join(buf)))
            m = HEAD.match(line)
            name, limit, buf = (m.group(1), int(m.group(2).replace(",", "")), []) if m else (None, 0, [])
        elif name is not None:
            buf.append(line)
    if name is not None:
        out.append((name, limit, "\n".join(buf)))
    return [(n, lim, COMMENT.sub("", body).strip()) for n, lim, body in out]


def utf16(s: str) -> int:
    return len(s.encode("utf-16-le")) // 2


def main(argv: list[str]) -> int:
    crlf = "--crlf" in argv
    final = "--final" in argv
    args = [a for a in argv if a not in ("--crlf", "--final")]
    path = Path(args[0] if args else "docs/submission.md")
    if not path.is_file():
        print(f"check_form: no file {path}", file=sys.stderr)
        return 2
    whole = path.read_text(encoding="utf-8")
    found = fields(whole)
    if not found:
        print(f"check_form: no field headings like '## Prototype Brief (max 1024 characters)' in {path}", file=sys.stderr)
        return 2
    bad = 0
    for name, limit, body in found:
        open_keys = KEY.findall(body)
        # count an unfilled key at a typical width instead of its long name
        counted = KEY.sub(lambda m: "x" * WIDTH.get(m.group(1), 6), body)
        n_lf = utf16(counted)
        n_crlf = n_lf + counted.count("\n")
        n = n_crlf if crlf else n_lf
        note = f" (provisional: {len(open_keys)} number(s) not filled yet)" if open_keys else ""
        if not body:
            print(f"FAIL {name}: empty (limit {limit:,})")
            bad += 1
        elif n > limit:
            print(f"FAIL {name}: {n:,} of {limit:,} characters, {n - limit:,} over{note}")
            bad += 1
        else:
            extra = "" if crlf else f"; {n_crlf:,} if line breaks count as 2" + ("" if n_crlf <= limit else ", which is OVER")
            print(f"PASS {name}: {n:,} of {limit:,} characters{extra}{note}")
    texts = {str(path): COMMENT.sub("", whole)}
    readme = path.resolve().parent.parent / "README.md"
    if readme.is_file():
        texts["README.md"] = COMMENT.sub("", readme.read_text(encoding="utf-8"))
    for name, text in texts.items():
        left = sorted(set(re.findall(r"\{\{[^}]*\}\}", text)))
        if left and final:
            print(f"FAIL {name}: placeholders left: {', '.join(left)}")
            bad += 1
        elif left:
            print(f"note {name}: placeholders left ({', '.join(left)}); fine for now, check_form.py --final fails on them")
        elif final:
            print(f"PASS {name}: no placeholder left")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
