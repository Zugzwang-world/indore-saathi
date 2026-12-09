#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["lightgbm==4.7.0", "numpy==2.5.5", "scikit-learn==1.9.1"]
# ///
"""B14, a reference for FIGS (the thinking partner's scratch read, 9 Dec 2026). Not product code: fold it into
scripts/loop/figs.py and leave this file where it is.

What do the day-1 and the day-90 checkpoint models say about a large-event evening at BCC?

    uv run docs/briefs/B14/summit_models.py            prints the read
    uv run docs/briefs/B14/summit_models.py --json F   also writes it to F (a path outside model/ and web/content/model/)

Read only. It imports model/ exactly as model/run.py does, fits the checkpoint models in memory (the fit is seeded, so it
is the same every time) and writes nothing under model/ or web/content/model/. About 15 seconds.

The method is model/write_decisions.py's own (scenario_features, chief_inputs), moved from Rajwada to BCC:
  * the base is each checkpoint's state at the end of its training window (X[:, TEST_START]);
  * the evening is a dry Monday with no festival (14 Dec 2026 is a Monday), once with no event and once with one large
    event at BCC, marked the way the simulator marks it (model/sim.py, venue_sub and the event flag): crowd 3 and event 1 at
    BCC's own four places, crowd 2 and event 1 at any other place within 600 m (today there is none);
  * "with a light out" adds one open streetlight outage on the parking road (lights_out + 1 at it and within 600 m);
  * the figures are expected reports at BCC's four places over 18:00 to 24:00 (the slots 18-21 and 21-24);
  * times = with / max(usual, 0.2), the floor chief_inputs uses.
The parity lines must print Rang Panchami's stored numbers (decisions.json: day 1 1.0; day 90 55.2, 10.8, 5.1) and the
curve's hits (23 and 222 of 560). If they do not, stop: the read is not the files' models.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "model"))

import numpy as np  # noqa: E402

import common  # noqa: E402
import evaluate as E  # noqa: E402
from common import A, AGENTS, DEMAND_ALL, NEIGH06, NEIGH15, N_DAYS, P, PIDX, S, SLOTS, START, TEST_START  # noqa: E402
from features import demand_features  # noqa: E402
from sim import simulate  # noqa: E402

IX = {n: i for i, n in enumerate(DEMAND_ALL)}
BCC_OWN = ["bcc", "bcc-food-court", "bcc-parking-road", "bcc-gate-2"]
OWN = np.zeros(P, dtype=bool)
OWN[[PIDX[x] for x in BCC_OWN]] = True
NEXT_TO = NEIGH06[PIDX["bcc"]] & ~OWN
EVENING = [SLOTS.index("18-21"), SLOTS.index("21-24")]
SHOWN = ["event_ops", "sanitation", "traffic", "women_safety", "streetlights"]
MONDAY = 0


def evening(base: np.ndarray, event: bool, lights: int = 0, size: int = 3) -> np.ndarray:
    X = base.copy()
    X[..., IX["dow"]] = MONDAY
    X[..., IX["weekend"]] = 0
    for k in ("monsoon", "rain_1d", "rain_7d", "festival", "event", "crowd"):
        X[..., IX[k]] = 0
    if event:
        crowd = np.zeros(P)
        crowd[OWN] = size
        crowd[NEXT_TO] = np.maximum(crowd[NEXT_TO], size - 1)
        near = (NEIGH06 & OWN[None, :]).any(axis=1)
        X[:, :, :, IX["crowd"]] = crowd[None, :, None]
        X[:, OWN | near | (crowd >= 2), :, IX["event"]] = 1
    if lights:
        road = PIDX["bcc-parking-road"]
        m = NEIGH06[road].copy()
        m[road] = True
        X[:, m, :, IX["lights_out"]] += lights
    return X


def rang(base: np.ndarray, festival: bool) -> np.ndarray:
    """model/write_decisions.py scenario_features, word for word: the parity check."""
    X = base.copy()
    X[..., IX["dow"]] = 5
    X[..., IX["weekend"]] = 1
    for k in ("monsoon", "rain_1d", "rain_7d", "festival", "event", "crowd"):
        X[..., IX[k]] = 0
    if festival:
        X[..., IX["festival"]] = 1
        r = PIDX["rajwada"]
        near = np.zeros(P, dtype=bool)
        near[r] = True
        near |= NEIGH15[r]
        X[:, near, :, IX["event"]] = 1
        X[:, near, :, IX["crowd"]] = 3
    return X


def predict(res: dict, X: np.ndarray) -> np.ndarray:
    out = np.zeros((A, P, S))
    for a in range(A):
        out[a] = res["models"][a].predict(X[a].reshape(-1, X.shape[-1])).reshape(P, S)
    return out


def own(pred: np.ndarray, agent: str) -> float:
    return float(pred[common.AIDX[agent]][OWN][:, EVENING].sum())


def main() -> None:
    sim = simulate()
    C = E.counts_tensor(sim)
    cal = sim["cal"]
    size = np.zeros(N_DAYS, dtype=int)
    for e in cal["events"]:
        if e["venue"] == "bcc":
            size[e["day"]] = max(size[e["day"]], e["size"])
    out: dict = {"reports": int(sim["n_reports"]), "bcc_event_days": {str(k): int((size == k).sum()) for k in (1, 2, 3)}, "days": {}}
    print(f"sim: {sim['n_reports']} reports. BCC event days in the whole history, by size: {out['bcc_event_days']}")
    for c in (1, 90):
        res = E.run_checkpoint(sim, C, c, {})
        base = demand_features(sim, res["launch"])[:, TEST_START]
        # parity
        pf, pw = predict(res, rang(base, True)), predict(res, rang(base, False))
        r = PIDX["rajwada"]
        area = np.zeros(P, dtype=bool)
        area[r] = True
        area |= NEIGH15[r]
        a = common.AIDX["sanitation"]
        by = pf[a][area].sum(axis=0)
        s = int(np.argmax(by))
        fest, usual = float(by[s]), float(pw[a][area][:, s].sum())
        print(f"\nday {c}: parity: hits {res['pooled']['hits']} of {res['pooled']['of']}; Rang Panchami, Sanitation, {SLOTS[s]}: "
              f"{fest:.1f} against a usual {usual:.1f}, {fest / max(usual, 0.2):.1f} times")
        seen = size[res["launch"]:TEST_START]
        row: dict = {"hits": int(res["pooled"]["hits"]), "of": int(res["pooled"]["of"]),
                     "rang": {"reports": round(fest, 1), "usual": round(usual, 1), "times": round(fest / max(usual, 0.2), 1)},
                     "bcc_event_nights_seen": {"all": int((seen >= 1).sum()), **{str(k): int((seen == k).sum()) for k in (1, 2, 3)}},
                     "train": {"from": (START + __import__("datetime").timedelta(days=int(res["launch"]))).isoformat(),
                               "to": (START + __import__("datetime").timedelta(days=int(TEST_START - 1))).isoformat()},
                     "agents": {}}
        print(f"day {c}: BCC event nights inside its training days: {row['bcc_event_nights_seen']}")
        usual_p, event_p, dark_p = predict(res, evening(base, False)), predict(res, evening(base, True)), predict(res, evening(base, True, lights=1))
        for ag in SHOWN:
            u, e, d = own(usual_p, ag), own(event_p, ag), own(dark_p, ag)
            peak = SLOTS[EVENING[int(np.argmax(event_p[common.AIDX[ag]][OWN][:, EVENING].sum(axis=0)))]]
            row["agents"][ag] = {"usual": round(u, 2), "event": round(e, 2), "times": round(e / max(u, 0.2), 1), "peak": peak,
                                 "light_out": round(d, 2), "light_out_times": round(d / max(e, 0.2), 1)}
            print(f"  {ag:13s} a usual evening {u:5.2f} | the event evening {e:5.2f} ({e / max(u, 0.2):4.1f} times, peak {peak}) | "
                  f"and one light out on the parking road {d:5.2f} ({d / max(e, 0.2):3.1f} times the same evening)")
        out["days"][str(c)] = row
    # What the simulated world itself did on BCC's event evenings (for the lead's eye only; never on a screen).
    fest = cal["festival"].astype(bool)
    print("\nthe simulated history itself, reports at BCC's four places over 18:00 to 24:00, mean per evening:")
    for ag in SHOWN:
        eve = C[common.AIDX[ag]][:, OWN][:, :, EVENING].sum(axis=(1, 2))
        print(f"  {ag:13s} no event {eve[(size == 0) & ~fest].mean():5.2f} | small {eve[size == 1].mean():5.2f} | medium {eve[size == 2].mean():5.2f} | large {eve[size == 3].mean():5.2f}")
    if "--json" in sys.argv:
        Path(sys.argv[sys.argv.index("--json") + 1]).write_text(json.dumps(out, indent=1))


if __name__ == "__main__":
    main()
