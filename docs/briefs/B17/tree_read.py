#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy==2.5.5"]
# ///
"""B17's scratch read (read-only): how the first tree of demand:sanitation sorts the history it was trained on.

    uv run docs/briefs/B17/tree_read.py                 print the figures behind appendix B
    uv run docs/briefs/B17/tree_read.py --json OUT      also write them as JSON (the mock's data)

What it does, and nothing else:
  1. rebuilds the simulated half year with the repo's own model/sim.py and the model's rows with model/features.py,
     exactly as model/export.py's train_live builds them (all 180 days, one row per place x time slot x day);
  2. passes Sanitation's 60,480 rows down tree 0 of demand:sanitation in web/content/model/bundle.json, with the same
     rule web/server/model/gbm.ts uses (left when x <= t), and counts, at every node, the rows there and the reports
     they got;
  3. passes tonight's row (loop.figs.json, summit.reports[0].row) down the same tree, and down all 199 trees in order,
     so the forecast after 1, 2, ... 199 trees is known.

It trains nothing and writes nothing in the repo. Its parity lines must all say "pass": the simulator's report count,
the leaves adding up to every row, tonight's path equal to the one loop.figs.json already holds, and the 199-tree sum
equal to the site's own forecast for the cell before and after the report.
"""
from __future__ import annotations

import json
import math
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "model"))

import numpy as np  # noqa: E402

from common import AIDX, N_DAYS, P, S  # noqa: E402
from features import counts, demand_features  # noqa: E402
from sim import simulate  # noqa: E402

AGENT = "sanitation"
MODEL = f"demand:{AGENT}"


def main() -> int:
    out_json = sys.argv[sys.argv.index("--json") + 1] if "--json" in sys.argv else None
    bundle = json.loads((ROOT / "web/content/model/bundle.json").read_text())
    figs = json.loads((ROOT / "web/content/story/loop.figs.json").read_text())
    numbers = json.loads((ROOT / "web/content/numbers.json").read_text())
    m = next(x for x in bundle["models"] if x["id"] == MODEL)
    feats = m["features"]
    t0 = m["trees"][0]

    # 1. the rows the live model was trained on
    sim = simulate()
    C, _ = counts(sim)
    X0 = demand_features(sim, 0)
    a = AIDX[AGENT]
    X = X0[a, :N_DAYS].reshape(-1, X0.shape[-1]).astype(np.float64)
    y = C[a, :N_DAYS].reshape(-1).astype(np.float64)
    rows = len(y)
    ok = True

    def parity(name: str, good: bool, detail: str) -> None:
        nonlocal ok
        ok = ok and good
        print(f"  parity {'pass' if good else 'FAIL'}: {name}: {detail}")

    print(f"history: {N_DAYS} days x {P} places x {S} time slots = {rows} rows for {AGENT}; {int(y.sum())} reports; "
          f"{y.mean():.4f} a row; {100 * (y > 0).mean():.1f}% of rows have a report")
    stored_n = int(str(numbers["MODEL_REPORTS_N"]).replace(",", ""))
    parity("the simulator", stored_n == int(sim["n_reports"]), f"{int(sim['n_reports'])} reports rebuilt, numbers.json MODEL_REPORTS_N {stored_n}")
    parity("rows", rows == N_DAYS * P * S, f"{rows} = {N_DAYS} x {P} x {S}")

    # 2. the history, down tree 0
    f, th, left, right, v = t0["f"], t0["t"], t0["l"], t0["r"], t0["v"]
    at = {0: np.arange(rows)}
    nodes: dict[int, dict] = {}

    def walk(i: int, depth: int) -> None:
        r = at[i]
        nd = {"id": i, "depth": depth, "n": int(len(r)), "mean": float(y[r].mean()), "reports": int(y[r].sum())}
        if f[i] < 0:
            nd["leaf"] = True
            nd["raw"] = float(v[i])
        else:
            go = X[r, f[i]] <= th[i]
            at[left[i]], at[right[i]] = r[go], r[~go]
            nd.update(feat=feats[f[i]], th=float(th[i]), no=int(left[i]), yes=int(right[i]))
        nodes[i] = nd
        if f[i] >= 0:
            walk(left[i], depth + 1)
            walk(right[i], depth + 1)

    walk(0, 0)
    leaves = [n for n in nodes.values() if n.get("leaf")]
    inner = [n for n in nodes.values() if not n.get("leaf")]
    parity("the leaves hold every row", sum(n["n"] for n in leaves) == rows, f"{sum(n['n'] for n in leaves)} of {rows}")
    print(f"tree 0: {len(inner)} questions, {len(leaves)} groups; a group's reports a row run from "
          f"{min(n['mean'] for n in leaves):.4f} to {max(n['mean'] for n in leaves):.4f}")

    def show(i: int, pad: str = "") -> None:
        n = nodes[i]
        if n.get("leaf"):
            print(f"{pad}group {i}: {n['n']} rows, {n['mean']:.4f} reports a row ({n['reports']} reports)")
        else:
            print(f"{pad}question {i}: {n['feat']} > {n['th']:g}?   {n['n']} rows, {n['mean']:.4f} a row")
            show(n["no"], pad + "  no:  ")
            show(n["yes"], pad + "  yes: ")

    show(0)

    # 3. tonight's row, down tree 0 and then down all the trees
    rep = figs["summit"]["reports"][0]
    by_key = {r["key"]: r for r in rep["row"]}
    after = [float(by_key[k]["x"]) for k in feats]
    before = [float(by_key[k]["before"]) for k in feats]
    print("tonight, after the report: ", ", ".join(f"{k}={x:g}" for k, x in zip(feats, after)))
    print("tonight, before the report:", ", ".join(f"{k}={x:g}" for k, x in zip(feats, before)))
    path = []
    i = 0
    while f[i] >= 0:
        yes = after[f[i]] > th[i]
        nxt = right[i] if yes else left[i]
        path.append({"node": i, "feat": feats[f[i]], "th": float(th[i]), "x": after[f[i]], "yes": bool(yes), "n_after": nodes[nxt]["n"]})
        i = nxt
    path.append({"leaf": i, "n": nodes[i]["n"], "mean": nodes[i]["mean"]})
    for p in path[:-1]:
        print(f"  question {p['node']}: {p['feat']} = {p['x']:g}, more than {math.floor(p['th'])}? {'yes' if p['yes'] else 'no'}"
              f"  -> {p['n_after']} past rows gave the same answers so far")
    print(f"  lands in group {path[-1]['leaf']}: {path[-1]['n']} past rows like tonight")
    held = [s["node"] for s in figs["tree"]["path"]["steps"]]
    parity("tonight's path", held == [p["node"] for p in path[:-1]] and figs["tree"]["path"]["leaf"]["node"] == path[-1]["leaf"],
           f"{[p['node'] for p in path[:-1]]} -> {path[-1]['leaf']}; loop.figs.json holds {held} -> {figs['tree']['path']['leaf']['node']}")

    def adds(x: list[float]) -> list[float]:
        raw, out = float(m["base"]), []
        for t in m["trees"]:
            j = 0
            while t["f"][j] >= 0:
                j = t["l"][j] if x[t["f"][j]] <= t["t"][j] else t["r"][j]
            raw += t["v"][j]
            out.append(math.exp(raw))
        return out

    up, up_before = adds(after), adds(before)
    cell = figs["round4"]["bins"]["cell"]["expected"]
    print("the forecast as the trees add up (after the report):", ", ".join(f"{k}: {up[k - 1]:.4f}" for k in (1, 25, 50, 100, 150, len(up))))
    parity("199 trees, after the report", abs(up[-1] - cell["after"]) < 1e-9, f"{up[-1]:.6f} against the site's {cell['after']:.6f}")
    parity("199 trees, before the report", abs(up_before[-1] - cell["before"]) < 1e-9, f"{up_before[-1]:.6f} against the site's {cell['before']:.6f}")
    print(f"trees {len(m['trees'])}; questions in all {sum(sum(1 for q in t['f'] if q >= 0) for t in m['trees'])}")

    if out_json:
        Path(out_json).write_text(json.dumps({"total": rows, "reports": int(y.sum()), "nodes": {str(k): n for k, n in nodes.items()},
                                              "path": path, "stair": up, "stair_before": up_before}))
        print("wrote", out_json)
    print("ALL PARITY LINES PASS" if ok else "A PARITY LINE FAILED: do not use these figures")
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
