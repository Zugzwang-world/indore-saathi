"""The simulated history: 180 days of Indore, seed 2036. SIMULATED. It proves the method, not the city's numbers.

The models never see the rules below, only the features (features.py). The rules are written up in NOTES.md so a reader
can check what the model found and what it missed.

What is simulated, per slot of the day (00-06, 06-10, 10-14, 14-18, 18-21, 21-24):
  1. new incidents per agent x place, a Poisson draw whose rate carries the planted cause and effect (calendar, weather,
     crowds, open outages, backlog), then each incident is a burst of one or more reports from different people;
  2. repeat reports from issues that are still open (persistence through backlog);
  3. merging by the contract's rules (same kind, within the kind's distance and window) into issues;
  4. a crew dispatcher (first come, first served, 3 crews per agent, sometimes 2): the issue waits for a crew, the crew
     travels 1.2 h, works for a service time that depends on the place, hour, photo, urgency, weather and crowds, and the
     time to fix is the sum. The backlog and the capacity therefore shape the time to fix by queueing, not by a formula.
"""
from __future__ import annotations

import math
from datetime import date

import numpy as np

from common import (A, AGENTS, AIDX, DIST, KIDX, KINDS, LANGS, MERGE_RULES, N_DAYS, NEIGH06, NEIGH15, OLD_CITY, P, PAREA,
                    PID, PIDX, PLACE_WINDOW_H, PTYPE, S, SEED, SIDX, SIGNALS, SLOT_LEN, SLOT_START, START, route)

# ---------------------------------------------------------------------------------------------------------------------
# Tunables (calibrated once by hand against MODEL-SPEC section 1: about 100 to 140 reports a day, the category mix).
# ---------------------------------------------------------------------------------------------------------------------
INC_PER_DAY = {"sanitation": 8.8, "streetlights": 3.4, "roads": 2.7, "water": 3.6, "traffic": 3.3, "women_safety": 2.6,
               "event_ops": 1.8, "emergency": 2.0}
# Repeat reports per open-issue hour (times the stream's slot profile, scaled so its peak slot is 1).
REPEAT = {"sanitation": 0.055, "streetlights": 0.30, "roads": 0.25, "water": 0.035, "traffic": 0.12,
          "women_safety": 0.05, "event_ops": 0.04, "emergency": 0.15}
# Mean on-site service time in hours, before the multipliers.
SERVICE = {"sanitation": 1.5, "streetlights": 5.5, "roads": 7.0, "water": 2.3, "traffic": 0.8, "women_safety": 0.9,
           "event_ops": 1.2, "emergency": 0.5}
TRAVEL_H = 1.2
PHOTO = {"sanitation": 0.50, "streetlights": 0.25, "roads": 0.55, "water": 0.50, "traffic": 0.20, "women_safety": 0.12,
         "event_ops": 0.30, "emergency": 0.20}
PEOPLE_KAPPA = {"sanitation": 0.45, "streetlights": 0.60, "roads": 1.00, "water": 0.45, "traffic": 0.55,
                "women_safety": 0.50, "event_ops": 0.4, "emergency": 0.2}
REJECT_P = {"sanitation": 0.15}  # others 0.08

PROFILE = {
    "sanitation": [0.30, 1.2, 1.0, 0.8, 0.9, 0.6],
    "women_safety": [0.3, 0.2, 0.2, 0.3, 0.8, 1.6],
    "traffic": [0.05, 1.0, 0.6, 0.8, 1.6, 0.5],
    "emergency": [0.4, 0.9, 1.0, 1.0, 1.1, 0.8],
    "roads": [0.05, 1.0, 1.2, 1.0, 0.5, 0.1],
    "water": [0.1, 1.5, 0.8, 0.5, 1.0, 0.2],
    "streetlights": [0.5, 0.0, 0.0, 0.0, 0.8, 1.0],  # only 18:00 to 06:00
    "event_ops": [0.05, 0.1, 0.3, 0.6, 1.4, 1.0],
}
STALL_PROFILE = {  # sanitation at the food-stall places: nights, not mornings
    "sarafa": [0.8, 0.1, 0.1, 0.1, 0.6, 2.2],
    "56-dukan": [0.2, 0.1, 0.2, 0.4, 1.8, 1.2],
    "rajwada-stalls": [0.8, 0.2, 0.2, 0.4, 0.8, 2.0],
}
STALLS = ["sarafa", "56-dukan", "rajwada-stalls"]
STALL_BOOST = {"sarafa": 8.0, "56-dukan": 6.0, "rajwada-stalls": 8.0}
CW = np.array([0.7, 0.5, 0.5, 0.6, 1.0, 1.0])  # how much of a place's crowd shows in each slot
# Weekly rhythm, Monday first: complaints are not even across the week.
DOW = {
    "sanitation": [1.20, 1.00, 0.95, 0.95, 1.00, 1.00, 0.90],
    "roads": [1.10, 1.10, 1.10, 1.10, 1.10, 0.85, 0.70],
    "water": [1.25, 1.15, 0.95, 0.95, 0.95, 0.90, 0.90],
    "women_safety": [0.85, 0.85, 0.85, 0.90, 1.20, 1.40, 1.10],
    "streetlights": [1.0] * 7,
    "traffic": [1.10, 1.10, 1.10, 1.10, 1.10, 0.85, 0.85],
    "emergency": [1.0, 1.0, 1.0, 1.0, 1.0, 1.2, 1.2],
    "event_ops": [0.9, 0.9, 0.9, 1.0, 1.2, 1.2, 1.0],
}
# Local episodes: a chronic defect (a broken drain, a failing transformer, a bad junction) keeps one agent's reports at one
# place high for a while, then goes away. New episodes per day (each lasts 5 to 25 days, rate x about 4).
EPISODES = {"sanitation": 0.35, "streetlights": 0.25, "roads": 0.20, "water": 0.25, "traffic": 0.15, "women_safety": 0.10,
            "event_ops": 0.04, "emergency": 0.02}

TYPE_W = {
    "sanitation": {"market": 2.0, "heritage": 1.2, "venue": 1.0, "road": 0.6, "square": 0.8, "landmark": 0.8, "transport": 1.3, "area": 1.0},
    "streetlights": {"road": 1.8, "square": 1.0, "area": 1.4, "market": 0.8, "heritage": 0.7, "venue": 0.7, "landmark": 0.8, "transport": 0.8},
    "roads": {"road": 2.2, "square": 1.5, "area": 1.0, "market": 0.9, "heritage": 0.4, "venue": 0.6, "landmark": 0.5, "transport": 0.8},
    "water": {"area": 2.0, "market": 0.8, "heritage": 0.9, "venue": 0.4, "road": 0.3, "square": 0.7, "landmark": 0.8, "transport": 0.6},
    "traffic": {"square": 2.2, "road": 1.6, "transport": 1.5, "market": 1.2, "venue": 1.0, "landmark": 0.7, "heritage": 0.6, "area": 0.4},
    "women_safety": {"transport": 1.8, "market": 1.3, "road": 1.0, "square": 0.8, "heritage": 0.9, "venue": 0.7, "landmark": 0.7, "area": 0.5},
    "event_ops": {"venue": 3.0, "landmark": 1.0, "heritage": 1.2, "market": 0.8, "square": 0.5, "road": 0.3, "transport": 0.5, "area": 0.2},
    "emergency": {"road": 1.5, "square": 1.2, "market": 1.0, "transport": 1.0, "area": 0.6, "heritage": 0.6, "venue": 0.7, "landmark": 0.6},
}
# Hidden place sets (the model never sees them; it sees only counts and flags).
LOW_LYING = ["lal-bagh", "chhatri-bagh", "kanch-mandir", "gangwal-bus-stand", "pipliyapala", "khajrana-lake",
             "tilak-nagar", "chandan-nagar-square", "rau", "mhow-naka", "choithram-mandi"]
DARK_LANES = ["sarafa", "indore-junction", "gangwal-bus-stand", "bcc-parking-road", "lal-bagh", "kanch-mandir",
              "super-corridor", "mhow-naka", "ab-road", "chhatri-bagh"]
POTHOLE_ROADS = ["ab-road", "super-corridor", "mg-road", "airport", "yashwant-niwas-road", "mhow-naka", "regal-square",
                 "choithram-mandi", "dewas-naka", "bcc-parking-road"]
STALL_IDX = [PIDX[s] for s in STALLS]

# ---------------------------------------------------------------------------------------------------------------------
# Calendar: weather, festivals, venue events, crews
# ---------------------------------------------------------------------------------------------------------------------


def D(m: int, d: int) -> int:
    return (date(2026, m, d) - START).days


def build_calendar(rng: np.random.Generator) -> dict:
    days = np.arange(N_DAYS)
    dow = np.array([(date.fromordinal(START.toordinal() + int(d))).weekday() for d in days])
    weekend = (dow >= 5).astype(np.int8)
    onset, withdraw = D(6, 20), D(10, 5)
    monsoon = ((days >= onset) & (days < withdraw)).astype(np.int8)

    # Rain days: a two-state chain with a monthly base rate (heavier July and August).
    rain = np.zeros(N_DAYS, dtype=np.int8)
    prev = 0
    for d in days:
        dt = date.fromordinal(START.toordinal() + int(d))
        if d < onset:
            base = 0.05
        elif d < withdraw:
            base = {6: 0.45, 7: 0.72, 8: 0.68, 9: 0.45, 10: 0.2}[dt.month]
        else:
            base = 0.025
        p = min(0.95, max(0.0, base + 0.25 * (prev - base)))
        prev = int(rng.random() < p)
        rain[d] = prev

    crowd = np.zeros((N_DAYS, P), dtype=np.int8)
    festival = np.zeros(N_DAYS, dtype=np.int8)
    fest_name = [""] * N_DAYS

    def add(day: int, places: list[str], level: int):
        for pid in places:
            crowd[day, PIDX[pid]] = max(crowd[day, PIDX[pid]], level)

    def mark(lo: int, hi: int, name: str):
        for d in range(lo, hi + 1):
            festival[d] = 1
            fest_name[d] = name

    # Ganesh Chaturthi 14 Sep to Anant Chaturdashi 25 Sep, the immersion procession passes Rajwada.
    mark(D(9, 14), D(9, 25), "ganesh")
    add(D(9, 14), ["khajrana-ganesh", "bada-ganpati"], 2)
    add(D(9, 14), ["rajwada", "mg-road", "khajrana-square"], 1)
    for d in range(D(9, 15), D(9, 25)):
        wk = weekend[d] == 1
        add(d, ["bada-ganpati", "khajrana-ganesh", "rajwada", "mg-road", "regal-square", "chhatri-bagh"], 1)
        if wk:
            add(d, ["bada-ganpati", "rajwada", "mg-road"], 2)
    add(D(9, 25), ["rajwada", "rajwada-stalls", "mg-road", "bada-ganpati", "kanch-mandir", "regal-square"], 3)
    add(D(9, 25), ["sarafa", "chhatri-bagh", "gangwal-bus-stand"], 2)
    add(D(9, 25), ["khajrana-ganesh"], 1)
    # Navratri 11 to 19 Oct (garba nights), Dussehra 20 Oct.
    mark(D(10, 11), D(10, 20), "navratri")
    for d in range(D(10, 11), D(10, 20)):
        add(d, ["bcc", "bcc-food-court", "bcc-gate-2", "bcc-parking-road", "holkar-stadium", "annapurna-temple"], 2)
        add(d, ["meghdoot-garden", "c21-mall", "vijay-nagar-square", "khajrana-ganesh"], 1)
    for d in (D(10, 17), D(10, 18)):
        add(d, ["bcc", "bcc-food-court", "bcc-gate-2", "bcc-parking-road", "holkar-stadium"], 3)
        add(d, ["vijay-nagar-square", "56-dukan"], 2)
    add(D(10, 20), ["nehru-park", "holkar-stadium"], 3)
    add(D(10, 20), ["lig-square", "regal-square"], 2)
    # Diwali 8 Nov, with the shopping nights before it (Rajwada, Sarafa, MG Road).
    mark(D(11, 2), D(11, 10), "diwali")
    shop = ["rajwada", "rajwada-stalls", "sarafa", "mg-road"]
    more = ["treasure-island", "56-dukan", "sapna-sangeeta", "regal-square", "kanch-mandir", "bada-ganpati"]
    for d in range(D(11, 2), D(11, 5)):
        add(d, shop, 1)
    add(D(11, 5), shop, 2)
    add(D(11, 5), more, 1)
    for d in (D(11, 6), D(11, 7)):
        add(d, shop, 3)
        add(d, more, 2)
    add(D(11, 8), shop, 2)
    add(D(11, 8), more, 1)
    for d in (D(11, 9), D(11, 10)):
        add(d, ["rajwada", "sarafa", "mg-road"], 1)

    # Venue events at BCC (about 4 to 5 a month) and Holkar Stadium (about 2): sizes small, medium, large.
    venue_sub = {"bcc": ["bcc", "bcc-food-court", "bcc-parking-road", "bcc-gate-2"], "holkar-stadium": ["holkar-stadium"]}
    ev_rate = {"bcc": (0.10, 0.25), "holkar-stadium": (0.045, 0.13)}  # (weekday, weekend) chance per day
    event = np.zeros((N_DAYS, P), dtype=np.int8)
    event_venue = np.zeros((N_DAYS, P), dtype=np.int8)  # strength (1 to 3) at the venue's own places
    events = []
    for v, sub in venue_sub.items():
        for d in range(N_DAYS):
            if rng.random() < ev_rate[v][int(weekend[d])]:
                size = int(rng.choice([1, 2, 3], p=[0.5, 0.35, 0.15]))
                events.append({"day": d, "venue": v, "size": size})
                for pid in sub:
                    j = PIDX[pid]
                    crowd[d, j] = max(crowd[d, j], size)
                    event_venue[d, j] = max(event_venue[d, j], size)
                vi = PIDX[v]
                for j in range(P):
                    if NEIGH06[vi, j] and PID[j] not in sub:
                        crowd[d, j] = max(crowd[d, j], size - 1)
    # The event flag: a venue event or a festival gathering at, or next to (within 600 m), the place.
    src = (crowd >= 1) & ((festival[:, None] == 1) | (event_venue >= 1))
    ev_src = (event_venue >= 1) | ((festival[:, None] == 1) & (crowd >= 2))
    for d in range(N_DAYS):
        here = ev_src[d]
        near = (NEIGH06 & here[None, :]).any(axis=1)
        event[d] = (here | near | (src[d] & (crowd[d] >= 2))).astype(np.int8)

    # Crews on shift per agent per day: 3, sometimes 2 (more often on weekends and festival days).
    cap = np.full((A, N_DAYS), 3, dtype=np.int8)
    for a in range(A):
        for d in range(N_DAYS):
            p2 = 0.10 + 0.12 * weekend[d] + 0.08 * festival[d]
            if rng.random() < p2:
                cap[a, d] = 2
    rain1 = np.concatenate([[0], rain[:-1]]).astype(np.int8)
    rain7 = np.array([rain[max(0, d - 7):d].sum() for d in days], dtype=np.int8)
    return dict(dow=dow, weekend=weekend, rain=rain, rain1=rain1, rain7=rain7, monsoon=monsoon, festival=festival,
                fest_name=fest_name, crowd=crowd, event=event, event_venue=event_venue, cap=cap, events=events,
                onset=onset, withdraw=withdraw)


def place_tables(rng: np.random.Generator):
    W = np.zeros((A, P))
    prof = np.zeros((A, P, S))
    for a, ag in enumerate(AGENTS):
        for p in range(P):
            w = TYPE_W[ag][PTYPE[p]] * float(np.exp(rng.normal(0, 1.0)))
            pid = PID[p]
            if ag == "sanitation" and pid in STALL_BOOST:
                w *= STALL_BOOST[pid]
            if ag == "women_safety" and pid in DARK_LANES:
                w *= 3.0
            if ag == "roads" and pid in POTHOLE_ROADS:
                w *= 2.0
            if ag == "water" and pid in LOW_LYING:
                w *= 1.8
            if ag == "event_ops" and pid in ("bcc", "holkar-stadium"):
                w *= 2.0
            W[a, p] = w
            pr = np.array(PROFILE[ag], dtype=float)
            if ag == "sanitation" and pid in STALL_PROFILE:
                pr = np.array(STALL_PROFILE[pid], dtype=float)
            prof[a, p] = pr
    raw = W[:, :, None] * prof
    base = raw / raw.sum(axis=(1, 2), keepdims=True)
    for a, ag in enumerate(AGENTS):
        base[a] *= INC_PER_DAY[ag]
    return W, prof, base


# ---------------------------------------------------------------------------------------------------------------------
# Hidden cause and effect: the multiplier on a stream's incident rate at each place, for one day and slot.
# ---------------------------------------------------------------------------------------------------------------------


def multipliers(ag: str, d: int, s: int, cal: dict, light_here: np.ndarray, light_near: np.ndarray) -> np.ndarray:
    crowd = cal["crowd"][d].astype(float)
    event = cal["event"][d].astype(float)
    evv = cal["event_venue"][d].astype(float)
    weekend = cal["weekend"][d]
    fest = cal["festival"][d]
    rain1 = cal["rain1"][d]
    rain7 = cal["rain7"][d]
    mon = cal["monsoon"][d]
    cw = CW[s]
    m = np.ones(P)
    if ag == "sanitation":
        m *= (1 + 0.5 * crowd * cw) * (1 + 0.3 * event * cw)
        night = s in (0, 4, 5)
        if weekend:
            m *= 1.1
            if night:
                m[STALL_IDX] *= 1.6 / 1.1
        m *= 1.1 if fest else 1.0
        m *= 1.3 if rain1 else 1.0
    elif ag == "streetlights":
        m *= 1.8 if mon else 1.0
        m *= 1.15 if rain1 else 1.0
        m *= 1 + np.minimum(0.25 * light_here + 0.3 * light_near, 1.5)  # outages cluster in neighbouring places
    elif ag == "roads":
        m *= 1 + 0.3 * rain7  # potholes a week after rain
        m *= 1.1 if rain1 else 1.0
    elif ag == "water":
        low = np.zeros(P)
        low[[PIDX[x] for x in LOW_LYING]] = 1.0
        m *= np.where(low > 0, 1 + 2.0 * rain1, 1 + 0.3 * rain1)  # rain-day logging in low-lying places x3
        if d < 22:
            m *= 1 + 0.8 * (22 - d) / 22  # the early-June shortage
    elif ag == "traffic":
        w = np.array([0.3, 0.3, 0.3, 0.5, 1.0, 0.8])[s]
        m *= 1 + (1.0 * crowd + 1.2 * event) * w
        m *= 0.85 if weekend else 1.0
        m *= 1.15 if fest else 1.0
    elif ag == "women_safety":
        m *= 1 + 0.9 * np.minimum(light_here, 2) + 0.4 * np.minimum(light_near, 3)  # dark lanes near open outages
        m *= 1 + 0.25 * crowd * cw
        m *= 1.2 if weekend and s in (4, 5, 0) else 1.0
        m *= 1.2 if fest else 1.0
    elif ag == "event_ops":
        w = np.array([0.1, 0.1, 0.1, 0.4, 1.0, 0.8])[s]
        m *= 1 + (1.2 * crowd + 2.5 * evv) * w
    elif ag == "emergency":
        m *= 1.5 if fest else 1.0
        m *= 1.3 if rain1 else 1.0
    return m


# ---------------------------------------------------------------------------------------------------------------------
# The crew dispatcher, first come, first served (shared with the replay)
# ---------------------------------------------------------------------------------------------------------------------


# Crew shifts: the hours of the day each crew may start a task (crew 3 does not work nights; on a short-staffed day it is off).
SHIFT = [(0.0, 24.0), (0.0, 24.0), (6.0, 22.0)]


def next_eligible(k: int, tau: float, cap: np.ndarray) -> float:
    """The earliest time >= tau at which crew k may start a task: its index is below that day's capacity and the hour is
    inside its shift."""
    while True:
        day = int(tau // 24)
        if day < len(cap) and k >= cap[day]:
            tau = (day + 1) * 24.0
            continue
        h = tau - day * 24.0
        lo, hi = SHIFT[k]
        if h < lo:
            return day * 24.0 + lo
        if h >= hi:
            tau = (day + 1) * 24.0
            continue
        return tau


def earliest_start(free: list[float], cap: np.ndarray, t_open: float) -> tuple[float, int]:
    """The earliest time a crew can start a task opened at t_open, and which crew (ties: the lowest index)."""
    best_t, best_k = math.inf, -1
    for k, f in enumerate(free):
        tau = next_eligible(k, max(f, t_open), cap)
        if tau < best_t:
            best_t, best_k = tau, k
    return best_t, best_k


def service_hours(ag: str, rng: np.random.Generator, t_open: float, place: int, photo_verified: bool, people: int,
                  urgency: int, d: int, cal: dict, eta: float) -> tuple[float, int]:
    hour = t_open % 24
    m = 1.0
    night = hour >= 21 or hour < 6
    if night:
        m *= 1.4 if ag in ("sanitation", "streetlights") else 1.15
    if OLD_CITY[place]:
        m *= 1.35  # the old city's lanes
    if photo_verified:
        m *= 0.8
    if people >= 3:
        m *= 0.9
    m *= {0: 1.25, 1: 1.0, 2: 0.7}[urgency]
    if cal["rain1"][d]:
        m *= 1.25 if ag in ("roads", "water", "sanitation") else 1.08
    c = int(cal["crowd"][d, place])
    m *= 1 + 0.1 * c
    if cal["weekend"][d]:
        m *= 1.1
    m *= math.exp(eta)
    svc = SERVICE[ag] * m * float(np.exp(rng.normal(0, 0.35) - 0.35 ** 2 / 2))
    rej = 0
    p_rej = REJECT_P.get(ag, 0.08)
    if rng.random() < p_rej:
        rej = 1
        svc += float(rng.uniform(2, 4))
        if rng.random() < 0.2:
            rej = 2
            svc += float(rng.uniform(2, 4))
    return svc, rej


# ---------------------------------------------------------------------------------------------------------------------
# The simulation
# ---------------------------------------------------------------------------------------------------------------------


def stream_content(ag: str, rng: np.random.Generator, venue_near: bool) -> tuple[str, tuple]:
    u = rng.random()
    if ag == "sanitation":
        return "garbage", ()
    if ag == "streetlights":
        return "safety", (("dark_spot",) if u < 0.85 else ())
    if ag == "women_safety":
        return "safety", (("women_safety", "dark_spot") if u < 0.55 else ("women_safety",))
    if ag == "roads":
        return "road", ()
    if ag == "water":
        return "water", ()
    if ag == "traffic":
        v = 0.30 if venue_near else 0.08
        if u < v:
            return "crowd", ("venue_crowd",)
        if u < v + 0.78 * (1 - v):
            return "crowd", ("congestion",)
        return "crowd", ()
    if ag == "event_ops":
        return ("event" if u < 0.6 else "place"), ()
    sig = "medical" if u < 0.4 else ("accident" if u < 0.8 else "fire")
    return "emergency", (sig,)


def simulate(seed: int = SEED) -> dict:
    rng = np.random.default_rng(seed)
    cal = build_calendar(rng)
    W, prof, base = place_tables(rng)

    # City-wide daily level per agent (AR(1)) and the crews' efficiency drift (AR(1)).
    level = np.zeros((A, N_DAYS))
    eta = np.zeros((A, N_DAYS))
    for a in range(A):
        l = e = 0.0
        for d in range(N_DAYS):
            l = 0.5 * l + rng.normal(0, 0.10)
            e = 0.92 * e + rng.normal(0, 0.07)
            level[a, d], eta[a, d] = l, e

    prof_norm = {ag: np.array(PROFILE[ag]) / max(PROFILE[ag]) for ag in AGENTS}

    # local episodes (hidden): the multiplier on an agent's rate at a place, per day
    ep = np.ones((A, N_DAYS, P))
    for a, ag in enumerate(AGENTS):
        wts = W[a] / W[a].sum()
        for d0 in range(-25, N_DAYS):  # episodes already running when the history starts
            for _ in range(int(rng.poisson(EPISODES[ag]))):
                place = int(rng.choice(P, p=wts)) if rng.random() < 0.5 else int(rng.integers(P))
                dur = int(rng.integers(5, 26))
                mult = float(np.exp(rng.normal(np.log(4.0), 0.35)))
                lo, hi = max(d0, 0), min(d0 + dur, N_DAYS)
                if hi > lo:
                    ep[a, lo:hi, place] = np.maximum(ep[a, lo:hi, place], mult)

    free = [[0.0, 0.0, 0.0] for _ in range(A)]  # crews' free-at times (hours since 00:00 of day 1)
    free_snapshot = None
    open_issues: list[dict] = []
    issues: list[dict] = []
    # report columns
    R: dict[str, list] = {k: [] for k in ["day", "t", "slot", "place", "primary", "amask", "kind", "smask", "urgency",
                                           "lang", "people", "photo", "photo_ver", "verified", "false", "issue",
                                           "first", "stream"]}
    daily_cnt = np.zeros((A, N_DAYS, P), dtype=np.int32)  # reports per agent at a place per day (all slots)
    cell_cnt = np.zeros((A, N_DAYS, P, S), dtype=np.int32)  # the same per slot (the c28 feature of the doubt model)
    mu_store = np.zeros((A, N_DAYS, P, S), dtype=np.float32)  # the true new-incident rate (for the oracle check only)

    def add_report(d, t, s, place, stream_a, kind, sigs, urgency, lang, people, photo, photo_ver, verified, false,
                   issue_id, first):
        prim, sec = route(kind, sigs)
        mask = 1 << AIDX[prim]
        for x in sec:
            mask |= 1 << AIDX[x]
        smask = 0
        for x in sigs:
            smask |= 1 << SIDX[x]
        R["day"].append(d); R["t"].append(t); R["slot"].append(s); R["place"].append(place)
        R["primary"].append(AIDX[prim]); R["amask"].append(mask); R["kind"].append(KIDX[kind]); R["smask"].append(smask)
        R["urgency"].append(urgency); R["lang"].append(lang); R["people"].append(people); R["photo"].append(int(photo))
        R["photo_ver"].append(int(photo_ver)); R["verified"].append(int(verified)); R["false"].append(int(false))
        R["issue"].append(issue_id); R["first"].append(int(first)); R["stream"].append(stream_a)
        daily_cnt[AIDX[prim], d, place] += 1
        cell_cnt[AIDX[prim], d, place, s] += 1
        for x in sec:
            daily_cnt[AIDX[x], d, place] += 1
            cell_cnt[AIDX[x], d, place, s] += 1

    def draw_urgency(ag: str) -> int:
        u = rng.random()
        if ag == "emergency":
            return 2
        if ag == "women_safety":
            return 2 if u < 0.8 else 1
        return 0 if u < 0.2 else (1 if u < 0.9 else 2)

    def try_merge(kind, place, t, sigs):
        rule = MERGE_RULES[kind]
        best = None
        for iss in open_issues:
            if iss["kind"] != kind or iss["finish"] <= t:
                continue
            hours = abs(t - iss["last_t"])
            if rule is None:
                if kind != "place" or iss["place"] != place or hours > PLACE_WINDOW_H:
                    continue
                dist = 0.0
            else:
                if hours > rule[1]:
                    continue
                dist = 0.0 if iss["place"] == place else float(DIST[iss["place"], place])
                if dist > rule[0]:
                    continue
            if best is None or dist < best[0] or (dist == best[0] and iss["last_t"] > best[1]["last_t"]):
                best = (dist, iss)
        return best[1] if best else None

    for d in range(N_DAYS):
        if d == 152:  # the test window starts: snapshot the crews for the replay
            free_snapshot = [list(f) for f in free]
        for s in range(S):
            t0 = 24.0 * d + SLOT_START[s]
            now = t0
            open_issues[:] = [i for i in open_issues if i["finish"] > now]
            light_here = np.zeros(P)
            for i in open_issues:
                if i["agent"] == "streetlights":
                    light_here[i["place"]] += 1
            light_near = NEIGH06.astype(float) @ light_here
            if s == 0:  # an outage open at the start of the day keeps a lane dark all day (what the day-level feature sees)
                day_light_here, day_light_near = light_here.copy(), light_near.copy()

            # 1. new incidents
            incidents = []
            for a, ag in enumerate(AGENTS):
                lh, ln = (day_light_here, day_light_near) if ag == "women_safety" else (light_here, light_near)
                mu = (base[a, :, s] * multipliers(ag, d, s, cal, lh, ln) * math.exp(level[a, d])
                      * ep[a, d] * DOW[ag][int(cal["dow"][d])])
                mu = mu * np.exp(rng.normal(0, 0.2, P) - 0.02)  # cell-day overdispersion
                mu_store[a, d, :, s] = mu
                k = rng.poisson(mu)
                for p in np.nonzero(k)[0]:
                    for _ in range(int(k[p])):
                        incidents.append((t0 + SLOT_LEN[s] * float(rng.random()), "new", a, int(p), None))
            # 2. repeats from issues open at the slot start
            for iss in open_issues:
                ag = iss["agent"]
                a = AIDX[ag]
                lam = REPEAT[ag] * prof_norm[ag][s] * SLOT_LEN[s]
                n = rng.poisson(lam)
                for _ in range(int(n)):
                    incidents.append((t0 + SLOT_LEN[s] * float(rng.random()), "rep", a, iss["place"], iss))
            incidents.sort(key=lambda x: x[0])

            for t, kindev, a, p, iss in incidents:
                ag = AGENTS[a]
                lang = LANGS[int(rng.choice(3, p=[0.45, 0.2, 0.35]))]
                if kindev == "rep":
                    if iss["finish"] <= t:
                        continue
                    new_person = rng.random() < 0.8
                    if new_person:
                        iss["people"] += 1
                    photo = rng.random() < PHOTO[iss["stream"]] * 0.8
                    pv = bool(photo and rng.random() < 0.65)
                    iss["n_reports"] += 1
                    iss["last_t"] = t
                    ver = pv or iss["people"] >= 2
                    add_report(d, t, s, iss["place"], a, iss["kind"], iss["sigs"], iss["urgency"], lang, iss["people"],
                               photo, pv, ver, False, iss["id"], False)
                    continue
                # a new incident: a burst of one or more reports from different people
                venue_near = bool(cal["event_venue"][d][NEIGH06[p]].any() or cal["event_venue"][d, p])
                kind, sigs = stream_content(ag, rng, venue_near)
                crowd_p = int(cal["crowd"][d, p])
                n_people = 1 + int(rng.poisson(PEOPLE_KAPPA[ag] * (1 + 0.6 * crowd_p)))
                urg = draw_urgency(ag)
                photo = rng.random() < PHOTO[ag]
                pv = bool(photo and rng.random() < 0.7)
                target = try_merge(kind, p, t, sigs)
                if target is not None:
                    # it joins an open issue: repeat complaints (reports that arrived while it was open)
                    for j in range(n_people):
                        target["people"] += 1
                        target["n_reports"] += 1
                        target["last_t"] = max(target["last_t"], t)
                        ph = photo if j == 0 else (rng.random() < PHOTO[ag] * 0.8)
                        pvj = pv if j == 0 else bool(ph and rng.random() < 0.65)
                        add_report(d, t + 0.05 * j, s, p, a, kind, sigs, urg, lang, target["people"], ph, pvj, True,
                                   False, target["id"], False)
                    continue
                single_unverified = n_people == 1 and not pv
                false = False
                if single_unverified:
                    c28 = int(cell_cnt[a, max(0, d - 28):d, p, s].sum())
                    z = (-4.6 + 1.8 * (0 if photo else 1) + 1.1 * (1 if s == 0 else 0) + 1.0 * (1 if c28 == 0 else 0)
                         + 0.4 * cal["festival"][d])
                    false = bool(rng.random() < 1 / (1 + math.exp(-z)))
                if false:
                    add_report(d, t, s, p, a, kind, sigs, urg, lang, 1, photo, False, False, True, -1, True)
                    continue
                # a real issue: dispatch
                svc, rej = service_hours(ag, rng, t, p, pv, n_people, urg, d, cal, float(eta[a, d]))
                backlog_agent = sum(1 for i in open_issues if i["agent"] == ag and i["finish"] > t)
                cap = cal["cap"][a]
                start, k = earliest_start(free[a], cap, t)
                finish = start + TRAVEL_H + svc
                free[a][k] = finish
                iid = len(issues)
                iss2 = dict(id=iid, agent=ag, stream=ag, place=p, kind=kind, sigs=sigs, open=t, last_t=t, start=start,
                            finish=finish, service=svc, rejected=rej, people=n_people, people_open=n_people, photo_ver=pv,
                            urgency=urg, n_reports=n_people, backlog_agent=backlog_agent, day=d, crew=k)
                issues.append(iss2)
                open_issues.append(iss2)
                for j in range(n_people):
                    ph = photo if j == 0 else (rng.random() < PHOTO[ag] * 0.8)
                    pvj = pv if j == 0 else bool(ph and rng.random() < 0.65)
                    add_report(d, t + 0.05 * j, s, p, a, kind, sigs, urg, lang, j + 1, ph, pvj, pvj or (j + 1) >= 2,
                               False, iid, j == 0)

    # ---- arrays ----
    rep = {k: np.array(v) for k, v in R.items()}
    rep["day"] = rep["day"].astype(np.int16)
    n_i = len(issues)
    iss_arr = dict(
        agent=np.array([AIDX[i["agent"]] for i in issues], dtype=np.int8),
        place=np.array([i["place"] for i in issues], dtype=np.int16),
        kind=np.array([KIDX[i["kind"]] for i in issues], dtype=np.int8),
        open=np.array([i["open"] for i in issues]),
        start=np.array([i["start"] for i in issues]),
        finish=np.array([i["finish"] for i in issues]),
        service=np.array([i["service"] for i in issues]),
        rejected=np.array([i["rejected"] for i in issues], dtype=np.int8),
        people_open=np.array([i["people_open"] for i in issues], dtype=np.int16),
        people=np.array([i["people"] for i in issues], dtype=np.int16),
        n_reports=np.array([i["n_reports"] for i in issues], dtype=np.int16),
        photo_ver=np.array([i["photo_ver"] for i in issues], dtype=np.int8),
        urgency=np.array([i["urgency"] for i in issues], dtype=np.int8),
        backlog_agent=np.array([i["backlog_agent"] for i in issues], dtype=np.int16),
        day=np.array([i["day"] for i in issues], dtype=np.int16),
        crew=np.array([i["crew"] for i in issues], dtype=np.int8),
    )
    return dict(episodes=ep, cal=cal, rep=rep, iss=iss_arr, free_snapshot=np.array(free_snapshot), eta=eta, level=level, base=base, mu=mu_store,
                n_reports=len(R["day"]), n_issues=n_i, seed=seed)


if __name__ == "__main__":
    sim = simulate()
    rep = sim["rep"]
    n = sim["n_reports"]
    print("reports", n, "per day", n / N_DAYS, "issues", sim["n_issues"])
    for a, ag in enumerate(AGENTS):
        print(ag, "primary share", (rep["primary"] == a).mean().round(3), "per day", (rep["primary"] == a).sum() / N_DAYS)
