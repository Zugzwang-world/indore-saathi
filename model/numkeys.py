"""`run.py numbers`: read eval.json and cards.json, write the MODEL_* and REPLAY_* keys into web/content/numbers.json.
Read, delete every old MODEL_* and REPLAY_* key, merge, write back; no other key changes. Every value is a string.
Each headline carries its N and M and its baseline.
"""
from __future__ import annotations

import json

from common import CHECKPOINTS, CONTENT, EXPORT


def f1(x: float) -> str:
    return f"{x:.1f}"


def f2(x: float) -> str:
    return f"{x:.2f}"


def f4(x: float) -> str:
    return f"{x:.4f}"


def build(ev: dict, cards: list) -> dict:
    out: dict[str, str] = {}
    out["MODEL_DATE"] = "30 Nov 2026"
    out["MODEL_SEED"] = str(ev["seed"])
    out["MODEL_HISTORY_DAYS"] = str(ev["history"]["days"])
    out["MODEL_REPORTS_N"] = str(ev["history"]["reports"])
    out["MODEL_PLACES_N"] = str(ev["history"]["places"])
    out["MODEL_AGENTS_N"] = str(ev["history"]["agents"])
    out["MODEL_TEST_DAYS"] = str(ev["curve"][0]["test"]["days"])
    out["MODEL_TOP_K"] = str(ev["curve"][0]["model"]["top_k"])
    for cp in ev["curve"]:
        c = cp["checkpoint"]
        bb = cp["baselines"]
        best_mae = min(bb, key=lambda b: bb[b]["mae"])
        best_hits = max(bb, key=lambda b: bb[b]["hits"])
        out[f"MODEL_DAY{c}_SKILL_PCT"] = f1(cp["skill_pct"])
        out[f"MODEL_DAY{c}_MAE"] = f4(cp["model"]["mae"])
        out[f"MODEL_DAY{c}_HITS_N"] = str(cp["model"]["hits"])
        out[f"MODEL_DAY{c}_HITS_M"] = str(cp["model"]["of"])
        out[f"MODEL_DAY{c}_HITS_PCT"] = f1(100 * cp["model"]["hit_rate_top"])
        out[f"MODEL_DAY{c}_DEVIANCE"] = f4(cp["model"]["poisson_dev"])
        out[f"MODEL_DAY{c}_SKILL_DEV_PCT"] = f1(ev["notes"]["skill_dev"][str(c)])
        out[f"MODEL_DAY{c}_BEST_BASELINE_DEVIANCE"] = f4(min(v["poisson_dev"] for v in cp["baselines"].values()))
        out[f"MODEL_DAY{c}_TTF_MAE_H"] = f2(cp["ttf_mae_h"])
        out[f"MODEL_DAY{c}_TTF_BASELINE_MAE_H"] = f2(cp["ttf_baseline_mae_h"])
        out[f"MODEL_DAY{c}_BEST_BASELINE"] = best_mae
        out[f"MODEL_DAY{c}_BEST_BASELINE_MAE"] = f4(bb[best_mae]["mae"])
        out[f"MODEL_DAY{c}_BASELINE_HITS_N"] = str(bb[best_hits]["hits"])
        out[f"MODEL_DAY{c}_BASELINE_HITS_M"] = str(bb[best_hits]["of"])
        out[f"MODEL_DAY{c}_BASELINE_HITS_NAME"] = best_hits
        for b in ("yesterday", "last_week", "average"):
            out[f"MODEL_DAY{c}_{b.upper()}_MAE"] = f4(bb[b]["mae"])
            out[f"MODEL_DAY{c}_{b.upper()}_HITS_N"] = str(bb[b]["hits"])
    d90 = next(cp for cp in ev["curve"] if cp["checkpoint"] == 90)
    bb = d90["baselines"]
    best_mae = min(bb, key=lambda b: bb[b]["mae"])
    best_hits = max(bb, key=lambda b: bb[b]["hits"])
    out["MODEL_BEST_BASELINE"] = best_mae
    out["MODEL_BEST_BASELINE_MAE"] = f4(bb[best_mae]["mae"])
    out["MODEL_BASELINE_HITS_N"] = str(bb[best_hits]["hits"])
    out["MODEL_BASELINE_HITS_M"] = str(bb[best_hits]["of"])
    out["MODEL_BASELINE_HITS_NAME"] = best_hits
    out["MODEL_ZERO_MAE"] = f4(ev["notes"]["zero_mae"]["90"])
    out["MODEL_TTF_MAE_H"] = f2(d90["ttf_mae_h"])
    out["MODEL_TTF_BASELINE_MAE_H"] = f2(d90["ttf_baseline_mae_h"])
    out["MODEL_TTF_TEST_N"] = str(d90["ttf_n"])
    rp = {x["checkpoint"]: x for x in ev["replay"]}
    for c in CHECKPOINTS:
        out[f"REPLAY_DAY{c}_CHIEF_TTF_H"] = f2(rp[c]["chief"]["avg_ttf_h"])
        out[f"REPLAY_DAY{c}_FCFS_TTF_H"] = f2(rp[c]["fcfs"]["avg_ttf_h"])
        out[f"REPLAY_DAY{c}_MISSED_CHIEF"] = str(rp[c]["chief"]["hotspots_missed"])
        out[f"REPLAY_DAY{c}_MISSED_FCFS"] = str(rp[c]["fcfs"]["hotspots_missed"])
    out["REPLAY_HOTSPOTS_N"] = str(rp[90]["chief"]["hotspots"])
    out["REPLAY_CREWS_N"] = str(rp[90]["chief"]["crews"])
    out["REPLAY_TEST_DAYS"] = str(rp[90]["test"]["days"])
    bt = ev["backtest"]
    bbb = bt["baselines"]
    bbest = min(bbb, key=lambda b: bbb[b]["mae"])
    bh = max(bbb, key=lambda b: bbb[b]["hits"])
    out["MODEL_BACKTEST_ORIGINS"] = str(bt["origins"])
    out["MODEL_BACKTEST_DAYS_EACH"] = str(bt["test_days"])
    out["MODEL_BACKTEST_SKILL_PCT"] = f1(bt["skill_pct"])
    out["MODEL_BACKTEST_MAE"] = f4(bt["model"]["mae"])
    out["MODEL_BACKTEST_SKILL_DEV_PCT"] = f1(ev["notes"]["backtest_skill_dev"])
    out["MODEL_BACKTEST_BEST_BASELINE"] = bbest
    out["MODEL_BACKTEST_BEST_BASELINE_MAE"] = f4(bbb[bbest]["mae"])
    out["MODEL_BACKTEST_HITS_N"] = str(bt["model"]["hits"])
    out["MODEL_BACKTEST_HITS_M"] = str(bt["model"]["of"])
    out["MODEL_BACKTEST_BASELINE_HITS_N"] = str(bbb[bh]["hits"])
    out["MODEL_DOUBT_AUC"] = f2(ev["doubt"]["auc"])
    out["MODEL_DOUBT_N"] = str(ev["doubt"]["n"])
    out["MODEL_FALSE_SHARE_PCT"] = f1(100 * ev["doubt"]["false_share"])
    out["MODEL_LABEL"] = "On simulated history: it proves the method, not the city's numbers"
    return out


def write() -> dict:
    ev = json.loads((EXPORT / "eval.json").read_text())
    cards = json.loads((EXPORT / "cards.json").read_text())
    new = build(ev, cards)
    path = CONTENT / "numbers.json"
    cur = json.loads(path.read_text())
    kept = {k: v for k, v in cur.items() if not (k.startswith("MODEL_") or k.startswith("REPLAY_"))}
    kept.update(new)
    path.write_text(json.dumps(kept, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return new
