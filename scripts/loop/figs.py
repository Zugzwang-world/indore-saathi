#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["lightgbm==4.7.0", "numpy==2.5.5", "scikit-learn==1.9.1"]
# ///
"""B13 and B14 FIGS: every figure chapter 6's loop draws, read from the model's files, into web/content/story/loop.figs.json.

    uv run scripts/loop/figs.py            write the file and print what it wrote
    uv run scripts/loop/figs.py --check    write nothing; fail if the file on disk differs (made_at aside)

B14 adds `summit`, the summit night at BCC (docs/briefs/B14-loop-round-2.md, appendix B and C), from two reads that change
nothing: scripts/loop/room.mjs (the site's own computeForecast for the evening, offline; run here with node, its JSON under
out/loop-2/figs/) and the checkpoint read below (from docs/briefs/B14/summit_models.py: the day-1 and day-90 checkpoint
models fitted in memory exactly as model/run.py fits them, asked about a large-event evening at BCC). The checkpoint read
first prints its parity lines (Rang Panchami's stored numbers and the curve's hits); if they differ from the files, it
stops and `summit.plan` is left out (beat 6 is then built from `tonight` alone).

Reads only: web/content/model/{bundle,eval,decisions,state}.json, web/content/numbers.json, web/content/places.json,
web/content/agents.json, web/content/story/loop.json (the bucket names), web/src/components/story/loop/words.ts (the
signals' plain names), and the simulator's own calendar (model/sim.py's build_calendar, imported read only, with the
seed model/run.py runs it at). Writes only web/content/story/loop.figs.json. The 1.1 MB bundle never reaches the browser.

`keys` holds derived figures as the screen writes them ("1,927", "3 Jun 2026"); fig(key) reads numbers.json first, then
`keys`, and no key here repeats one in numbers.json (the script refuses).
"""
from __future__ import annotations

import json
import math
import re
import sys
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CONTENT = ROOT / "web" / "content"
OUT = CONTENT / "story" / "loop.figs.json"
WORDS_TS = ROOT / "web" / "src" / "components" / "story" / "loop" / "words.ts"

# The brief's appendix B: the five buckets, in order, and the signals in each.
BUCKETS = [
    ("recent", ["c1", "c7", "c14", "c28", "c7_place", "neigh_c7"]),
    ("time", ["hour", "dow", "weekend"]),
    ("calendar", ["festival", "event", "crowd"]),
    ("weather", ["monsoon", "rain_1d", "rain_7d"]),
    ("now", ["backlog", "verified_28d", "lights_out"]),
]
# Four places named on the map: the old city's heart, the two ends of the city people know, and the airport.
NAMED = {"rajwada": "Rajwada", "56-dukan": "56 Dukan", "vijay-nagar-square": "Vijay Nagar", "airport": "Airport"}
# The simulator's festival code names (model/sim.py, mark(...)) as the screen says them (model/NOTES.md, the festival dates).
FESTIVAL_NAME = {"ganesh": "Ganesh Chaturthi", "navratri": "Navratri", "diwali": "Diwali"}
# B15: B14's summit keys that no screen word, scene, check or gate reads (grepped 10 Dec 2026). They are still computed (the
# summit block's parity checks use them) but not written, so check.mjs's file-wide set no longer allows their numbers.
UNREAD_KEYS = ("SUMMIT_NOW", "SUMMIT_GARBAGE_AT", "SUMMIT_TRAFFIC_AT", "SUMMIT_DARK_AT", "SUMMIT_REPORTS_N", "SUMMIT_AGENTS_N",
               "SUMMIT_AGENTS_N_WORD", "ROAD_BEFORE_IN10", "ROAD_AFTER_IN10", "BCC_EVENT_DAYS",
               "PLAN_DAY90_LARGE_NIGHTS", "PLAN_DAY90_CROWD_USUAL", "PLAN_DAY1_GARBAGE_TIMES", "PLAN_DAY1_LIGHT_TIMES")
SAFE_W, SAFE_H, MARGIN = 1200, 900, 60
DOW = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]


def load(p: Path):
    return json.loads(p.read_text())


def rel(p: Path) -> str:
    return str(p.relative_to(ROOT))


def day_str(iso: str) -> str:
    d = date.fromisoformat(iso)
    return f"{d.day} {d.strftime('%b')} {d.year}"


def thousands(n) -> str:
    return f"{int(n):,}"


def hours(slot: str) -> str:
    a, b = slot.split("-")
    return f"{a}:00 to {b}:00"


def plain_names(const: str = "SIGNAL_NAME") -> dict[str, str]:
    """The signals' plain names, from loop/words.ts (one source for the screen and this file). B15: SIGNAL_NAME, appendix A's
    plain names checked against model/features.py; B14's short names (FEAT_WORD) are no longer written to the file."""
    src = WORDS_TS.read_text()
    m = re.search(r"export const " + const + r"[^{]*\{(.*?)\n\}", src, re.S)
    if not m:
        sys.exit(f"figs: {const} not found in {rel(WORDS_TS)}")
    return {k: v.replace("’", "'") for k, v in re.findall(r"(\w+): '([^']*)'", m.group(1))}


# ---- the calendar, from the simulator itself ----


_SIM: tuple | None = None


def simulated():
    """One in-memory run of model/sim.py at the run's seed (read only; nothing written): the run, its demand features
    X[a, d, p, s, f] (d 0..180, 180 is tonight) and its counts C[a, d, p, s] (the demand models' target)."""
    global _SIM
    if _SIM is None:
        sys.dont_write_bytecode = True
        sys.path.insert(0, str(ROOT / "model"))
        import common  # noqa: E402
        import sim as SIM  # noqa: E402
        from features import counts, demand_features  # noqa: E402
        s = SIM.simulate(common.SEED)
        _SIM = (s, demand_features(s), counts(s)[0])
    return _SIM


def true_rows(state: dict, names_by_id: dict[str, str], n: int = 24) -> tuple[list[dict], str]:
    """About 24 true rows of the simulated history with their "reports that night" (the demand model's own target), from
    one in-memory run of model/sim.py at the run's seed (1 to 2 seconds; nothing is written anywhere). First it checks the
    run against the exported files: its report count must be eval.json's, and its features for tonight must equal every
    row of state.json. Rows: the cells with the most non-zero signals, at most one per place and night, at most two per
    place, so the sheet shows many places and nights; then sorted by night."""
    sys.dont_write_bytecode = True
    sys.path.insert(0, str(ROOT / "model"))
    import numpy as np  # noqa: E402
    import common  # noqa: E402
    s, X, C = simulated()
    pidx = {p: i for i, p in enumerate(common.PID)} if hasattr(common, "PID") else None
    if pidx is None:
        raise RuntimeError("model/common.py has no PID")
    slot_i = {sl: i for i, sl in enumerate(common.SLOTS)}
    for r in state["rows"]:  # the run is the one the files came from
        x = X[common.AIDX[r["agent"]], common.N_DAYS, pidx[r["place_id"]], slot_i[r["slot"]]]
        if not np.allclose(np.round(x.astype(np.float64), 4), np.array(r["x"], dtype=np.float64), atol=1e-3):
            raise RuntimeError(f"the simulator's features for tonight differ from state.json at {r['agent']} {r['place_id']} {r['slot']}")
    nz = (X[:, : common.N_DAYS] != 0).sum(axis=-1)  # A, D, P, S
    order = np.lexsort((np.arange(nz.size), -nz.ravel()))
    picked, per_place, nights = [], {}, set()
    for flat in order:
        a, d, p, sl = (int(v) for v in np.unravel_index(flat, nz.shape))
        if (p, d) in nights or per_place.get(p, 0) >= 2:
            continue
        nights.add((p, d))
        per_place[p] = per_place.get(p, 0) + 1
        picked.append((a, d, p, sl))
        if len(picked) == n:
            break
    picked.sort(key=lambda k: (k[1], k[2], k[3], k[0]))
    rows = []
    for a, d, p, sl in picked:
        x = [round(float(v), 2) for v in X[a, d, p, sl]]
        rows.append({"place": names_by_id[common.PID[p]], "place_id": common.PID[p], "agent": common.AGENTS[a],
                     "slot": common.SLOTS[sl], "date": (common.START + timedelta(days=d)).isoformat(),
                     "x": [int(v) if v == int(v) else v for v in x], "y": int(C[a, d, p, sl])})
    return rows, f"model/sim.py simulate(SEED) in memory ({int(s['n_reports']) if 'n_reports' in s else len(s['rep']['day'])} reports), checked against state.json"


# ---- the tree ----

SLOT_START = {"00-06": 0, "06-10": 6, "10-14": 10, "14-18": 14, "18-21": 18, "21-24": 21}


def question(feat: str, t: float) -> tuple[str, dict]:
    """A split (go right when x > t) as a plain yes-or-no question; yes is the right child."""
    zero = t < 1e-6  # LightGBM's zero threshold: x > 0
    n = math.floor(t)
    extra: dict = {}
    if feat == "hour":
        yes = [s for s, h in SLOT_START.items() if h > t]
        no = [s for s, h in SLOT_START.items() if h <= t]
        extra = {"slots": {"yes": yes, "no": no}}
        q = f"Between {hours(yes[0])[:5]} and {hours(yes[0])[-5:]}?" if len(yes) == 1 else f"From {hours(yes[0])[:5]} on?"
        return q, extra
    if feat == "dow":
        yes = DOW[n + 1:]
        return (f"A {yes[0]}?" if len(yes) == 1 else f"{yes[0]} to Sunday?"), {"days": {"yes": yes, "no": DOW[: n + 1]}}
    flags = {"weekend": "A weekend?", "festival": "A festival day?", "monsoon": "The monsoon?", "rain_1d": "Rain yesterday?",
             "event": "An event at or next to it?"}
    if feat in flags:
        return flags[feat], extra
    # The report counts (model/features.py): c1, c7, c14 and c28 count this place in this time-of-day slot over 1, 7, 14
    # and 28 days; c7_place counts this place at every hour over 7 days; neigh_c7 its neighbours at every hour. The
    # question is a short lead and the part that tells the counts apart (`diff`), so the scene can set that part large.
    slot = {"c1": "yesterday", "c7": "last 7 days", "c14": "last 14 days", "c28": "last 28 days"}
    if feat in slot:
        lead = "Any reports here" if zero else f"More than {n} reports here"
        diff = f"at this time of day, {slot[feat]}?"
        return f"{lead} {diff}", {"q_lead": lead, "q_diff": diff}
    if feat in ("c7_place", "neigh_c7"):
        where = "here" if feat == "c7_place" else "nearby"
        lead = f"Any reports {where}" if zero else f"More than {n} reports {where}"
        diff = "at any hour, last 7 days?"
        return f"{lead} {diff}", {"q_lead": lead, "q_diff": diff}
    counts = {
        "rain_7d": ("Any rain this week?", "rain days this week?"),
        "backlog": ("Any open issues here?", "open issues here?"),
        "lights_out": ("Any streetlights out nearby?", "streetlights out nearby?"),
        "crowd": ("Any crowd here?", "on the crowd scale of 0 to 3?"),
    }
    if feat in counts:
        z, tail = counts[feat]
        return (z if zero else f"More than {n} {tail}"), extra
    if feat == "verified_28d":
        return f"More than {round(t * 100)}% of reports here verified?", extra
    sys.exit(f"figs: no question for the signal {feat}")


def tree_nodes(model: dict, names: dict[str, str]) -> list[dict]:
    t = model["trees"][0]
    f, th, l, r, v = t["f"], t["t"], t["l"], t["r"], t["v"]
    feats = model["features"]
    level = {0: 1}
    order = [0]
    for i in order:  # breadth first: every node with its level
        if f[i] >= 0:
            for c in (l[i], r[i]):
                level[c] = level[i] + 1
                order.append(c)
    leaves = [i for i in order if f[i] < 0]
    top = max(math.exp(v[i]) for i in leaves)
    nodes = []
    for i in sorted(order):
        if f[i] < 0:
            nodes.append({"id": i, "level": level[i], "leaf": round(math.exp(v[i]) / top, 4)})
            continue
        key = feats[f[i]]
        q, extra = question(key, th[i])
        node = {"id": i, "level": level[i], "yes": r[i], "no": l[i], "signal": key, "name": names[key], "at": th[i]}
        node["q"] = q  # B15: every question, so the walk (tree.path) can show any node's in full
        if level[i] > 3:  # the two-part question is for levels 1 to 3 only
            extra = {k: x for k, x in extra.items() if k not in ("q_lead", "q_diff")}
        node.update(extra)
        nodes.append(node)
    return nodes


# ---- the map ----

def place_points(places: list[dict]) -> list[dict]:
    lat0 = sum(p["lat"] for p in places) / len(places)
    k = math.cos(math.radians(lat0))
    xs = [p["lon"] * k for p in places]
    ys = [-p["lat"] for p in places]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    s = min((SAFE_W - 2 * MARGIN) / (x1 - x0), (SAFE_H - 2 * MARGIN) / (y1 - y0))
    ox = (SAFE_W - (x1 - x0) * s) / 2
    oy = (SAFE_H - (y1 - y0) * s) / 2
    out = []
    for p, x, y in zip(places, xs, ys):
        row = {"id": p["id"], "name": p["name_en"], "x": round(ox + (x - x0) * s, 1), "y": round(oy + (y - y0) * s, 1),
               "u": round((x - x0) / (x1 - x0), 4), "v": round((y - y0) / (y1 - y0), 4), "named": p["id"] in NAMED,
               "area": p.get("area", ""), "type": p.get("type", "")}
        if p["id"] in NAMED:
            row["label"] = NAMED[p["id"]]
        out.append(row)
    missing = set(NAMED) - {p["id"] for p in places}
    if missing:
        sys.exit(f"figs: named places missing from places.json: {sorted(missing)}")
    return out


# ---- the rows ----

def history_rows(state: dict, names_by_id: dict[str, str], n: int = 24) -> list[dict]:
    """About 24 rows of the simulated city with the most non-zero signals (state.json, the history's last day)."""
    rows = state["rows"]
    ranked = sorted(range(len(rows)), key=lambda i: (-sum(1 for x in rows[i]["x"] if x), i))
    picked, seen = [], set()
    for i in ranked:  # one row per agent, place and slot; prefer variety of agents in the first eight
        r = rows[i]
        k = (r["agent"], r["place_id"], r["slot"])
        if k in seen:
            continue
        seen.add(k)
        picked.append(i)
        if len(picked) == n:
            break
    picked.sort(key=lambda i: (rows[i]["place_id"], rows[i]["slot"], rows[i]["agent"]))
    return [{"place": names_by_id[rows[i]["place_id"]], "place_id": rows[i]["place_id"], "agent": rows[i]["agent"],
             "slot": rows[i]["slot"], "x": rows[i]["x"], "y": None} for i in picked]


# ---- B14: the summit night at BCC ----

ROOM_MJS = ROOT / "scripts" / "loop" / "room.mjs"
ROOM_JSON = ROOT / "out" / "loop-2" / "figs" / "room.json"
BCC_OWN = ["bcc", "bcc-food-court", "bcc-parking-road", "bcc-gate-2"]
SHOWN_AGENTS = ["event_ops", "sanitation", "traffic", "women_safety", "streetlights"]
# Where each of the 18 signals comes from, as the code sets it (web/server/model/live.ts): from the report (its place, its
# time, its words) or from the city's side (the calendar, the weather, the city's own state).
FROM = {"c1": "place", "c7": "place", "c14": "place", "c28": "place", "c7_place": "place", "neigh_c7": "place",
        "hour": "time", "dow": "time", "weekend": "time", "lights_out": "words",
        "festival": "calendar", "event": "calendar", "crowd": "calendar",
        "monsoon": "weather", "rain_1d": "weather", "rain_7d": "weather",
        "backlog": "city", "verified_28d": "city"}
# The hackathon's own horizon (Build 2036): the third year mark. A constant of the story, not a model figure.
YEAR_HORIZON = 2036
WORD_N = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"]
SHOWN_AT = 1.5  # the brief: a difference gets a figure only when day 90's answer is at least 1.5 times its usual


def in10(p: float) -> int:
    """round(chance * 10) as JavaScript's Math.round does it (no banker's rounding)."""
    return int(math.floor(p * 10 + 0.5))


def model_crews_for():
    """model/write_decisions.py's crews_for, read from the file and compiled alone (the module itself is not imported: its
    top level reaches for git and the spend ledger)."""
    import ast
    src = (ROOT / "model" / "write_decisions.py").read_text()
    fn = next((n for n in ast.parse(src).body if isinstance(n, ast.FunctionDef) and n.name == "crews_for"), None)
    if fn is None:
        sys.exit("figs: crews_for not found in model/write_decisions.py")
    fn.returns = None
    for a in fn.args.args:
        a.annotation = None
    ns: dict = {"math": math}
    exec(compile(ast.Module(body=[fn], type_ignores=[]), "model/write_decisions.py", "exec"), ns)
    return ns["crews_for"]


def room_read() -> dict:
    """scripts/loop/room.mjs, run with node; its JSON lands under out/loop-2/figs/ (gitignored)."""
    import subprocess
    ROOM_JSON.parent.mkdir(parents=True, exist_ok=True)
    r = subprocess.run(["node", "--experimental-strip-types", "--no-warnings", str(ROOM_MJS), "--json", str(ROOM_JSON)],
                       cwd=ROOT, capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit(f"figs: room.mjs failed:\n{r.stderr[-2000:]}")
    return load(ROOM_JSON)


def checkpoint_read(dec: dict, numbers: dict) -> tuple[dict | None, list[str]]:
    """The day-1 and day-90 checkpoint models asked about a large-event evening at BCC (docs/briefs/B14/summit_models.py,
    folded in). Fitted in memory exactly as model/run.py fits them (the fit is seeded); nothing written under model/.
    Returns (the read, the parity lines as printed); the read is None when parity fails."""
    import numpy as np  # noqa: E402
    s, _, _ = simulated()
    import common  # noqa: E402
    import evaluate as E  # noqa: E402
    from common import A, DEMAND_ALL, NEIGH06, NEIGH15, N_DAYS, P, PIDX, SLOTS, START, TEST_START  # noqa: E402
    from features import demand_features  # noqa: E402

    IX = {n: i for i, n in enumerate(DEMAND_ALL)}
    own_m = np.zeros(P, dtype=bool)
    own_m[[PIDX[x] for x in BCC_OWN]] = True
    next_to = NEIGH06[PIDX["bcc"]] & ~own_m
    evening_slots = [SLOTS.index("18-21"), SLOTS.index("21-24")]

    def evening(base, event: bool, lights: int = 0, size: int = 3):
        X = base.copy()
        X[..., IX["dow"]] = 0  # 14 Dec 2026 is a Monday
        X[..., IX["weekend"]] = 0
        for k in ("monsoon", "rain_1d", "rain_7d", "festival", "event", "crowd"):
            X[..., IX[k]] = 0
        if event:
            crowd = np.zeros(P)
            crowd[own_m] = size
            crowd[next_to] = np.maximum(crowd[next_to], size - 1)
            near = (NEIGH06 & own_m[None, :]).any(axis=1)
            X[:, :, :, IX["crowd"]] = crowd[None, :, None]
            X[:, own_m | near | (crowd >= 2), :, IX["event"]] = 1
        if lights:
            road = PIDX["bcc-parking-road"]
            m = NEIGH06[road].copy()
            m[road] = True
            X[:, m, :, IX["lights_out"]] += lights
        return X

    def rang(base, festival: bool):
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

    def predict(res, X):
        out = np.zeros((A, P, len(SLOTS)))
        for a in range(A):
            out[a] = res["models"][a].predict(X[a].reshape(-1, X.shape[-1])).reshape(P, len(SLOTS))
        return out

    def own(pred, agent: str) -> float:
        return float(pred[common.AIDX[agent]][own_m][:, evening_slots].sum())

    C = E.counts_tensor(s)
    cal = s["cal"]
    size = np.zeros(N_DAYS, dtype=int)
    for e in cal["events"]:
        if e["venue"] == "bcc":
            size[e["day"]] = max(size[e["day"]], e["size"])
    stored = {1: dec["chief"]["day1"]["numbers"], 90: dec["chief"]["day90"]["numbers"]}
    out: dict = {"reports": int(s["n_reports"]), "bcc_event_days": {str(k): int((size == k).sum()) for k in (1, 2, 3)},
                 "bcc_events": [{"date": (START + timedelta(days=int(d))).isoformat(), "size": int(size[d])} for d in range(N_DAYS) if size[d]],
                 "days": {}}
    lines: list[str] = []
    ok = True
    for c in (1, 90):
        res = E.run_checkpoint(s, C, c, {})
        base = demand_features(s, res["launch"])[:, TEST_START]
        pf, pw = predict(res, rang(base, True)), predict(res, rang(base, False))
        r = PIDX["rajwada"]
        area = np.zeros(P, dtype=bool)
        area[r] = True
        area |= NEIGH15[r]
        a = common.AIDX["sanitation"]
        by = pf[a][area].sum(axis=0)
        sl = int(np.argmax(by))
        fest, usual = float(by[sl]), float(pw[a][area][:, sl].sum())
        times = fest / max(usual, 0.2)
        line = (f"day {c}: parity: hits {res['pooled']['hits']} of {res['pooled']['of']}; Rang Panchami, Sanitation, {SLOTS[sl]}: "
                f"{fest:.1f} against a usual {usual:.1f}, {times:.1f} times")
        lines.append(line)
        # against the files: decisions.json's stored Rang Panchami and numbers.json's hits
        n = stored[c]
        want_hits = int(numbers[f"MODEL_DAY{c}_HITS_N"]), int(numbers[f"MODEL_DAY{c}_HITS_M"])
        if (int(res["pooled"]["hits"]), int(res["pooled"]["of"])) != want_hits or f"{times:.1f}" != str(n["sanitation_times_usual"]):
            ok = False
        if c == 90 and (f"{fest:.1f}" != str(n["sanitation_reports_area"]) or f"{usual:.1f}" != str(n["sanitation_reports_area_usual"])):
            ok = False
        seen = size[res["launch"]:TEST_START]
        row: dict = {"hits": int(res["pooled"]["hits"]), "of": int(res["pooled"]["of"]),
                     "nights": {"all": int((seen >= 1).sum()), **{str(k): int((seen == k).sum()) for k in (1, 2, 3)}},
                     "train": {"from": (START + timedelta(days=int(res["launch"]))).isoformat(),
                               "to": (START + timedelta(days=int(TEST_START - 1))).isoformat()},
                     "agents": {}}
        usual_p, event_p, dark_p = predict(res, evening(base, False)), predict(res, evening(base, True)), predict(res, evening(base, True, lights=1))
        for ag in SHOWN_AGENTS:
            u, e, d = own(usual_p, ag), own(event_p, ag), own(dark_p, ag)
            peak = SLOTS[evening_slots[int(np.argmax(event_p[common.AIDX[ag]][own_m][:, evening_slots].sum(axis=0)))]]
            row["agents"][ag] = {"usual": u, "event": e, "times": e / max(u, 0.2), "peak": peak, "light_out": d, "light_out_times": d / max(e, 0.2)}
        out["days"][str(c)] = row
    return (out if ok else None), lines


def summit_block(room: dict, ck: dict | None, feats: list[str], names: dict[str, str], bucket_of: dict[str, str]) -> tuple[dict, dict]:
    """loop.figs.json's `summit` (the brief's contract), and the fig() keys the beats need for its digits."""
    ev = room["event"]
    day = date.fromisoformat(room["date"])
    if list(room["demand_features"]) != list(feats):
        sys.exit("figs: the forecast's demand features are not the model's 18")

    def value(key: str, x: float, slot: str) -> str:
        if key == "hour":
            return hours(slot)
        if key == "dow":
            return DOW[int(x)]
        if key in ("weekend", "festival", "event", "monsoon", "rain_1d"):
            return "yes" if x else "no"
        if key == "verified_28d":
            return f"{round(x * 100)}%"
        if key == "crowd":  # B15: a level, not a head count (sim.py, live.ts: 0 to 3; an event's size at its venue, one less next to it)
            return CROWD_WORD[int(x)]
        return str(int(x)) if x == int(x) else f"{x:g}"

    order = [k for _, ks in BUCKETS for k in ks]  # the order of figs.signals.names

    def row_of(r: dict) -> list[dict]:
        """All 18 signals of a report's own row (its agent, place and slot), as the room computes them: after, with that
        report alone in the room and the summit on the calendar; before, the same room with no report."""
        after = {c["key"]: c["x"] for c in r["row"]}
        before = {c["key"]: c["x"] for c in r["row_before"]}
        return [{"key": k, "bucket": bucket_of[k], "name": names[k], "value": value(k, after[k], r["slot"]), "x": after[k],
                 "before": before[k], "from": FROM[k]} for k in order]

    reports = []
    for r in room["reports"]:
        moved = [{"key": f["name"], "bucket": bucket_of[f["name"]], "name": names[f["name"]], "before": f["before"], "after": f["after"]}
                 for f in r["moved"] if f["name"] in bucket_of]
        cells = row_of(r)
        # the room's two reads agree: every signal the update says moved has the same before and after in the row
        for m in moved:
            c = next(c for c in cells if c["key"] == m["key"])
            if (round(c["before"], 2), round(c["x"], 2)) != (round(m["before"], 2), round(m["after"], 2)):
                sys.exit(f"figs: {r['id']}'s row and its update disagree on {m['key']}: {c['before']} to {c['x']} against {m['before']} to {m['after']}")
        reports.append({"id": r["id"], "text": r["text"], "at": r["at"], "place_id": r["place_id"], "place": r["place"],
                        "agents": r["agents"], "slot": r["slot"], "kind": r["kind"], "row_agent": r["update_agent"], "moved": moved,
                        "rank": {"before": r["rank"]["before"], "after": r["rank"]["after"], "of": r["rank"]["of"]},
                        # B15: the report's own chance of at least one report of its kind here in its slot tonight, before and
                        # after it: forecast.ts pAny(demand) = 1 - exp(-expected), where expected is the demand model's own
                        # prediction for this row (the sanitation model for the bins report). in10: evenings in ten.
                        "chance": {"before": r["chance"]["before"], "after": r["chance"]["after"], "in10": in10(r["chance"]["after"])},
                        "row": cells, "values": {"before": [c["before"] for c in cells], "after": [c["x"] for c in cells]}})
    row = [{k: v for k, v in c.items() if k != "before"} for c in next(x for x in reports if x["id"] == "dark")["row"]]
    dark = next(r for r in room["reports"] if r["id"] == "dark")

    def spots(xs: list[dict]) -> list[dict]:
        return [{"place_id": x["place_id"], "place": x["place"], "kind": x["kind"], "slot": x["slot"], "chance": x["chance"], "in10": in10(x["chance"])} for x in xs]

    t = room["tonight"]
    if [x["place_id"] for x in t["with_reports"]] != [x["place_id"] for x in t["with_summit"]]:
        print("figs: note: tonight's five with the three reports differ from the summit's alone; `with` is with the reports", file=sys.stderr)
    road = next(x for x in t["parking_road"] if x["signals"] == ["dark_spot"] and x["slot"] == dark["slot"])
    tonight = {
        "without": spots(t["without_summit"]), "with": spots(t["with_reports"]),
        "decisions": [{"agent": d["agent"], "place_id": d["place_id"], "place": d["place"], "what": d["what"], "from": d["from"],
                       "report": bool(d["yours"]), "crew": d["crew"]} for d in t["decisions"]],
        "road": {"before": road["before"], "after": road["after"], "in10_before": in10(road["before"]), "in10_after": in10(road["after"])},
    }
    if any(x["place_id"] == ev["place_id"] for x in tonight["without"]):
        print("figs: warning: BCC is in tonight's five without the summit", file=sys.stderr)

    # the checkpoint read
    plan = None
    hist = {"bcc_event_days": 0, "small": 0, "medium": 0, "large": 0, "events": []}
    if ck:
        bd = ck["bcc_event_days"]
        hist = {"bcc_event_days": sum(bd.values()), "small": bd["1"], "medium": bd["2"], "large": bd["3"], "events": ck["bcc_events"]}
        d1, d90 = ck["days"]["1"], ck["days"]["90"]
        a1, a90 = d1["agents"], d90["agents"]
        r1, r2 = lambda v: round(v, 1), lambda v: round(v, 2)
        cand = [("crowd", a90["event_ops"]["times"]), ("garbage", a90["sanitation"]["times"]), ("light", a90["women_safety"]["light_out_times"]),
                ("traffic", a90["traffic"]["times"]), ("safety", a90["women_safety"]["times"])]
        shown = [k for k, v in sorted(cand, key=lambda kv: -kv[1]) if r1(v) >= SHOWN_AT]

        crews_for = model_crews_for()

        def crews(a: dict, ag: str) -> int:  # the model's own crews_for, on the evening's expected reports at BCC's four places
            x = a[ag]
            return crews_for([(0, 0, max(x["event"], x["light_out"]))])

        plan = {
            "nights": {"day1": d1["nights"]["all"], "day90": d90["nights"]["all"], "day90_large": d90["nights"]["3"]},
            "train": {"day1": d1["train"], "day90": d90["train"]},
            "day1": {"crowd": {"event": r2(a1["event_ops"]["event"]), "usual": r2(a1["event_ops"]["usual"])},
                     "garbage_times": r1(a1["sanitation"]["times"]), "light_times": r1(a1["women_safety"]["light_out_times"])},
            "day90": {"crowd": {"event": r2(a90["event_ops"]["event"]), "usual": r2(a90["event_ops"]["usual"]), "times": r1(a90["event_ops"]["times"]),
                                "from": a90["event_ops"]["peak"].split("-")[0] + ":00"},
                      "garbage_times": r1(a90["sanitation"]["times"]), "traffic_times": r1(a90["traffic"]["times"]),
                      "safety_times": r1(a90["women_safety"]["times"]), "light_times": r1(a90["women_safety"]["light_out_times"])},
            "crews": {ag: crews(a90, ag) for ag in SHOWN_AGENTS},
            "crews_day1": {ag: crews(a1, ag) for ag in SHOWN_AGENTS},
            "crews_rule": "model/write_decisions.py crews_for: min(3, max(1, ceil(expected reports / 2))), on the evening's expected reports at BCC's four places (the event evening, or with the light out if more)",
            "shown": shown,
            "read": {c: {ag: {k: (round(v, 4) if isinstance(v, float) else v) for k, v in x.items()} for ag, x in ck["days"][c]["agents"].items()}
                     for c in ("1", "90")},
        }
    summit = {
        "evening": {"date": room["date"], "weekday": DOW[day.weekday()], "now": room["now_ist"], "event": ev["title"], "place_id": ev["place_id"],
                    # B15: the summit's size at its venue as live.ts takes it (3, large), and as a word
                    "size": int(room["event_size"]), "size_word": SIZE_WORD.get(int(room["event_size"]))},
        "reports": reports, "row": row, "tonight": tonight, "history": hist,
    }
    if plan:
        summit["plan"] = plan

    def at(i: str) -> str:
        return next(r["at"] for r in reports if r["id"] == i)

    top = tonight["with"][0]
    keys = {
        "SUMMIT_DATE": day_str(room["date"]),
        "SUMMIT_DAY": day_str(room["date"]).rsplit(" ", 1)[0],
        "SUMMIT_WEEKDAY": DOW[day.weekday()],
        "SUMMIT_NOW": room["now_ist"],
        "SUMMIT_GARBAGE_AT": at("garbage"), "SUMMIT_TRAFFIC_AT": at("traffic"), "SUMMIT_DARK_AT": at("dark"),
        "SUMMIT_REPORTS_N": str(len(reports)),
        "SUMMIT_AGENTS_N": str(len({a for r in reports for a in r["agents"]})),
        "YEAR_NOW": str(day.year), "YEAR_NEXT": str(day.year + 1), "YEAR_HORIZON": str(YEAR_HORIZON),
        "EVENINGS_N": "10",
        "TONIGHT_TOP_IN10": str(top["in10"]), "TONIGHT_TOP_IN10_WORD": WORD_N[top["in10"]],
        "ROAD_BEFORE_IN10": str(tonight["road"]["in10_before"]), "ROAD_AFTER_IN10": str(tonight["road"]["in10_after"]),
    }
    keys["SUMMIT_AGENTS_N_WORD"] = WORD_N[int(keys["SUMMIT_AGENTS_N"])]
    keys["SUMMIT_AGENTS_N_WORD_CAP"] = keys["SUMMIT_AGENTS_N_WORD"].capitalize()
    # beat 5: the next four places on tonight's list after the top one, each with its "N of 10" (TONIGHT_2 to TONIGHT_5)
    for i, w in enumerate([w for w in tonight["with"] if w["place_id"] != top["place_id"]][:4], start=2):
        keys[f"TONIGHT_{i}_PLACE"] = w["place"]
        keys[f"TONIGHT_{i}_IN10"] = str(w["in10"])
    if plan:
        p1, p90 = plan["day1"], plan["day90"]
        keys.update({
            "BCC_EVENT_DAYS": str(hist["bcc_event_days"]),
            "PLAN_DAY1": "1", "PLAN_DAY90": "90",
            "PLAN_DAY1_NIGHTS": str(plan["nights"]["day1"]), "PLAN_DAY90_NIGHTS": str(plan["nights"]["day90"]),
            "PLAN_DAY90_LARGE_NIGHTS": str(plan["nights"]["day90_large"]),
            "PLAN_DAY1_CROWD": str(round(p1["crowd"]["event"])), "PLAN_DAY90_CROWD": str(round(p90["crowd"]["event"])),
            "PLAN_DAY90_CROWD_USUAL": f"{p90['crowd']['usual']:.1f}",
            "PLAN_DAY90_CROWD_TIMES": f"{p90['crowd']['times']:.1f}", "PLAN_DAY90_CROWD_FROM": p90["crowd"]["from"],
            "PLAN_DAY90_GARBAGE_TIMES": f"{p90['garbage_times']:.1f}", "PLAN_DAY90_LIGHT_TIMES": f"{p90['light_times']:.1f}",
            "PLAN_DAY90_TRAFFIC_TIMES": f"{p90['traffic_times']:.1f}", "PLAN_DAY90_SAFETY_TIMES": f"{p90['safety_times']:.1f}",
            "PLAN_DAY1_GARBAGE_TIMES": f"{p1['garbage_times']:.1f}", "PLAN_DAY1_LIGHT_TIMES": f"{p1['light_times']:.1f}",
            "PLAN_DAY1_CROWD_CREWS": str(plan["crews_day1"]["event_ops"]), "PLAN_DAY90_CROWD_CREWS": str(plan["crews"]["event_ops"]),
        })
    return summit, keys


# ---- B15: one report, shown plainly (docs/briefs/B15-loop-round-3.md, "Data and words") ----

SIZE_WORD = {1: "small", 2: "medium", 3: "large"}  # the simulator's event sizes (model/sim.py build_calendar)
# The crowd signal (0 to 3) as the screen writes it, in the same words as an event's size: a level, not a head count.
CROWD_WORD = {0: "none", **SIZE_WORD}
B15_PLACE = "bcc-food-court"
B15_AGENT = "sanitation"
B15_SLOT = "18-21"  # tonight's slot: the bins report's
BCC_VENUE = "bcc"


def ordinal(n: int) -> str:
    n = int(n)
    suf = "th" if 10 <= n % 100 <= 20 else {1: "st", 2: "nd", 3: "rd"}.get(n % 10, "th")
    return f"{thousands(n)}{suf}"


def short_day(iso: str) -> str:
    d = date.fromisoformat(iso)
    return f"{d.strftime('%a')} {d.day} {d.strftime('%b')}"


def history_samples(words3: dict, names_by_id: dict[str, str]) -> tuple[list[dict], str]:
    """Six simulated Sanitation reports at the BCC Food Court, from model/sim.py simulate(SEED) (the run figs.py already
    makes; read only). The simulator stores a report's day, time, slot, place, departments and kind, never a sentence
    (sim.py's report columns), so column one's words are loop.json's sample words (beat 3, words_1 to words_6, in order).

    The fixed rule. A candidate is the first report (by its time) of a cell: one night, one slot, at the food court, with
    Sanitation among its departments (the demand model's own count). Candidates in tonight's slot (18-21) come first; a rule
    looks at the other slots only when tonight's slot has none for it. Picked in this order, never the same night twice:
    the earliest; the latest; two BCC event nights (the earliest two); one inside a festival's dates (the earliest); one in
    the monsoon with rain the day before (the earliest). Then sorted by date. If the food court has fewer than six
    candidates, BCC's other three places are added and the source line says so."""
    import numpy as np  # noqa: E402
    s, X, C = simulated()
    import common  # noqa: E402
    rep, cal = s["rep"], s["cal"]
    a = common.AIDX[B15_AGENT]
    c7i = common.DEMAND_ALL.index("c7")
    bcc_size = {}
    for e in cal["events"]:
        if e["venue"] == BCC_VENUE:
            bcc_size[int(e["day"])] = max(bcc_size.get(int(e["day"]), 0), int(e["size"]))

    def cands(place_ids: list[str]) -> list[dict]:
        out: dict[tuple, dict] = {}
        pset = {common.PIDX[x] for x in place_ids}
        m = np.nonzero(np.isin(rep["place"], list(pset)) & (((rep["amask"] >> a) & 1) == 1))[0]
        for i in m[np.argsort(rep["t"][m], kind="stable")]:
            d, sl, p = int(rep["day"][i]), int(rep["slot"][i]), int(rep["place"][i])
            k = (d, sl, p)
            if k in out:
                continue
            tod = float(rep["t"][i]) - 24.0 * d
            mins = int(math.floor(tod * 60.0))
            fest = cal["fest_name"][d]
            out[k] = {"i": int(i), "d": d, "sl": sl, "p": p, "time": f"{mins // 60:02d}:{mins % 60:02d}",
                      "event": bcc_size.get(d), "festival": FESTIVAL_NAME.get(fest) if fest else None,
                      "monsoon": bool(cal["monsoon"][d]), "rain_1d": bool(cal["rain1"][d]),
                      "week": int(X[a, d, p, sl, c7i]), "night": int(C[a, d, p, sl])}
        return list(out.values())

    places = [B15_PLACE]
    pool = cands(places)
    src = f"model/sim.py simulate(SEED): the first report of each night and slot at {B15_PLACE} with Sanitation among its departments"
    if len(pool) < 6:
        places = BCC_OWN
        pool = cands(places)
        src += f"; the food court had fewer than six, so BCC's four places"
    slot_i = common.SLOTS.index(B15_SLOT)
    picked: list[dict] = []

    def take(test, n: int = 1, last: bool = False) -> None:
        for want_slot in (True, False):
            xs = [c for c in pool if (c["sl"] == slot_i) == want_slot or not want_slot]
            xs = [c for c in xs if test(c) and all(c["d"] != q["d"] for q in picked)]
            xs.sort(key=lambda c: (c["d"], c["sl"]), reverse=last)
            for c in xs[:n]:
                picked.append(c)
                n -= 1
            if n <= 0:
                return

    take(lambda c: True)  # the earliest
    take(lambda c: True, last=True)  # the latest
    take(lambda c: c["event"] is not None, n=2)  # two BCC event nights
    take(lambda c: c["festival"] is not None)  # inside a festival's dates
    take(lambda c: c["monsoon"] and c["rain_1d"])  # the monsoon, rain the day before
    if len(picked) < 6:
        take(lambda c: True, n=6 - len(picked))
    picked.sort(key=lambda c: (c["d"], c["sl"]))
    rows = []
    for n, c in enumerate(picked, start=1):
        iso_d = (common.START + timedelta(days=c["d"])).isoformat()
        pid = common.PID[c["p"]]
        rows.append({
            "date": iso_d, "day": short_day(iso_d), "time": c["time"], "slot": common.SLOTS[c["sl"]],
            "place_id": pid, "place": names_by_id[pid],
            "event": SIZE_WORD[c["event"]] if c["event"] else None, "festival": c["festival"],
            "monsoon": c["monsoon"], "rain_1d": c["rain_1d"], "week": c["week"], "night": c["night"],
            "real": ["place", "date"] + (["festival"] if c["festival"] else []) + (["venue"] if c["event"] else []),
            "words": words3[f"words_{n}"], "report": c["i"],
        })
        # B16: the simulator's own hours from this report to its fix (model/features.py's ttf: the issue's finish - open);
        # a false report has no issue and no fix.
        iid = int(rep["issue"][c["i"]])
        if iid >= 0:
            ttf = float(s["iss"]["finish"][iid] - s["iss"]["open"][iid])
            rows[-1]["fix_h"] = round(ttf, 2)
            rows[-1]["fix_s"] = dstr(ttf, 1)
        else:
            rows[-1]["fix_h"] = None
            rows[-1]["fix_s"] = ""
    return rows, src


def tree_path(model: dict, row: dict[str, dict], names: dict[str, str]) -> dict:
    """Tonight's row walked down the bundle's tree 0, as web/server/model/gbm.ts walks it (left, "no", when the signal is at
    or below the threshold; right, "yes", above it). Each question by the same question() that writes tree.nodes."""
    t = model["trees"][0]
    f, th, l, r, v = t["f"], t["t"], t["l"], t["r"], t["v"]
    feats = model["features"]
    leaves = [i for i in range(len(f)) if f[i] < 0]
    top = max(math.exp(v[i]) for i in leaves)
    steps, i = [], 0
    while f[i] >= 0:
        key = feats[f[i]]
        x = float(row[key]["x"])
        yes = x > th[i]
        q, _ = question(key, th[i])
        steps.append({"node": i, "q": q, "key": key, "name": names[key], "value": row[key]["value"], "x": x, "at": th[i],
                      "answer": "yes" if yes else "no"})
        i = r[i] if yes else l[i]
    return {"steps": steps, "leaf": {"node": i, "value": round(math.exp(v[i]) / top, 4), "raw": v[i]}}


def verify_round3(disk: dict, model: dict, words3: dict) -> list[str]:
    """--check, B15 gate N4: the file on disk, read back against its sources, each part on its own (a hand edit fails here
    with its reason, before the whole-file comparison). 1. tree.path is the bundle's own walk of tree 0 for the bins
    report's row as the file holds it, node by node, with the bundle's thresholds and question() on each, and the same
    questions as tree.nodes. 2. Every history sample is the simulator's: its report, looked up by index in simulate(SEED),
    gives the same night, slot, place, time, event, festival, weather, week and night counts, and is the first of its night
    and slot there with Sanitation among its departments. 3. Tonight's row is the bins report's row."""
    import numpy as np  # noqa: E402
    fail: list[str] = []
    out: list[str] = []
    rep0 = next(r for r in disk["summit"]["reports"] if r["id"] == "garbage")
    row = {c["key"]: c for c in rep0["row"]}
    # 1. the path
    t = model["trees"][0]
    f, th, l, r = t["f"], t["t"], t["l"], t["r"]
    feats = model["features"]
    nodes = {n["id"]: n for n in disk["tree"]["nodes"]}
    path = disk["tree"]["path"]
    i, k = 0, 0
    while f[i] >= 0:
        key = feats[f[i]]
        yes = float(row[key]["x"]) > th[i]
        st = path["steps"][k] if k < len(path["steps"]) else None
        want = {"node": i, "key": key, "q": question(key, th[i])[0], "value": row[key]["value"], "answer": "yes" if yes else "no"}
        if st is None or any(st.get(a) != b for a, b in want.items()):
            fail.append(f"path step {k + 1}: the file has {st}, the bundle walks {want}")
            break
        if nodes.get(i, {}).get("q") != want["q"]:
            fail.append(f"tree.nodes[{i}].q differs from the bundle's question: {nodes.get(i, {}).get('q')!r}")
        i = r[i] if yes else l[i]
        k += 1
    else:
        if k != len(path["steps"]) or path["leaf"]["node"] != i:
            fail.append(f"path: the file has {len(path['steps'])} steps to leaf {path['leaf']['node']}, the bundle {k} to leaf {i}")
    if not fail:
        out.append("tree.path is the bundle's walk: " + ", ".join(f"#{s['node']} {s['answer']}" for s in path["steps"]) + f", leaf #{path['leaf']['node']}")
    # 2. the samples
    s, X, C = simulated()
    import common  # noqa: E402
    rep, cal = s["rep"], s["cal"]
    a = common.AIDX[B15_AGENT]
    c7i = common.DEMAND_ALL.index("c7")
    sizes: dict[int, int] = {}
    for e in cal["events"]:
        if e["venue"] == BCC_VENUE:
            sizes[int(e["day"])] = max(sizes.get(int(e["day"]), 0), int(e["size"]))
    samples = disk["history"]["samples"]
    for n, x in enumerate(samples, start=1):
        j = int(x["report"])
        d, sl, p = int(rep["day"][j]), int(rep["slot"][j]), int(rep["place"][j])
        tod = float(rep["t"][j]) - 24.0 * d
        mins = int(math.floor(tod * 60.0))
        fest = cal["fest_name"][d]
        iso_d = (common.START + timedelta(days=d)).isoformat()
        cell = np.nonzero((rep["day"] == d) & (rep["slot"] == sl) & (rep["place"] == p) & (((rep["amask"] >> a) & 1) == 1))[0]
        want = {"date": iso_d, "day": short_day(iso_d), "time": f"{mins // 60:02d}:{mins % 60:02d}", "slot": common.SLOTS[sl],
                "place_id": common.PID[p], "event": SIZE_WORD[sizes[d]] if d in sizes else None,
                "festival": FESTIVAL_NAME.get(fest) if fest else None, "monsoon": bool(cal["monsoon"][d]),
                "rain_1d": bool(cal["rain1"][d]), "week": int(X[a, d, p, sl, c7i]), "night": int(C[a, d, p, sl]),
                "words": words3[f"words_{n}"]}
        bad = {kk: (x.get(kk), v) for kk, v in want.items() if x.get(kk) != v}
        if not (((int(rep["amask"][j]) >> a) & 1) == 1 and common.PID[p] in BCC_OWN):
            bad["report"] = (j, "not a Sanitation report at BCC")
        if len(cell) == 0 or j != int(cell[np.argmin(rep["t"][cell])]):
            bad["first"] = (j, "not the first report of its night and slot")
        if int(C[a, d, p, sl]) != len(cell):
            bad["count"] = (int(C[a, d, p, sl]), len(cell))
        if bad:
            fail.append(f"sample {n} ({x.get('day')}): " + "; ".join(f"{kk} file {u!r}, simulator {v!r}" for kk, (u, v) in bad.items()))
    if len(samples) != 6:
        fail.append(f"{len(samples)} samples, not 6")
    if not any(m.startswith("sample") for m in fail):
        out.append(f"every one of the {len(samples)} sample rows equals the simulator's (report index, night, slot, place, time, event, festival, weather, week, night count)")
    # 3. tonight
    tn = disk["history"]["tonight"]
    want = {"date": disk["summit"]["evening"]["date"], "time": rep0["at"], "slot": rep0["slot"], "place_id": rep0["place_id"],
            "week": int(row["c7"]["x"]), "monsoon": bool(row["monsoon"]["x"]), "rain_1d": bool(row["rain_1d"]["x"]), "night": None,
            "event": SIZE_WORD.get(int(disk["summit"]["evening"]["size"])) if row["event"]["x"] else None}
    for r_ in disk["summit"]["reports"]:  # the crowd is written as a word, never as a number that reads as people
        c_ = next(c for c in r_["row"] if c["key"] == "crowd")
        if c_["value"] != CROWD_WORD[int(c_["x"])]:
            fail.append(f"{r_['id']}: the crowd cell reads {c_['value']!r}, its level {c_['x']} is {CROWD_WORD[int(c_['x'])]!r}")
    bad = {kk: (tn.get(kk), v) for kk, v in want.items() if tn.get(kk) != v}
    if bad:
        fail.append("tonight: " + "; ".join(f"{kk} file {u!r}, bins row {v!r}" for kk, (u, v) in bad.items()))
    else:
        out.append("history.tonight is the bins report's row")
    if fail:
        sys.exit("figs: check failed:\n  " + "\n  ".join(fail))
    return out


# ---- B16 (docs/briefs/B16-loop-round-4.md, "Data and words"): the one room for presses 4 to 7 (C64), the curve, the result.
# Rule 5, "Rounded once": every figure is written here as the string the screen shows, at a precision chosen so that every
# sum on a screen multiplies out exactly as shown and equals the code's own score at that precision.
from decimal import ROUND_HALF_UP, Decimal  # noqa: E402

# The task in three words at most, per department, cut from the decision's own words (web/server/model/words.ts PREP);
# round4_block refuses a short whose words are not all in the decision's what_en.
SHORT = {"sanitation": "extra bin, sweep", "traffic": "marshals", "event_ops": "volunteers for crowd",
         "women_safety": "patrol, lights checked", "streetlights": "lights checked", "roads": "road crew checks",
         "water": "water crew standby"}
# C77: 2036 carries no invented figure. These are aims in plain words, [D], set here so no label types a digit.
AIM_HISTORY_YEARS = 10


def dstr(x: float, d: int) -> str:
    """x to d decimals, half up, from its shortest repr (the number the code holds, as JS prints it)."""
    q = Decimal(1).scaleb(-d) if d > 0 else Decimal(1)
    return str(Decimal(repr(float(x))).quantize(q, rounding=ROUND_HALF_UP))


def multiplies(factors: list[str], product: str) -> bool:
    """The shown factors, multiplied exactly, rounded half up to the shown product's decimals, give the shown product."""
    p = Decimal(1)
    for f in factors:
        p *= Decimal(f)
    d = len(product.split(".")[1]) if "." in product else 0
    return str(p.quantize(Decimal(1).scaleb(-d) if d else Decimal(1), rounding=ROUND_HALF_UP)) == product


def indian(n: int) -> str:
    """1,00,000 and 1,22,000: the Indian grouping (the room is in Indore)."""
    s = str(int(n))
    if len(s) <= 3:
        return s
    head, tail = s[:-3], s[-3:]
    parts = []
    while len(head) > 2:
        parts.insert(0, head[-2:])
        head = head[:-2]
    if head:
        parts.insert(0, head)
    return ",".join(parts + [tail])


def sum_words(e: float, sev: int, factor: float, prio: float, de: int, dp: int) -> dict | None:
    """One sum at (de, dp) decimals, or None when it does not multiply out or misses the code's own score."""
    w = {"expected": dstr(e, de), "severity": str(int(sev)), "factor": dstr(factor, 1), "priority": dstr(prio, dp)}
    ok = multiplies([w["expected"], w["severity"], w["factor"]], w["priority"]) and abs(factor - float(w["factor"])) < 1e-9
    return w if ok else None


# B18 (C101): one written form for every figure, on every screen; no screen picks its own precision (pick_precision went).
DE, DF, DP, DH, DR = 3, 1, 2, 1, 2  # reports expected, open-here factor, priority, hours to fix, rupees


def round4_block(room: dict, numbers: dict, ev: dict, agent_order: list[str], words: dict, path: dict,
                 bins_row: dict[str, dict], keys: dict) -> tuple[dict, list[str], dict]:
    """loop.figs.json's `round4`, from room.mjs's `bins` (the site's own forecast code offline, the bins report alone in the
    room with the summit on the calendar) and numbers.json. Returns the block, its log lines and the keys it adds."""
    B = room["bins"]
    log: list[str] = []
    if not B["parity"]["rank_ok"]:
        sys.exit(f"figs: PARITY FAIL: the list ranks our cell {B['parity']['rank']['list']}, computeForecast {B['parity']['rank']['forecast']}")
    sev = {a: int(v) for a, v in B["severity"].items()}
    public = [a for a in agent_order if a != "emergency"]
    b4 = words["beats"][3]["labels"]
    b6 = words["beats"][5]["labels"]
    cb, ca = B["cell"]["before"], B["cell"]["after"]

    # press 5's two sums: the priority to two decimals (as the list writes it), the expected count as few decimals as work
    de5, dp5 = DE, DP
    sums = {"before": sum_words(cb["expected"], cb["severity"], cb["factor"], cb["priority"], de5, dp5),
            "after": sum_words(ca["expected"], ca["severity"], ca["factor"], ca["priority"], de5, dp5)}
    log.append(f"press 5: expected at {de5} decimals, priority at {dp5}: {sums['before']} and {sums['after']}")
    cell = {
        "agent": ca["agent"], "place_id": ca["place_id"], "place": ca["place"], "slot": ca["slot"],
        "expected": {"before": cb["expected"], "after": ca["expected"]}, "fix_h": {"before": cb["fix_h"], "after": ca["fix_h"]},
        "severity": ca["severity"], "open": {"before": cb["open"], "after": ca["open"]},
        "factor": {"before": cb["factor"], "after": ca["factor"]}, "priority": {"before": cb["priority"], "after": ca["priority"]},
        "rank": {"before": cb["rank"], "after": ca["rank"]},
        "s": {"expected": {"before": dstr(cb["expected"], DE), "after": dstr(ca["expected"], DE)},
              "fix_h": {"before": dstr(cb["fix_h"], 1), "after": dstr(ca["fix_h"], 1)},
              "priority": {"before": dstr(cb["priority"], dp5), "after": dstr(ca["priority"], dp5)},
              "factor": {"before": dstr(cb["factor"], 1), "after": dstr(ca["factor"], 1)},
              "open": {"before": str(int(cb["open"])), "after": str(int(ca["open"]))}, "severity": str(int(ca["severity"]))},
    }

    def list_row(c: dict, when: str) -> dict:
        r = {"rank": c["rank"], "agent": c["agent"], "place": c["place"], "slot": c["slot"], "priority": c["priority"],
             "s": dstr(c["priority"], dp5), "key": c["key"]}
        if c["key"] == B["ours"]:
            r["ours"] = True
        return r

    moves = [{"key": m["key"], "agent": m["agent"], "place": m["place"], "slot": m["slot"], "rank": m["rank"],
              "priority": m["priority"], "s": {"before": dstr(m["priority"]["before"], dp5), "after": dstr(m["priority"]["after"], dp5)},
              **({"ours": True} if m["key"] == B["ours"] else {})} for m in B["moves"]]
    climb = {"before": [list_row(c, "before") for c in B["climb"]["before"]],
             "after": [list_row(c, "after") for c in B["climb"]["after"]], "moves": moves}
    slid = [m for m in moves if m["key"] != B["ours"] and ca["rank"] <= m["rank"]["before"] < cb["rank"]]
    if any(m["rank"]["after"] != m["rank"]["before"] + 1 for m in slid):
        log.append("climb: WARNING a row between does not slide exactly one place down")
    log.append(f"climb: {len(slid)} rows between slide one place down; window {moves[0]['rank']['before']} to {moves[-1]['rank']['before']}")

    # press 6 (and 7): each public department's most urgent evening cell, in the cast's order, ours after Sanitation's own
    tops = B["top"]
    order: list[dict] = []
    for a in public:
        c = tops[a]
        order.append(c)
        if a == ca["agent"] and c["key"] != B["ours"]:
            order.append(ca)
    rows6 = [(c["expected"], c["severity"], c["factor"], c["priority"]) for c in order]
    de6, dp6 = DE, DP
    if not all(sum_words(*r, de6, dp6) for r in rows6):
        sys.exit(f"figs: a press 6 sum does not multiply out at the one written form (C101): {rows6}")
    log.append(f"press 6: expected at {de6} decimals, priority at {dp6}")
    top3 = sorted(order, key=lambda c: (-c["priority"], c["key"]))[:3]
    answers = []
    for c in order:
        w = sum_words(c["expected"], c["severity"], c["factor"], c["priority"], de6, dp6)
        r = {"key": c["key"], "agent": c["agent"], "place_id": c["place_id"], "place": c["place"], "slot": c["slot"],
             "expected": c["expected"], "fix_h": c["fix_h"], "severity": c["severity"], "open": c["open"], "factor": c["factor"],
             "priority": c["priority"], "rank": c["rank"],
             "s": {"expected": w["expected"], "fix_h": dstr(c["fix_h"], 1), "severity": w["severity"], "factor": w["factor"],
                   "priority": w["priority"], "open": str(int(c["open"]))}}
        if c["key"] == B["ours"]:
            r["ours"] = True
        if c in top3:
            r["called"] = True
        answers.append(r)

    # press 7: computeForecast's own decisions for this room, in its order
    crews = []
    for d in B["decisions"]:
        short = SHORT[d["agent"]]
        bad = [w for w in re.findall(r"[a-z]+", short.lower()) if w not in d["what"].lower()]
        if bad or len(short.split()) > 3:
            sys.exit(f"figs: crew short {short!r} is not cut from {d['what']!r} ({bad})")
        crews.append({"agent": d["agent"], "place_id": d["place_id"], "place": d["place"], "slot": d["slot"], "what": d["what"],
                      "short": short, "from": d["from"], "crew": d["crew"], "unit": d["unit"], "yours": bool(d["yours"]),
                      "rank": d["rank"], "fix_h": d["fix_h"], "fix_s": dstr(d["fix_h"], 1) if d["fix_h"] is not None else ""})
    if len(crews) != 4 or crews[3]["place_id"] != ca["place_id"] or not crews[3]["yours"] or any(c["yours"] for c in crews[:3]):
        sys.exit(f"figs: PARITY FAIL: the fourth crew is not the food court's with the citizen's report: {crews}")
    log.append("crews: " + " | ".join(f"{c['short']} at {c['place']} from {c['from']} (#{c['rank']}, fix {c['fix_s']} h){' yours' if c['yours'] else ''}" for c in crews))

    counts = [{"key": c["key"], "name": b4.get(f"count_{c['key']}", ""), "before": int(c["before"]), "after": int(c["after"])} for c in B["counts"]]
    doubt = None
    if B.get("doubt"):
        p = float(B["doubt"]["p_false"])
        doubt = {"real": p < 0.5, "p": round(p, 4), "p_false": round(p, 4), "features": B["doubt"]["features"]}

    # the learning curve (C74) and the best simple rule at day 90, from numbers.json, checked against eval.json
    curve = []
    for c in ev["curve"]:
        d = c["checkpoint"]
        curve.append({"day": d, "hits": int(numbers[f"MODEL_DAY{d}_HITS_N"]), "of": int(numbers[f"MODEL_DAY{d}_HITS_M"])})
    curve_baseline = {"hits": int(numbers["MODEL_DAY90_BASELINE_HITS_N"]), "of": int(numbers["MODEL_DAY90_BASELINE_HITS_M"]),
                      "name": numbers["MODEL_DAY90_BASELINE_HITS_NAME"]}

    # the result: three tiles, the basis, the cost (C62, C76)
    def tmpl(s: str) -> str:
        def one(m):
            k = m.group(1)
            if k in numbers:
                return str(numbers[k])
            if k in keys:
                return str(keys[k])
            sys.exit(f"figs: no key {k} for {s!r}")
        return re.sub(r"\{\{([A-Z0-9_]+)\}\}", one, s)

    n = numbers
    tiles = [
        {"id": "pin", "keys": ["TIME_TO_PIN_MEDIAN_S", "BENCH_N"], "figure": f"{n['TIME_TO_PIN_MEDIAN_S']} s",
         "label": b6.get("tile_pin", ""), "origin": tmpl(b6.get("tile_pin_origin", "")), "mark": "Measured"},
        {"id": "named", "keys": ["MODEL_DAY90_HITS_N", "MODEL_DAY90_BASELINE_HITS_N", "MODEL_DAY90_HITS_M", "MODEL_TEST_DAYS"],
         "figure": f"{n['MODEL_DAY90_HITS_N']} against {n['MODEL_DAY90_BASELINE_HITS_N']}",
         "pair": [n["MODEL_DAY90_HITS_N"], n["MODEL_DAY90_BASELINE_HITS_N"]],
         "values": [int(n["MODEL_DAY90_HITS_N"]), int(n["MODEL_DAY90_BASELINE_HITS_N"])],
         "label": b6.get("tile_named", ""), "origin": tmpl(b6.get("tile_named_origin", "")), "mark": "Simulated"},
        {"id": "fix", "keys": ["REPLAY_DAY90_FCFS_TTF_H", "REPLAY_DAY90_CHIEF_TTF_H", "REPLAY_TEST_DAYS", "REPLAY_CREWS_N"],
         "figure": f"{n['REPLAY_DAY90_FCFS_TTF_H']} h → {n['REPLAY_DAY90_CHIEF_TTF_H']} h",
         "pair": [f"{n['REPLAY_DAY90_FCFS_TTF_H']} h", f"{n['REPLAY_DAY90_CHIEF_TTF_H']} h"],
         "values": [float(n["REPLAY_DAY90_FCFS_TTF_H"]), float(n["REPLAY_DAY90_CHIEF_TTF_H"])],
         "label": b6.get("tile_fix", ""), "origin": tmpl(b6.get("tile_fix_origin", "")), "mark": "Simulated"},
    ]
    h = ev["history"]
    basis = {"days": int(n["MODEL_HISTORY_DAYS"]), "places": int(n["MODEL_PLACES_N"]), "reports": int(n["MODEL_REPORTS_N"])}
    if (basis["days"], basis["places"], basis["reports"]) != (h["days"], h["places"], h["reports"]):
        sys.exit(f"figs: numbers.json's history {basis} differs from eval.json's {h['days']}, {h['places']}, {h['reports']}")
    usd, rate, nr = float(n["COST_PER_REPORT_USD"]), float(n["COST_USD_INR_RATE"]), int(n["BENCH_N"])
    vol = int(str(n["COST_VOLUME_REPORTS_PER_MONTH"]).replace(",", ""))
    inr_s = dstr(usd * rate, 2)  # by code, to the paisa
    rate_s = dstr(rate, 2)
    if not multiplies([n["COST_PER_REPORT_USD"], rate_s], inr_s):
        sys.exit(f"figs: {n['COST_PER_REPORT_USD']} × {rate_s} does not give ₹{inr_s}")
    monthly = int(Decimal(inr_s) * vol)  # from the rupee figure as shown, so the sum on screen multiplies out (rule 5)
    total_s = dstr(usd * nr, 3)  # three decimals: at two (0.40) the ÷ 30 would not give 0.0132 back
    if dstr(Decimal(total_s) / nr, 4) != n["COST_PER_REPORT_USD"]:
        sys.exit(f"figs: {total_s} ÷ {nr} does not give {n['COST_PER_REPORT_USD']}")
    cost = {"per_report_usd": usd, "n_reports": nr, "rate": rate, "rate_date": n["COST_USD_INR_RATE_DATE"],
            "per_report_inr": float(inr_s), "volume": vol, "monthly_inr": monthly,
            "includes": [b6["cost_hear"], b6["cost_claude"], b6["cost_voice"]],
            "total_usd_about": round(usd * nr, 4), "total_derived": True,
            "keys": ["COST_PER_REPORT_USD", "BENCH_N", "COST_USD_INR_RATE", "COST_USD_INR_RATE_DATE", "COST_VOLUME_REPORTS_PER_MONTH"],
            "s": {"per_report_usd": n["COST_PER_REPORT_USD"], "n_reports": str(nr), "rate": rate_s, "per_report_inr": inr_s,
                  "volume": indian(vol), "monthly_inr": indian(monthly), "total_usd_about": total_s}}
    log.append(f"cost: {total_s} ÷ {nr} = {n['COST_PER_REPORT_USD']} USD × {rate_s} = ₹{inr_s} × {indian(vol)} = ₹{indian(monthly)} "
               f"(numbers.json COST_MONTHLY_INR {n['COST_MONTHLY_INR']} used the unrounded rupee figure)")
    # press 5's origin of the list: places × departments × time slots = rows, each as the screen writes it (rule 5)
    lo = B["list_of"]
    if lo["places"] * lo["departments"] * lo["slots"] != lo["rows"]:
        sys.exit(f"figs: the list is not places × departments × slots: {lo}")
    list_of = {**lo, "s": {"places": str(lo["places"]), "departments": str(lo["departments"]), "slots": str(lo["slots"]),
                           "rows": thousands(lo["rows"])}}
    new_keys = {
        "LIST_PLACES_N": str(B["list_of"]["places"]), "LIST_DEPARTMENTS_N": str(B["list_of"]["departments"]),
        "LIST_SLOTS_N": str(B["list_of"]["slots"]), "LIST_ROWS_N": thousands(B["list_of"]["rows"]),
        "COST_INR_PER_QUERY": inr_s, "COST_RATE_SHOWN": rate_s, "COST_VOLUME_SHOWN": indian(vol),
        "COST_MONTHLY_SHOWN": indian(monthly), "COST_TOTAL_USD_ABOUT": total_s,
        "AIM_HISTORY_YEARS": str(AIM_HISTORY_YEARS), "CITIES_NOW_N": "1",
        "BINS_EXPECTED_AFTER": cell["s"]["expected"]["after"], "BINS_EXPECTED_BEFORE": cell["s"]["expected"]["before"],
    }
    block = {
        "bins": {"list_of": list_of, "cell": cell, "sums": sums, "counts": counts, "climb": climb, "answers": answers,
                 "emergency": "officials only",
                 "severity_of": [{"agent": a, "severity": sev[a]} for a in public],
                 "crews": crews, "doubt": doubt,
                 "precision": {"press5": {"expected": de5, "priority": dp5}, "press6": {"expected": de6, "priority": dp6}},
                 "parity": {"rank": B["parity"]["rank"], "fourth_crew_yours": True}},
        "curve": curve, "curve_baseline": curve_baseline,
        "result": {"tiles": tiles, "basis": basis, "cost": cost},
    }
    return block, log, new_keys


# ---- B18 (docs/briefs/B18-final-polish.md, "Data and words", C100 to C114, appendix B): `round5`, the one room for the tree,
# the list, the answers and the crews (C102: the summit on the calendar, the bins report alone), the loop's five cards and
# the economics. Every figure is written here once, in the one form of C101, and carried as a string (`s`); a scene draws
# the string and never formats a number. Folded in from docs/briefs/B18/rows_read.mjs through room.mjs's `bins`.
COST_SPLIT = CONTENT / "cost_split.json"
BCC_PART = {"bcc-food-court": "part_food_court", "bcc-parking-road": "part_parking_road", "bcc-gate-2": "part_gate_2", "bcc": None}
# The tech behind each part of one query, as /api/health's `models` names it (web/api/health.ts): stt, understand, reply,
# tts_live. In the fallback (no measurement) they are read from the code that sets them (DECISIONS 246: the voice runs
# through fal, so Scribe v2).
PARTS = [("hear", ["stt"]), ("think", ["understand", "reply"]), ("speak", ["tts_live"])]


def weekday_of(iso: str) -> str:
    return DOW[date.fromisoformat(iso).weekday()]


def models_in_code() -> dict:
    claude = re.search(r"CLAUDE_MODEL\s*=\s*'([^']+)'", (ROOT / "web/server/claude.ts").read_text())
    stt = re.search(r"STT_MODEL\s*=\s*VIA_FAL\s*\?\s*'([^']+)'", (ROOT / "web/server/eleven.ts").read_text())
    voice = load(CONTENT / "voice.json")
    if not (claude and stt and voice.get("model_live")):
        sys.exit("figs: the models could not be read from web/server/claude.ts, eleven.ts and web/content/voice.json")
    return {"understand": claude.group(1), "reply": claude.group(1), "stt": stt.group(1), "tts_live": voice["model_live"]}


def split_paise(total_s: str, parts: list[Decimal]) -> list[str]:
    """Largest-remainder rounding to the paisa: the parts add up to the figure as written; no part moves by more than one
    paisa from its own rounding (refused otherwise)."""
    tot = int(Decimal(total_s) * 100)
    floor = [int((p * 100).to_integral_value(rounding="ROUND_FLOOR")) for p in parts]
    rem = sorted(range(len(parts)), key=lambda i: -((parts[i] * 100) - floor[i]))
    left = tot - sum(floor)
    if not 0 <= left <= len(parts):
        sys.exit(f"figs: the parts {parts} cannot add up to ₹{total_s} to the paisa")
    got = floor[:]
    for i in rem[:left]:
        got[i] += 1
    for i, p in enumerate(parts):
        if abs(got[i] - int((p * 100).quantize(Decimal(1), rounding=ROUND_HALF_UP))) > 1:
            sys.exit(f"figs: part {i} moves by more than one paisa ({p} -> {got[i]})")
    return [f"{g // 100}.{g % 100:02d}" for g in got]


def cost_block(numbers: dict, log: list[str]) -> tuple[dict, dict]:
    """The economics (C106, C107): tonight's measurement (web/content/cost_split.json, COST's) at the stage's rate, or the
    fallback: ₹1.22 and 2.6 s from numbers.json, the three parts named with their tech and no amounts."""
    rate = numbers.get("COST_USD_INR_RATE_STAGE")
    rate_date = numbers.get("COST_USD_INR_RATE_STAGE_DATE")
    if not rate or not rate_date:
        sys.exit("figs: numbers.json has no COST_USD_INR_RATE_STAGE (run uv run scripts/deck/cost.py)")
    rate_s = dstr(float(rate), 2)
    date_short = " ".join(rate_date.split()[:2])  # "13 Dec 2026" -> "13 Dec"
    split = load(COST_SPLIT) if COST_SPLIT.is_file() else None
    why = "no web/content/cost_split.json" if split is None else (None if split.get("ok") is True else f"cost_split.json is not ok: {split.get('reason', split.get('why', '?'))}")
    models = (split or {}).get("models") or models_in_code()
    parts_out = [{"id": pid, "models": [models.get(k) for k in ks], "model": models.get(ks[0])} for pid, ks in PARTS]
    if why is None:
        # cost_split.json (scripts/bench/cost_split.py, COST, 13 Dec 22:51): per_report_usd {claude, hears, speaks, total},
        # count, time_to_pin.median_s, models
        pr = split.get("per_report_usd") or split.get("per_report") or {}
        get = lambda *ks: next((pr[k] for k in ks if pr.get(k) is not None), None)  # noqa: E731
        usd = {"hear": get("hears", "hears_usd", "hear_usd"), "think": get("claude", "claude_usd"), "speak": get("speaks", "speaks_usd", "speak_usd")}
        total = get("total", "total_usd")
        n = split.get("count") or split.get("n")
        tp = split.get("time_to_pin") or {}
        pin = tp.get("median_s") if isinstance(tp, dict) else None
        pin = pin if pin is not None else (tp.get("median_ms") / 1000 if isinstance(tp, dict) and tp.get("median_ms") else split.get("time_to_pin_median_s"))
        if None in usd.values() or total is None or not n or pin is None:
            # "ok": true with a field this script cannot read is a contract break, never a quiet fallback
            sys.exit(f"figs: cost_split.json is ok but lacks per_report_usd.hears, claude, speaks, total, count or "
                     f"time_to_pin.median_s: per_report_usd has {sorted(pr)}, the file {sorted(split)}")
        if abs(sum(float(v) for v in usd.values()) - float(total)) > 1e-6:
            sys.exit(f"figs: cost_split.json's parts {usd} do not add up to its total {total}")
    if why is None:
        rate_full = Decimal(str(rate))
        inr_s = dstr(Decimal(repr(float(total))) * rate_full, DR)  # the figure: the measured USD at the stage's rate, to the paisa
        # The sum on screen, "U USD × 92.70 ₹ per USD", must multiply out to the figure as written: U takes the fewest
        # decimals (4 to 6) that do (C101's rupees two decimals; the USD as few as work)
        usd_s = next((u for u in (dstr(float(total), d) for d in (4, 5, 6)) if multiplies([u, rate_s], inr_s)), None)
        if usd_s is None:
            sys.exit(f"figs: no written form of {total} USD × {rate_s} gives ₹{inr_s}")
        if len(usd_s.split(".")[1]) > 4:
            log.append(f"cost: the USD is written {usd_s}: at four decimals {dstr(float(total), 4)} × {rate_s} would give "
                       f"₹{dstr(Decimal(dstr(float(total), 4)) * Decimal(rate_s), DR)}, not ₹{inr_s}")
        raw_parts = [Decimal(repr(float(usd[p]))) * rate_full for p, _ in PARTS]
        parts_inr = split_paise(inr_s, raw_parts)
        for (pid, _), raw, got in zip(PARTS, raw_parts, parts_inr):
            own = str(raw.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))
            if own != got:
                log.append(f"cost: part {pid} moved one paisa by largest remainder: {own} -> {got}")
        for po, s_ in zip(parts_out, parts_inr):
            po["usd"] = float(usd[po["id"]])
            po["s"] = s_
        pin_s = dstr(float(pin), 1)
        cost = {"measured": True, "date": split.get("date"), "n": int(n), "usd": float(total), "rate": float(rate),
                "s": {"per_query": inr_s, "usd": usd_s, "rate": rate_s, "rate_date": date_short, "n": str(int(n)), "to_pin": pin_s},
                "parts": parts_out}
        log.append(f"cost: measured {split.get('date')}: {total} USD × {rate} = ₹{inr_s}; on screen {usd_s} USD × {rate_s} = ₹{inr_s} = "
                   + " + ".join(f"{p['id']} {p['s']}" for p in parts_out) + f"; to pin {pin_s} s")
    else:
        usd_s, n = numbers["COST_PER_REPORT_USD"], numbers["BENCH_N"]
        inr_s = dstr(Decimal(usd_s) * Decimal(rate_s), DR)
        if not multiplies([usd_s, rate_s], inr_s):
            sys.exit(f"figs: {usd_s} × {rate_s} does not give ₹{inr_s}")
        for po in parts_out:
            po["s"] = None
        cost = {"measured": False, "why": why, "n": int(n), "usd": float(usd_s), "rate": float(rate),
                "s": {"per_query": inr_s, "usd": usd_s, "rate": rate_s, "rate_date": date_short, "n": str(n), "to_pin": numbers["TIME_TO_PIN_MEDIAN_S"]},
                "parts": parts_out}
        log.append(f"cost: fallback (C106: {why}): {usd_s} USD × {rate_s} = ₹{inr_s}; parts named, no amounts; to pin {numbers['TIME_TO_PIN_MEDIAN_S']} s")
    keys = {"COST_STAGE_INR": cost["s"]["per_query"], "COST_STAGE_USD": cost["s"]["usd"], "COST_STAGE_RATE": rate_s,
            "COST_STAGE_RATE_DATE": date_short, "COST_STAGE_N": cost["s"]["n"], "COST_STAGE_TO_PIN_S": cost["s"]["to_pin"]}
    return cost, keys


def round5_block(room: dict, numbers: dict, agents: dict, words: dict, path: dict, bins_report: dict, samples: list[dict],
                 tonight_row: dict, n_trees: int) -> tuple[dict, list[str], dict]:
    B = room["bins"]
    log: list[str] = []
    if not B["parity"]["rank_ok"]:
        sys.exit(f"figs: PARITY FAIL: the list ranks our cell {B['parity']['rank']['list']}, computeForecast {B['parity']['rank']['forecast']}")
    mode = str(words.get("bcc_rows") or (words.get("stage") or {}).get("bcc_rows") or "model_top")
    if mode not in ("model_top", "three_queries"):
        sys.exit(f"figs: loop.json bcc_rows is {mode!r}: model_top or three_queries")
    names = words.get("place_names") or (words.get("stage") or {}).get("place_names") or {}
    rows_agents = [a for a in agents["agents"] if a["id"] != "emergency"]
    order = [a["id"] for a in agents["agents"]]
    bcc = set(B["bcc_places"])
    ca, cb = B["cell"]["after"], B["cell"]["before"]
    labels5 = words["beats"][4]["labels"]

    def written(c: dict) -> dict:
        w = sum_words(c["expected"], c["severity"], c["factor"], c["priority"], DE, DP)
        if w is None:
            sys.exit(f"figs: {c['key']} does not multiply out at the one written form (C101)")
        return w

    def row(c: dict) -> dict:
        w = written(c)
        centre = c["place_id"] in bcc
        part_key = BCC_PART.get(c["place_id"]) if centre else None
        nm = names.get(c["place_id"]) if isinstance(names.get(c["place_id"]), str) else None
        r = {"key": c["key"], "agent": c["agent"], "place_id": c["place_id"], "place": c["place"], "slot": c["slot"],
             "hours": hours(c["slot"]), "centre": centre, "name": nm or ("Brilliant Convention Centre" if centre and not names else c["place"]),
             "part_key": part_key, "rank": c["rank"], "expected": c["expected"], "fix_h": c["fix_h"], "severity": c["severity"],
             "open": c["open"], "factor": c["factor"], "priority": c["priority"],
             "s": {**w, "fix_h": dstr(c["fix_h"], DH), "open": str(int(c["open"])), "rank": thousands(c["rank"]),
                   "sum": f"{w['expected']} × {w['severity']} × {w['factor']} = {w['priority']}"}}
        if centre and names.get(part_key or ""):
            r["part"] = names[part_key]
        elif centre and part_key:
            r["part"] = (words.get("stage") or {}).get(part_key) or {"part_food_court": "food court", "part_parking_road": "parking road", "part_gate_2": "Gate 2"}[part_key]
        if c["key"] == B["ours"]:
            r["ours"] = True
        return r

    # the rows, before the sort: department order (agents.json's), a centre row under its department's own top row (C100)
    tops, bt = B["top"], B["bcc_top"]
    picked: list[dict] = []
    for a in [x["id"] for x in rows_agents]:
        t = tops[a]
        extra = []
        if a == ca["agent"]:
            extra.append(ca)
        if a in ("women_safety", "traffic"):
            extra.append(bt[a])
        if mode == "three_queries" and t["place_id"] in bcc and t["key"] != B["ours"] and a not in ("women_safety", "traffic"):
            t = None  # the Event ops row at the centre leaves (his words, literally)
        for c in ([t] if t else []) + extra:
            if c and all(c["key"] != p["key"] for p in picked):
                picked.append(c)
    rows = [row(c) for c in picked]
    srt = sorted(rows, key=lambda r: (-r["priority"], r["key"]))
    sorted_keys = [r["key"] for r in srt]
    for i, r in enumerate(srt):
        r["at"] = i  # its place after the sort (0 is the top)
    log.append(f"rows ({mode}): " + " | ".join(f"{r['s']['sum']} {r['agent']} {r['place']}{' RED' if r['centre'] else ''} #{r['rank']}" for r in srt))

    # our cell, its two sums and the note (C, appendix A: "(0.36 before the report: up 24 places, rank 69 → 45)")
    wb, wa = written(cb), written(ca)
    ours = {"key": B["ours"], "agent": ca["agent"], "place_id": ca["place_id"], "place": ca["place"], "slot": ca["slot"], "hours": hours(ca["slot"]),
            "expected": {"before": cb["expected"], "after": ca["expected"]}, "priority": {"before": cb["priority"], "after": ca["priority"]},
            "rank": {"before": cb["rank"], "after": ca["rank"], "of": B["rows"]},
            "s": {"expected": {"before": wb["expected"], "after": wa["expected"]}, "severity": wa["severity"],
                  "factor": {"before": wb["factor"], "after": wa["factor"]}, "priority": {"before": wb["priority"], "after": wa["priority"]},
                  "fix_h": {"before": dstr(cb["fix_h"], DH), "after": dstr(ca["fix_h"], DH)},
                  "open": {"before": str(int(cb["open"])), "after": str(int(ca["open"]))},
                  "rank": {"before": str(cb["rank"]), "after": str(ca["rank"]), "of": thousands(B["rows"])},
                  "sum": {"before": f"{wb['expected']} × {wb['severity']} × {wb['factor']} = {wb['priority']}",
                          "after": f"{wa['expected']} × {wa['severity']} × {wa['factor']} = {wa['priority']}"}}}
    up = cb["rank"] - ca["rank"]
    note = {"priority_before": cb["priority"], "rank_before": cb["rank"], "rank_after": ca["rank"], "places_up": up,
            "s": {"priority_before": wb["priority"], "rank_before": str(cb["rank"]), "rank_after": str(ca["rank"]), "places_up": str(up)}}

    # the severity branch (C103): all eight, most severe first, ties in agents.json's order; icon and colour read from it
    sev = {a: int(v) for a, v in B["severity"].items()}
    severity_of = []
    for a in sorted(agents["agents"], key=lambda x: (-sev.get(x["id"], 2), order.index(x["id"]))):
        severity_of.append({"agent": a["id"], "name": a["name_en"], "icon": a["icon"], "color": a["color"],
                            "severity": sev.get(a["id"], 2), "s": str(sev.get(a["id"], 2)),
                            **({"officials_only": True} if a["id"] == "emergency" else {}),
                            **({"ours": True} if a["id"] == ca["agent"] else {})})

    # the crews: computeForecast's own four decisions (parity 2: the citizen's crew is the product's fourth)
    crews = []
    for d in B["decisions"]:
        short = SHORT[d["agent"]]
        bad = [w for w in re.findall(r"[a-z]+", short.lower()) if w not in d["what"].lower()]
        if bad:
            sys.exit(f"figs: crew short {short!r} is not cut from {d['what']!r}")
        centre = d["place_id"] in bcc
        rk = next((r for r in rows if r["rank"] == d["rank"] and r["agent"] == d["agent"]), None)
        crews.append({"agent": d["agent"], "place_id": d["place_id"], "place": d["place"], "centre": centre,
                      "part_key": BCC_PART.get(d["place_id"]) if centre else None, "slot": d["slot"], "what": d["what"],
                      "short": short, "from": d["from"], "crew": d["crew"], "unit": d["unit"], "yours": bool(d["yours"]),
                      "rank": d["rank"], "row": rk["key"] if rk else None,
                      "show": not (mode == "three_queries" and rk is None),
                      "s": {"rank": thousands(d["rank"]), "fix_h": dstr(d["fix_h"], DH) if d["fix_h"] is not None else "",
                            "crew": str(d["crew"])}})
    if len(crews) != 4 or crews[3]["place_id"] != ca["place_id"] or not crews[3]["yours"] or any(c["yours"] for c in crews[:3]):
        sys.exit(f"figs: PARITY FAIL: the fourth crew is not the food court's with the citizen's report: {crews}")
    log.append("crews: " + " | ".join(f"{c['short']} at {c['place']} from {c['from']} #{c['rank']}{' yours' if c['yours'] else ''}{'' if c['show'] else ' (not shown)'}" for c in crews))

    # the tree (C109): tree 0's five questions on tonight's path, each with tonight's value and its answer; the answer is the
    # model's (all its trees), never the leaf's
    tree = {"model": "demand:sanitation", "index": 0, "trees": n_trees, "nodes": [st["node"] for st in path["steps"]],
            "leaf": path["leaf"]["node"],
            "steps": [{"n": i + 1, "node": st["node"], "key": st["key"], "q": st["q"], "value": st["value"], "answer": st["answer"]}
                      for i, st in enumerate(path["steps"])],
            "answer": {"expected": ca["expected"], "before": cb["expected"],
                       "s": {"expected": wa["expected"], "before": wb["expected"], "trees": str(n_trees)}},
            "meaning": {"what": bins_report["kind"], "place": bins_report["place"], "hours": hours(bins_report["slot"])}}

    # the history table (R92): three example rows (an event night at the centre, a festival, the latest), each with a short
    # Report cell from loop.json beat 3 (`ex_<n>`, at most six words) and tonight's row with the report's own sentence
    b3 = words["beats"][2]["labels"]
    want = []
    for test in (lambda x: x.get("event"), lambda x: x.get("festival"), lambda x: True):
        for i, x in enumerate(samples):
            if i not in want and test(x):
                want.append(i)
                break
    want.sort()
    examples = []
    for i in want:
        x = samples[i]
        short = b3.get(f"ex_{i + 1}") or x["words"]
        examples.append({**{k: x[k] for k in ("date", "day", "time", "slot", "place_id", "place", "event", "festival", "monsoon", "rain_1d", "week", "night", "real", "fix_h", "fix_s")},
                         "sample": i + 1, "words": short, "words_key": f"ex_{i + 1}" if b3.get(f"ex_{i + 1}") else f"words_{i + 1}"})
        if len(short.split()) > 6:
            log.append(f"history: WARNING sample {i + 1}'s Report cell has {len(short.split())} words (at most 6): add ex_{i + 1} to loop.json beat 3")
    history = {"examples": examples, "tonight": {k: tonight_row[k] for k in ("date", "day", "time", "slot", "place_id", "place", "event", "festival", "monsoon", "rain_1d", "week", "real", "words")}}

    # the loop's five cards (R98)
    top3 = srt[:3]
    fc_rows = top3 + ([r for r in srt if r.get("ours")] if not any(r.get("ours") for r in top3) else [])
    recap = {
        "report": {"report": "garbage", "text": bins_report["text"], "at": bins_report["at"], "place": bins_report["place"]},
        "signals": {"where": bins_report["place"], "day": tonight_row["day"], "time": bins_report["at"], "hours": hours(bins_report["slot"]),
                    "kind": bins_report["kind"], "agent": bins_report["agents"][0]},
        "history": {"fixed": ["garbage", "traffic", "dark"]},
        "models": {"nodes": tree["nodes"], "leaf": tree["leaf"], "s": {"expected": wa["expected"]}},
        "forecast": {"rows": [{"key": r["key"], "agent": r["agent"], "place": r["place"], "name": r["name"], "part_key": r["part_key"],
                               **({"part": r["part"]} if r.get("part") else {}), "centre": r["centre"], "ours": bool(r.get("ours")),
                               "priority": r["priority"], "s": {"priority": r["s"]["priority"]}} for r in fc_rows]},
    }
    cost, cost_keys = cost_block(numbers, log)

    # ---- the shape the lead laid down in loop/data.ts (Round5; B18, 22:55): every figure a string in its one form ----
    stage = words.get("stage") or {}
    pn = words.get("place_names") or {}
    tech = words.get("tech_names") or {}
    b1 = words["beats"][0]["labels"]
    b4l = words["beats"][3]["labels"]
    sev_show = str(words.get("severity_show") or "all")
    dept = lambda a: labels5.get(f"dept_{a}") or next(x["name_en"] for x in agents["agents"] if x["id"] == a)  # noqa: E731

    def r5row(r: dict) -> dict:
        centre = r["centre"]
        out = {"key": r["key"], "agent": r["agent"], "dept": dept(r["agent"]),
               "place": (pn.get("centre") or "Brilliant Convention Centre") if centre else r["place"],
               **({"part": pn.get(r["part_key"]) or r.get("part")} if centre and r["part_key"] else {}),
               "slot": r["hours"], "reports": r["s"]["expected"], "fix": r["s"]["fix_h"], "priority": r["s"]["priority"],
               "sum": {"expected": r["s"]["expected"], "severity": r["s"]["severity"], "open": r["s"]["factor"], "priority": r["s"]["priority"]},
               "p": r["priority"], "rank": r["rank"], "rank_s": r["s"]["rank"], "centre": centre, "ours": bool(r.get("ours")),
               # FIGS's own (optional): the model's names and the row as the history and the tree write it
               "place_id": r["place_id"], "place_name": r["place"], "slot_id": r["slot"], "at": r["at"]}
        return out

    rows5 = [r5row(r) for r in rows]
    idx = {r["key"]: i for i, r in enumerate(rows5)}
    sorted5 = [idx[k] for k in sorted_keys]
    sev5 = [{"agent": x["agent"], "name": dept(x["agent"]), "weight": x["s"], "weight_n": x["severity"], "icon": x["icon"],
             "color": x["color"], "officials_only": bool(x.get("officials_only")), **({"ours": True} if x.get("ours") else {})}
            for x in severity_of if sev_show != "public" or not x.get("officials_only")]

    def what_of(c: dict) -> str:
        """The decision's own words with its place taken out: "Volunteers at Brilliant Convention Centre for the crowd" ->
        "volunteers for the crowd" (web/server/model/words.ts PREP, read through computeForecast)."""
        w = c["what"].replace(f" at {c['place']}", "")
        return w[:1].lower() + w[1:]

    crews5 = []
    for c in crews:
        if not c["show"]:
            continue
        row_i = idx.get(c["row"]) if c["row"] else None
        if row_i is None:
            sys.exit(f"figs: crew {c['what']!r} has no row among the {len(rows5)} (bcc_rows {mode})")
        crews5.append({"agent": c["agent"], "place": (pn.get("centre") or "Brilliant Convention Centre") if c["centre"] else c["place"],
                       **({"part": pn.get(c["part_key"]) or c["part_key"]} if c["centre"] and c["part_key"] else {}),
                       "what": what_of(c), "from": c["from"], "fix": c["s"]["fix_h"], "row": row_i, "citizen": c["yours"],
                       "what_en": c["what"], "rank": c["rank"], "rank_s": c["s"]["rank"], "crew": c["crew"], "unit": c["unit"]})
    meaning_t = b4l.get("meaning") or "bins · BCC Food Court · {slot}"
    bins5 = {"after": wa["expected"], "before": wb["expected"], "p_after": wa["priority"], "p_before": wb["priority"],
             "severity": wa["severity"], "open_after": wa["factor"], "open_before": wb["factor"],
             "rank_before": str(cb["rank"]), "rank_after": str(ca["rank"]), "up": str(up),
             "fix_before": dstr(cb["fix_h"], DH), "fix_after": dstr(ca["fix_h"], DH), "slot": hours(ca["slot"]), "place": ca["place"],
             "meaning": meaning_t.replace("{slot}", hours(ca["slot"])), "trees": str(n_trees),
             "of": thousands(B["rows"]), "sum_before": ours["s"]["sum"]["before"], "sum_after": ours["s"]["sum"]["after"]}
    tree5 = {"questions": [{"n": st["n"], "q": st["q"], "value": st["value"], "yes": st["answer"] == "yes", "node": st["node"]} for st in tree["steps"]],
             "path": tree["nodes"] + [tree["leaf"]], "leaf": tree["leaf"]}
    word = lambda k: b1.get(f"word_{k}") or {"garbage": "Bins overflowing", "traffic": "Jam at Gate 2", "dark": "Dark road"}[k]  # noqa: E731
    recap5 = {"report": {"time": bins_report["at"], "words": bins_report["text"]},
              "signals": {"where": bins_report["place"], "when": f"{hours(bins_report['slot'])}, {weekday_of(room['date'])}", "what": word("garbage")},
              "history": [word(k) for k in ("garbage", "traffic", "dark")],
              "models": wa["expected"],
              "forecast": [idx[r["key"]] for r in fc_rows]}
    cost5 = {"ok": bool(cost["measured"]), "figure": cost["s"]["per_query"], "usd": cost["s"]["usd"], "rate": cost["s"]["rate"],
             "rate_date": cost["s"]["rate_date"], "n": cost["s"]["n"], "to_pin": cost["s"]["to_pin"],
             "parts": [{"id": p["id"], "tech": tech.get(p["model"]) or p["model"], "rupees": p["s"], "model": p["model"]} for p in cost["parts"]],
             **({"why": cost["why"]} if cost.get("why") else {})}
    missing_tech = [p["model"] for p in cost["parts"] if p["model"] not in tech]
    if tech and missing_tech:
        sys.exit(f"figs: loop.json tech_names has no name for {missing_tech}")
    # the chief's list (LIST's climb; the lead 23:15): the rows shown before (around 69) and after (around 45), and every
    # row whose place lies in the window before or after (`moves`), from room.mjs's list read; C114 names; parity kept
    def named(c: dict) -> dict:
        centre = c["place_id"] in bcc
        pk = BCC_PART.get(c["place_id"]) if centre else None
        return {"place": (pn.get("centre") or "Brilliant Convention Centre") if centre else c["place"],
                **({"part": pn.get(pk) or pk} if pk else {}), "centre": centre}

    def climb_row(c: dict) -> dict:
        return {"key": c["key"], "rank": c["rank"], "rank_s": thousands(c["rank"]), "agent": c["agent"], "dept": dept(c["agent"]),
                **named(c), "slot": hours(c["slot"]), "priority": dstr(c["priority"], DP), "p": c["priority"],
                "ours": c["key"] == B["ours"]}

    cl = B["climb"]
    moves5 = []
    for m in B["moves"]:
        moves5.append({"key": m["key"], "agent": m["agent"], "dept": dept(m["agent"]), **named(m), "slot": hours(m["slot"]),
                       "rank": {"before": m["rank"]["before"], "after": m["rank"]["after"]},
                       "rank_s": {"before": thousands(m["rank"]["before"]), "after": thousands(m["rank"]["after"])},
                       "priority": {"before": dstr(m["priority"]["before"], DP), "after": dstr(m["priority"]["after"], DP)},
                       "p": {"before": m["priority"]["before"], "after": m["priority"]["after"]}, "ours": m["key"] == B["ours"]})
    om = next(m for m in moves5 if m["ours"])
    if (om["rank"]["before"], om["rank"]["after"]) != (cb["rank"], ca["rank"]) or (om["priority"]["before"], om["priority"]["after"]) != (wb["priority"], wa["priority"]):
        sys.exit(f"figs: PARITY FAIL: the climb's own row {om['rank']} {om['priority']} is not our cell's")
    climb5 = {"before": [climb_row(c) for c in cl["before"]], "after": [climb_row(c) for c in cl["after"]], "moves": moves5}
    log.append("climb: before " + ", ".join(f"#{r['rank']} {r['dept']} {r['place']}{' ' + r['part'] if r.get('part') else ''} {r['priority']}{' OURS' if r['ours'] else ''}" for r in climb5["before"]))
    log.append("climb: after " + ", ".join(f"#{r['rank']} {r['dept']} {r['place']}{' ' + r['part'] if r.get('part') else ''} {r['priority']}{' OURS' if r['ours'] else ''}" for r in climb5["after"]))
    block = {"bins": bins5, "rows": rows5, "sorted": sorted5, "climb": climb5, "severity": sev5, "crews": crews5, "tree": tree5, "recap": recap5,
             "cost": cost5,
             # FIGS's own (optional): the switches as built, the forms, the examples for the history table, the note's
             # parts, and the parity read
             "bcc_rows": mode, "severity_show": sev_show, "forms": {"expected": DE, "open": DF, "priority": DP, "fix": DH, "rupees": DR},
             "note": note["s"], "history": history,
             "parity": {"rank": B["parity"]["rank"], "fourth_crew_citizen": crews[3]["yours"], "crews_what": [c["what"] for c in crews]}}
    return block, log, cost_keys


def verify_round5(disk: dict, room: dict) -> list[str]:
    """--check, B18: parity 1 and 2, every sum multiplies out as written and equals the code's score at that form, the
    economics' parts add up to the figure, `sorted` is the priority order, and 0.203 and 0.180 are the cell's."""
    fail: list[str] = []
    out: list[str] = []
    r5 = disk.get("round5")
    if not r5:
        sys.exit("figs: check failed: loop.figs.json has no round5")
    # the lead's Round5 (loop/data.ts, 22:55): every required key present (data.ts casts the file, so drift would be silent)
    need = {"": ["bins", "rows", "sorted", "severity", "crews", "tree", "recap", "cost"],
            "bins": ["after", "before", "p_after", "p_before", "severity", "open_after", "open_before", "rank_before", "rank_after", "up",
                     "fix_before", "fix_after", "slot", "place", "meaning", "trees"],
            "rows[]": ["key", "agent", "dept", "place", "slot", "reports", "fix", "priority", "sum", "p", "rank", "rank_s", "centre", "ours"],
            "severity[]": ["agent", "name", "weight", "weight_n", "icon", "color", "officials_only"],
            "crews[]": ["agent", "place", "what", "from", "fix", "row", "citizen"],
            "tree": ["questions", "path", "leaf"], "recap": ["report", "signals", "history", "models", "forecast"],
            "cost": ["ok", "figure", "usd", "rate", "rate_date", "n", "parts", "to_pin"]}
    for where, ks in need.items():
        objs = [r5] if where == "" else (r5[where[:-2]] if where.endswith("[]") else [r5[where]])
        for o in objs:
            miss = [k for k in ks if k not in o]
            if miss:
                fail.append(f"shape: round5{('.' + where) if where else ''} lacks {miss}")
                break
    par = room["bins"]["parity"]
    fc = par["rank"]["forecast"]
    b = r5["bins"]
    if not par["rank_ok"] or fc is None or (b["rank_before"], b["rank_after"]) != (str(fc["before"]), str(fc["after"])):
        fail.append(f"PARITY 1: our cell {b['rank_before']} -> {b['rank_after']}, computeForecast {fc}")
    else:
        out.append(f"round5 parity 1: our cell {fc['before']} -> {fc['after']} equals computeForecast().update.rank")
    dec = room["bins"]["decisions"]
    whats = r5["parity"]["crews_what"]
    cit = [c for c in r5["crews"] if c["citizen"]]
    if not (len(dec) == 4 and dec[3]["yours"] and whats == [d["what"] for d in dec] and len(cit) == 1 and cit[0]["what_en"] == dec[3]["what"]):
        fail.append(f"PARITY 2: the crews {whats} are not computeForecast's {[d['what'] for d in dec]}, or the citizen's is not its fourth")
    else:
        out.append(f"round5 parity 2: the citizen's crew is the product's fourth: {dec[3]['what']!r}")
    sums = [(f"{r['agent']} {r['place']} {r.get('part', '')}".strip(), r["sum"], r["p"]) for r in r5["rows"]]
    sums += [("ours before", {"expected": b["before"], "severity": b["severity"], "open": b["open_before"], "priority": b["p_before"]}, None),
             ("ours after", {"expected": b["after"], "severity": b["severity"], "open": b["open_after"], "priority": b["p_after"]}, None)]
    for name, w, raw in sums:
        if not multiplies([w["expected"], w["severity"], w["open"]], w["priority"]):
            fail.append(f"C101: {name}: {w['expected']} x {w['severity']} x {w['open']} != {w['priority']}")
        if raw is not None and dstr(raw, DP) != w["priority"]:
            fail.append(f"C101: {name}: shows {w['priority']}, the code's score is {dstr(raw, DP)}")
    for r in r5["rows"]:
        if (r["reports"], r["priority"]) != (r["sum"]["expected"], r["sum"]["priority"]):
            fail.append(f"C101: {r['key']}: the row writes {r['reports']} and {r['priority']}, its sum {r['sum']}")
    want = sorted(range(len(r5["rows"])), key=lambda i: (-r5["rows"][i]["p"], r5["rows"][i]["key"]))
    if r5["sorted"] != want:
        fail.append(f"sorted {r5['sorted']} is not the rows in priority order {want}")
    if (b["after"], b["before"]) != (disk["keys"].get("BINS_EXPECTED_AFTER"), disk["keys"].get("BINS_EXPECTED_BEFORE")):
        fail.append("BINS_EXPECTED_* differ from round5.bins")
    ours = [r for r in r5["rows"] if r["ours"]]
    if len(ours) != 1 or (ours[0]["reports"], ours[0]["priority"]) != (b["after"], b["p_after"]):
        fail.append("our row does not write round5.bins' figures")
    c = r5["cost"]
    if not multiplies([c["usd"], c["rate"]], c["figure"]):
        fail.append(f"cost: {c['usd']} x {c['rate']} != {c['figure']}")
    if c["ok"]:
        tot = sum(Decimal(p["rupees"]) for p in c["parts"])
        if str(tot) != c["figure"]:
            fail.append(f"cost: the parts add up to {tot}, the figure is {c['figure']}")
    elif any(p.get("rupees") for p in c["parts"]):
        fail.append("cost: the fallback carries an amount for a part")
    if not any(f.startswith(("C101", "cost", "sorted", "BINS", "our row", "shape")) for f in fail):
        out.append(f"round5: {len(sums)} sums multiply out as written and equal the code's scores; sorted is the priority order; the cost "
                   + (f"₹{c['figure']} = " + " + ".join(p['rupees'] for p in c['parts']) if c["ok"] else f"₹{c['figure']} (fallback: {c.get('why')})"))
    if fail:
        sys.exit("figs: check failed:\n  " + "\n  ".join(fail))
    return out


def verify_round4(disk: dict, room: dict) -> list[str]:
    """--check, B16: the two parity checks (our cell's rank on this list equals computeForecast().update.rank; the fourth
    crew is the food court's and carries includes_your_issue) and rule 5 on every sum the file writes for the screen
    (press 5's two sums, press 6's eight rows, the cost), each read back from the file on disk."""
    fail: list[str] = []
    out: list[str] = []
    r4 = disk.get("round4")
    if not r4:
        sys.exit("figs: check failed: loop.figs.json has no round4")
    b = r4["bins"]
    par = room["bins"]["parity"]
    fc = par["rank"]["forecast"]
    if not par["rank_ok"] or fc is None or (b["cell"]["rank"]["before"], b["cell"]["rank"]["after"]) != (fc["before"], fc["after"]):
        fail.append(f"PARITY 1: our cell ranks {b['cell']['rank']} on the list, computeForecast {fc}")
    else:
        out.append(f"parity 1: our cell's rank {fc['before']} -> {fc['after']} on the list equals computeForecast().update.rank")
    crews = b["crews"]
    dec = room["bins"]["decisions"]
    ok2 = (len(crews) == 4 and len(dec) == 4 and crews[3]["place_id"] == b["cell"]["place_id"] and crews[3]["yours"]
           and dec[3]["yours"] and [c["what"] for c in crews] == [d["what"] for d in dec])
    if not ok2:
        fail.append(f"PARITY 2: the fourth crew is {crews[3] if len(crews) > 3 else None}")
    else:
        out.append(f"parity 2: the fourth crew is {crews[3]['what']!r} from {crews[3]['from']}, includes_your_issue true")
    sums = [("press 5 before", b["sums"]["before"]), ("press 5 after", b["sums"]["after"])]
    sums += [(f"press 6 {a['agent']} {a['place']}", a["s"]) for a in b["answers"]]
    for name, w in sums:
        if not multiplies([w["expected"], w["severity"], w["factor"]], w["priority"]):
            fail.append(f"rule 5: {name}: {w['expected']} x {w['severity']} x {w['factor']} != {w['priority']}")
    code = [("press 5 before", b["sums"]["before"]["priority"], b["cell"]["priority"]["before"]),
            ("press 5 after", b["sums"]["after"]["priority"], b["cell"]["priority"]["after"])]
    code += [(f"press 6 {a['agent']} {a['place']}", a["s"]["priority"], a["priority"]) for a in b["answers"]]
    for name, shown, raw in code:
        d = len(shown.split(".")[1]) if "." in shown else 0
        if dstr(raw, d) != shown:
            fail.append(f"rule 5: {name}: shows {shown}, the code's score {raw} is {dstr(raw, d)} at that precision")
    c = r4["result"]["cost"]["s"]
    if not multiplies([c["per_report_usd"], c["rate"]], c["per_report_inr"]):
        fail.append(f"rule 5: cost {c['per_report_usd']} x {c['rate']} != {c['per_report_inr']}")
    if not multiplies([c["per_report_inr"], c["volume"].replace(",", "")], c["monthly_inr"].replace(",", "")):
        fail.append(f"rule 5: cost {c['per_report_inr']} x {c['volume']} != {c['monthly_inr']}")
    if c.get("total_usd_about") and dstr(Decimal(c["total_usd_about"]) / Decimal(c["n_reports"]), 4) != c["per_report_usd"]:
        fail.append(f"rule 5: cost {c['total_usd_about']} / {c['n_reports']} != {c['per_report_usd']}")
    ls = b["list_of"].get("s")
    sums.append(("press 5 the list", {"expected": ls["places"], "severity": ls["departments"], "factor": ls["slots"], "priority": ls["rows"]}) if ls else ("press 5 the list", None))
    if not ls:
        fail.append("rule 5: round4.bins.list_of has no s")
    elif not multiplies([ls["places"], ls["departments"], ls["slots"]], ls["rows"].replace(",", "")):
        fail.append(f"rule 5: the list {ls['places']} x {ls['departments']} x {ls['slots']} != {ls['rows']}")
    if not any(f.startswith("rule 5") for f in fail):
        out.append(f"rule 5: {len(sums) - 1} priority sums, the list's size and the cost's three steps multiply out as shown and match the code's scores")
    called = sorted(b["answers"], key=lambda a: -a["priority"])[:3]
    if {a["key"] for a in called} != {a["key"] for a in b["answers"] if a.get("called")}:
        fail.append("called: the three marked are not the three highest priorities")
    if fail:
        sys.exit("figs: check failed:\n  " + "\n  ".join(fail))
    return out


def main() -> None:
    check = "--check" in sys.argv
    paths = {k: CONTENT / p for k, p in {
        "bundle": "model/bundle.json", "eval": "model/eval.json", "decisions": "model/decisions.json", "state": "model/state.json",
        "numbers": "numbers.json", "places": "places.json", "agents": "agents.json", "words": "story/loop.json"}.items()}
    bundle, ev, dec, state, numbers, places, agents, words = (load(paths[k]) for k in
                                                               ["bundle", "eval", "decisions", "state", "numbers", "places", "agents", "words"])
    names = plain_names()
    agent_ids = [a["id"] for a in agents["agents"]] if isinstance(agents, dict) and "agents" in agents else None

    # the signals
    models = {m["id"]: m for m in bundle["models"]}
    san = models["demand:sanitation"]
    feats = san["features"]
    flat = [k for _, ks in BUCKETS for k in ks]
    if sorted(flat) != sorted(feats):
        sys.exit(f"figs: the buckets {flat} are not the model's {feats}")
    missing = [k for k in feats if k not in names]
    if missing:
        sys.exit(f"figs: no plain name in words.ts for {missing}")
    b2 = words["beats"][1]["labels"]
    buckets = [{"id": b, "name": b2[b], "keys": ks} for b, ks in BUCKETS]

    # the models and their trees
    def kind(mid: str) -> str:
        return mid.split(":")[0] if ":" in mid else mid

    mlist = [{"id": m["id"], "agent": m["id"].split(":")[1] if ":" in m["id"] else None, "kind": kind(m["id"])}
             for m in bundle["models"]]
    nodes = tree_nodes(san, names)

    # the history
    h = ev["history"]
    names_by_id = {p["id"]: p["name_en"] for p in places}
    # B15: the rows are no longer written (no screen reads them); true_rows still runs as the simulator's parity check
    # against the exported files, which the samples below rest on.
    try:
        rows, rows_src = true_rows(state, names_by_id)
    except Exception as e:  # the floor: state.json's rows, with no "reports that night"
        print(f"figs: warning: true rows failed ({e}); using state.json's rows with y null", file=sys.stderr)
        rows, rows_src = history_rows(state, names_by_id), "web/content/model/state.json (tonight's rows; y unknown)"
    if rows_src.startswith("model/") and str(h["reports"]) not in rows_src:
        sys.exit(f"figs: the simulator's run does not match eval.json's {h['reports']} reports: {rows_src}")

    # the curve: hits and the simple rule's, one source (numbers.json), checked against eval.json (B15: checked, not written)
    curve = []
    for c in ev["curve"]:
        d = c["checkpoint"]
        hits, of, rule = (int(numbers[f"MODEL_DAY{d}_{k}"]) for k in ("HITS_N", "HITS_M", "BASELINE_HITS_N"))
        if hits != c["model"]["hits"] or of != c["model"]["of"]:
            sys.exit(f"figs: numbers.json and eval.json disagree on day {d}")
        curve.append({"day": d, "hits": hits, "of": of, "rule": rule, "train": c["train"], "test": c["test"]})
    # Rang Panchami left the screen (C34); decisions.json's stored numbers stay the parity check's reference.
    n1, n90 = dec["chief"]["day1"]["numbers"], dec["chief"]["day90"]["numbers"]

    keys = {
        "SIGNALS_N": str(len(feats)),
        "MODELS_N": str(len(mlist)),
        "MODELS_DEMAND_N": str(sum(1 for m in mlist if m["kind"] == "demand")),
        "MODELS_TTF_N": str(sum(1 for m in mlist if m["kind"] == "ttf")),
        "MODELS_DOUBT_N": str(sum(1 for m in mlist if m["kind"] == "doubt")),
        "HISTORY_FROM": day_str(h["from"]),
        "HISTORY_TO": day_str(h["to"]),
        "HISTORY_FROM_SHORT": day_str(h["from"]).rsplit(" ", 1)[0],
        "HISTORY_TO_SHORT": day_str(h["to"]).rsplit(" ", 1)[0],
        "REPORTS_N": thousands(h["reports"]),
        # B14 6.1: tonight joins the memory, so History holds the half year's nights and one more.
        "HISTORY_NIGHTS_WITH_TONIGHT": str(h["days"] + 1),
    }
    # B14: the summit night at BCC
    room = room_read()
    ck, parity = checkpoint_read(dec, numbers)
    bucket_of = {k: b for b, ks in BUCKETS for k in ks}
    summit, skeys = summit_block(room, ck, feats, names, bucket_of)
    dup = sorted(set(skeys) & set(keys))
    if dup:
        sys.exit(f"figs: summit keys repeat round 1's: {dup}")
    keys.update({k: v for k, v in skeys.items() if k not in UNREAD_KEYS})

    # B15: one report, shown plainly: the bins report's history, its walk down the first tree, its ranks
    b3 = words["beats"][2]["labels"]
    samples, samples_src = history_samples(b3, names_by_id)
    bins = next(r for r in summit["reports"] if r["id"] == "garbage")
    if (bins["place_id"], bins["slot"], bins.get("row_agent")) != (B15_PLACE, B15_SLOT, B15_AGENT):
        sys.exit(f"figs: the bins report is not {B15_AGENT} at {B15_PLACE} in {B15_SLOT}: {bins['place_id']} {bins['slot']} {bins.get('row_agent')}")
    cell = {c["key"]: c for c in bins["row"]}
    # The summit's own size at its venue, as live.ts takes it (3, large). The food court is BCC's neighbour in live.ts, so
    # its crowd is one less (2, "medium"); the event column writes the event's size, as the history rows do.
    size = int(summit["evening"]["size"])
    tonight_row = {
        "date": room["date"], "day": short_day(room["date"]), "time": bins["at"], "slot": bins["slot"],
        "place_id": bins["place_id"], "place": bins["place"],
        "event": SIZE_WORD.get(size) if cell["event"]["x"] else None,
        "festival": None if not cell["festival"]["x"] else "festival",
        "monsoon": bool(cell["monsoon"]["x"]), "rain_1d": bool(cell["rain_1d"]["x"]),
        # c7 with the report (B18, the lead 23:42): tonight's row is the row with the report, so its "Reports, last 7 days"
        # cell carries the value the tree's question 1 reads (c7 with the report, its x; live.ts counts the report itself): 1, not 0
        "week": int(cell["c7"]["x"]), "night": None,
        "real": ["place", "date"] + (["venue"] if cell["event"]["x"] else []),
        "words": bins["text"],
        "fix_h": None,  # B16: tonight's hours to fix is the question press 3 ends on
    }
    path = tree_path(san, cell, names)
    # B16 press 4's gauges: the count before the report, the whole number the question names, one scale for all five
    scale = max(12, *(math.floor(st["at"]) + 2 for st in path["steps"]), *(int(st["x"]) + 1 for st in path["steps"]))
    for st in path["steps"]:
        st["before"] = int(cell[st["key"]]["before"])
        st["more_than"] = math.floor(st["at"])
        st["scale_max"] = scale
    rk = bins["rank"]
    keys.update({
        "SUMMIT_GARBAGE_RANK_BEFORE_TH": ordinal(rk["before"]), "SUMMIT_GARBAGE_RANK_AFTER_TH": ordinal(rk["after"]),
        "SUMMIT_RANK_OF": thousands(rk["of"]), "SUMMIT_GARBAGE_SLOT": hours(bins["slot"]),
        "SUMMIT_GARBAGE_IN10": str(bins["chance"]["in10"]),
        "TREE_PATH_N": str(len(path["steps"])),
    })
    trained = {k: words["beats"][3]["labels"][f"trained_{k}"] for k in ("demand", "ttf", "doubt")}
    for m in mlist:
        m["trained_for"] = trained[m["kind"]]
    if agent_ids:  # beat 1: "Eight AI agents", from agents.json's list (numbers.json's MODEL_AGENTS_N must agree)
        if str(len(agent_ids)) != str(numbers.get("MODEL_AGENTS_N", len(agent_ids))):
            sys.exit(f"figs: agents.json has {len(agent_ids)} agents, numbers.json MODEL_AGENTS_N {numbers['MODEL_AGENTS_N']}")
        keys["AGENTS_N_WORD"] = WORD_N[len(agent_ids)]
        keys["AGENTS_N_WORD_CAP"] = WORD_N[len(agent_ids)].capitalize()

    # B16: the one room (C64), the curve and the result
    if not agent_ids:
        sys.exit("figs: agents.json has no agent list (the cast's department order)")
    round4, r4_log, r4_keys = round4_block(room, numbers, ev, agent_ids, words, path, cell, keys)
    dup = sorted(set(r4_keys) & set(keys))
    if dup:
        sys.exit(f"figs: round4 keys repeat: {dup}")
    keys.update(r4_keys)
    # B18: round5 (C100 to C114)
    round5, r5_log, r5_keys = round5_block(room, numbers, agents, words, path, bins, samples, tonight_row, len(san["trees"]))
    dup = sorted(set(r5_keys) & set(keys))
    if dup:
        sys.exit(f"figs: round5 keys repeat: {dup}")
    keys.update(r5_keys)

    clash = sorted(set(keys) & set(numbers))
    if clash:
        sys.exit(f"figs: keys already in numbers.json: {clash}")

    out = {
        "_note": "B13 to B18 FIGS. Written by `uv run scripts/loop/figs.py`, never by hand. Simulated history, real model. `summit` is one offline run of the site's own forecast for a sample evening, and the checkpoint models asked about it.",
        "made_at": datetime.now(timezone(timedelta(hours=5, minutes=30))).isoformat(timespec="seconds"),
        "from": [rel(p) for p in paths.values()] + [rel(WORDS_TS), "model/sim.py", rel(ROOM_MJS), "model/evaluate.py run_checkpoint"],
        "keys": keys,
        "signals": {"buckets": buckets, "names": {k: names[k] for k in flat}},
        "places": place_points(places),
        "history": {"from": h["from"], "to": h["to"], "days": h["days"], "places": h["places"], "reports": h["reports"],
                    "columns": feats, "samples": samples, "samples_source": samples_src, "tonight": tonight_row},
        "tree": {"model": san["id"], "index": 0, "nodes": nodes, "path": path},
        "models": mlist,
        "summit": summit,
        "round4": round4,
        "round5": round5,
    }
    if agent_ids:
        out["agents"] = agent_ids
    text = json.dumps(out, ensure_ascii=False, separators=(",", ":"))
    if check:
        old = load(OUT)
        old.pop("made_at", None)
        lines = verify_round3(old, san, b3) + verify_round4(old, room) + verify_round5(old, room)
        for ln in lines:
            print(f"figs: check: {ln}")
        new = json.loads(text)
        new.pop("made_at", None)
        if old != new:
            sys.exit(f"figs: {rel(OUT)} is stale; run uv run scripts/loop/figs.py")
        print(f"figs: {rel(OUT)} is current")
        return
    OUT.write_text(text + "\n")
    kb = len(text.encode()) / 1024
    print(f"figs: wrote {rel(OUT)} ({kb:.1f} KB)")
    print(f"  signals   {len(feats)} in 5 buckets: " + ", ".join(f"{b['name']} {len(b['keys'])}" for b in buckets))
    print(f"  places    {len(out['places'])}, named: " + ", ".join(NAMED.values()))
    print(f"  history   {h['from']} to {h['to']}, {h['days']} days, {h['reports']} reports; parity rows {len(rows)} from {rows_src}")
    print(f"  tree      {san['id']} tree 0: {sum(1 for x in nodes if 'leaf' not in x)} questions, {sum(1 for x in nodes if 'leaf' in x)} leaves")
    for x in nodes:
        if "q" in x:
            print(f"            L{x['level']} #{x['id']}: {x['q']}  [{x['signal']} > {x['at']:g}]")
    print(f"  models    {len(mlist)}")
    print("  curve     " + ", ".join(f"day {c['day']} {c['hits']}/{c['of']} rule {c['rule']}" for c in curve))
    for line in parity:
        print(f"  parity    {line}")
    print(f"  parity    {'held' if ck else 'FAILED: summit.plan left out; beat 6 is built from tonight alone'}"
          f" (decisions.json: day 1 {n1['sanitation_times_usual']}x; day 90 {n90['sanitation_reports_area']} against {n90['sanitation_reports_area_usual']}, {n90['sanitation_times_usual']}x;"
          f" numbers.json: hits {numbers['MODEL_DAY1_HITS_N']} and {numbers['MODEL_DAY90_HITS_N']} of {numbers['MODEL_DAY90_HITS_M']})")
    sm = summit
    print(f"  summit    {sm['evening']['weekday']} {sm['evening']['date']} at {sm['evening']['place_id']}, asked at {sm['evening']['now']}: {sm['evening']['event']}")
    for r in sm["reports"]:
        print(f"            {r['at']} {r['place']} -> {' + '.join(r['agents'])} ({r['slot']}); moved "
              + ", ".join(f"{m['key']} {m['before']} to {m['after']}" for m in r["moved"])
              + f"; list {r['rank']['before']} to {r['rank']['after']} of {r['rank']['of']}")
    for r in sm["reports"]:
        print(f"  row {r['id']:7s}" + ", ".join(f"{c['key']} {c['before']:g}>{c['x']:g}" if c['before'] != c['x'] else f"{c['key']} {c['x']:g}" for c in r["row"]))
    print("  row       " + ", ".join(f"{c['key']}={c['value']} ({c['from']})" for c in sm["row"]))
    for k in ("without", "with"):
        print(f"  tonight   {k:7s} " + " | ".join(f"{x['place']} ({x['kind']}, {x['slot']}) {x['chance']} = {x['in10']} of 10" for x in sm["tonight"][k]))
    print("  decisions " + " | ".join(f"{d['what']} from {d['from']}{' (a report)' if d['report'] else ''}" for d in sm["tonight"]["decisions"]))
    rd = sm["tonight"]["road"]
    print(f"  road      another dark-road report on the parking road: {rd['before']} to {rd['after']} ({rd['in10_before']} to {rd['in10_after']} of 10)")
    if "plan" in sm:
        pl = sm["plan"]
        print(f"  plan      nights seen at BCC: day 1 {pl['nights']['day1']}, day 90 {pl['nights']['day90']} ({pl['nights']['day90_large']} large)")
        print(f"            day 1: crowd {pl['day1']['crowd']['event']} against {pl['day1']['crowd']['usual']}; garbage {pl['day1']['garbage_times']}x; light out {pl['day1']['light_times']}x")
        print(f"            day 90: crowd {pl['day90']['crowd']['event']} against {pl['day90']['crowd']['usual']}, {pl['day90']['crowd']['times']}x from {pl['day90']['crowd']['from']}; "
              f"garbage {pl['day90']['garbage_times']}x; traffic {pl['day90']['traffic_times']}x; women's safety {pl['day90']['safety_times']}x; light out {pl['day90']['light_times']}x")
        print(f"            crews day 90 {pl['crews']}; day 1 {pl['crews_day1']} (crews_for from model/write_decisions.py)")
        print(f"            shown (at least {SHOWN_AT}x, the model's order): {pl['shown']}")
    h2 = sm["history"]
    print(f"  bcc       event days in the half year: {h2['bcc_event_days']} ({h2['small']} small, {h2['medium']} medium, {h2['large']} large)")
    print(f"  b15 names " + "; ".join(f"{k}: {v}" for k, v in out["signals"]["names"].items()))
    print(f"  b15 hist  {samples_src}")
    for x in samples + [tonight_row]:
        print(f"            {x['day']} {x['time']} {x['slot']} {x['place']}; event {x['event']}; festival {x['festival']}; monsoon {x['monsoon']}; "
              f"rain yesterday {x['rain_1d']}; week {x['week']}; night {x['night']}; real {x['real']}; \"{x['words']}\"")
    for st in path["steps"]:
        print(f"  b15 path  #{st['node']} {st['q']} ({st['key']} = {st['value']}) {st['answer']}")
    print(f"            leaf #{path['leaf']['node']} (size {path['leaf']['value']}, raw {path['leaf']['raw']:.4f})")
    ch = bins["chance"]
    print(f"  b15 bins  chance {ch['before']} to {ch['after']} ({ch['in10']} evenings in 10); list {rk['before']} to {rk['after']} of {rk['of']}")
    for ln in r4_log:
        print(f"  b16       {ln}")
    print("  b16 rows  " + " | ".join(f"{a['agent']} {a['place']} {a['slot']} {a['s']['expected']}×{a['s']['severity']}×{a['s']['factor']}={a['s']['priority']} #{a['rank']}{' ours' if a.get('ours') else ''}{' called' if a.get('called') else ''}" for a in round4["bins"]["answers"]))
    print("  b16 hist  fix_h " + ", ".join(f"{x['day']} {x['fix_s'] or '-'}" for x in samples))
    print(f"  b16 doubt {round4['bins']['doubt']}")
    for ln in r5_log:
        print(f"  b18       {ln}")
    print(f"  keys      {len(keys)}: " + ", ".join(f"{k}={v}" for k, v in keys.items()))


if __name__ == "__main__":
    main()
