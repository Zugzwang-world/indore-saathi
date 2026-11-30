#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Write README.md and docs/submission.md from their templates, with every number read from one source.

    uv run scripts/deck/fill.py              # both files
    uv run scripts/deck/fill.py --strict     # exit 1 while any {{ is left in an output (use before submitting)

Sources (edit these, never the outputs):
    docs/deck/readme.md.tpl   ->  README.md
    docs/deck/form.md.tpl     ->  docs/submission.md

Values, later files winning:
    web/content/numbers.json   flat {"KEY": "value"}, written only by `uv run scripts/bench/run.py` (and the counts it reads
                               from the seeds): the measured numbers, with the "N of M" counts behind every percentage
    docs/deck/facts.json       plain facts the founder fills: TEAM_LEADER, VIDEO_URL, WHATSAPP_CLIP (set it to "yes" once the
                               founder's clip of WhatsApp on his phone is in the video; absent until then) and the challenge's
                               words (CHALLENGE_TEXT, kept for when the organisers' exact text is confirmed: while
                               CHALLENGE_TEXT_IS_PARAPHRASE is "yes" the text appears nowhere, and the README states the fit in our
                               own words; remove that flag and the README quotes the text)

Derived values (B10): MODEL_DAY{1,7,30,60,90}_HITS_GAIN_PCT (the model's top-20 hits against the best baseline's, in percent, from
the _HITS_N keys) and REPLAY_PLACING_GAIN_H, REPLAY_LEARNED_GAIN_H, REPLAY_TOTAL_GAIN_H and REPLAY_TOTAL_GAIN_PCT (the chief's replay: how
much of the time saved comes from placing crews ahead, and how much from what the model learned) are worked out here from
numbers.json, never typed. The keys of the model (MODEL_*, REPLAY_*, written by `uv run model/run.py all`) and of the hard set (HARD_*)
need no entry in KNOWN: any key with those prefixes is accepted when numbers.json or facts.json has it, and is a typo when not.

A key with no value, or an empty one, stays as {{KEY}} in the output and is listed, so a number is never typed by hand: when the
benchmark has run, run this again. A key the templates use that is not in KNOWN is a typo and stops the run. The deck reads the
same two files (scripts/deck/build_deck.py), and so does the video (scripts/video/video_kit.py).

Placeholders never reach an artefact meant for submission. Without --strict a {{KEY}} with no value is left in place and listed
(only the form's "Demo video link" keeps {{VIDEO_URL}}, until the video is uploaded, which comes after these files exist); with
--strict the run exits 1 while any {{ remains in README.md or docs/submission.md. scripts/deck/check_form.py --final does the same
for the form, and scripts/deck/build_deck.py --strict for the deck.

HTML comments in a template are notes for the editor: they are stripped from the outputs, so a reader (or an automated scorer) of
README.md and docs/submission.md never sees them.

Conditional blocks: text between {{#KEY}} and {{/KEY}} stays only when KEY has a value, and is dropped, markers and all, when it
has none; {{^KEY}} ... {{/KEY}} is the opposite: the text stays only when KEY has no value. A marker on a line of its own takes
its line break with it. Blocks may be nested. The honest words use them:

    {{#REAL_N}}
    Real voices: {{REAL_N}} notes, {{REAL_SORT_ACCURACY_PCT}} percent sorted right.
    {{/REAL_N}}

The REAL_* keys are the real-voice set (the builder's own voice notes, run apart from the 30 synthetic ones and never pooled with
them): when the benchmark writes them to web/content/numbers.json, the lines appear on the next run; until then they are not in the
output. Keys inside a dropped block are not listed as missing. The typo guard still reads every marker and every key, dropped or
not, and an unclosed or unmatched marker stops the run.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

KEY = re.compile(r"\{\{([A-Za-z0-9_]+)\}\}")
MARK = re.compile(r"\{\{[#^/]([A-Za-z0-9_]+)\}\}")
BLOCK = re.compile(r"\{\{([#^])([A-Za-z0-9_]+)\}\}(\n?)(.*?)\{\{/\2\}\}(\n?)", re.S)
COMMENT = re.compile(r"<!--.*?-->\n?", re.S)
KNOWN = {
    # numbers.json (the benchmark, DECISIONS 28)
    "BENCH_DATE", "BENCH_N", "TIME_TO_PIN_MEDIAN_S", "TIME_TO_PIN_P90_S", "TIME_TO_FIRST_AUDIO_MEDIAN_S",
    "TIME_TO_FIRST_AUDIO_P90_S", "SORT_ACCURACY_PCT", "PLACE_ACCURACY_PCT", "MERGE_ACCURACY_PCT", "PUBLISH_CHECK_PCT",
    "HINDI_NOTES_N", "PLACES_N", "SEED_REPORTS_N", "LAST_EVENT_REPORTS_N", "FOOD_COURT_GARBAGE_AFTER_22_N",
    "COST_PER_REPORT_USD", "ENGLISH_NOTES_N", "HINGLISH_NOTES_N", "BENCH_MODE", "CITY_SEED_REPORTS_N",
    # numbers.json, the "N of M" behind each percentage (written by the benchmark; `scripts/bench/run.py --recount` fills them)
    "SORT_RIGHT_N", "SORT_N", "PLACE_RIGHT_N", "PLACE_N", "MERGE_RIGHT_N", "MERGE_N", "PUBLISH_RIGHT_N", "PUBLISH_N",
    # numbers.json, derived by scripts/deck/cost.py from COST_PER_REPORT_USD (rerun it after every benchmark)
    "COST_VOLUME_REPORTS_PER_MONTH", "COST_MONTHLY_USD", "COST_MONTHLY_INR", "COST_USD_INR_RATE", "COST_USD_INR_RATE_DATE",
    # numbers.json, the real-voice set (optional: absent until the founder records notes; written by the benchmark's real run)
    "REAL_N", "REAL_SORT_ACCURACY_PCT", "REAL_PLACE_ACCURACY_PCT", "REAL_TIME_TO_PIN_MEDIAN_S",
    "REAL_TIME_TO_FIRST_AUDIO_MEDIAN_S",
    # facts.json
    "TEAM_LEADER", "VIDEO_URL", "CHALLENGE_TEXT", "CHALLENGE_TEXT_IS_PARAPHRASE", "WHATSAPP_CLIP",
    # facts.json (B10): the model's range across seven simulated worlds (from `uv run model/run.py seeds`, quoted in model/NOTES.md);
    # gate F's counts; the B10 gate's reports and result, filled by the lead after the gate; the CI badge, only if CI is kept
    "MODEL_WORLDS_N", "MODEL_WORLDS_GAIN_LOW_PCT", "MODEL_WORLDS_GAIN_HIGH_PCT", "MODEL_WORLDS_DEV_LOW_PCT",
    "MODEL_WORLDS_DEV_HIGH_PCT", "MODEL_WORLDS_OTHER_N", "MODEL_WORLDS_MISSED_LOWER_N",
    "GATE_F_DATE", "GATE_F_LINES_N", "GATE_F_PASS_N", "GATE_C_RESULT", "GATE_C_PREVIEW", "GATE_C_PROD", "CI_BADGE",
    # derived below, from numbers.json
    "REPLAY_PLACING_GAIN_H", "REPLAY_LEARNED_GAIN_H", "REPLAY_TOTAL_GAIN_H", "REPLAY_TOTAL_GAIN_PCT",
}  # fmt: skip
PREFIXED = re.compile(r"^(MODEL|REPLAY|HARD)_[A-Z0-9_]+$")  # the model's and the hard set's keys: known when a values file has them
JOBS = [("docs/deck/readme.md.tpl", "README.md"), ("docs/deck/form.md.tpl", "docs/submission.md")]


def resolve_blocks(text: str, values: dict[str, str]) -> str:
    """Keep the inside of {{#KEY}}...{{/KEY}} when KEY has a value (resolving blocks nested in it), drop it when not;
    {{^KEY}}...{{/KEY}} is the other way round.

    Markers on lines of their own take their line breaks with them; inline markers leave the surrounding text as it was."""
    dropped = False

    def one(m: re.Match) -> str:
        nonlocal dropped
        sigil, key, nl_open, inner, nl_close = m.groups()
        own = nl_open == "\n" and inner.endswith("\n")
        if (values.get(key, "") == "") == (sigil == "#"):
            dropped = True
            return "" if own else nl_open + nl_close
        inner = resolve_blocks(inner, values)
        return inner if own else nl_open + inner + nl_close

    out = BLOCK.sub(one, text)
    return re.sub(r"\n{3,}", "\n\n", out) if dropped else out


def derive(values: dict[str, str]) -> None:
    """Work out the keys that are arithmetic on measured ones, so no sentence needs a number typed by hand."""

    def num(k: str) -> float | None:
        try:
            return float(values[k].replace(",", ""))
        except (KeyError, ValueError):
            return None

    for c in (1, 7, 30, 60, 90):
        hits, base = num(f"MODEL_DAY{c}_HITS_N"), num(f"MODEL_DAY{c}_BASELINE_HITS_N")
        if hits is not None and base:
            values[f"MODEL_DAY{c}_HITS_GAIN_PCT"] = str(round((hits / base - 1) * 100))
    fcfs, day1, day90 = num("REPLAY_DAY90_FCFS_TTF_H"), num("REPLAY_DAY1_CHIEF_TTF_H"), num("REPLAY_DAY90_CHIEF_TTF_H")
    if fcfs is not None and day1 is not None and day90 is not None:
        values["REPLAY_PLACING_GAIN_H"] = f"{fcfs - day1:.2f}"
        values["REPLAY_LEARNED_GAIN_H"] = f"{day1 - day90:.2f}"
        values["REPLAY_TOTAL_GAIN_H"] = f"{fcfs - day90:.2f}"
        values["REPLAY_TOTAL_GAIN_PCT"] = str(round((fcfs - day90) / fcfs * 100))
    # the range quoted from model/NOTES.md must still contain the released world's own gain
    gain, high = num("MODEL_DAY90_HITS_GAIN_PCT"), num("MODEL_WORLDS_GAIN_HIGH_PCT")
    if gain is not None and high is not None and gain != high:
        print(f"fill: warning: day 90's gain is {gain:g} percent but MODEL_WORLDS_GAIN_HIGH_PCT is {high:g}; update facts.json from model/NOTES.md")


def check_text(src: str, text: str, values: dict[str, str] | None = None) -> None:
    """The typo guard: every key and every block marker must be known, and the markers must pair up."""
    values = values or {}
    unknown = sorted({k for k in KEY.findall(text) + MARK.findall(text)
                      if k not in KNOWN and not (PREFIXED.match(k) and k in values)})
    if unknown:
        sys.exit(f"fill: {src} uses keys that are not in KNOWN (typo?): {', '.join(unknown)}")
    peeled = text  # take the pairs off from the inside out; what is left is a stray marker
    while (nxt := BLOCK.sub(lambda m: m.group(4), peeled)) != peeled:
        peeled = nxt
    if MARK.search(peeled):
        sys.exit(f"fill: {src} has a block marker without its pair: {', '.join(sorted(set(MARK.findall(peeled))))}")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--root", default=".", help="the repo root (default: the current folder)")
    ap.add_argument("--numbers", action="append", help="{KEY: value} json, repeatable, later files win "
                    "(default web/content/numbers.json then docs/deck/facts.json)")  # fmt: skip
    ap.add_argument("--strict", action="store_true", help="exit 1 while any {{ is left in an output")
    a = ap.parse_args()
    root = Path(a.root)
    paths = [Path(p) for p in a.numbers] if a.numbers else [root / "web/content/numbers.json", root / "docs/deck/facts.json"]
    values: dict[str, str] = {}
    for p in paths:
        if p.is_file():
            values.update({k: str(v) for k, v in json.loads(p.read_text(encoding="utf-8")).items()})
        elif a.numbers:
            sys.exit(f"fill: {p} not found")
    derive(values)
    missing: set[str] = set()
    braces: list[str] = []
    for src, dst in JOBS:
        text = COMMENT.sub("", (root / src).read_text(encoding="utf-8"))  # the editor's notes stay in the template only
        text = re.sub(r"\n{3,}", "\n\n", text)
        check_text(src, text, values)
        text = resolve_blocks(text, values)

        def sub(m: re.Match) -> str:
            v = values.get(m.group(1), "")
            if v == "":
                missing.add(m.group(1))
                return m.group(0)
            return v

        out = KEY.sub(sub, text)
        (root / dst).write_text(out, encoding="utf-8")
        left = len(KEY.findall(out))
        if "{{" in out:
            braces.append(dst)
        print(f"fill: {dst} written from {src} ({len(KEY.findall(text)) - left} numbers filled, {left} left as placeholders)")
    if missing:
        print(f"fill: no value yet for: {', '.join(sorted(missing))}")
    if braces and a.strict:
        print(f"fill: --strict: {{{{ is still in {', '.join(braces)}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
