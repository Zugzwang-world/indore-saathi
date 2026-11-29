"""Validation (MODEL-SPEC section 4): the fixed-window learning curve at day 1, 7, 30, 60 and 90 against the three baselines
on the same 28 test days, the rolling-origin backtest of the live configuration, time-to-fix error and the doubt score.

Nothing here tunes on the test window: the models, their parameters and the early-stopping window are fixed by the spec
and set before any score is read.
"""
from __future__ import annotations

import numpy as np
from sklearn.metrics import roc_auc_score

from common import (A, AGENTS, BACKTEST_ORIGINS, BACKTEST_SPAN, CHECKPOINTS, DEMAND_ALL, DOUBT_FEATURES, N_DAYS, P, S, SEED,
                    TEST_DAYS, TEST_START, TOP_K, TTF_FEATURES, iso, r)
from features import (demand_features, doubt_rows, issue_context, ttf_matrix)
from train import Fitted, fit_demand, fit_doubt, fit_ttf

EPS = 0.01  # floor on any prediction inside the Poisson deviance (the same for the model and the baselines)
AGENT_TOP_K = 5  # per-agent hit rate: the top 5 of an agent's own place-slots each night
_RNG = np.random.default_rng(SEED + 7)
TIEBREAK = _RNG.permutation(A * P * S)  # a fixed random order for ties (the blind day-1 model ranks on it)


def count_forecast(rate: np.ndarray) -> np.ndarray:
    """The MAE-optimal count for a Poisson rate: its median, floor(rate + 1/3 - 0.02/rate). MAE is minimised by the median,
    and on counts this sparse (3 cells in 100 have a report) a mean forecast always loses to a forecast of zero, so a
    rate forecast (the model, the `average` baseline) is scored as the count it implies. `yesterday` and `last_week` are
    already counts."""
    r_ = np.maximum(rate, 1e-9)
    return np.maximum(np.floor(r_ + 1.0 / 3.0 - 0.02 / r_), 0.0)


def poisson_dev(pred: np.ndarray, y: np.ndarray) -> float:
    mu = np.maximum(pred, EPS)
    with np.errstate(divide="ignore", invalid="ignore"):
        t = np.where(y > 0, y * np.log(np.where(y > 0, y, 1) / mu), 0.0)
    return float(np.mean(2 * (t - (y - mu))))


def hits_topk(pred: np.ndarray, y: np.ndarray, k: int, secondary: np.ndarray | None = None, tiebreak: np.ndarray | None = None) -> int:
    """pred, y: (T, N). Per day rank the N cells by pred (ties: secondary, then the fixed random order); count the top k
    that had at least one report."""
    T, N = pred.shape
    tb = (TIEBREAK if tiebreak is None else tiebreak)[:N]
    hits = 0
    for t in range(T):
        keys = (tb, -secondary[t], -pred[t]) if secondary is not None else (tb, -pred[t])
        order = np.lexsort(keys)[:k]
        hits += int((y[t][order] > 0).sum())
    return hits


def metric_set(pred: np.ndarray, y: np.ndarray, k: int, secondary: np.ndarray | None = None, rate: bool = True) -> dict:
    """pred, y: (A, T, P, S) -> pooled MetricSet. Rank cells over all agents x places x slots each day. `rate`: the
    forecast is a rate (scored as its median count for the MAE); otherwise it is already a count."""
    T = pred.shape[1]
    mae = float(np.mean(np.abs((count_forecast(pred) if rate else pred) - y)))
    dev = poisson_dev(pred, y)
    pf = np.transpose(pred, (1, 0, 2, 3)).reshape(T, -1)
    yf = np.transpose(y, (1, 0, 2, 3)).reshape(T, -1)
    sf = None if secondary is None else np.transpose(secondary, (1, 0, 2, 3)).reshape(T, -1)
    h = hits_topk(pf, yf, k, sf)
    return {"mae": mae, "poisson_dev": dev, "hit_rate_top": h / (k * T), "top_k": k, "hits": h, "of": k * T, "n": int(pred.size)}


def agent_metric_set(pred: np.ndarray, y: np.ndarray, a: int, secondary: np.ndarray | None = None, rate: bool = True) -> dict:
    T = pred.shape[1]
    pa, ya = pred[a], y[a]
    pf = pa.reshape(T, -1)
    yf = ya.reshape(T, -1)
    sf = None if secondary is None else secondary[a].reshape(T, -1)
    # tiebreak: slice of the shared random order, offset per agent so agents do not share a pattern
    tb = TIEBREAK[a * P * S:(a + 1) * P * S]
    tb = np.argsort(np.argsort(tb))
    h = hits_topk(pf, yf, AGENT_TOP_K, sf, tb)
    return {"mae": float(np.mean(np.abs((count_forecast(pa) if rate else pa) - ya))), "poisson_dev": poisson_dev(pa, ya), "hit_rate_top": h / (AGENT_TOP_K * T),
            "top_k": AGENT_TOP_K, "hits": h, "of": AGENT_TOP_K * T, "n": int(pa.size)}


def baselines(C: np.ndarray, launch: int, days: np.ndarray) -> dict[str, np.ndarray]:
    """yesterday, last_week, average for the given days (all arrays (A, T, P, S)); counts before `launch` do not exist."""
    Cm = C.copy()
    Cm[:, :launch] = 0
    cs = np.concatenate([np.zeros((A, 1, P, S)), np.cumsum(Cm, axis=1)], axis=1)
    out = {}
    out["yesterday"] = np.stack([Cm[:, d - 1] if d - 1 >= launch else np.zeros((A, P, S)) for d in days], axis=1)
    out["last_week"] = np.stack([Cm[:, d - 7] if d - 7 >= launch else np.zeros((A, P, S)) for d in days], axis=1)
    avg = []
    for d in days:
        n = d - launch
        avg.append(cs[:, d] / n if n > 0 else np.zeros((A, P, S)))
    out["average"] = np.stack(avg, axis=1)
    return out


def counts_tensor(sim: dict) -> np.ndarray:
    from features import counts
    return counts(sim)[0]


# ---- time to fix ----


def ttf_split(sim: dict, ctx: dict, launch: int, cutoff: int):
    iss = sim["iss"]
    ttf = iss["finish"] - iss["open"]
    opn, fin = iss["open"], iss["finish"]
    train = np.nonzero((opn >= launch * 24.0) & (opn < cutoff * 24.0) & (fin <= cutoff * 24.0))[0]
    return train, ttf


def fit_ttf_models(sim: dict, ctx: dict, launch: int, cutoff: int) -> tuple[dict[int, Fitted], dict[int, float], dict[int, int]]:
    """One time-to-fix model per agent, trained on issues opened since launch that had closed by the cutoff."""
    iss = sim["iss"]
    ttf = iss["finish"] - iss["open"]
    train, _ = ttf_split(sim, ctx, launch, cutoff)
    allmean = float(ttf[train].mean()) if len(train) else 6.0
    fill = {a: (float(ttf[train[iss["agent"][train] == a]].mean()) if (iss["agent"][train] == a).any() else allmean) for a in range(A)}
    models, ntrain = {}, {}
    for a in range(A):
        idx = train[iss["agent"][train] == a]
        idx = idx[np.argsort(iss["open"][idx], kind="stable")]
        X = ttf_matrix(sim, idx, ctx, fill)
        y = np.log(np.maximum(ttf[idx], 0.05))
        models[a] = fit_ttf(X, y, TTF_FEATURES, float(np.log(fill[a])))
        ntrain[a] = len(idx)
    return models, fill, ntrain


def ttf_scores(sim: dict, ctx: dict, models: dict[int, Fitted], fill: dict[int, float], idx_test: np.ndarray) -> dict:
    iss = sim["iss"]
    ttf = iss["finish"] - iss["open"]
    out = {"per_agent": {}}
    abs_m, abs_b, n = [], [], 0
    for a in range(A):
        idx = idx_test[iss["agent"][idx_test] == a]
        if len(idx) == 0:
            out["per_agent"][a] = (0.0, 0.0, 0)
            continue
        X = ttf_matrix(sim, idx, ctx, fill)
        pred = models[a].predict(X)
        em = np.abs(pred - ttf[idx])
        eb = np.abs(fill[a] - ttf[idx])
        out["per_agent"][a] = (float(em.mean()), float(eb.mean()), len(idx))
        abs_m.append(em); abs_b.append(eb); n += len(idx)
    out["mae"] = float(np.concatenate(abs_m).mean()) if abs_m else 0.0
    out["baseline_mae"] = float(np.concatenate(abs_b).mean()) if abs_b else 0.0
    out["n"] = n
    return out


# ---- the learning curve ----


def run_checkpoint(sim: dict, C: np.ndarray, c: int, cache: dict) -> dict:
    launch = TEST_START - c
    X = demand_features(sim, launch)
    days_train = np.arange(launch, TEST_START)
    days_test = np.arange(TEST_START, N_DAYS)
    models: dict[int, Fitted] = {}
    pred = np.zeros((A, TEST_DAYS, P, S))
    for a in range(A):
        Xtr = X[a, days_train].reshape(-1, X.shape[-1])
        ytr = C[a, days_train].reshape(-1)
        m = fit_demand(Xtr, ytr, c)
        models[a] = m
        pred[a] = m.predict(X[a, days_test].reshape(-1, X.shape[-1])).reshape(TEST_DAYS, P, S)
    y = np.stack([C[:, d] for d in days_test], axis=1)
    base = baselines(C, launch, days_test)
    pooled_base = {b: metric_set(base[b], y, TOP_K, secondary=base["average"] if b in ("yesterday", "last_week") else None,
                                 rate=(b == "average")) for b in base}
    pooled_model = metric_set(pred, y, TOP_K)
    best = min(pooled_base.values(), key=lambda m: m["mae"])
    skill = 100.0 * (1 - pooled_model["mae"] / best["mae"])
    zero_mae = float(np.mean(np.abs(y)))
    # per agent
    per_agent = []
    for a in range(A):
        mm = agent_metric_set(pred, y, a)
        bb = {b: agent_metric_set(base[b], y, a, secondary=base["average"] if b in ("yesterday", "last_week") else None,
                                  rate=(b == "average")) for b in base}
        bbest = min(bb.values(), key=lambda m: m["mae"])
        per_agent.append({"model": mm, "baselines": bb, "skill_pct": 100.0 * (1 - mm["mae"] / bbest["mae"]) if bbest["mae"] > 0 else 0.0})
    # time to fix
    ctx = issue_context(sim, launch)
    tmodels, fill, ntrain = fit_ttf_models(sim, ctx, launch, TEST_START)
    iss = sim["iss"]
    idx_test = np.nonzero((iss["open"] >= TEST_START * 24.0) & (iss["open"] < N_DAYS * 24.0))[0]
    ts = ttf_scores(sim, ctx, tmodels, fill, idx_test)
    return dict(c=c, launch=launch, pred=pred, y=y, base=base, models=models, ttf_models=tmodels, ttf_fill=fill,
                ttf_ntrain=ntrain, pooled=pooled_model, pooled_base=pooled_base, skill=skill, per_agent=per_agent,
                ttf=ts, ctx=ctx, rows=int(len(days_train) * P * S), zero_mae=zero_mae)


# ---- backtest ----


def run_backtest(sim: dict, C: np.ndarray, X0: np.ndarray) -> dict:
    """Rolling origins on the full history: train on everything before the origin, score the next 14 days."""
    preds, ys, bys = [], [], {b: [] for b in ("yesterday", "last_week", "average")}
    for o in BACKTEST_ORIGINS:
        origin = o - 1
        days_train = np.arange(0, origin)
        days_test = np.arange(origin, origin + BACKTEST_SPAN)
        pred = np.zeros((A, BACKTEST_SPAN, P, S))
        for a in range(A):
            m = fit_demand(X0[a, days_train].reshape(-1, X0.shape[-1]), C[a, days_train].reshape(-1), len(days_train))
            pred[a] = m.predict(X0[a, days_test].reshape(-1, X0.shape[-1])).reshape(BACKTEST_SPAN, P, S)
        preds.append(pred)
        ys.append(np.stack([C[:, d] for d in days_test], axis=1))
        base = baselines(C, 0, days_test)
        for b in bys:
            bys[b].append(base[b])
    pred = np.concatenate(preds, axis=1)
    y = np.concatenate(ys, axis=1)
    base = {b: np.concatenate(v, axis=1) for b, v in bys.items()}
    pooled_base = {b: metric_set(base[b], y, TOP_K, secondary=base["average"] if b in ("yesterday", "last_week") else None,
                                 rate=(b == "average")) for b in base}
    mm = metric_set(pred, y, TOP_K)
    best = min(pooled_base.values(), key=lambda m: m["mae"])
    return dict(zero_mae=float(np.mean(np.abs(y))), model=mm, baselines=pooled_base, skill=100.0 * (1 - mm["mae"] / best["mae"]), origins=len(BACKTEST_ORIGINS),
                test_days=BACKTEST_SPAN)


# ---- doubt ----


def run_doubt(sim: dict, X0: np.ndarray) -> dict:
    dr = doubt_rows(sim, X0)
    tr = dr["day"] < TEST_START
    te = ~tr
    m = fit_doubt(dr["X"][tr], dr["y"][tr], DOUBT_FEATURES)
    p = m.predict(dr["X"][te])
    auc = float(roc_auc_score(dr["y"][te], p)) if len(set(dr["y"][te])) > 1 else 0.5
    live = fit_doubt(dr["X"], dr["y"], DOUBT_FEATURES)
    return dict(auc=auc, n=int(te.sum()), n_all=int(dr["n"]), false_share=float(dr["y"].mean()), model=m, live=live)


def mset(m: dict) -> dict:
    """Round a metric set for the JSON."""
    return {"mae": r(m["mae"], 5), "poisson_dev": r(m["poisson_dev"], 5), "hit_rate_top": r(m["hit_rate_top"], 4),
            "top_k": m["top_k"], "hits": m["hits"], "of": m["of"], "n": m["n"]}
