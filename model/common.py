"""Shared constants, the places, the routing port and the calendar of the simulated half year.

Everything here is SIMULATED: a real model, trained and validated for real, on 180 simulated days of Indore. It proves
the method, not the city's numbers. Never "trained on citizens' data".
"""
from __future__ import annotations

import json
import math
from datetime import date, timedelta
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "web" / "content"
EXPORT = CONTENT / "model"
# Intermediates (gitignored, rebuilt by `run.py all`). One folder per checkout.
WORK = ROOT / "out" / "model"

SEED = 2036
N_DAYS = 180
START = date(2026, 6, 3)  # day 1, a Wednesday
END = START + timedelta(days=N_DAYS - 1)  # 29 Nov 2026, a Sunday
TEST_DAYS = 28
TEST_START = N_DAYS - TEST_DAYS  # 0-based index of 2 Nov 2026
CHECKPOINTS = [1, 7, 30, 60, 90]
BACKTEST_ORIGINS = [90, 104, 118, 132, 146, 160]  # 1-based day numbers
BACKTEST_SPAN = 14
TOP_K = 20
VERSION = "b9-model-1"

AGENTS = ["sanitation", "women_safety", "traffic", "emergency", "roads", "water", "streetlights", "event_ops"]
A = len(AGENTS)
AIDX = {a: i for i, a in enumerate(AGENTS)}
SEVERITY = {"emergency": 5, "women_safety": 4, "water": 3, "traffic": 3, "roads": 2, "streetlights": 2,
            "sanitation": 2, "event_ops": 2}

# The slots in the order the day runs (00-06 is the early morning of the date). The contract's HOUR_BANDS order is
# ['06-10', '10-14', '14-18', '18-21', '21-24', '00-06'] (used in the exported files).
SLOTS = ["00-06", "06-10", "10-14", "14-18", "18-21", "21-24"]
S = len(SLOTS)
SLOT_START = [0, 6, 10, 14, 18, 21]
SLOT_END = [6, 10, 14, 18, 21, 24]
SLOT_LEN = [e - s for s, e in zip(SLOT_START, SLOT_END)]
HOUR_BANDS = ["06-10", "10-14", "14-18", "18-21", "21-24", "00-06"]

KINDS = ["garbage", "safety", "water", "road", "crowd", "event", "place", "emergency", "other"]
KIDX = {k: i for i, k in enumerate(KINDS)}
SIGNALS = ["women_safety", "dark_spot", "congestion", "blocked_road", "venue_crowd", "medical", "fire", "accident"]
SIDX = {s: i for i, s in enumerate(SIGNALS)}
LANGS = ["hi", "en", "hinglish"]

# contract/README.md, Merge rules (web/server/merge.ts MERGE_RULES): distance in metres, window in hours.
MERGE_RULES = {
    "garbage": (120, 12), "safety": (200, 12), "water": (150, 48), "road": (100, 24 * 7),
    "crowd": (200, 3), "emergency": (150, 2), "event": None, "place": None, "other": None,
}
PLACE_WINDOW_H = 24 * 7

DEMAND_FEATURES = ["c1", "c7", "c14", "c28", "c7_place", "neigh_c7", "hour", "dow", "weekend", "festival", "event",
                   "crowd", "monsoon", "rain_1d", "rain_7d", "backlog", "verified_28d"]
# Appended after the spec's 17 (MODEL-SPEC section 2 allows appending; written up under Spec changes).
EXTRA_FEATURES = ["lights_out"]
DEMAND_ALL = DEMAND_FEATURES + EXTRA_FEATURES
TTF_FEATURES = ["hour", "weekend", "festival", "crowd", "rain_1d", "backlog_agent", "capacity", "people",
                "photo_verified", "urgency", "old_city", "ttf_recent"]
DOUBT_FEATURES = [f"agent_{a}" for a in AGENTS] + ["hour", "c28", "neigh_c7", "photo_attached", "festival", "rain_1d"]


def day_date(d: int) -> date:
    return START + timedelta(days=d)


def day_index(iso: str) -> int:
    y, m, dd = (int(x) for x in iso.split("-"))
    return (date(y, m, dd) - START).days


def iso(d: int) -> str:
    return day_date(d).isoformat()


# ---- places ----
PLACES = json.loads((CONTENT / "places.json").read_text())
P = len(PLACES)
PID = [p["id"] for p in PLACES]
PIDX = {p["id"]: i for i, p in enumerate(PLACES)}
PTYPE = [p["type"] for p in PLACES]
PAREA = [p["area"] for p in PLACES]
LAT = np.array([p["lat"] for p in PLACES])
LON = np.array([p["lon"] for p in PLACES])


def haversine_matrix() -> np.ndarray:
    R = 6371008.8
    lat = np.radians(LAT)[:, None]
    lon = np.radians(LON)[:, None]
    dlat = lat.T - lat
    dlon = lon.T - lon
    h = np.sin(dlat / 2) ** 2 + np.cos(lat) * np.cos(lat.T) * np.sin(dlon / 2) ** 2
    return 2 * R * np.arcsin(np.minimum(1.0, np.sqrt(h)))


DIST = haversine_matrix()
NEIGH15 = (DIST <= 1500) & ~np.eye(P, dtype=bool)  # MODEL-SPEC: neighbours within 1.5 km
NEIGH06 = (DIST <= 600) & ~np.eye(P, dtype=bool)  # 'next to' for events and for lights_out
NEIGH_IDS = {PID[i]: [PID[j] for j in range(P) if NEIGH15[i, j]] for i in range(P)}

OLD_CITY_AREAS = ["Old City", "Itwaria Bazaar", "Rajmohalla", "Chhatri Bagh", "Lal Bagh", "Chhoti Gwaltoli",
                  "Central Indore", "MG Road", "M.G. Road"]
OLD_CITY = np.array([a in OLD_CITY_AREAS for a in PAREA])

# ---- routing (a faithful port of web/server/ops/route.ts, over the same handles rows) ----
_AGENTS_FILE = json.loads((CONTENT / "agents.json").read_text())
_HANDLES = [(g["id"], h) for g in _AGENTS_FILE["agents"] for h in g["handles"]]


def route(kind: str, signals: tuple | list = ()) -> tuple[str, list[str]]:
    has = set(signals)
    best = None  # (id, score)
    secondary: list[str] = []
    for aid, h in _HANDLES:
        if kind not in h["kinds"]:
            continue
        by_signal = len(h["signals"]) > 0 and any(s in has for s in h["signals"])
        if len(h["signals"]) > 0 and not by_signal:
            continue
        if h["as"] == "secondary":
            if by_signal and aid not in secondary:
                secondary.append(aid)
            continue
        score = 2 if by_signal else 1
        if best is None or score > best[1]:
            best = (aid, score)
    fallback = next((aid for aid, h in _HANDLES if h["as"] == "primary" and kind in h["kinds"]), "event_ops")
    primary = best[0] if best else fallback
    return primary, [s for s in secondary if s != primary]


def jdump(obj, path: Path, indent=None) -> None:
    """Deterministic JSON: sorted nothing (insertion order), compact, utf-8, trailing newline."""
    path.parent.mkdir(parents=True, exist_ok=True)
    if indent is None:
        s = json.dumps(obj, separators=(",", ":"), ensure_ascii=False, allow_nan=False)
    else:
        s = json.dumps(obj, indent=indent, ensure_ascii=False, allow_nan=False)
    path.write_text(s + "\n", encoding="utf-8")


def sig(x: float, digits: int = 7) -> float:
    """Round to `digits` significant digits (JSON-stable)."""
    if x == 0 or not math.isfinite(x):
        return float(x) if math.isfinite(x) else 0.0
    return float(f"{x:.{digits}g}")


def r(x: float, n: int = 4) -> float:
    return round(float(x), n)
