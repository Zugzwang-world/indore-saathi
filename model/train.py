"""The models (MODEL-SPEC section 3): LightGBM, one demand model and one time-to-fix model per agent, one doubt model.
Single-threaded and seeded, so the same data gives the same trees.
"""
from __future__ import annotations

import math

import lightgbm as lgb
import numpy as np

from common import DEMAND_ALL, SEED, sig


def _base_params(seed: int) -> dict:
    return dict(verbosity=-1, seed=seed, feature_fraction_seed=seed, bagging_seed=seed, data_random_seed=seed,
                deterministic=True, force_row_wise=True, num_threads=1)


class Fitted:
    """A fitted model: a LightGBM booster, or a constant when there was too little to learn from."""

    def __init__(self, booster: lgb.Booster | None, objective: str, const_raw: float = 0.0, n_rows: int = 0,
                 rounds: int = 0, features: list[str] | None = None):
        self.booster = booster
        self.objective = objective  # 'poisson' | 'log_ttf' | 'binary'
        self.const_raw = const_raw
        self.n_rows = n_rows
        self.rounds = rounds
        self.features = features or []

    def raw(self, X: np.ndarray) -> np.ndarray:
        if self.booster is None:
            return np.full(len(X), self.const_raw)
        return self.booster.predict(X, raw_score=True)

    def predict(self, X: np.ndarray) -> np.ndarray:
        r = self.raw(X)
        if self.objective == "binary":
            return 1.0 / (1.0 + np.exp(-r))
        return np.exp(r)

    def importance(self) -> list[tuple[str, float]]:
        if self.booster is None:
            return []
        g = self.booster.feature_importance(importance_type="gain")
        tot = float(g.sum())
        if tot <= 0:
            return []
        out = [(f, 100.0 * float(v) / tot) for f, v in zip(self.features, g)]
        return sorted(out, key=lambda x: -x[1])


# Domain constraint (the B9 lead's spec change, 30 Nov 2026): more recent reports and more open issues never mean less
# demand. Set before training, never tuned on the test window; 0 for every other feature.
MONOTONE_UP = ["c1", "c7", "c14", "c28", "c7_place", "neigh_c7", "backlog", "lights_out"]
# L2 on the leaf values. With the monotone constraints alone one event_ops cell was forecast at 719 reports in the rolling
# backtest (the festival, crowd and event flags each add the same learned boost). 5 was chosen on the INNER validation of the
# day-90 window (train days 62 to 137, validate 138 to 151; 0, 1 and 5 compared), never on the 28 test days.
LAMBDA_L2 = 5.0


def monotone_constraints(features: list[str]) -> list[int]:
    return [1 if f in MONOTONE_UP else 0 for f in features]


def fit_demand(X: np.ndarray, y: np.ndarray, n_days: int, seed: int = SEED, features: list[str] | None = None) -> Fitted:
    """X, y: rows ordered by day (all places x slots of day 0, then day 1, ...). `n_days`: days in the window."""
    features = features or DEMAND_ALL
    if float(y.sum()) == 0.0:  # nothing reported yet: the rate estimate is zero (floored so the log is finite)
        return Fitted(None, "poisson", const_raw=math.log(1e-4), n_rows=len(y), features=features)
    per_day = len(y) // n_days
    p = dict(objective="poisson", num_leaves=15, learning_rate=0.05, feature_fraction=0.9,
             min_data_in_leaf=5 if n_days <= 7 else 20, monotone_constraints=monotone_constraints(features),
             monotone_constraints_method="advanced", lambda_l2=LAMBDA_L2, **_base_params(seed))
    if n_days >= 30:
        cut = (n_days - 14) * per_day
        dtr = lgb.Dataset(X[:cut], y[:cut], feature_name=features, free_raw_data=False)
        dva = lgb.Dataset(X[cut:], y[cut:], reference=dtr, feature_name=features, free_raw_data=False)
        b = lgb.train(p, dtr, num_boost_round=400, valid_sets=[dva],
                      callbacks=[lgb.early_stopping(30, verbose=False)])
        rounds = max(10, b.best_iteration or 400)
    else:
        rounds = 60
    dall = lgb.Dataset(X, y, feature_name=features, free_raw_data=False)
    b = lgb.train(p, dall, num_boost_round=rounds)
    return Fitted(b, "poisson", n_rows=len(y), rounds=rounds, features=features)


def fit_ttf(X: np.ndarray, y_log: np.ndarray, features: list[str], fallback_raw: float, seed: int = SEED) -> Fitted:
    n = len(y_log)
    if n < 8:
        return Fitted(None, "log_ttf", const_raw=float(y_log.mean()) if n else fallback_raw, n_rows=n, features=features)
    if n < 40:
        p = dict(objective="regression", num_leaves=4, learning_rate=0.05, min_data_in_leaf=4, feature_fraction=0.9,
                 **_base_params(seed))
        b = lgb.train(p, lgb.Dataset(X, y_log, feature_name=features), num_boost_round=60)
        return Fitted(b, "log_ttf", n_rows=n, rounds=60, features=features)
    p = dict(objective="regression", num_leaves=7, learning_rate=0.05, min_data_in_leaf=5 if n < 100 else 10,
             feature_fraction=0.9, **_base_params(seed))
    rounds = 80
    if n >= 200:
        cut = int(n * 0.8)
        dtr = lgb.Dataset(X[:cut], y_log[:cut], feature_name=features, free_raw_data=False)
        dva = lgb.Dataset(X[cut:], y_log[cut:], reference=dtr, feature_name=features, free_raw_data=False)
        b = lgb.train(p, dtr, num_boost_round=300, valid_sets=[dva], callbacks=[lgb.early_stopping(30, verbose=False)])
        rounds = max(20, b.best_iteration or 300)
    b = lgb.train(p, lgb.Dataset(X, y_log, feature_name=features), num_boost_round=rounds)
    return Fitted(b, "log_ttf", n_rows=n, rounds=rounds, features=features)


def fit_doubt(X: np.ndarray, y: np.ndarray, features: list[str], seed: int = SEED) -> Fitted:
    n = len(y)
    p = dict(objective="binary", num_leaves=7, learning_rate=0.05, min_data_in_leaf=30, feature_fraction=0.9,
             **_base_params(seed))
    cut = int(n * 0.8)
    dtr = lgb.Dataset(X[:cut], y[:cut], feature_name=features, free_raw_data=False)
    dva = lgb.Dataset(X[cut:], y[cut:], reference=dtr, feature_name=features, free_raw_data=False)
    b = lgb.train(p, dtr, num_boost_round=400, valid_sets=[dva], callbacks=[lgb.early_stopping(30, verbose=False)])
    rounds = max(20, b.best_iteration or 400)
    b = lgb.train(p, lgb.Dataset(X, y, feature_name=features), num_boost_round=rounds)
    return Fitted(b, "binary", n_rows=n, rounds=rounds, features=features)


# ---- export: the trees as flat arrays (types.ts GbmModel) ----


def _flatten(tree: dict) -> dict:
    f, t, l, r, v = [], [], [], [], []

    def walk(node: dict) -> int:
        i = len(f)
        f.append(-1); t.append(0.0); l.append(-1); r.append(-1); v.append(0.0)
        if "leaf_value" in node:
            v[i] = sig(node["leaf_value"], 9)  # 9 digits: the first tree holds the initial score, 7 digits left 6e-7 of error
            return i
        assert node["decision_type"] == "<=", node["decision_type"]
        f[i] = int(node["split_feature"])
        t[i] = sig(float(node["threshold"]))
        l[i] = walk(node["left_child"])
        r[i] = walk(node["right_child"])
        return i

    walk(tree["tree_structure"])
    return {"f": f, "t": t, "l": l, "r": r, "v": v}


def to_gbm(model_id: str, fitted: Fitted) -> dict:
    """types.ts GbmModel. LightGBM folds the initial score into the first tree, so base is 0 for a boosted model."""
    if fitted.booster is None:
        return {"id": model_id, "objective": fitted.objective, "features": fitted.features,
                "base": sig(fitted.const_raw), "trees": []}
    dump = fitted.booster.dump_model()
    trees = [_flatten(t) for t in dump["tree_info"]]
    return {"id": model_id, "objective": fitted.objective, "features": fitted.features, "base": 0.0, "trees": trees}


def eval_gbm(g: dict, X: np.ndarray) -> np.ndarray:
    """The TypeScript evaluator's logic, in numpy: raw = base + the sum of leaves (at node i, if f[i] < 0 it is a leaf with
    value v[i]; else go to l[i] when x[f[i]] <= t[i], otherwise r[i]); used for the parity file and the monotone check."""
    n = len(X)
    out = np.full(n, g["base"], dtype=np.float64)
    rows = np.arange(n)
    for tr in g["trees"]:
        f, t, l, r, v = (np.asarray(tr[k]) for k in ("f", "t", "l", "r", "v"))
        idx = np.zeros(n, dtype=np.int64)
        while True:
            fi = f[idx]
            internal = fi >= 0
            if not internal.any():
                break
            go_left = X[rows, np.where(internal, fi, 0)] <= t[idx]
            idx = np.where(internal, np.where(go_left, l[idx], r[idx]), idx)
        out += v[idx]
    return out


def transform(objective: str, raw: np.ndarray) -> np.ndarray:
    if objective == "binary":
        return 1.0 / (1.0 + np.exp(-raw))
    return np.exp(raw)
