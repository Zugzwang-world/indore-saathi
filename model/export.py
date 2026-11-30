"""The export the API reads (MODEL-SPEC section 7): web/content/model/{bundle,state,eval,cards,parity}.json
(decisions.json is written by write_decisions.py). Shapes are the B9 model block of web/shared/types.ts.
"""
from __future__ import annotations

import numpy as np

from common import (A, AGENTS, AIDX, CHECKPOINTS, DEMAND_ALL, DOUBT_FEATURES, EXPORT, N_DAYS, NEIGH_IDS, OLD_CITY, P, PID, S,
                    SEED, SEVERITY, SLOT_START, TEST_DAYS, TEST_START, TTF_FEATURES, HOUR_BANDS, SLOTS, VERSION, iso, jdump, r, sig)
from evaluate import mset
from features import ND, demand_features, doubt_rows, issue_context, ttf_matrix
from train import Fitted, eval_gbm, fit_demand, fit_doubt, fit_ttf, to_gbm, transform

LABEL = "Simulated history, a real model: trained and validated for real on 180 simulated days of Indore. It proves the method, not the city's numbers."
NUM_DIGITS = 7


def num(x: float):
    """An int when the value is whole, else a float rounded to 6 decimals."""
    xf = float(x)
    if xf == int(xf):
        return int(xf)
    return round(xf, 6)


def train_live(sim: dict, C: np.ndarray, X0: np.ndarray) -> dict:
    """The live models: the same recipes, trained on all 180 days."""
    days = np.arange(N_DAYS)
    demand = {}
    for a in range(A):
        demand[a] = fit_demand(X0[a, days].reshape(-1, X0.shape[-1]), C[a, days].reshape(-1), N_DAYS)
    iss = sim["iss"]
    ctx = issue_context(sim, 0)
    ttf = iss["finish"] - iss["open"]
    train = np.nonzero(iss["finish"] <= N_DAYS * 24.0)[0]
    allmean = float(ttf[train].mean())
    fill = {a: (float(ttf[train[iss["agent"][train] == a]].mean()) if (iss["agent"][train] == a).any() else allmean) for a in range(A)}
    tmodels, tdata = {}, {}
    for a in range(A):
        idx = train[iss["agent"][train] == a]
        idx = idx[np.argsort(iss["open"][idx], kind="stable")]
        Xt = ttf_matrix(sim, idx, ctx, fill)
        yt = np.log(np.maximum(ttf[idx], 0.05))
        tmodels[a] = fit_ttf(Xt, yt, TTF_FEATURES, float(np.log(fill[a])))
        tdata[a] = (Xt, yt)
    dr = doubt_rows(sim, X0)
    doubt = fit_doubt(dr["X"], dr["y"], DOUBT_FEATURES)
    return dict(demand=demand, ttf=tmodels, ttf_data=tdata, ttf_fill=fill, ctx=ctx, doubt=doubt, doubt_data=(dr["X"], dr["y"]))


def bundle(live: dict) -> dict:
    models = []
    for a, ag in enumerate(AGENTS):
        models.append(to_gbm(f"demand:{ag}", live["demand"][a]))
        models.append(to_gbm(f"ttf:{ag}", live["ttf"][a]))
    models.append(to_gbm("doubt", live["doubt"]))
    return {"version": VERSION, "seed": SEED, "trained_on": {"from": iso(0), "to": iso(N_DAYS - 1), "days": N_DAYS},
            "models": models, "simulated": True, "label": LABEL}


def state(sim: dict, X0: np.ndarray, live: dict) -> dict:
    """Tonight's features, as of the end of 29 Nov 2026, for the model the runtime evaluates."""
    iss = sim["iss"]
    rows = []
    for a, ag in enumerate(AGENTS):
        for p in range(P):
            for s_name in HOUR_BANDS:
                s = SLOTS.index(s_name)
                rows.append({"agent": ag, "place_id": PID[p], "slot": s_name, "x": [num(v) for v in X0[a, N_DAYS, p, s]]})
    t_end = N_DAYS * 24.0
    ttf = iss["finish"] - iss["open"]
    ttf_rows = []
    cal = sim["cal"]
    for a, ag in enumerate(AGENTS):
        opn = (iss["agent"] == a) & (iss["open"] < t_end) & (iss["finish"] > t_end)
        backlog_agent = int(opn.sum())
        recent_idx = np.nonzero((iss["agent"] == a) & (iss["finish"] <= t_end) & (iss["finish"] > t_end - 168.0))[0]
        recent = float(ttf[recent_idx].mean()) if len(recent_idx) else live["ttf_fill"][a]
        for p in range(P):
            x = [21, 0, 0, 0, int(cal["rain"][-1]), backlog_agent, 3, 1, 0, 1, int(OLD_CITY[p]), round(recent, 4)]
            ttf_rows.append({"agent": ag, "place_id": PID[p], "x": x})
    return {"as_of": iso(N_DAYS - 1), "demand_features": DEMAND_ALL, "ttf_features": TTF_FEATURES, "rows": rows,
            "ttf_rows": ttf_rows, "neighbours": NEIGH_IDS, "severity": SEVERITY}


def parity(sim: dict, X0: np.ndarray, live: dict) -> dict:
    """200 feature rows per model with the booster's own predictions, for the evaluator's parity check."""
    rng = np.random.default_rng(SEED + 3)
    out = []
    for a, ag in enumerate(AGENTS):
        n = 200
        Xa = X0[a, :N_DAYS].reshape(-1, X0.shape[-1])
        idx = np.sort(rng.choice(len(Xa), n, replace=False))
        rows = np.round(Xa[idx].astype(np.float64), 6)
        out.append({"id": f"demand:{ag}", "objective": "poisson", "rows": [[num(v) for v in r_] for r_ in rows],
                    "expected": [sig(float(v), 9) for v in live["demand"][a].predict(rows)]})
        Xt, _ = live["ttf_data"][a]
        k = min(200, len(Xt))
        idx = np.sort(rng.choice(len(Xt), k, replace=False)) if len(Xt) > 0 else np.array([], dtype=int)
        rows = np.round(Xt[idx], 6) if len(Xt) else np.zeros((0, len(TTF_FEATURES)))
        # a constant model has no booster; its prediction is exp(base)
        out.append({"id": f"ttf:{ag}", "objective": "log_ttf", "rows": [[num(v) for v in r_] for r_ in rows],
                    "expected": [sig(float(v), 9) for v in live["ttf"][a].predict(rows)] if len(rows) else []})
    Xd, _ = live["doubt_data"]
    idx = np.sort(rng.choice(len(Xd), 200, replace=False))
    rows = np.round(Xd[idx], 6)
    out.append({"id": "doubt", "objective": "binary", "rows": [[num(v) for v in r_] for r_ in rows],
                "expected": [sig(float(v), 9) for v in live["doubt"].predict(rows)]})
    return {"version": VERSION, "tolerance": 1e-6, "models": out}


def check_parity(bundle_json: dict, parity_json: dict) -> float:
    """The exported trees (rounded) against the booster's predictions; returns the worst relative error."""
    by_id = {m["id"]: m for m in bundle_json["models"]}
    worst = 0.0
    for pm in parity_json["models"]:
        g = by_id[pm["id"]]
        if not pm["rows"]:
            continue
        X = np.array(pm["rows"], dtype=np.float64)
        pred = transform(g["objective"], eval_gbm(g, X))
        exp = np.array(pm["expected"])
        rel = np.abs(pred - exp) / np.maximum(np.abs(exp), 1e-12)
        worst = max(worst, float(rel.max()))
    return worst


MONOTONE_CHECKED = ["c1", "c7", "c14", "c28", "c7_place"]


def monotone_violations(bundle_json: dict, state_json: dict) -> tuple[int, int]:
    """For each agent, the live bundle's prediction at every state row must not fall when c1, c7, c14, c28 or c7_place each
    rise by 1 (the lead's monotone constraint). Returns (violations, checks)."""
    by_id = {m["id"]: m for m in bundle_json["models"]}
    names = state_json["demand_features"]
    viol = checks = 0
    for ag in AGENTS:
        g = by_id[f"demand:{ag}"]
        X = np.array([r["x"] for r in state_json["rows"] if r["agent"] == ag], dtype=np.float64)
        base = transform(g["objective"], eval_gbm(g, X))
        for f in MONOTONE_CHECKED:
            X2 = X.copy()
            X2[:, names.index(f)] += 1
            after = transform(g["objective"], eval_gbm(g, X2))
            viol += int((after < base - 1e-12).sum())
            checks += len(X)
        # what "Updated from your issue" does: the five counts rise together, by 1, 2 and 4 reports
        for k in (1, 2, 4):
            X2 = X.copy()
            for f in MONOTONE_CHECKED:
                X2[:, names.index(f)] += k
            after = transform(g["objective"], eval_gbm(g, X2))
            viol += int((after < base - 1e-12).sum())
            checks += len(X)
    return viol, checks


def curve_point(c: int, res: dict, launch_to: int = TEST_START - 1) -> dict:
    return {"checkpoint": c, "train": {"from": iso(res["launch"]), "to": iso(launch_to), "days": c},
            "test": {"from": iso(TEST_START), "to": iso(N_DAYS - 1), "days": TEST_DAYS},
            "model": mset(res["pooled"]), "baselines": {b: mset(res["pooled_base"][b]) for b in ("yesterday", "last_week", "average")},
            "ttf_mae_h": r(res["ttf"]["mae"], 3), "ttf_baseline_mae_h": r(res["ttf"]["baseline_mae"], 3), "ttf_n": res["ttf"]["n"],
            "skill_pct": r(res["skill"], 2)}


def agent_curve_point(c: int, res: dict, a: int) -> dict:
    pa = res["per_agent"][a]
    mae_t, base_t, n_t = res["ttf"]["per_agent"][a]
    return {"checkpoint": c, "train": {"from": iso(res["launch"]), "to": iso(TEST_START - 1), "days": c},
            "test": {"from": iso(TEST_START), "to": iso(N_DAYS - 1), "days": TEST_DAYS},
            "model": mset(pa["model"]), "baselines": {b: mset(pa["baselines"][b]) for b in ("yesterday", "last_week", "average")},
            "ttf_mae_h": r(mae_t, 3), "ttf_baseline_mae_h": r(base_t, 3), "ttf_n": int(n_t), "skill_pct": r(pa["skill_pct"], 2)}


def eval_json(sim: dict, curve: dict, backtest: dict, replay: dict, doubt: dict) -> dict:
    return {
        "generated_at": "2026-11-30",
        "seed": SEED,
        "history": {"from": iso(0), "to": iso(N_DAYS - 1), "days": N_DAYS, "reports": int(sim["n_reports"]), "places": P, "agents": A},
        "curve": [curve_point(c, curve[c]) for c in CHECKPOINTS],
        "replay": [{"checkpoint": c, "test": {"from": iso(TEST_START), "to": iso(N_DAYS - 1), "days": TEST_DAYS},
                    "chief": rr(replay[c]["chief"]), "fcfs": rr(replay[c]["fcfs"])} for c in CHECKPOINTS],
        "backtest": {"origins": backtest["origins"], "test_days": backtest["test_days"], "model": mset(backtest["model"]),
                     "baselines": {b: mset(backtest["baselines"][b]) for b in ("yesterday", "last_week", "average")},
                     "skill_pct": r(backtest["skill"], 2)},
        "doubt": {"auc": r(doubt["auc"], 4), "n": doubt["n"], "false_share": r(doubt["false_share"], 4),
                  "label": "On simulated history: single, unverified reports, scored on the last 28 days."},
        "notes": {
            "mae": "MAE per place x slot x day. A rate forecast (the model, the average baseline) is scored as its median count, "
                   "the MAE-optimal count; yesterday and last_week are counts already. A forecast of zero everywhere scores zero_mae.",
            "zero_mae": {str(c): r(curve[c]["zero_mae"], 5) for c in CHECKPOINTS},
            "backtest_zero_mae": r(backtest["zero_mae"], 5),
            "hit_rate": "Each test day, the top 20 agent x place x slot cells by forecast; a hit is a cell with at least one report. "
                        "Ties break on a fixed random order (baselines first on `average`).",
            "replay": "The same 28 days of simulated issues and the same crews, twice. FCFS is the dispatcher that wrote the history.",
            "replay_by_agent": {str(c): {ag: {"fcfs_ttf_h": r(replay[c]["fcfs"]["by_agent"][ag]["avg_ttf_h"], 3),
                                              "chief_ttf_h": r(replay[c]["chief"]["by_agent"][ag]["avg_ttf_h"], 3),
                                              "issues": replay[c]["chief"]["by_agent"][ag]["n"]}
                                        for ag in AGENTS if ag in replay[c]["chief"]["by_agent"]} for c in CHECKPOINTS},
            "skill_dev_pct": "Poisson deviance skill, 100 x (1 - model deviance / best baseline deviance): the proper score for counts this sparse.",
            "skill_dev": {str(c): r(100.0 * (1 - curve[c]["pooled"]["poisson_dev"] / min(v["poisson_dev"] for v in curve[c]["pooled_base"].values())), 2) for c in CHECKPOINTS},
            "backtest_skill_dev": r(100.0 * (1 - backtest["model"]["poisson_dev"] / min(v["poisson_dev"] for v in backtest["baselines"].values())), 2),
        },
        "label": LABEL,
    }


def rr(x: dict) -> dict:
    return {"avg_ttf_h": r(x["avg_ttf_h"], 3), "hotspots_missed": x["hotspots_missed"], "hotspots": x["hotspots"], "crews": x["crews"]}


def cards_json(sim: dict, curve: dict, live: dict) -> list:
    cards = []
    n_days = N_DAYS
    for a, ag in enumerate(AGENTS):
        imp = [{"feature": f, "gain_pct": r(g, 2)} for f, g in live["demand"][a].importance()[:8]]
        timp = [{"feature": f, "gain_pct": r(g, 2)} for f, g in live["ttf"][a].importance()[:8]]
        cards.append({
            "agent": ag,
            "objective": "Demand: LightGBM gradient boosting, Poisson objective, one row per place x slot x day. "
                         "Time to fix: LightGBM regression on log hours.",
            "features": DEMAND_ALL,
            "training": {"from": iso(0), "to": iso(N_DAYS - 1), "days": n_days, "rows": n_days * P * S},
            "validation": "Fixed-window learning curve at day 1, 7, 30, 60 and 90 on the same last 28 days (2 to 29 Nov 2026), "
                          "against yesterday, the same slot last week and the average since launch; no look-ahead; "
                          "a rolling-origin backtest of the live configuration.",
            "curve": [agent_curve_point(c, curve[c], a) for c in CHECKPOINTS],
            "importance": imp,
            "ttf_importance": timp,
            "simulated": True,
        })
    return cards


def write_all(sim, curve, backtest, replay, doubt, live, X0) -> dict:
    b = bundle(live)
    pj = parity(sim, X0, live)
    worst = check_parity(b, pj)
    st = state(sim, X0, live)
    viol, checks = monotone_violations(b, st)
    print(f"monotone check: {viol} violations in {checks} checks (every state row: c1, c7, c14, c28, c7_place each +1, and all five together +1, +2, +4)", flush=True)
    if viol:
        raise SystemExit("the exported demand models are not monotone in the recent counts")
    jdump(b, EXPORT / "bundle.json")
    jdump(st, EXPORT / "state.json")
    jdump(eval_json(sim, curve, backtest, replay, doubt), EXPORT / "eval.json", indent=1)
    jdump(cards_json(sim, curve, live), EXPORT / "cards.json", indent=1)
    jdump(pj, EXPORT / "parity.json")
    return {"parity_worst_rel_err": worst}
