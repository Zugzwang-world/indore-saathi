#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Work out the estimated implementation cost from the measured cost per report, with no arithmetic by hand.

    uv run scripts/deck/cost.py                 # read COST_PER_REPORT_USD, write the derived keys into web/content/numbers.json
    uv run scripts/deck/cost.py --check         # print what it would write, change nothing

Reads, from web/content/numbers.json (written by `uv run scripts/bench/run.py`): COST_PER_REPORT_USD.
Reads, from docs/deck/cost_inputs.json: the assumed volume (reports a month: an assumption, not a measurement) and the
USD to INR rate with its date and source (looked up on the web, 27 Nov 2026).
Writes back into web/content/numbers.json, next to the benchmark's keys (every other key is kept as it was):

    COST_VOLUME_REPORTS_PER_MONTH   "100,000"   the assumed volume
    COST_MONTHLY_USD                "990"       volume x cost per report, to the nearest dollar
    COST_MONTHLY_INR                "91,600"    that figure x the rate, to the nearest 100 rupees, Indian digit grouping
    COST_USD_INR_RATE               "92.4799"   the rate used
    COST_USD_INR_RATE_DATE          "26 Nov 2026"
    COST_USD_INR_RATE_STAGE         "92.7024"   B18: the stage's rate (chapter 6 only), passed through
    COST_USD_INR_RATE_STAGE_DATE    "13 Dec 2026"

The benchmark rewrites numbers.json from scratch, so these keys vanish each time it runs: run this again after it (then
fill.py, then the deck build). The deck, README and form read the keys; nothing here is typed into them by hand.
"""

from __future__ import annotations

import argparse
import json
import sys
from decimal import ROUND_HALF_UP, Decimal
from pathlib import Path


def indian_grouping(n: int) -> str:
    s = str(abs(n))
    if len(s) > 3:
        head, tail = s[:-3], s[-3:]
        parts = []
        while len(head) > 2:
            parts.insert(0, head[-2:])
            head = head[:-2]
        if head:
            parts.insert(0, head)
        s = ",".join(parts + [tail])
    return ("-" if n < 0 else "") + s


def rounded(x: Decimal, step: int) -> int:
    return int((x / step).quantize(Decimal(1), rounding=ROUND_HALF_UP)) * step


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--root", default=".")
    ap.add_argument("--numbers", default="web/content/numbers.json")
    ap.add_argument("--inputs", default="docs/deck/cost_inputs.json")
    ap.add_argument("--check", action="store_true")
    a = ap.parse_args()
    root = Path(a.root)
    num_path, in_path = root / a.numbers, root / a.inputs
    numbers = json.loads(num_path.read_text(encoding="utf-8")) if num_path.is_file() else {}
    inputs = json.loads(in_path.read_text(encoding="utf-8"))
    per = str(numbers.get("COST_PER_REPORT_USD", "")).strip()
    if not per:
        sys.exit(f"cost: {num_path} has no COST_PER_REPORT_USD yet: run `uv run scripts/bench/run.py` first")
    vol = Decimal(str(inputs["COST_VOLUME_REPORTS_PER_MONTH"]))
    rate = Decimal(str(inputs["COST_USD_INR_RATE"]))
    usd = vol * Decimal(per)
    inr = usd * rate
    derived = {
        "COST_VOLUME_REPORTS_PER_MONTH": f"{int(vol):,}",
        "COST_MONTHLY_USD": f"{rounded(usd, 1):,}",
        "COST_MONTHLY_INR": indian_grouping(rounded(inr, 100)),
        "COST_USD_INR_RATE": str(inputs["COST_USD_INR_RATE"]),
        "COST_USD_INR_RATE_DATE": str(inputs["COST_USD_INR_RATE_DATE"]),
    }
    # B18 (C107): the stage's own dated rate, passed through as it is (chapter 6's economics screen only; the source line
    # stays in cost_inputs.json and never reaches numbers.json or the screen). The keys above do not change with it.
    for k in ("COST_USD_INR_RATE_STAGE", "COST_USD_INR_RATE_STAGE_DATE"):
        if k in inputs:
            derived[k] = str(inputs[k])
    print(f"cost: {per} USD per report x {derived['COST_VOLUME_REPORTS_PER_MONTH']} reports a month = {usd:.2f} USD "
          f"-> {derived['COST_MONTHLY_USD']} USD, {derived['COST_MONTHLY_INR']} INR at {derived['COST_USD_INR_RATE']} "
          f"({derived['COST_USD_INR_RATE_DATE']})")  # fmt: skip
    if a.check:
        return
    numbers.update(derived)
    num_path.write_text(json.dumps(numbers, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"cost: wrote {len(derived)} keys into {num_path}")


if __name__ == "__main__":
    main()
