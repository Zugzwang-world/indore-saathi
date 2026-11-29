#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["lightgbm==4.7.0", "numpy==2.5.5", "scikit-learn==1.9.1", "anthropic==2.14.0"]
# ///
"""Indore Saathi's learning model (B9): simulated history, a real model, trained and validated for real.

    uv run model/run.py all            sim -> features -> train -> evaluate -> replay -> export -> numbers (no spend)
    uv run model/run.py decisions      Opus 5.5 writes the playbooks and the Rang Panchami answers (own ledger, 8 USD cap)
    uv run model/run.py decisions --template    the same file from plain templates (no spend)
    uv run model/run.py numbers        MODEL_* and REPLAY_* keys into web/content/numbers.json
    uv run model/run.py check          the Python number check against the real check.ts, and the tree parity
    uv run model/run.py seeds          the same validation on other simulated worlds (seeds 1 to 6): is the result robust?
    uv run model/run.py sim            only the simulated history (summary)

SIMULATED. It proves the method, not the city's numbers. Never "trained on citizens' data".
"""
from __future__ import annotations

import json
import pickle
import subprocess
import sys
import time
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))

from common import (A, AGENTS, CHECKPOINTS, EXPORT, N_DAYS, ROOT, WORK, jdump)  # noqa: E402


def stage_all() -> None:
    import evaluate as E
    import export as X
    import numkeys as NUM
    import replay as R
    from features import demand_features
    from sim import simulate

    t0 = time.time()

    def lap(msg: str) -> None:
        print(f"[{time.time() - t0:6.1f}s] {msg}", flush=True)

    sim = simulate()
    lap(f"sim: {sim['n_reports']} reports, {sim['n_issues']} issues over {N_DAYS} days")
    C = E.counts_tensor(sim)
    X0 = demand_features(sim, 0)
    curve = {}
    for c in CHECKPOINTS:
        curve[c] = E.run_checkpoint(sim, C, c, {})
        pm, pb = curve[c]["pooled"], curve[c]["pooled_base"]
        lap(f"curve day {c}: MAE {pm['mae']:.5f} (skill {curve[c]['skill']:.1f}%), hits {pm['hits']}/{pm['of']} vs "
            + ", ".join(f"{b} {pb[b]['hits']}" for b in pb) + f"; ttf {curve[c]['ttf']['mae']:.2f}h vs {curve[c]['ttf']['baseline_mae']:.2f}h")
    backtest = E.run_backtest(sim, C, X0)
    lap(f"backtest: {backtest['model']['hits']}/{backtest['model']['of']} hits, skill {backtest['skill']:.1f}%")
    doubt = E.run_doubt(sim, X0)
    lap(f"doubt: AUC {doubt['auc']:.3f} on {doubt['n']} test rows, false share {100 * doubt['false_share']:.1f}%")
    cache: dict = {}
    replay = {}
    for c in CHECKPOINTS:
        replay[c] = R.replay_checkpoint(sim, C, curve[c]["pred"], c, cache)
        ch, fc = replay[c]["chief"], replay[c]["fcfs"]
        lap(f"replay day {c}: chief {ch['avg_ttf_h']:.2f}h vs FCFS {fc['avg_ttf_h']:.2f}h, missed {ch['hotspots_missed']} vs {fc['hotspots_missed']} of {ch['hotspots']}")
    live = X.train_live(sim, C, X0)
    lap("live models trained on all 180 days")
    info = X.write_all(sim, curve, backtest, replay, doubt, live, X0)
    lap(f"export written; worst relative parity error {info['parity_worst_rel_err']:.2e}")
    NUM.write()
    lap("numbers written")
    WORK.mkdir(parents=True, exist_ok=True)
    slim = {c: {k: v for k, v in r.items()} for c, r in curve.items()}
    with open(WORK / "state.pkl", "wb") as f:
        pickle.dump({"sim": sim, "curve": slim, "replay": {c: {"chief": {k: v for k, v in r["chief"].items() if k != "res"},
                                                                   "fcfs": {k: v for k, v in r["fcfs"].items() if k != "res"}}
                                                       for c, r in replay.items()}}, f)


def stage_decisions(template: bool) -> None:
    import write_decisions as W
    p = WORK / "state.pkl"
    if not p.exists():
        stage_all()
    st = pickle.load(open(p, "rb"))
    ev = json.loads((EXPORT / "eval.json").read_text())
    only = [a for a in sys.argv[2:] if not a.startswith("--")]
    for a in sys.argv[2:]:
        if a.startswith("--playbook-effort="):
            W.PLAYBOOK_EFFORT = a.split("=", 1)[1]
    out = W.run(st["sim"], st["curve"], st["replay"], ev, mode="template" if template else "opus", only=only or None)
    n_t = sum(1 for d in out["playbooks"] if d["model"] == "template") + sum(1 for k in ("day1", "day90") if k in out["chief"] and out["chief"][k]["model"] == "template")
    print(f"decisions: {len(out['playbooks'])} playbooks, {len(out['chief']) - 1} chief answers, {n_t} from templates; ledger total {W.ledger_total():.3f} USD")


def stage_check() -> None:
    import numcheck
    cases = numcheck.CASES
    py = []
    for text, sources in cases:
        py.append(numcheck.check_numbers(text, numcheck.allowed_runs(sources)))
    js = json.loads(subprocess.run(["node", str(ROOT / "scripts/model/check_numbers.mjs"), json.dumps(cases, ensure_ascii=False)],
                                   capture_output=True, text=True, check=True).stdout)
    agree = True
    for (text, sources), a, b in zip(cases, py, js):
        same = a == b
        agree &= same
        print(("agree " if same else "DIFFER"), json.dumps(text, ensure_ascii=False), "->", "ok" if a["ok"] else f"fail {a['bad_numbers']} {a['number_words']}")
    print("python port and check.ts agree on all", len(cases), "cases" if agree else "cases: NOT")
    if not agree:
        sys.exit(1)
    # the exported trees against the booster's predictions
    import export as X
    b = json.loads((EXPORT / "bundle.json").read_text())
    pj = json.loads((EXPORT / "parity.json").read_text())
    print("worst relative parity error", f"{X.check_parity(b, pj):.2e}", "(must be under 1e-6)")
    st = json.loads((EXPORT / "state.json").read_text())
    viol, checks = X.monotone_violations(b, st)
    print(f"monotone check: {viol} violations in {checks} checks (must be 0)")
    if viol:
        sys.exit(1)


def stage_seeds() -> None:
    """The headline checks on six other simulated worlds. Not part of the export; it answers "is the result luck?".
    The released data is always seed 2036 (nothing here picks a seed)."""
    import evaluate as E
    import replay as R
    from sim import simulate
    rows = []
    for seed in range(1, 7):
        sim = simulate(seed)
        C = E.counts_tensor(sim)
        per, bg = R.window_issues(sim)
        fc = R.run_policy(sim, C, None, per, bg)
        row = {"seed": seed, "reports": sim["n_reports"]}
        for c in (1, 30, 90):
            r = E.run_checkpoint(sim, C, c, {})
            bb = r["pooled_base"]
            best_dev = min(v["poisson_dev"] for v in bb.values())
            ch = R.run_policy(sim, C, r["pred"], per, bg)
            row[str(c)] = {"hits": r["pooled"]["hits"], "best_baseline_hits": max(v["hits"] for v in bb.values()),
                           "mae_skill": round(r["skill"], 1), "dev_skill": round(100 * (1 - r["pooled"]["poisson_dev"] / best_dev), 1),
                           "ttf": [round(r["ttf"]["mae"], 2), round(r["ttf"]["baseline_mae"], 2)],
                           "chief_ttf": round(ch["avg_ttf_h"], 2), "fcfs_ttf": round(fc["avg_ttf_h"], 2),
                           "missed": [ch["hotspots_missed"], fc["hotspots_missed"]]}
        rows.append(row)
        print(json.dumps(row), flush=True)
    WORK.mkdir(parents=True, exist_ok=True)
    (WORK / "seeds.json").write_text(json.dumps(rows, indent=1))
    for c in ("1", "30", "90"):
        wins = sum(1 for r_ in rows if r_[c]["hits"] > r_[c]["best_baseline_hits"])
        print(f"day {c}: the model out-hits the best baseline in {wins} of {len(rows)} worlds")


def main() -> None:
    cmd = sys.argv[1] if len(sys.argv) > 1 else "all"
    if cmd == "all":
        stage_all()
    elif cmd == "decisions":
        stage_decisions("--template" in sys.argv)
    elif cmd == "numbers":
        import numkeys as NUM
        out = NUM.write()
        print(len(out), "MODEL_*/REPLAY_* keys written")
    elif cmd == "check":
        stage_check()
    elif cmd == "seeds":
        stage_seeds()
    elif cmd == "sim":
        from sim import simulate
        s = simulate()
        print("reports", s["n_reports"], "issues", s["n_issues"])
    else:
        print(__doc__)
        sys.exit(2)


if __name__ == "__main__":
    main()
