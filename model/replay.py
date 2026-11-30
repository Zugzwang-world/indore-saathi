"""The chief's replay (MODEL-SPEC section 5): over the 28 test days, the same simulated issues, the same crews, twice.

  * First come, first served: crews wait at the depot and take the oldest open issue, 1.2 h away. This is the same
    dispatcher that wrote the history (sim.earliest_start), so the replay of it must equal the history exactly; the
    run asserts that.
  * The chief: at the start of each slot an agent's free crews are placed at the top place-slots by
    score = predicted demand x severity x (1 + backlog / 5). A crew placed at a place (or a neighbour within 1.5 km)
    reaches an issue there in 0.3 h; otherwise it takes the oldest open issue of its agent, 1.2 h away.
Service time is the simulation's own for each issue (rejected first photos included). Measured: the average time to fix
and the hotspots missed (an agent x place x slot x day with 3 or more reports is missed when no crew was placed there
and its first issue waited more than 4 hours).
"""
from __future__ import annotations

import heapq
from collections import deque

import numpy as np

from common import (A, AGENTS, N_DAYS, NEIGH15, P, S, SEED, SEVERITY, SLOT_START, TEST_DAYS, TEST_START, DIST)
from sim import SHIFT, TRAVEL_H, earliest_start, next_eligible

NEAR_H = 0.3
WAIT_LIMIT_H = 4.0
def _tie_order(a: int, d: int, s: int) -> np.ndarray:
    """Ties in a ranking break on a random order that is fixed for (agent, day, slot): a model that knows nothing places its
    crews at random, the same way every time the run is repeated."""
    return np.random.default_rng([SEED + 11, a, d, s]).permutation(P)


def _slot_of(t: float) -> int:
    h = t % 24
    s = 0
    for i, st in enumerate(SLOT_START):
        if h >= st:
            s = i
    return s


def _elig(cap: np.ndarray, k: int, t: float) -> bool:
    return next_eligible(k, t, cap) <= t + 1e-12


def fcfs(issues: list[dict], cap: np.ndarray, free0: list[float]) -> dict[int, tuple[float, float, float]]:
    free = list(free0)
    out = {}
    for it in sorted(issues, key=lambda x: (x["open"], x["id"])):
        start, k = earliest_start(free, cap, it["open"])
        arrive = start + TRAVEL_H
        finish = arrive + it["service"]
        free[k] = finish
        out[it["id"]] = (start, arrive, finish)
    return out


def chief(issues: list[dict], cap: np.ndarray, free0: list[float], pred_a: np.ndarray, sev: float,
          background: list[dict], place_posts: bool = True, agent: int = 0) -> tuple[dict[int, tuple[float, float, float]], dict[int, bool]]:
    """pred_a: (TEST_DAYS, P, S) predicted demand for this agent. Returns {issue id: (start, arrive, finish)} and, per
    issue, whether a crew was placed at its place when it opened.

    Free crews are placed at the top place-slots by score at the start of every slot, and again whenever a crew finishes
    and nobody is waiting (a free crew goes to the best place no other crew holds). A placed crew that is sent to a far
    issue leaves its place."""
    free = list(free0)
    posted: list[int | None] = [None, None, None]
    post_score = [0.0, 0.0, 0.0]
    queue: deque = deque()
    out: dict[int, tuple[float, float, float]] = {}
    placed_at_open: dict[int, bool] = {}
    open_issues: list[dict] = [dict(b, finish=b["finish"]) for b in background]  # background: opened before the window
    ev: list = []
    seq = 0

    def push(t, prio, kind, payload):
        nonlocal seq
        heapq.heappush(ev, (t, prio, seq, kind, payload))
        seq += 1

    for d in range(TEST_START, N_DAYS + 2):
        push(24.0 * d, 1, "wake", None)
        push(24.0 * d + 6.0, 1, "wake", None)  # the day crews start
        if d < N_DAYS:
            for s in range(S):
                push(24.0 * d + SLOT_START[s], 2, "slot", (d, s))
    for it in issues:
        push(it["open"], 3, "arrive", it)
    for k in range(3):  # crews still busy with work from before the window free up at their snapshot time
        push(free[k], 0, "free", k)

    def idle(now: float) -> list[int]:
        return [k for k in range(3) if free[k] <= now + 1e-12 and _elig(cap, k, now)]

    def choose(now: float, place: int):
        ids = idle(now)
        if not ids:
            return None
        same = [k for k in ids if posted[k] == place]
        if same:
            return same[0], NEAR_H
        near = [(DIST[posted[k], place], k) for k in ids if posted[k] is not None and NEIGH15[posted[k], place]]
        if near:
            return min(near)[1], NEAR_H
        free_unposted = [k for k in ids if posted[k] is None]
        if free_unposted:
            return free_unposted[0], TRAVEL_H
        k = min(ids, key=lambda j: (post_score[j], j))
        return k, TRAVEL_H

    def assign(k: int, it: dict, now: float, travel: float):
        arrive = now + travel
        finish = arrive + it["service"]
        free[k] = finish
        posted[k] = None
        out[it["id"]] = (now, arrive, finish)
        it["finish"] = finish
        push(finish, 0, "free", k)

    def dispatch_queue(now: float):
        while queue:
            ch = choose(now, queue[0]["place"])
            if ch is None:
                return
            it = queue.popleft()
            assign(ch[0], it, now, ch[1])

    def repost(now: float):
        if not place_posts or queue:
            return
        d = int(now // 24)
        if d < TEST_START or d >= N_DAYS:
            return
        s = _slot_of(now)
        ids = [k for k in idle(now) if posted[k] is None]
        if not ids:
            return
        bl = np.zeros(P)
        for o in open_issues:
            if o["open"] <= now and (o.get("finish") is None or o["finish"] > now):
                bl[o["place"]] += 1
        score = pred_a[d - TEST_START, :, s] * sev * (1 + bl / 5.0)
        order = np.lexsort((_tie_order(agent, d, s), -score))
        taken = {posted[k] for k in range(3) if posted[k] is not None}
        j = 0
        for k in ids:
            while int(order[j]) in taken:
                j += 1
            posted[k] = int(order[j])
            post_score[k] = float(score[order[j]])
            taken.add(int(order[j]))

    while ev:
        t, _, _, kind, payload = heapq.heappop(ev)
        if kind in ("free", "wake"):
            dispatch_queue(t)
            repost(t)
        elif kind == "slot":
            for k in range(3):
                posted[k] = None
            dispatch_queue(t)
            repost(t)
        else:  # arrive
            it = payload
            open_issues.append(it)
            placed_at_open[it["id"]] = any(posted[k] == it["place"] and k in idle(t) for k in range(3))
            if queue:
                queue.append(it)
                dispatch_queue(t)
                continue
            ch = choose(t, it["place"])
            if ch is None:
                queue.append(it)
            else:
                assign(ch[0], it, t, ch[1])
    return out, placed_at_open


def window_issues(sim: dict) -> tuple[list[list[dict]], list[list[dict]]]:
    iss = sim["iss"]
    per, bg = [[] for _ in range(A)], [[] for _ in range(A)]
    t0 = TEST_START * 24.0
    for i in range(len(iss["open"])):
        a = int(iss["agent"][i])
        if iss["open"][i] >= t0:
            per[a].append(dict(id=i, place=int(iss["place"][i]), open=float(iss["open"][i]), service=float(iss["service"][i]),
                               sim_start=float(iss["start"][i]), sim_finish=float(iss["finish"][i])))
        elif iss["finish"][i] > t0:
            bg[a].append(dict(id=i, place=int(iss["place"][i]), open=float(iss["open"][i]), finish=float(iss["finish"][i])))
    for a in range(A):
        per[a].sort(key=lambda x: (x["open"], x["id"]))
    return per, bg


def cell_hotspots(sim: dict, C: np.ndarray, per: list[list[dict]]) -> list[tuple[int, int, int, int, int]]:
    """Hotspot cells (agent, day, slot, place, first issue id): 3 or more reports and at least one issue opened there."""
    cells: dict[tuple[int, int, int, int], int] = {}
    for a in range(A):
        for it in per[a]:  # sorted by open time: the first one wins
            d = int(it["open"] // 24)
            s = _slot_of(it["open"])
            key = (a, d, s, it["place"])
            if key not in cells:
                cells[key] = it["id"]
    out = []
    for (a, d, s, p), iid in cells.items():
        if C[a, d, p, s] >= 3:
            out.append((a, d, s, p, iid))
    out.sort()
    return out


def run_policy(sim: dict, C: np.ndarray, pred: np.ndarray | None, per, bg, check: bool = True) -> dict:
    cal = sim["cal"]
    free0 = sim["free_snapshot"]
    res: dict[int, tuple[float, float, float]] = {}
    placed: dict[int, bool] = {}
    for a in range(A):
        cap = cal["cap"][a]
        if pred is None:
            out = fcfs(per[a], cap, list(free0[a]))
            if check:  # the replay of the history's own dispatcher must equal the history
                for it in per[a]:
                    st, arr, fin = out[it["id"]]
                    assert abs(st - it["sim_start"]) < 1e-6 and abs(fin - it["sim_finish"]) < 1e-6, ("FCFS replay differs from history", a, it)
        else:
            out, pl = chief(per[a], cap, list(free0[a]), pred[a], SEVERITY[AGENTS[a]], bg[a], agent=a)
            placed.update(pl)
        res.update(out)
    ttf = np.array([res[i][2] - o for a in range(A) for i, o in ((it["id"], it["open"]) for it in per[a])])
    hot = cell_hotspots(sim, C, per)
    missed = 0
    for a, d, s, p, iid in hot:
        was_placed = placed.get(iid, False)
        arrive = res[iid][1]
        opn = next(it["open"] for it in per[a] if it["id"] == iid)
        if (not was_placed) and (arrive - opn) > WAIT_LIMIT_H:
            missed += 1
    by_agent = {AGENTS[a]: {"avg_ttf_h": float(np.mean([res[it["id"]][2] - it["open"] for it in per[a]])), "n": len(per[a])}
                for a in range(A) if per[a]}
    return {"avg_ttf_h": float(ttf.mean()), "hotspots_missed": int(missed), "hotspots": len(hot), "crews": 3 * A,
            "n_issues": int(len(ttf)), "by_agent": by_agent, "res": res}


def replay_checkpoint(sim: dict, C: np.ndarray, pred: np.ndarray, c: int, cache: dict) -> dict:
    if "per" not in cache:
        cache["per"], cache["bg"] = window_issues(sim)
        cache["fcfs"] = run_policy(sim, C, None, cache["per"], cache["bg"])
    ch = run_policy(sim, C, pred, cache["per"], cache["bg"])
    return {"checkpoint": c, "chief": ch, "fcfs": cache["fcfs"]}
