#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy==2.5.5"]
# ///
"""B13 FIGS: every figure chapter 6's loop draws, read from the model's files, into web/content/story/loop.figs.json.

    uv run scripts/loop/figs.py            write the file and print what it wrote
    uv run scripts/loop/figs.py --check    write nothing; fail if the file on disk differs (made_at aside)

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


def plain_names() -> dict[str, str]:
    """The signals' short plain names, from loop/words.ts's FEAT_WORD (one source for the screen and this file)."""
    src = WORDS_TS.read_text()
    m = re.search(r"export const FEAT_WORD[^{]*\{(.*?)\n\}", src, re.S)
    if not m:
        sys.exit(f"figs: FEAT_WORD not found in {rel(WORDS_TS)}")
    return {k: v.replace("’", "'") for k, v in re.findall(r"(\w+): '([^']*)'", m.group(1))}


# ---- the calendar, from the simulator itself ----

def calendar(days_from: str, n_days: int) -> tuple[list[dict], str]:
    """180 days: the monsoon and the festival days, from model/sim.py's build_calendar at the run's seed (read only)."""
    sys.dont_write_bytecode = True  # nothing written under model/
    sys.path.insert(0, str(ROOT / "model"))
    import numpy as np  # noqa: E402
    import common  # noqa: E402
    import sim  # noqa: E402
    if common.START.isoformat() != days_from or common.N_DAYS != n_days:
        sys.exit(f"figs: the simulator's calendar ({common.START}, {common.N_DAYS} days) is not eval.json's history")
    cal = sim.build_calendar(np.random.default_rng(common.SEED))
    out = []
    for d in range(common.N_DAYS):
        day = common.START + timedelta(days=d)
        code = cal["fest_name"][d]
        if code and code not in FESTIVAL_NAME:
            sys.exit(f"figs: festival {code!r} has no plain name")
        out.append({"date": day.isoformat(), "monsoon": bool(cal["monsoon"][d]), "festival": FESTIVAL_NAME.get(code) if code else None})
    return out, "model/sim.py build_calendar(default_rng(SEED)), as model/run.py runs it"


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


def still_wrong(model: dict, agent: str) -> tuple[list[float], list[float], str]:
    """How wrong the model still is after each of its trees, on every row it was trained on: the Poisson deviance of the
    first k trees' forecast over all of the agent's place x slot x night rows of the history, for k = 1..n, against the
    first tree's (1.0); and the share of those rows that reach each node of the first tree. Trees evaluated as web/server/model/gbm.ts does (left when the signal is at or below the threshold)."""
    import numpy as np  # noqa: E402
    _, X, C = simulated()
    import common  # noqa: E402
    a = common.AIDX[agent]
    rows = X[a, : common.N_DAYS].reshape(-1, X.shape[-1]).astype(np.float64)
    y = C[a].reshape(-1).astype(np.float64)
    F = np.zeros(len(y)) + float(model.get("base", 0.0))
    devs = []
    share: list[float] = []
    for n_t, t in enumerate(model["trees"]):
        f, th, l, r, v = (np.asarray(t[k]) for k in ("f", "t", "l", "r", "v"))
        node = np.zeros(len(y), dtype=np.int64)
        visits = np.zeros(len(f))
        visits[0] = len(y)
        for _ in range(64):
            inner = f[node] >= 0
            if not inner.any():
                break
            i = node[inner]
            go_left = rows[inner, f[i]] <= th[i]
            node[inner] = np.where(go_left, l[i], r[i])
            np.add.at(visits, node[inner], 1)
        if n_t == 0:
            share = [round(float(x) / len(y), 4) for x in visits]
        F += v[node]
        mu = np.exp(F)
        dev = 2.0 * np.sum(np.where(y > 0, y * np.log(np.where(y > 0, y, 1.0) / mu), 0.0) - (y - mu))
        devs.append(dev)
    first = devs[0]
    return [round(d / first, 4) for d in devs], share, f"Poisson deviance on all {len(y)} {agent} rows of the history, after each tree, against the first tree's"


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


def festival_spans(cal: list[dict]) -> list[dict]:
    spans: list[dict] = []
    for c in cal:
        f = c["festival"]
        if f and spans and spans[-1]["name"] == f and date.fromisoformat(spans[-1]["to"]) + timedelta(days=1) == date.fromisoformat(c["date"]):
            spans[-1]["to"] = c["date"]
        elif f:
            spans.append({"name": f, "from": c["date"], "to": c["date"]})
    return spans


def inside(spans: list[dict], lo: str, hi: str) -> list[str]:
    return [s["name"] for s in spans if s["from"] <= hi and s["to"] >= lo]


def and_list(xs: list[str]) -> str:
    return xs[0] if len(xs) == 1 else ", ".join(xs[:-1]) + " and " + xs[-1]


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
    counts = {
        "c1": ("Any reports here last night?", "reports here last night?"),
        "c7": ("Any reports here in the last 7 days?", "reports here in the last 7 days?"),
        "c14": ("Any reports here in the last 14 days?", "reports here in the last 14 days?"),
        "c28": ("Any reports here in the last 28 days?", "reports here in the last 28 days?"),
        "c7_place": ("Any reports here this week, at any hour?", "reports here at any hour this week?"),
        "neigh_c7": ("Any reports nearby this week?", "reports nearby this week?"),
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
        if level[i] <= 3:
            node["q"] = q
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

    mlist = [{"id": m["id"], "agent": m["id"].split(":")[1] if ":" in m["id"] else None, "kind": kind(m["id"]), "trees": len(m["trees"])}
             for m in bundle["models"]]
    trees_total = sum(m["trees"] for m in mlist)
    nodes = tree_nodes(san, names)

    # how wrong the model still is, tree after tree (beat 4's "Still wrong" bar); left out if the run fails
    wrong: dict = {}
    try:
        sw, share, sw_src = still_wrong(san, "sanitation")
        wrong = {"still_wrong": sw, "still_wrong_source": sw_src}
        for x in nodes:
            x["share"] = share[x["id"]]
    except Exception as e:
        print(f"figs: warning: still wrong failed ({e}); tree.still_wrong left out", file=sys.stderr)

    # the history
    h = ev["history"]
    cal, cal_src = calendar(h["from"], h["days"])
    spans = festival_spans(cal)
    slots = sorted({r["slot"] for r in state["rows"]})
    names_by_id = {p["id"]: p["name_en"] for p in places}
    try:
        rows, rows_src = true_rows(state, names_by_id)
    except Exception as e:  # the floor: state.json's rows, with no "reports that night"
        print(f"figs: warning: true rows failed ({e}); using state.json's rows with y null", file=sys.stderr)
        rows, rows_src = history_rows(state, names_by_id), "web/content/model/state.json (tonight's rows; y unknown)"
    if rows_src.startswith("model/") and str(h["reports"]) not in rows_src:
        sys.exit(f"figs: the simulator's run does not match eval.json's {h['reports']} reports: {rows_src}")

    # the curve: hits and the simple rule's, one source (numbers.json), checked against eval.json
    curve = []
    for c in ev["curve"]:
        d = c["checkpoint"]
        hits, of, rule = (int(numbers[f"MODEL_DAY{d}_{k}"]) for k in ("HITS_N", "HITS_M", "BASELINE_HITS_N"))
        if hits != c["model"]["hits"] or of != c["model"]["of"]:
            sys.exit(f"figs: numbers.json and eval.json disagree on day {d}")
        curve.append({"day": d, "hits": hits, "of": of, "rule": rule, "train": c["train"], "test": c["test"]})
    c90 = next(c for c in ev["curve"] if c["checkpoint"] == 90)
    seen = inside(spans, c90["train"]["from"], c90["train"]["to"])
    in_test = inside(spans, c90["test"]["from"], c90["test"]["to"])

    # Rang Panchami
    ch = dec["chief"]
    n1, n90 = ch["day1"]["numbers"], ch["day90"]["numbers"]
    word1 = "Guesses" if re.search(r"\bguess(es)?\b", ch["day1"]["text_en"], re.I) else ""
    rang = {"question": ch["question"], "date": n90["date"],
            "day1": {"day": n1["day"], "times_usual": n1["sanitation_times_usual"], "word": word1},
            "day90": {"day": n90["day"], "times_usual": n90["sanitation_times_usual"], "reports": n90["sanitation_reports_area"],
                      "usual": n90["sanitation_reports_area_usual"], "crews": n90["crew_count"], "slot": n90["sanitation_slot"]},
            "seen": seen, "in_test": in_test, "train": c90["train"]}

    tf = next(c for c in ev["curve"] if c["checkpoint"] == 1)["test"]
    keys = {
        "SIGNALS_N": str(len(feats)),
        **{f"SIGNALS_{b.upper()}_N": str(len(ks)) for b, ks in BUCKETS},
        "MODELS_N": str(len(mlist)),
        "MODELS_DEMAND_N": str(sum(1 for m in mlist if m["kind"] == "demand")),
        "MODELS_TTF_N": str(sum(1 for m in mlist if m["kind"] == "ttf")),
        "MODELS_DOUBT_N": str(sum(1 for m in mlist if m["kind"] == "doubt")),
        "TREES_TOTAL": thousands(trees_total),
        "TREE_SANITATION_N": str(len(san["trees"])),
        "TREE_QUESTIONS_N": str(sum(1 for x in nodes if "leaf" not in x)),
        "TREE_LEAVES_N": str(sum(1 for x in nodes if "leaf" in x)),
        "HISTORY_FROM": day_str(h["from"]),
        "HISTORY_TO": day_str(h["to"]),
        "HISTORY_FROM_SHORT": day_str(h["from"]).rsplit(" ", 1)[0],
        "HISTORY_TO_SHORT": day_str(h["to"]).rsplit(" ", 1)[0],
        "TEST_FROM": day_str(tf["from"]),
        "TEST_TO": day_str(tf["to"]),
        "REPORTS_N": thousands(h["reports"]),
        "ROWS_PER_AGENT": thousands(h["days"] * h["places"] * len(slots)),
        "SLOTS_N": str(len(slots)),
        "RANG_DATE": n90["date"],
        "RANG_DAY1": n1["day"],
        "RANG_DAY90": n90["day"],
        "RANG_DAY1_TIMES": n1["sanitation_times_usual"],
        "RANG_DAY1_WORD": word1,
        "RANG_DAY90_TIMES": n90["sanitation_times_usual"],
        "RANG_DAY90_REPORTS": n90["sanitation_reports_area"],
        "RANG_DAY90_USUAL": n90["sanitation_reports_area_usual"],
        "RANG_DAY90_CREWS": n90["crew_count"],
        "RANG_DAY90_SLOT": hours(n90["sanitation_slot"]),
        "RANG_SEEN": and_list(seen) if seen else "",
        "RANG_TRAIN_FROM": day_str(c90["train"]["from"]),
        "RANG_TRAIN_TO": day_str(c90["train"]["to"]),
    }
    clash = sorted(set(keys) & set(numbers))
    if clash:
        sys.exit(f"figs: keys already in numbers.json: {clash}")
    if not word1:
        print("figs: warning: day 1's answer does not call itself a guess; RANG_DAY1_WORD is empty", file=sys.stderr)

    out = {
        "_note": "B13 FIGS. Written by `uv run scripts/loop/figs.py`, never by hand. Simulated history, real model.",
        "made_at": datetime.now(timezone(timedelta(hours=5, minutes=30))).isoformat(timespec="seconds"),
        "from": [rel(p) for p in paths.values()] + [rel(WORDS_TS), "model/sim.py"],
        "keys": keys,
        "signals": {"buckets": buckets, "names": {k: names[k] for k in flat}},
        "places": place_points(places),
        "history": {"from": h["from"], "to": h["to"], "days": h["days"], "places": h["places"], "reports": h["reports"],
                    "slots": len(slots), "rows_per_agent": h["days"] * h["places"] * len(slots),
                    "test": tf, "calendar_source": cal_src, "festivals": spans,
                    "monsoon": {"from": next(c["date"] for c in cal if c["monsoon"]),
                                "to": [c["date"] for c in cal if c["monsoon"]][-1]},
                    "calendar": cal, "rows": rows, "rows_source": rows_src, "columns": feats},
        "tree": {"model": san["id"], "index": 0, "nodes": nodes, **wrong},
        "models": mlist,
        "trees_total": trees_total,
        "curve": curve,
        "rang": rang,
    }
    if agent_ids:
        out["agents"] = agent_ids
    text = json.dumps(out, ensure_ascii=False, separators=(",", ":"))
    if check:
        old = load(OUT)
        old.pop("made_at", None)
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
    print(f"  history   {h['from']} to {h['to']}, {h['days']} days, {h['reports']} reports, calendar from {cal_src}")
    print("  festivals " + "; ".join(f"{s['name']} {s['from']} to {s['to']}" for s in spans)
          + f"; monsoon {out['history']['monsoon']['from']} to {out['history']['monsoon']['to']}")
    print(f"  rows      {len(rows)} from {rows_src}; y: " + ", ".join(str(r["y"]) for r in rows))
    print(f"  tree      {san['id']} tree 0: {keys['TREE_QUESTIONS_N']} questions, {keys['TREE_LEAVES_N']} leaves")
    for x in nodes:
        if "q" in x:
            print(f"            L{x['level']} #{x['id']}: {x['q']}  [{x['signal']} > {x['at']:g}]")
    if wrong:
        sw = wrong["still_wrong"]
        print(f"  wrong     after tree 1, 10, 50, 100, {len(sw)}: " + ", ".join(f"{sw[i - 1]:.3f}" for i in (1, 10, 50, 100, len(sw))))
    print(f"  models    {len(mlist)}, trees {trees_total}")
    print("  curve     " + ", ".join(f"day {c['day']} {c['hits']}/{c['of']} rule {c['rule']}" for c in curve))
    print(f"  rang      {rang['date']}: day 1 {rang['day1']['times_usual']}x ({word1 or 'no word'}), day 90 {rang['day90']['times_usual']}x, "
          f"{rang['day90']['reports']} vs {rang['day90']['usual']}, {rang['day90']['crews']} crews {rang['day90']['slot']}")
    print(f"            day 90 trained {c90['train']['from']} to {c90['train']['to']}: seen {seen}; in the test: {in_test}")
    print(f"  keys      {len(keys)}: " + ", ".join(f"{k}={v}" for k, v in keys.items()))


if __name__ == "__main__":
    main()
