"""Features (MODEL-SPEC section 2). No look-ahead: a feature for day t counts only reports from before day t, or reads the
calendar of day t itself. `launch` masks the history: reports (and issues) before the launch day do not exist for that
model, so its features count only what it has seen since launch (the learning curve, evaluate.py).

The demand features are the spec's 17, in order, plus `lights_out` appended (open streetlight outages at or within 600 m of
the place at the start of the day), so the women-safety model can find the dark-lane cause that lives in another agent's
backlog. Written up under Spec changes in docs/story/lanes/model.md.
"""
from __future__ import annotations

import numpy as np

from common import (A, AGENTS, AIDX, DEMAND_ALL, DEMAND_FEATURES, DOUBT_FEATURES, N_DAYS, NEIGH06, NEIGH15, OLD_CITY, P, S,
                    SLOT_START, TTF_FEATURES)

ND = N_DAYS + 1  # the feature days: 0..179 are the history, 180 is "tonight" (30 Nov 2026)


def counts(sim: dict) -> tuple[np.ndarray, np.ndarray]:
    """C[a, d, p, s]: reports an agent is in the categories of, per place and slot; V[a, d, p]: how many were verified."""
    rep = sim["rep"]
    C = np.zeros((A, N_DAYS, P, S), dtype=np.float32)
    V = np.zeros((A, N_DAYS, P), dtype=np.float32)
    for a in range(A):
        m = ((rep["amask"] >> a) & 1) == 1
        np.add.at(C[a], (rep["day"][m], rep["place"][m], rep["slot"][m]), 1)
        mv = m & (rep["verified"] == 1)
        np.add.at(V[a], (rep["day"][mv], rep["place"][mv]), 1)
    return C, V


def backlog(sim: dict, launch: int = 0, agent: int | None = None) -> np.ndarray:
    """B[a, d, p]: the agent's open issues at the place at 00:00 of day d (d up to 180). Issues opened before the launch
    day do not exist for the masked model."""
    iss = sim["iss"]
    B = np.zeros((A, ND, P), dtype=np.float32)
    opn, fin = iss["open"], iss["finish"]
    keep = opn >= launch * 24.0
    idx = np.nonzero(keep)[0]
    d_min = np.floor(opn[idx] / 24.0).astype(int) + 1
    d_max = np.minimum(np.ceil(fin[idx] / 24.0).astype(int) - 1, ND - 1)
    for i, lo, hi in zip(idx, d_min, d_max):
        if hi >= lo:
            B[iss["agent"][i], lo:hi + 1, iss["place"][i]] += 1
    return B


def demand_features(sim: dict, launch: int = 0) -> np.ndarray:
    """X[a, d, p, s, f] for days 0..180 (float32)."""
    cal = sim["cal"]
    C, V = counts(sim)
    Cm = C.copy()
    Vm = V.copy()
    Cm[:, :launch] = 0
    Vm[:, :launch] = 0
    cs = np.zeros((A, ND, P, S), dtype=np.float64)
    cs[:, 1:] = np.cumsum(Cm, axis=1)
    dd = np.arange(ND)

    def win(w: int) -> np.ndarray:
        return cs[:, dd] - cs[:, np.maximum(dd - w, 0)]

    c1 = np.zeros((A, ND, P, S))
    c1[:, 1:] = cs[:, 1:] - cs[:, :-1]
    c7, c14, c28 = win(7), win(14), win(28)
    csp = cs.sum(axis=-1)  # A, ND, P
    c7p = csp[:, dd] - csp[:, np.maximum(dd - 7, 0)]
    neigh = np.einsum("adq,pq->adp", c7p, NEIGH15.astype(np.float64))
    vs = np.zeros((A, ND, P))
    vs[:, 1:] = np.cumsum(Vm, axis=1)
    v28 = vs[:, dd] - vs[:, np.maximum(dd - 28, 0)]
    c28p = csp[:, dd] - csp[:, np.maximum(dd - 28, 0)]
    ver = np.divide(v28, c28p, out=np.zeros_like(v28), where=c28p > 0)
    B = backlog(sim, launch)
    lights = B[AIDX["streetlights"]]  # ND, P
    lights_out = lights + lights @ NEIGH06.astype(np.float64).T

    # calendar, with a "tonight" row (Monday 30 Nov 2026) after the last day
    def ext(arr, tonight):
        return np.concatenate([np.asarray(arr), [tonight]])

    dow = ext(cal["dow"], 0)
    weekend = ext(cal["weekend"], 0)
    festival = ext(cal["festival"], 0)
    monsoon = ext(cal["monsoon"], 0)
    rain1 = ext(cal["rain1"], int(cal["rain"][-1]))
    rain7 = ext(cal["rain7"], int(cal["rain"][-7:].sum()))
    crowd = np.concatenate([cal["crowd"], np.zeros((1, P), dtype=np.int8)])
    event = np.concatenate([cal["event"], np.zeros((1, P), dtype=np.int8)])

    F = len(DEMAND_ALL)
    X = np.zeros((A, ND, P, S, F), dtype=np.float32)
    X[..., 0] = c1
    X[..., 1] = c7
    X[..., 2] = c14
    X[..., 3] = c28
    X[..., 4] = c7p[..., None]
    X[..., 5] = neigh[..., None]
    X[..., 6] = np.array(SLOT_START, dtype=np.float32)[None, None, None, :]
    X[..., 7] = dow[None, :, None, None]
    X[..., 8] = weekend[None, :, None, None]
    X[..., 9] = festival[None, :, None, None]
    X[..., 10] = event[None, :, :, None]
    X[..., 11] = crowd[None, :, :, None]
    X[..., 12] = monsoon[None, :, None, None]
    X[..., 13] = rain1[None, :, None, None]
    X[..., 14] = rain7[None, :, None, None]
    X[..., 15] = B[..., None]
    X[..., 16] = ver[..., None]
    X[..., 17] = lights_out[None, :, :, None]
    return X


# ---- time to fix ----


def issue_context(sim: dict, launch: int = 0) -> dict:
    """Per issue, for the model masked at `launch`: backlog of its agent at the moment it opened (issues opened since
    launch that were still open), and the agent's mean time to fix over closes in the last 7 days."""
    iss = sim["iss"]
    n = len(iss["open"])
    opn, fin = iss["open"], iss["finish"]
    ttf = fin - opn
    keep = opn >= launch * 24.0
    backlog_agent = np.zeros(n)
    recent = np.full(n, np.nan)
    for a in range(A):
        idx = np.nonzero((iss["agent"] == a) & keep)[0]
        if len(idx) == 0:
            continue
        o = opn[idx]
        f = fin[idx]
        order = np.argsort(o, kind="stable")
        idx, o, f = idx[order], o[order], f[order]
        # backlog: earlier-opened issues of the agent still open at this issue's opening
        for k in range(len(idx)):
            backlog_agent[idx[k]] = int((f[:k] > o[k]).sum())
        fo = np.argsort(f, kind="stable")
        fs, tt = f[fo], (f - o)[fo]
        cs = np.concatenate([[0.0], np.cumsum(tt)])
        hi = np.searchsorted(fs, o, side="right")
        lo = np.searchsorted(fs, o - 168.0, side="left")
        cnt = hi - lo
        mean = np.where(cnt > 0, (cs[hi] - cs[lo]) / np.maximum(cnt, 1), np.nan)
        recent[idx] = mean
    return dict(backlog_agent=backlog_agent, recent=recent, keep=keep)


def ttf_matrix(sim: dict, idx: np.ndarray, ctx: dict, fill: dict[int, float]) -> np.ndarray:
    """The 12 time-to-fix features for the issues `idx` (fill: agent index -> mean ttf used when no recent closes)."""
    cal = sim["cal"]
    iss = sim["iss"]
    X = np.zeros((len(idx), len(TTF_FEATURES)), dtype=np.float64)
    opn = iss["open"][idx]
    day = np.minimum((opn // 24).astype(int), N_DAYS - 1)
    place = iss["place"][idx]
    agent = iss["agent"][idx]
    X[:, 0] = np.floor(opn % 24)
    X[:, 1] = cal["weekend"][day]
    X[:, 2] = cal["festival"][day]
    X[:, 3] = cal["crowd"][day, place]
    X[:, 4] = cal["rain1"][day]
    X[:, 5] = ctx["backlog_agent"][idx]
    X[:, 6] = cal["cap"][agent, day]
    X[:, 7] = iss["people_open"][idx]
    X[:, 8] = iss["photo_ver"][idx]
    X[:, 9] = iss["urgency"][idx]
    X[:, 10] = OLD_CITY[place].astype(float)
    rec = ctx["recent"][idx]
    X[:, 11] = np.where(np.isnan(rec), np.array([fill.get(int(a), 0.0) for a in agent]), rec)
    return X


# ---- doubt ----


def doubt_rows(sim: dict, X: np.ndarray) -> dict:
    """Single, unverified reports (the first report of an incident nobody else reported, no verified photo), their
    features (agent as 8 one-hot columns, hour, c28, neigh_c7, photo_attached, festival, rain_1d) and the label (false)."""
    rep, iss = sim["rep"], sim["iss"]
    first = rep["first"] == 1
    iid = rep["issue"]
    single = np.zeros(len(first), dtype=bool)
    is_false = iid < 0
    single[is_false] = True
    real = (iid >= 0) & first
    single[real] = (iss["people_open"][iid[real]] == 1) & (iss["photo_ver"][iid[real]] == 0)
    rows = np.nonzero(first & single)[0]
    a = rep["primary"][rows]
    d = rep["day"][rows]
    p = rep["place"][rows]
    s = rep["slot"][rows]
    cal = sim["cal"]
    F = np.zeros((len(rows), len(DOUBT_FEATURES)), dtype=np.float64)
    F[np.arange(len(rows)), a] = 1.0
    F[:, A + 0] = np.array(SLOT_START)[s]
    F[:, A + 1] = X[a, d, p, s, DEMAND_ALL.index("c28")]
    F[:, A + 2] = X[a, d, p, s, DEMAND_ALL.index("neigh_c7")]
    F[:, A + 3] = rep["photo"][rows]
    F[:, A + 4] = cal["festival"][d]
    F[:, A + 5] = cal["rain1"][d]
    return dict(X=F, y=rep["false"][rows].astype(float), day=d, n=len(rows))
