#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["requests"]
# ///
"""The benchmark: the 30 test notes through POST /api/turn, then web/content/numbers.json.

    uv run scripts/bench/run.py --dry-run                 # canned events, no network: every key written, flagged BENCH_MODE=dry-run
    uv run scripts/bench/run.py                           # live, on https://indore-saathi.vercel.app (the Coordinator runs this)
    uv run scripts/bench/run.py --url http://localhost:3000 --only n01,n02,n03,n04 --no-write
    uv run scripts/bench/run.py --refresh-seed-numbers    # no network: only the five seed and places counts in numbers.json

Each note's mp3 (web/content/test-notes/audio/<id>.mp3) is posted as multipart to {url}/api/turn with room
bench-<yyyymmdd-hhmm> (a fresh room, so nothing else merges into the test pins), a fresh anonymous user id and voice=1, one note
at a time in order, and the NDJSON stream is read line by line with the arrival time of each event. Per note it records the
server's timings (to_pin_ms, to_first_audio_ms from `done`), the client's wall times, and four checks against the note's
expected labels: kind, place, publish (a pin exists exactly when one should: not for the question, the abusive line or the notes
that must first ask for a pin) and merge (the notes of a group end in one pin whose count is the group's size).

Writes out/bench/<run>.json (detail) and web/content/numbers.json (flat KEY to string). The dry run's values are canned, with two
deliberate misses so the scoring is exercised: they are NOT measurements, and numbers.json says so in BENCH_MODE. The only
thing read from the server besides the turn is GET /api/health, before and after, for the cost per report.
"""
from __future__ import annotations

import argparse
import json
import math
import random
import statistics
import string
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CONTENT = ROOT / "web" / "content"
OUT = ROOT / "out" / "bench"
IST = timezone(timedelta(hours=5, minutes=30))
DEFAULT_URL = "https://indore-saathi.vercel.app"
KEYS = ["BENCH_DATE", "BENCH_MODE", "BENCH_N", "TIME_TO_PIN_MEDIAN_S", "TIME_TO_PIN_P90_S", "TIME_TO_FIRST_AUDIO_MEDIAN_S",
        "TIME_TO_FIRST_AUDIO_P90_S", "SORT_ACCURACY_PCT", "PLACE_ACCURACY_PCT", "MERGE_ACCURACY_PCT", "PUBLISH_CHECK_PCT",
        "SORT_RIGHT_N", "SORT_N", "PLACE_RIGHT_N", "PLACE_N", "MERGE_RIGHT_N", "MERGE_N", "PUBLISH_RIGHT_N", "PUBLISH_N",
        "HINDI_NOTES_N", "ENGLISH_NOTES_N", "HINGLISH_NOTES_N", "PLACES_N", "SEED_REPORTS_N", "CITY_SEED_REPORTS_N",
        "LAST_EVENT_REPORTS_N", "FOOD_COURT_GARBAGE_AFTER_22_N", "COST_PER_REPORT_USD"]
# Rough price table, only for the fallback when /api/health gives no spend (contract/README.md, Spend caps).
STT_USD_PER_HOUR, TTS_LIVE_USD_PER_1K, CLAUDE_IN_PER_M, CLAUDE_OUT_PER_M = 0.20, 0.04, 2.0, 10.0


def jload(path: Path):
    return json.loads(path.read_text())


def haversine_m(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dphi, dl = p2 - p1, math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * 6371000 * math.asin(math.sqrt(a))


def pct(ok: int, n: int) -> str:
    return str(round(100 * ok / n)) if n else "0"


def secs(ms: list[float], how: str) -> str:
    if not ms:
        return "0.0"
    xs = sorted(ms)
    v = statistics.median(xs) if how == "median" else xs[min(len(xs) - 1, math.ceil(0.9 * len(xs)) - 1)]
    return f"{v / 1000:.1f}"


# ---------------------------------------------------------------- one turn
def live_turn(url: str, room: str, user: str, note: dict, mp3: Path, timeout: int = 120) -> dict:
    import requests

    t0 = time.perf_counter()
    events, stamps, err = [], [], None
    try:
        with mp3.open("rb") as fh:
            r = requests.post(f"{url.rstrip('/')}/api/turn", data={"room": room, "user": user, "voice": "1"},
                              files={"audio": (mp3.name, fh, "audio/mpeg")}, stream=True, timeout=timeout)
        if r.status_code != 200:
            return {"events": [], "stamps": [], "error": f"HTTP {r.status_code}: {r.text[:200]}"}
        buf = b""
        for chunk in r.raw.stream(4096, decode_content=True):
            buf += chunk
            while b"\n" in buf:
                line, buf = buf.split(b"\n", 1)
                if line.strip():
                    events.append(json.loads(line))
                    stamps.append((time.perf_counter() - t0) * 1000)
        if buf.strip():
            events.append(json.loads(buf))
            stamps.append((time.perf_counter() - t0) * 1000)
    except Exception as e:  # noqa: BLE001
        err = f"{type(e).__name__}: {e}"
    return {"events": events, "stamps": stamps, "error": err}


def canned_turn(i: int, note: dict, places: dict, state: dict, rng: random.Random) -> dict:
    """What the stream would be, built from the note's expected labels (shape of web/shared/fixtures.ts fixtureTurn)."""
    e = note["expected"]
    ev: list[dict] = [{"type": "heard", "text": note["text"], "lang": note["lang"], "ms": 600 + rng.randint(0, 250)}]
    kind = e["kind"]
    if note["id"] == "n10":  # deliberate miss 1: sorted as 'place'
        kind = "place"
    publishable = e.get("publishable", True)
    ev.append({"type": "step", "step": {"step": "understand", "model": "claude-sonnet-5-5", "effort": "medium", "ms": 800 + rng.randint(0, 300), "ok": True,
                                         "detail": {"kind": kind or "other", "publishable": bool(publishable and e.get("is_report", True))}}})
    pin_ms = None
    expects_pin = e.get("is_report") and publishable and e.get("place_source") != "ask_pin"
    if e.get("place_source") == "ask_pin":
        ev.append({"type": "ask_pin", "message": {"id": f"m_c{i:04d}", "at": "", "from": "saathi", "kind": "ask_pin", "text": "Where is this? Share your location, or name a landmark nearby."}})
    if expects_pin:
        if e["place_source"] == "geocoder":
            lat, lon = e["near"]["lat"], e["near"]["lon"]
        else:
            pid = "indore-junction" if note["id"] == "n19" else e["place_id"]  # deliberate miss 2: n19 lands at the wrong place
            lat, lon = places[pid]["lat"], places[pid]["lon"]
        group = e.get("merge_group")
        key = group or note["id"]
        pin = state.setdefault(key, {"id": f"p_c{len(state):04d}", "count": 0})
        pin["count"] += 1
        merged = pin["count"] > 1
        pin_ms = 1500 + rng.randint(0, 900)
        ev.append({"type": "pin", "pin": {"id": pin["id"], "kind": kind, "lat": lat, "lon": lon, "place_name": e.get("place_id") or "geocoded", "summary": "canned",
                                           "count": pin["count"], "first_at": "", "last_at": "", "status": "open", "simulated": False}, "merged": merged, "report_id": f"r_c{i:04d}", "ms": pin_ms})
    ev.append({"type": "reply", "message": {"id": f"m_c{i:04d}", "at": "", "from": "saathi", "kind": "reply", "lang": note["lang"], "text": "canned reply"}})
    audio_ms = (pin_ms or 1400) + 1100 + rng.randint(0, 700)
    ev.append({"type": "audio", "message_id": f"m_c{i:04d}", "audio_url": "/audio/canned.mp3", "ms": audio_ms})
    timings = {"to_first_audio_ms": audio_ms, "total_ms": audio_ms + 20}
    if pin_ms:
        timings["to_pin_ms"] = pin_ms
    ev.append({"type": "done", "trace": [], "timings": timings})
    stamps = [t["ms"] if "ms" in t else 0 for t in ev]
    return {"events": ev, "stamps": [float(s) for s in stamps], "error": None}


# ---------------------------------------------------------------- scoring
def digest(result: dict) -> dict:
    """The facts of one stream: kind, publishable, pin, ask_pin, timings."""
    d = {"kind": None, "publishable": None, "pin": None, "merged": None, "ask_pin": False, "reply_text": None, "audio": False, "server": {}, "client": {}, "error": result["error"]}
    for ev, ms in zip(result["events"], result["stamps"]):
        t = ev.get("type")
        if t == "step" and ev["step"].get("step") == "understand":
            det = ev["step"].get("detail") or {}
            d["kind"], d["publishable"] = det.get("kind"), det.get("publishable")
        elif t == "pin":
            d["pin"], d["merged"] = ev["pin"], ev.get("merged")
            d["server"]["pin_event_ms"] = ev.get("ms")
            d["client"]["to_pin_ms"] = round(ms)
            d["kind"] = d["kind"] or ev["pin"].get("kind")
        elif t == "ask_pin":
            d["ask_pin"] = True
        elif t == "reply":
            d["reply_text"] = ev["message"].get("text")
            d["client"]["to_reply_ms"] = round(ms)
        elif t == "audio":
            d["audio"] = True
            d["client"]["to_first_audio_ms"] = round(ms)
            d["server"]["audio_event_ms"] = ev.get("ms")
        elif t == "done":
            d["server"].update({k: v for k, v in (ev.get("timings") or {}).items()})
            d["client"]["total_ms"] = round(ms)
        elif t == "error":
            d["error"] = d["error"] or ev.get("message")
    return d


def check_note(note: dict, d: dict, places: dict) -> dict:
    e = note["expected"]
    out = {}
    got_pin = d["pin"] is not None
    expects_pin = bool(e.get("is_report") and e.get("publishable") and e.get("place_source") != "ask_pin")
    out["publish_ok"] = got_pin == expects_pin
    if e.get("is_report"):
        out["kind_ok"] = d["kind"] == e.get("kind")
        src = e.get("place_source")
        if src == "ask_pin":
            out["place_ok"] = d["ask_pin"] and not got_pin
        elif not got_pin:
            out["place_ok"] = False
        elif src == "list":
            p = places[e["place_id"]]
            out["place_ok"] = haversine_m(d["pin"]["lat"], d["pin"]["lon"], p["lat"], p["lon"]) <= p["radius_m"] + 20
        else:  # geocoder
            n = e["near"]
            out["place_ok"] = haversine_m(d["pin"]["lat"], d["pin"]["lon"], n["lat"], n["lon"]) <= n["radius_m"]
    return out


def score(notes: list[dict], digests: dict[str, dict], places: dict) -> dict:
    checks = {n["id"]: check_note(n, digests[n["id"]], places) for n in notes}
    # merge: a group is right when all its notes end in one pin whose last count equals the group's size
    groups: dict[str, list[str]] = {}
    for n in notes:
        g = n["expected"].get("merge_group")
        if g:
            groups.setdefault(g, []).append(n["id"])
    merge_notes = merge_ok = 0
    group_result = {}
    for g, ids in groups.items():
        pins = [digests[i]["pin"] for i in ids]
        ok = all(pins) and len({p["id"] for p in pins}) == 1 and pins[-1]["count"] == len(ids)
        group_result[g] = {"notes": ids, "pin_ids": [p["id"] if p else None for p in pins], "final_count": pins[-1]["count"] if pins[-1] else None, "ok": bool(ok)}
        merge_notes += len(ids)
        merge_ok += len(ids) if ok else 0
        for i in ids:
            checks[i]["merge_ok"] = bool(ok)
    rep = [n for n in notes if n["expected"].get("is_report")]
    return {"checks": checks, "groups": group_result, "merge_notes": merge_notes, "merge_ok": merge_ok,
            "sort_ok": sum(checks[n["id"]]["kind_ok"] for n in rep), "sort_n": len(rep),
            "place_ok": sum(checks[n["id"]]["place_ok"] for n in rep), "place_n": len(rep),
            "publish_ok": sum(c["publish_ok"] for c in checks.values()), "publish_n": len(checks)}


def health_total(url: str) -> float | None:
    try:
        import requests

        r = requests.get(f"{url.rstrip('/')}/api/health", timeout=20)
        r.raise_for_status()
        return round(sum(float(s.get("total_usd", 0)) for s in r.json().get("spend", [])), 6)
    except Exception:  # noqa: BLE001
        return None


def estimate_cost(notes: list[dict], digests: dict[str, dict]) -> float:
    total = 0.0
    for n in notes:
        mp3 = CONTENT / "test-notes" / n["audio"]
        total += (mp3.stat().st_size * 8 / 64000) / 3600 * STT_USD_PER_HOUR  # mp3_44100_64: 64 kbit/s
        total += 2 * (1500 * CLAUDE_IN_PER_M + 150 * CLAUDE_OUT_PER_M) / 1e6  # understand + reply, a rough token guess
        total += len(digests[n["id"]].get("reply_text") or "") * TTS_LIVE_USD_PER_1K / 1000
    return total / max(1, len(notes))


# ---------------------------------------------------------------- numbers
def seed_numbers() -> dict[str, str]:
    city, last = jload(CONTENT / "seed" / "city.json"), jload(CONTENT / "seed" / "last-event.json")
    food = [r for r in last["reports"] if r["kind"] == "garbage" and r["place_id"] == "bcc-food-court"
            and datetime.fromisoformat(r["at"].replace("Z", "+00:00")).astimezone(IST).hour >= 22]
    return {"PLACES_N": str(len(jload(CONTENT / "places.json"))), "SEED_REPORTS_N": str(len(city["reports"]) + len(last["reports"])),
            "CITY_SEED_REPORTS_N": str(len(city["reports"])), "LAST_EVENT_REPORTS_N": str(len(last["reports"])), "FOOD_COURT_GARBAGE_AFTER_22_N": str(len(food))}


def counts(sc: dict) -> dict[str, str]:
    """The "N of M" behind each percentage (B6 J1: a judge must see the denominators)."""
    return {"SORT_RIGHT_N": str(sc["sort_ok"]), "SORT_N": str(sc["sort_n"]), "PLACE_RIGHT_N": str(sc["place_ok"]),
            "PLACE_N": str(sc["place_n"]), "MERGE_RIGHT_N": str(sc["merge_ok"]), "MERGE_N": str(sc["merge_notes"]),
            "PUBLISH_RIGHT_N": str(sc["publish_ok"]), "PUBLISH_N": str(sc["publish_n"])}


def build_numbers(notes: list[dict], digests: dict[str, dict], sc: dict, mode: str, cost: float) -> dict[str, str]:
    pin_ms = [d["server"].get("to_pin_ms") or d["client"].get("to_pin_ms") for d in digests.values() if d["pin"]]
    audio_ms = [d["server"].get("to_first_audio_ms") or d["client"].get("to_first_audio_ms") for d in digests.values() if d["audio"]]
    pin_ms, audio_ms = [x for x in pin_ms if x], [x for x in audio_ms if x]
    langs = [n["lang"] for n in notes]
    out = {"BENCH_DATE": datetime.now(IST).strftime("%-d %b %Y"), "BENCH_MODE": mode, "BENCH_N": str(len(notes)),
           "TIME_TO_PIN_MEDIAN_S": secs(pin_ms, "median"), "TIME_TO_PIN_P90_S": secs(pin_ms, "p90"),
           "TIME_TO_FIRST_AUDIO_MEDIAN_S": secs(audio_ms, "median"), "TIME_TO_FIRST_AUDIO_P90_S": secs(audio_ms, "p90"),
           "SORT_ACCURACY_PCT": pct(sc["sort_ok"], sc["sort_n"]), "PLACE_ACCURACY_PCT": pct(sc["place_ok"], sc["place_n"]),
           "MERGE_ACCURACY_PCT": pct(sc["merge_ok"], sc["merge_notes"]), "PUBLISH_CHECK_PCT": pct(sc["publish_ok"], sc["publish_n"]),
           **counts(sc),
           "HINDI_NOTES_N": str(langs.count("hi")), "ENGLISH_NOTES_N": str(langs.count("en")), "HINGLISH_NOTES_N": str(langs.count("hinglish")),
           "COST_PER_REPORT_USD": f"{cost:.4f}", **seed_numbers()}
    assert set(out) == set(KEYS), set(KEYS) ^ set(out)
    return {k: out[k] for k in KEYS}


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--url", default=DEFAULT_URL)
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--only", help="comma-separated note ids (a partial run: use --no-write unless you mean it)")
    ap.add_argument("--no-write", action="store_true", help="do not touch web/content/numbers.json")
    ap.add_argument("--pause", type=float, default=0.5, help="seconds between notes (live)")
    ap.add_argument("--refresh-seed-numbers", action="store_true",
                    help="no network, no paid call: re-read the five counts that come from the seed files and places.json "
                         "into the existing numbers.json (run it after the seeds or places change); every other key stays")
    ap.add_argument("--recount", metavar="DETAIL_JSON",
                    help="no network, no paid call: read a saved live run (out/bench/<run>.json) and write its N-of-M count "
                         "keys into the existing numbers.json; every other key stays (B6 J1)")
    a = ap.parse_args()
    if a.recount:
        d = jload(Path(a.recount))
        ck = [n["checks"] for n in d["notes"]]
        sc = {"sort_ok": sum(1 for c in ck if c.get("kind_ok") is True), "sort_n": sum(1 for c in ck if c.get("kind_ok") is not None),
              "place_ok": sum(1 for c in ck if c.get("place_ok") is True), "place_n": sum(1 for c in ck if c.get("place_ok") is not None),
              "merge_ok": sum(1 for c in ck if c.get("merge_ok") is True), "merge_notes": sum(1 for c in ck if c.get("merge_ok") is not None),
              "publish_ok": sum(1 for c in ck if c.get("publish_ok") is True), "publish_n": sum(1 for c in ck if c.get("publish_ok") is not None)}
        path = CONTENT / "numbers.json"
        numbers = jload(path)
        numbers.update(counts(sc))
        path.write_text(json.dumps(numbers, ensure_ascii=False, indent=2) + "\n")
        print("numbers.json counts from " + d.get("run", a.recount) + ": " + ", ".join(f"{k} {v}" for k, v in counts(sc).items()))
        return 0
    if a.refresh_seed_numbers:
        path = CONTENT / "numbers.json"
        numbers = jload(path)
        fresh = seed_numbers()
        changed = {k: (numbers.get(k), v) for k, v in fresh.items() if numbers.get(k) != v}
        numbers.update(fresh)
        path.write_text(json.dumps(numbers, ensure_ascii=False, indent=2) + "\n")
        print("numbers.json seed counts refreshed: " + (", ".join(f"{k} {a_} -> {b_}" for k, (a_, b_) in changed.items()) or "nothing changed"))
        return 0

    notes = jload(CONTENT / "test-notes" / "notes.json")
    places = {p["id"]: p for p in jload(CONTENT / "places.json")}
    if a.only:
        notes = [n for n in notes if n["id"] in set(a.only.split(","))]
    now = datetime.now(IST)
    room = f"bench-{now:%Y%m%d-%H%M}"
    user = "u-" + "".join(random.choices(string.ascii_lowercase + string.digits, k=10))
    mode = "dry-run: canned events, not measured" if a.dry_run else "live"
    rng, state = random.Random(14), {}
    digests: dict[str, dict] = {}
    before = None if a.dry_run else health_total(a.url)
    t_start = time.time()
    for i, n in enumerate(notes, 1):
        mp3 = CONTENT / "test-notes" / n["audio"]
        res = canned_turn(i, n, places, state, rng) if a.dry_run else live_turn(a.url, room, user, n, mp3)
        digests[n["id"]] = digest(res)
        d = digests[n["id"]]
        flag = d["error"] or ("pin" if d["pin"] else "ask_pin" if d["ask_pin"] else "no pin")
        print(f"{n['id']} {n['lang']:8} {flag:8} kind={d['kind']} to_pin={d['server'].get('to_pin_ms') or d['client'].get('to_pin_ms')} ms", flush=True)
        if not a.dry_run:
            time.sleep(a.pause)
    sc = score(notes, digests, places)
    after = None if a.dry_run else health_total(a.url)
    if before is not None and after is not None and after - before > 0.0001:
        cost, basis = (after - before) / max(1, len(notes)), "health spend delta"
    else:
        cost, basis = estimate_cost(notes, digests), "estimate from the price table"
    numbers = build_numbers(notes, digests, sc, mode, cost)

    run = f"{now:%Y%m%d-%H%M}" + ("-dry" if a.dry_run else "")
    OUT.mkdir(parents=True, exist_ok=True)
    detail = {"run": run, "mode": mode, "url": None if a.dry_run else a.url, "room": room, "seconds": round(time.time() - t_start, 1), "cost_basis": basis,
              "numbers": numbers, "groups": sc["groups"],
              "notes": [{"id": n["id"], "lang": n["lang"], "text": n["text"], "expected": n["expected"], "checks": sc["checks"][n["id"]],
                         "got": {k: v for k, v in digests[n["id"]].items() if k not in ("pin",)} | {"pin": digests[n["id"]]["pin"]}} for n in notes]}
    (OUT / f"{run}.json").write_text(json.dumps(detail, ensure_ascii=False, indent=1))
    print(f"detail: out/bench/{run}.json")
    for k in ("SORT_ACCURACY_PCT", "PLACE_ACCURACY_PCT", "MERGE_ACCURACY_PCT", "PUBLISH_CHECK_PCT"):
        print(f"{k} = {numbers[k]}")
    print(f"TIME_TO_PIN_MEDIAN_S = {numbers['TIME_TO_PIN_MEDIAN_S']}  TIME_TO_FIRST_AUDIO_MEDIAN_S = {numbers['TIME_TO_FIRST_AUDIO_MEDIAN_S']}  COST_PER_REPORT_USD = {numbers['COST_PER_REPORT_USD']} ({basis})")
    if a.no_write or a.only:
        print("numbers.json not written (partial run or --no-write)")
    elif a.dry_run:
        # Canned values must never reach the one source of numbers (DECISIONS 34): the dry run writes beside its detail.
        (OUT / "numbers.dry.json").write_text(json.dumps(numbers, ensure_ascii=False, indent=2) + "\n")
        print(f"out/bench/numbers.dry.json written with {len(numbers)} keys (DRY RUN: not measurements; web/content/numbers.json untouched)")
    else:
        (CONTENT / "numbers.json").write_text(json.dumps(numbers, ensure_ascii=False, indent=2) + "\n")
        print(f"web/content/numbers.json written with {len(numbers)} keys" + ("  (DRY RUN: not measurements)" if a.dry_run else ""))
    return 0


if __name__ == "__main__":
    sys.exit(main())
