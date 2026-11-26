#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Write README.md and docs/submission.md from their templates, with every number read from one source.

    uv run scripts/deck/fill.py              # both files
    uv run scripts/deck/fill.py --strict     # exit 1 if any {{KEY}} is still without a value (use before submitting)

Sources (edit these, never the outputs):
    docs/deck/readme.md.tpl   ->  README.md
    docs/deck/form.md.tpl     ->  docs/submission.md

Values, later files winning:
    web/content/numbers.json   flat {"KEY": "value"}, written only by `uv run scripts/bench/run.py` (and the counts it reads
                               from the seeds): the measured numbers
    docs/deck/facts.json       plain facts the founder fills: TEAM_LEADER, VIDEO_URL

A key with no value, or an empty one, stays as {{KEY}} in the output and is listed, so a number is never typed by hand: when the
benchmark has run, run this again. A key the templates use that is not in KNOWN is a typo and stops the run. The deck reads the
same two files (scripts/deck/build_deck.py), and so does the video (scripts/video/video_kit.py).
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

KEY = re.compile(r"\{\{([A-Za-z0-9_]+)\}\}")
KNOWN = {
    # numbers.json (the benchmark, DECISIONS 28)
    "BENCH_DATE", "BENCH_N", "TIME_TO_PIN_MEDIAN_S", "TIME_TO_PIN_P90_S", "TIME_TO_FIRST_AUDIO_MEDIAN_S",
    "TIME_TO_FIRST_AUDIO_P90_S", "SORT_ACCURACY_PCT", "PLACE_ACCURACY_PCT", "MERGE_ACCURACY_PCT", "PUBLISH_CHECK_PCT",
    "HINDI_NOTES_N", "PLACES_N", "SEED_REPORTS_N", "LAST_EVENT_REPORTS_N", "FOOD_COURT_GARBAGE_AFTER_22_N",
    "COST_PER_REPORT_USD",
    # facts.json
    "TEAM_LEADER", "VIDEO_URL",
}  # fmt: skip
JOBS = [("docs/deck/readme.md.tpl", "README.md"), ("docs/deck/form.md.tpl", "docs/submission.md")]


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--root", default=".", help="the repo root (default: the current folder)")
    ap.add_argument("--numbers", action="append", help="{KEY: value} json, repeatable, later files win "
                    "(default web/content/numbers.json then docs/deck/facts.json)")  # fmt: skip
    ap.add_argument("--strict", action="store_true", help="exit 1 if any key is left without a value")
    a = ap.parse_args()
    root = Path(a.root)
    paths = [Path(p) for p in a.numbers] if a.numbers else [root / "web/content/numbers.json", root / "docs/deck/facts.json"]
    values: dict[str, str] = {}
    for p in paths:
        if p.is_file():
            values.update({k: str(v) for k, v in json.loads(p.read_text(encoding="utf-8")).items()})
        elif a.numbers:
            sys.exit(f"fill: {p} not found")
    missing: set[str] = set()
    for src, dst in JOBS:
        text = (root / src).read_text(encoding="utf-8")
        unknown = sorted({k for k in KEY.findall(text) if k not in KNOWN})
        if unknown:
            sys.exit(f"fill: {src} uses keys that are not in KNOWN (typo?): {', '.join(unknown)}")

        def sub(m: re.Match) -> str:
            v = values.get(m.group(1), "")
            if v == "":
                missing.add(m.group(1))
                return m.group(0)
            return v

        out = KEY.sub(sub, text)
        (root / dst).write_text(out, encoding="utf-8")
        left = len(KEY.findall(out))
        print(f"fill: {dst} written from {src} ({len(KEY.findall(text)) - left} numbers filled, {left} left as placeholders)")
    if missing:
        print(f"fill: no value yet for: {', '.join(sorted(missing))}")
        if a.strict:
            sys.exit(1)


if __name__ == "__main__":
    main()
