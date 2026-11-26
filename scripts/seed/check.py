#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Validates the Data lane's content against the contract (web/shared/types.ts, contract/README.md).

    uv run scripts/seed/check.py            # exit 0 and "check: all passed" when everything holds, exit 1 otherwise
    uv run scripts/seed/check.py -q         # only the failures and the last line

Checks: places (fields, Indore's box, a dated source, unique ids and names, the required ids), voice and fillers (the mp3s
exist), the two seed files (ids, dates, kinds, places, events, everything simulated, the past event's counts), the 30 test
notes (languages, expected labels, merge groups, audio files) and rules.json (every kind, at least 70 percent right on the
notes, offline). Nothing here calls the network or a paid API.
"""
from __future__ import annotations

import json
import re
import sys
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CONTENT = ROOT / "web" / "content"
sys.path.insert(0, str(Path(__file__).resolve().parent))
import rules_eval  # noqa: E402

BOX = {"lon": (75.70, 76.00), "lat": (22.60, 22.85)}
IST = timezone(timedelta(hours=5, minutes=30))
TYPES_TS = (ROOT / "web" / "shared" / "types.ts").read_text()


def ts_list(pattern: str) -> list[str]:
    m = re.search(pattern, TYPES_TS)
    return re.findall(r"'([^']+)'", m.group(1)) if m else []


KINDS = ts_list(r"export const KINDS: Kind\[\] = \[([^\]]*)\]")
LANGS = ts_list(r"export type Lang = ([^\n]*)")
PLACE_TYPES = ts_list(r"aliases: string\[\][\s\S]*?type: ([^\n]*)")
URGENCY = ts_list(r"export type Urgency = ([^\n]*)")
PIN_STATUS = ts_list(r"export type PinStatus = ([^\n]*)")
failures: list[str] = []
quiet = "-q" in sys.argv


def fail(msg: str) -> None:
    failures.append(msg)
    print(f"FAIL  {msg}")


def ok(msg: str) -> None:
    if not quiet:
        print(f"ok    {msg}")


def load(path: Path):
    try:
        return json.loads(path.read_text())
    except Exception as e:  # noqa: BLE001
        fail(f"{path.relative_to(ROOT)} does not parse: {e}")
        return None


def parse_iso(s: str) -> datetime | None:
    try:
        return datetime.fromisoformat(s.replace("Z", "+00:00"))
    except Exception:  # noqa: BLE001
        return None


def norm(s: str) -> str:
    return " ".join(re.sub(r"[^\w\s]", " ", s.lower()).split())


# ------------------------------------------------------------------ places
def check_places() -> dict:
    places = load(CONTENT / "places.json") or []
    ids: dict[str, dict] = {}
    names: dict[str, set[str]] = defaultdict(set)
    bad = 0
    for p in places:
        pid = p.get("id", "?")
        for k, t in (("id", str), ("name_en", str), ("name_hi", str), ("aliases", list), ("lat", (int, float)), ("lon", (int, float)),
                     ("radius_m", (int, float)), ("area", str), ("type", str), ("source", str)):
            if not isinstance(p.get(k), t) or p.get(k) in ("", None):
                fail(f"place {pid}: field {k} missing or wrong type")
                bad += 1
        if pid in ids:
            fail(f"place id {pid} appears twice")
        ids[pid] = p
        if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", pid):
            fail(f"place id {pid} is not lower-case kebab")
        if isinstance(p.get("lat"), (int, float)) and isinstance(p.get("lon"), (int, float)):
            if not (BOX["lat"][0] <= p["lat"] <= BOX["lat"][1] and BOX["lon"][0] <= p["lon"] <= BOX["lon"][1]):
                fail(f"place {pid}: point {p['lat']},{p['lon']} is outside Indore's box")
        if p.get("type") not in PLACE_TYPES:
            fail(f"place {pid}: type {p.get('type')} is not one of {PLACE_TYPES}")
        if not re.search(r"\b\d{1,2} [A-Z][a-z]{2} 20\d\d\b", p.get("source", "")):
            fail(f"place {pid}: source has no date")
        if not re.search(r"[ऀ-ॿ]", p.get("name_hi", "")):
            fail(f"place {pid}: name_hi is not Devanagari")
        if not all(isinstance(a, str) and a.strip() for a in p.get("aliases", [])):
            fail(f"place {pid}: aliases must be non-empty strings")
        for n in {norm(p.get("name_en", "")), norm(p.get("name_hi", ""))} | {norm(a) for a in p.get("aliases", [])}:
            names[n].add(pid)
    for n, who in names.items():
        if n and len(who) > 1:
            fail(f"the name or alias '{n}' belongs to two places: {sorted(who)}")
    for need in ("rajwada", "sarafa", "bcc", "vijay-nagar-square", "palasia-square", "bcc-food-court", "bcc-parking-road", "bcc-gate-2"):
        if need not in ids:
            fail(f"required place {need} is missing")
    if not 40 <= len(places) <= 60:
        fail(f"{len(places)} places, expected 40 to 60")
    if not bad:
        ok(f"places.json: {len(places)} places, all in Indore's box, all with a dated source")
    return ids


# ------------------------------------------------------------------ voice, fillers
def check_voice_fillers() -> None:
    v = load(CONTENT / "voice.json") or {}
    for k in ("voice_id", "voice_name", "model_live", "model_premade", "output_format"):
        if not v.get(k):
            fail(f"voice.json: {k} is empty")
    if v.get("model_live") != "eleven_v4_turbo" or v.get("model_premade") != "eleven_v4":
        fail("voice.json: models must be eleven_v4_turbo (live) and eleven_v4 (premade)")
    fillers = load(CONTENT / "fillers.json") or []
    if len(fillers) != 8:
        fail(f"fillers.json has {len(fillers)} lines, expected 8")
    langs = Counter(f.get("lang") for f in fillers)
    if langs.get("hi", 0) != 4 or langs.get("en", 0) + langs.get("hinglish", 0) != 4:
        fail(f"fillers: expected 4 Hindi and 4 English or Hinglish, got {dict(langs)}")
    for f in fillers:
        if f.get("lang") not in LANGS:
            fail(f"filler {f.get('id')}: bad lang")
        mp3 = ROOT / "web" / "public" / str(f.get("src", "")).lstrip("/")
        if not mp3.is_file() or mp3.stat().st_size < 5000:
            fail(f"filler {f.get('id')}: {f.get('src')} is missing or tiny")
        if f.get("lang") == "hi" and re.search(r"(रहा|रहीं|रही|गया|गयी|गई)\s*(हूँ|हूं|है)", f.get("text", "")) and "हम" not in f.get("text", ""):
            fail(f"filler {f.get('id')}: a Hindi line must use the plural 'hum' forms")
    ok(f"voice.json and {len(fillers)} fillers with mp3s")


# ------------------------------------------------------------------ seeds
def check_seed(name: str, places: dict, used_ids: set[str]) -> dict:
    path = CONTENT / "seed" / name
    d = load(path) or {}
    seed_today = parse_iso(d.get("seed_today", "") + "T00:00:00+00:00") if d.get("seed_today") else None
    if not seed_today:
        fail(f"{name}: seed_today does not parse")
        return d
    events = {e.get("id"): e for e in d.get("events", [])}
    for e in d.get("events", []):
        for k in ("id", "name", "place_id", "starts_at", "ends_at", "status", "simulated"):
            if k not in e:
                fail(f"{name}: event {e.get('id')} lacks {k}")
        if e.get("place_id") not in places:
            fail(f"{name}: event {e.get('id')} has unknown place {e.get('place_id')}")
        if e.get("status") not in ("past", "next"):
            fail(f"{name}: event {e.get('id')} status must be past or next")
        if e.get("simulated") is not True:
            fail(f"{name}: event {e.get('id')} is not marked simulated")
        a, b = parse_iso(e.get("starts_at", "")), parse_iso(e.get("ends_at", ""))
        if not a or not b or b <= a:
            fail(f"{name}: event {e.get('id')} has bad times")
    reports = d.get("reports", [])
    for r in reports:
        rid = r.get("id", "?")
        if not re.fullmatch(r"r_s\d{4}", rid):
            fail(f"{name}: report id {rid} is not r_s + 4 digits")
        if rid in used_ids:
            fail(f"{name}: report id {rid} is used twice")
        used_ids.add(rid)
        at = parse_iso(r.get("at", ""))
        if not at:
            fail(f"{name}: {rid} date does not parse")
        elif at > seed_today.replace(hour=0, minute=30):
            fail(f"{name}: {rid} is after seed_today 06:00 IST, it would sit in the future after a reset")
        if r.get("lang") not in LANGS:
            fail(f"{name}: {rid} lang {r.get('lang')}")
        if r.get("kind") not in KINDS:
            fail(f"{name}: {rid} kind {r.get('kind')}")
        if r.get("place_id") not in places:
            fail(f"{name}: {rid} unknown place_id {r.get('place_id')}")
        if r.get("urgency") not in URGENCY:
            fail(f"{name}: {rid} urgency {r.get('urgency')}")
        if r.get("status") not in PIN_STATUS:
            fail(f"{name}: {rid} status {r.get('status')}")
        if not isinstance(r.get("text"), str) or len(r["text"]) < 8:
            fail(f"{name}: {rid} text is empty")
        if r.get("simulated") is not True:
            fail(f"{name}: {rid} is not marked simulated")
        if r.get("event_id") and r["event_id"] not in events:
            fail(f"{name}: {rid} event_id {r['event_id']} is not an event in this file")
        if re.search(r"(\+?\d[\d\s-]{8,}\d)|@", r.get("text", "")):
            fail(f"{name}: {rid} text looks like it has a phone number or an email")
        if r.get("event_id") and at:
            e = events[r["event_id"]]
            if not (parse_iso(e["starts_at"]) <= at <= parse_iso(e["ends_at"])):
                fail(f"{name}: {rid} is outside its event's window")
    ids = [r.get("id") for r in reports]
    if ids != sorted(ids):
        fail(f"{name}: reports are not in id order")
    times = [r.get("at") for r in reports]
    if times != sorted(times):
        fail(f"{name}: reports are not in time order")
    return d


def check_seeds(places: dict) -> None:
    used: set[str] = set()
    city = check_seed("city.json", places, used)
    last = check_seed("last-event.json", places, used)
    c = city.get("reports", [])
    if not 40 <= len(c) <= 60:
        fail(f"city.json has {len(c)} reports, expected 40 to 60")
    st = parse_iso(city.get("seed_today", "") + "T00:00:00+00:00")
    if st:
        for r in c:
            at = parse_iso(r["at"])
            if at and at < st - timedelta(days=3, hours=6):
                fail(f"city.json: {r['id']} is more than three days before seed_today")
    if len({r["place_id"] for r in c}) < 20:
        fail("city.json: reports should spread over at least 20 places")
    if len({r["kind"] for r in c}) < 7:
        fail("city.json: reports should cover at least 7 kinds")
    st_counts = Counter(r["status"] for r in c)
    if not (st_counts["open"] and st_counts["assigned"] and st_counts["closed"]):
        fail(f"city.json: wants some open, assigned and closed reports, got {dict(st_counts)}")
    ok(f"city.json: {len(c)} reports over {len({r['place_id'] for r in c})} places, {len({r['kind'] for r in c})} kinds, statuses {dict(st_counts)}")

    ev = last.get("events", [])
    names = {e["id"]: e for e in ev}
    if "e_past" not in names or "e_next" not in names:
        fail("last-event.json needs events e_past and e_next")
        return
    if names["e_past"].get("place_id") != "bcc" or names["e_next"].get("place_id") != "bcc":
        fail("both events must be at bcc")
    nxt = parse_iso(names["e_next"]["starts_at"])
    if not nxt or nxt.astimezone(IST).strftime("%Y-%m-%d") != "2026-12-14":
        fail("e_next must start on 14 Dec 2026 (IST)")
    if "TiE Global Summit 2026 Demo Day" not in names["e_next"]["name"]:
        fail("e_next must be the TiE Global Summit 2026 Demo Day")
    gap = (parse_iso(last["seed_today"] + "T00:00:00+00:00") - parse_iso(names["e_past"]["starts_at"])).days
    if not 30 <= gap <= 40:
        fail(f"e_past is {gap} days before seed_today, expected about five weeks")
    r = last.get("reports", [])
    if not 60 <= len(r) <= 80:
        fail(f"last-event.json has {len(r)} reports, expected about 70")

    def ist_hm(x: dict) -> tuple[int, int]:
        t = parse_iso(x["at"]).astimezone(IST)
        return t.hour, t.minute

    garb = [x for x in r if x["kind"] == "garbage" and x["place_id"] == "bcc-food-court" and ist_hm(x)[0] >= 22]
    safe = [x for x in r if x["kind"] == "safety" and x["place_id"] == "bcc-parking-road" and (21, 30) <= ist_hm(x) <= (23, 0)]
    crowd = [x for x in r if x["kind"] == "crowd" and x["place_id"] == "bcc-gate-2" and (18, 0) <= ist_hm(x) <= (19, 0)]
    if len(garb) != 23:
        fail(f"food court garbage after 22:00 is {len(garb)}, expected 23")
    if len(safe) != 6:
        fail(f"parking road safety 21:30 to 23:00 is {len(safe)}, expected 6")
    if len(crowd) != 10:
        fail(f"gate 2 crowd 18:00 to 19:00 is {len(crowd)}, expected 10")
    if any(x["status"] != "closed" for x in r):
        fail("every report of the past event must be closed")
    ok(f"last-event.json: {len(r)} reports; food court garbage after 22:00 = {len(garb)}, parking road safety = {len(safe)}, gate 2 crowd = {len(crowd)}; "
       f"next event {names['e_next']['name']} on 14 Dec 2026")


# ------------------------------------------------------------------ test notes
def check_notes(places: dict) -> None:
    base = CONTENT / "test-notes"
    notes = load(base / "notes.json") or []
    if len(notes) != 30:
        fail(f"notes.json has {len(notes)} notes, expected 30")
    langs = Counter(n.get("lang") for n in notes)
    if (langs.get("hi"), langs.get("en"), langs.get("hinglish")) != (12, 9, 9):
        fail(f"notes languages are {dict(langs)}, expected hi 12, en 9, hinglish 9")
    groups: dict[str, list[str]] = defaultdict(list)
    ask = geo = nonreport = spam = 0
    for n in notes:
        nid = n.get("id", "?")
        if not re.fullmatch(r"n\d\d", nid):
            fail(f"note id {nid}")
        e = n.get("expected", {})
        if n.get("lang") not in LANGS:
            fail(f"note {nid}: lang")
        if not n.get("text"):
            fail(f"note {nid}: no text")
        mp3 = base / str(n.get("audio", ""))
        if not mp3.is_file() or mp3.stat().st_size < 5000:
            fail(f"note {nid}: audio {n.get('audio')} is missing or tiny")
        if e.get("is_report") is False:
            nonreport += 1
            if e.get("publishable") is False:
                spam += 1
            continue
        if e.get("kind") not in KINDS:
            fail(f"note {nid}: expected kind {e.get('kind')}")
        src = e.get("place_source")
        if src == "list":
            if e.get("place_id") not in places:
                fail(f"note {nid}: place_id {e.get('place_id')} is not in places.json")
        elif src == "ask_pin":
            ask += 1
            if e.get("place_id") is not None:
                fail(f"note {nid}: ask_pin notes have place_id null")
        elif src == "geocoder":
            geo += 1
            near = e.get("near") or {}
            if e.get("place_id") is not None or not near:
                fail(f"note {nid}: geocoder notes have place_id null and a near point")
            elif not (BOX["lat"][0] <= near["lat"] <= BOX["lat"][1] and BOX["lon"][0] <= near["lon"] <= BOX["lon"][1]):
                fail(f"note {nid}: near point outside Indore")
        else:
            fail(f"note {nid}: place_source {src}")
        if e.get("merge_group"):
            groups[e["merge_group"]].append(nid)
    sizes = {g: len(v) for g, v in groups.items()}
    if sizes != {"g1": 4, "g2": 3}:
        fail(f"merge groups are {sizes}, expected g1 with 4 and g2 with 3")
    for g, kind, place in (("g1", "garbage", "bcc-food-court"), ("g2", "safety", "bcc-parking-road")):
        for nid in groups.get(g, []):
            e = next(n for n in notes if n["id"] == nid)["expected"]
            if (e["kind"], e["place_id"]) != (kind, place):
                fail(f"note {nid} in {g} must be {kind} at {place}")
    if (ask, geo, nonreport, spam) != (2, 2, 2, 1):
        fail(f"notes: ask_pin {ask}, geocoder {geo}, non-reports {nonreport}, spam {spam}; expected 2, 2, 2 (one question, one spam), 1")
    ok(f"notes.json: 30 notes {dict(langs)}, groups {sizes}, {ask} ask-for-a-pin, {geo} geocoder, 1 question, {spam} spam, audio present")

    rules = load(CONTENT / "rules.json") or {}
    if sorted(rules) != sorted(KINDS):
        fail(f"rules.json keys {sorted(rules)} must be the kinds {sorted(KINDS)}")
    acc, misses = rules_eval.accuracy(rules_eval.note_rows(), rules)
    if acc < 0.70:
        fail(f"rules.json sorts only {acc * 100:.0f} percent of the notes right, need 70")
    else:
        ok(f"rules.json: {acc * 100:.0f} percent of the test notes sorted right offline ({len(misses)} misses)")


def check_numbers() -> None:
    n = load(CONTENT / "numbers.json")
    if n is None:
        return
    if not isinstance(n, dict) or any(not isinstance(v, str) for v in n.values()):
        fail("numbers.json must be flat KEY to string value")
    else:
        ok(f"numbers.json: {len(n)} keys")


def main() -> int:
    places = check_places()
    check_voice_fillers()
    check_seeds(places)
    check_notes(places)
    check_numbers()
    if failures:
        print(f"check: {len(failures)} failure(s)")
        return 1
    print("check: all passed")
    return 0


if __name__ == "__main__":
    sys.exit(main())
