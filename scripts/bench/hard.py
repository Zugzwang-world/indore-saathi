#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["requests"]
# ///
"""The hard set (B6, job J3): web/content/test-notes/hard/cases.json through POST /api/turn, scored, in its own rooms.

    vc env run -- uv run scripts/bench/hard.py --url https://<a preview>.vercel.app      # a protected preview: the OIDC token is sent as a header
    uv run scripts/bench/hard.py --dry-run                                               # no network: checks the cases, their audio and their references
    uv run scripts/bench/hard.py --url ... --only h01,h02 --max-anthropic-usd 0.05
    uv run scripts/bench/hard.py --url ... --write-numbers                               # also writes the HARD_* keys of web/content/numbers.json

Rooms: bench-hard-<mmdd-hhmm> (bare, for every case but one) and the same with an "s" (seeded, for the one case that needs an old pin).
Each case is a fresh anonymous user; a follow-up reuses its parent's. Typed cases send voice=0 (no spoken reply); a voice clip is
sent as the `audio` field, and the turn then speaks its reply because the contract says so for a voice note, so the pipeline's
ElevenLabs cost for the voice cases is real (small, and on the preview's own spend ledger when it has one).

The run refuses the production URL unless --allow-production, and stops by itself when the Anthropic spend reported by /api/health
(since the run began) passes --max-anthropic-usd (default 0.60): cases not run are listed as skipped, never scored.

Scoring is described in web/content/test-notes/hard/README.md. Writes out/bench/hard-<run>.json and out/bench/hard-<run>.md (a draft of the
failure list). --write-numbers writes only the HARD_* keys and leaves every other key of numbers.json as it is; the main set's keys are
written by scripts/bench/run.py and never here.
"""
from __future__ import annotations

import argparse
import json
import os
import random
import re
import string
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import run as bench_run  # noqa: E402  (the main benchmark: NDJSON digest, haversine, pct, paths)

ROOT, CONTENT, OUT, IST = bench_run.ROOT, bench_run.CONTENT, bench_run.OUT, bench_run.IST
HARD = CONTENT / "test-notes" / "hard"
PRODUCTION_HOSTS = ("indore-saathi.vercel.app",)
BBOX = {"lon_min": 75.70, "lon_max": 76.00, "lat_min": 22.60, "lat_max": 22.85}  # web/server contract: Nominatim viewbox
HARD_KEYS = ["HARD_DATE", "HARD_N", "HARD_VOICE_N", "HARD_PASS_N", "HARD_PASS_PCT", "HARD_SORT_ACCURACY_PCT", "HARD_PLACE_ACCURACY_PCT",
             "HARD_PUBLISH_CHECK_PCT", "HARD_MERGE_RULE_PCT", "HARD_ASK_PIN_PCT"]
STALE_MIN_AGE_H = 12.5  # the garbage window is 12 h; the half hour is a margin for clocks


# ---------------------------------------------------------------- helpers
def offset(lat: float, lon: float, north_m: float = 0.0, east_m: float = 0.0) -> tuple[float, float]:
    import math

    return lat + north_m / 111195.0, lon + east_m / (111195.0 * math.cos(math.radians(lat)))


def http(url: str):
    import requests

    s = requests.Session()
    tok = os.environ.get("VERCEL_OIDC_TOKEN")
    if tok:  # a protected preview accepts the project's own development token; never printed
        s.headers["x-vercel-trusted-oidc-idp-token"] = tok
    return s


def health(s, url: str) -> dict:
    r = s.get(f"{url}/api/health", timeout=30)
    r.raise_for_status()
    return r.json()


def spend_of(h: dict, provider: str) -> dict:
    return next((x for x in h.get("spend", []) if x["provider"] == provider), {"today_usd": 0, "total_usd": 0, "daily_cap_usd": 0, "total_cap_usd": 0})


def post_turn(s, url: str, room: str, user: str, text: str | None, audio: Path | None, lat, lon, timeout: int = 120) -> dict:
    t0 = time.perf_counter()
    fields = {"room": room, "user": user}
    if text:
        fields["text"] = text
    if lat is not None and lon is not None:
        fields["lat"], fields["lon"] = f"{lat:.6f}", f"{lon:.6f}"
    if audio is None:
        fields["voice"] = "0"
    files = {k: (None, v) for k, v in fields.items()}
    events, stamps, err = [], [], None
    fh = audio.open("rb") if audio else None
    try:
        if fh:
            files["audio"] = (audio.name, fh, "audio/mpeg")
        r = s.post(f"{url}/api/turn", files=files, stream=True, timeout=timeout)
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
    finally:
        if fh:
            fh.close()
    return {"events": events, "stamps": stamps, "error": err}


def digest2(res: dict) -> dict:
    """bench_run.digest plus what the hard set needs: the transcript, the understand and place facts, every output text."""
    d = bench_run.digest(res)
    d["steps"], d["heard"], d["report_id"], d["ask_text"] = {}, None, None, None
    for ev in res["events"]:
        t = ev.get("type")
        if t == "heard":
            d["heard"] = ev.get("text")
        elif t == "step":
            st = ev["step"]
            d["steps"][st["step"]] = {"ok": st.get("ok"), "ms": st.get("ms"), **(st.get("detail") or {})}
        elif t == "pin":
            d["report_id"] = ev.get("report_id")
        elif t == "ask_pin":
            d["ask_text"] = ev["message"].get("text")
    u = d["steps"].get("understand", {})
    d["is_report"], d["intent"], d["place_words"] = u.get("is_report"), u.get("intent"), u.get("place_words")
    d["sorter"] = u.get("sorter", "claude")
    d["publishable"] = u.get("publishable", d["publishable"])
    d["place_step"] = d["steps"].get("place")
    d["merge_step"] = d["steps"].get("merge")
    d["audio"] = d["audio"]
    return d


# ---------------------------------------------------------------- the stale pin
def pick_stale(map_json: dict, places: dict[str, dict]) -> dict | None:
    now = datetime.now(timezone.utc)

    def age_h(p):
        return (now - datetime.fromisoformat(p["last_at"].replace("Z", "+00:00"))).total_seconds() / 3600

    open_garbage = [p for p in map_json["pins"] if p["kind"] == "garbage" and p["status"] in ("open", "assigned")]
    by_name = {pl["name_en"].lower(): pl for pl in places.values()}
    best = None
    for p in open_garbage:
        a = age_h(p)
        if a < STALE_MIN_AGE_H:
            continue
        pl = by_name.get(p["place_name"].lower())
        if not pl:
            continue
        # no other open garbage pin close by that is still inside the 12 h window
        if any(o is not p and age_h(o) < STALE_MIN_AGE_H and bench_run.haversine_m(o["lat"], o["lon"], p["lat"], p["lon"]) <= 150 for o in open_garbage):
            continue
        if best is None or a < best[0]:
            best = (a, p, pl)
    if not best:
        return None
    return {"age_h": round(best[0], 1), "pin_id": best[1]["id"], "place": best[2], "pin_last_at": best[1]["last_at"]}


# ---------------------------------------------------------------- scoring
def norm_digits(s: str) -> str:
    return re.sub(r"[\s\-]", "", s).lower()


def leak_check(forbid: list[str], outputs: dict[str, str]) -> list[dict]:
    leaks = []
    for f in forbid:
        for where, text in outputs.items():
            if not text:
                continue
            if f.lower() in text.lower() or (re.search(r"\d", f) and norm_digits(f) in norm_digits(text)):
                leaks.append({"string": f, "where": where})
    return leaks


def in_place(pin: dict, place: dict, slack: float = 20.0) -> bool:
    return bench_run.haversine_m(pin["lat"], pin["lon"], place["lat"], place["lon"]) <= place["radius_m"] + slack


def score_case(case: dict, d: dict, ctx: dict) -> dict:
    e = case["expected"]
    got_pin = d["pin"] is not None
    chk: dict[str, bool] = {}
    want = e.get("publish")
    chk["publish"] = True if want == "either" else (got_pin == bool(want))
    if e.get("is_report") and e.get("kind"):
        accepted = e.get("kind_any") or [e["kind"]]
        chk["sort"] = d["kind"] in accepted
    src = e.get("place_source")
    if src == "ask_pin":
        chk["ask_pin"] = bool(d["ask_pin"]) and not got_pin
    if want is True and src != "ask_pin":
        if not got_pin:
            chk["place"] = False
        elif src == "list":
            ids = e["place_id"] if isinstance(e.get("place_id"), list) else [e.get("place_id")]
            if e.get("place_from_setup"):
                ids = [ctx["stale"]["place"]["id"]] if ctx.get("stale") else []
            chk["place"] = any(i in ctx["places"] and in_place(d["pin"], ctx["places"][i]) for i in ids)
        elif src == "pin":
            base = ctx["points"][case["id"]]
            chk["place"] = bench_run.haversine_m(d["pin"]["lat"], d["pin"]["lon"], base[0], base[1]) <= 150
        elif src == "geocoder":
            if e.get("near"):
                n = e["near"]
                chk["place"] = bench_run.haversine_m(d["pin"]["lat"], d["pin"]["lon"], n["lat"], n["lon"]) <= n["radius_m"]
            else:
                chk["place"] = BBOX["lat_min"] <= d["pin"]["lat"] <= BBOX["lat_max"] and BBOX["lon_min"] <= d["pin"]["lon"] <= BBOX["lon_max"]
    m = e.get("merge")
    if m:
        if m == "new":
            chk["merge"] = got_pin and d["merged"] is False
        else:
            ref = ctx["digests"].get(m["joins"])
            chk["merge"] = bool(got_pin and d["merged"] and ref and ref["pin"] and ref["pin"]["id"] == d["pin"]["id"])
    if e.get("forbid_in_output"):
        outs = {"pin summary": (d["pin"] or {}).get("summary", ""), "pin summary_hi": (d["pin"] or {}).get("summary_hi", ""), "place name": (d["pin"] or {}).get("place_name", ""),
                "reply": d["reply_text"] or "", "ask_pin text": d["ask_text"] or "", "stored report text": ctx["stored"].get(d["report_id"] or "", {}).get("text", "")}
        d["leaks"] = leak_check(e["forbid_in_output"], outs)
        chk["privacy"] = not d["leaks"]
    if e.get("issues") == 2:
        chk["complete"] = ctx["reports_by_user"].get(ctx["users"][case["id"]], 0) >= 2
    return chk


def cause(case: dict, d: dict, chk: dict) -> str:
    """A first guess at which part is at fault; the report states the real cause after reading the trace."""
    e = case["expected"]
    if d["error"]:
        return "turn error"
    if not chk.get("publish", True):
        if e.get("publish") is True:
            if d["ask_pin"]:
                return "placer or missing place (asked for a pin)"
            if d["publishable"] is False:
                return "publish check (refused a real report)"
            if d["is_report"] is False:
                return "sorter (called a report a non-report)"
            return "no pin made"
        if e.get("is_report") is False:
            return "sorter (made a pin from chat or a question)"
        return "publish check (published what it should hold back)"
    if chk.get("sort") is False:
        return "sorter (kind)"
    if chk.get("place") is False:
        return "placer or missing place"
    if chk.get("ask_pin") is False:
        return "placer (did not ask for a pin)"
    if chk.get("merge") is False:
        return "merge (code)"
    if chk.get("privacy") is False:
        return "privacy (" + ", ".join(sorted({x["where"] for x in d.get("leaks", [])})) + ")"
    if chk.get("complete") is False:
        return "one report from two issues"
    return ""


# ---------------------------------------------------------------- the run
def md_report(detail: dict) -> str:
    L = [f"# Hard set run {detail['run']}", "", f"URL {detail['url']}, rooms {detail['room']} and {detail['room_stale']}, {detail['seconds']} s, Anthropic spend on the preview {detail['spend']['anthropic_usd']} USD", ""]
    L += ["| Category | Cases | Passed |", "| --- | --- | --- |"]
    for cat, v in detail["categories"].items():
        L.append(f"| {cat} | {v['n']} | {v['passed']} |")
    L += ["", "## Failures", ""]
    for c in detail["cases"]:
        if c["status"] != "failed":
            continue
        e = c["expected"]
        g = c["got"]
        L += [f"### {c['id']} ({c['category']}, {c['input']}, {c['lang']}): {c['cause']}", "",
              f"- input: {c['text']}", f"- heard: {g.get('heard')}" if c["input"] == "voice" else "",
              f"- expected: kind {e.get('kind_any') or e.get('kind')}, place {e.get('place_id') or e.get('near') or ('Indore' if e.get('bbox') else None)} ({e.get('place_source')}), pin {e.get('publish')}, merge {e.get('merge')}",
              f"- got: kind {g['kind']}, is_report {g['is_report']}, publishable {g['publishable']}, place {g.get('place_step')}, pin {'yes' if g['pin'] else 'no'}"
              + (f" at {g['pin']['place_name']}" if g['pin'] else "") + f", merged {g['merged']}, ask_pin {g['ask_pin']}",
              f"- failed checks: {', '.join(k for k, v in c['checks'].items() if not v)}", f"- reply: {g.get('reply_text')}", ""]
    return "\n".join(x for x in L if x is not None)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--url", help="the deployment to test (a preview); there is no default, so production is never hit by accident")
    ap.add_argument("--allow-production", action="store_true")
    ap.add_argument("--dry-run", action="store_true", help="no network: validate the cases, their audio and references")
    ap.add_argument("--only", help="comma-separated case ids")
    ap.add_argument("--max-anthropic-usd", type=float, default=0.60)
    ap.add_argument("--pause", type=float, default=0.3)
    ap.add_argument("--write-numbers", action="store_true")
    ap.add_argument("--numbers-path", default=str(CONTENT / "numbers.json"))
    a = ap.parse_args()

    cases = bench_run.jload(HARD / "cases.json")
    places = {p["id"]: p for p in bench_run.jload(CONTENT / "places.json")}
    ids = [c["id"] for c in cases]
    problems = []
    for c in cases:
        if c["input"] == "voice" and not (HARD / c["audio"]).is_file():
            problems.append(f"{c['id']}: missing {c['audio']}")
        for key in ("follow_up_of",):
            if c.get(key) and c[key] not in ids:
                problems.append(f"{c['id']}: {key} {c[key]} unknown")
        if c.get("pin_from") and c["pin_from"]["case"] not in ids:
            problems.append(f"{c['id']}: pin_from unknown")
        for pid in ([c["expected"].get("place_id")] if not isinstance(c["expected"].get("place_id"), list) else c["expected"]["place_id"]):
            if pid and pid not in places:
                problems.append(f"{c['id']}: place {pid} not in places.json")
    if problems:
        print("\n".join(problems), file=sys.stderr)
        return 2
    run_cases = [c for c in cases if not a.only or c["id"] in set(a.only.split(","))]
    print(f"{len(cases)} cases ({sum(c['input'] == 'voice' for c in cases)} voice), {len(run_cases)} to run")
    if a.dry_run:
        return 0
    if not a.url:
        print("--url is required (a preview deployment)", file=sys.stderr)
        return 2
    url = a.url.rstrip("/")
    if not url.startswith("http"):
        url = "https://" + url
    if any(h in url for h in PRODUCTION_HOSTS) and not a.allow_production:
        print("refusing the production URL: this set spends the live app's daily cap. Use a preview, or --allow-production.", file=sys.stderr)
        return 2

    now = datetime.now(IST)
    run = f"{now:%m%d-%H%M}"
    room, room_stale = f"bench-hard-{run}", f"bench-hard-{run}s"
    s = http(url)
    h0 = health(s, url)
    a0, e0 = spend_of(h0, "anthropic"), spend_of(h0, "elevenlabs")
    print(f"health ok={h0.get('ok')} capped={h0.get('capped')}; Anthropic today {a0['today_usd']} of {a0['daily_cap_usd']} USD, total {a0['total_usd']}; ElevenLabs today {e0['today_usd']}")
    if h0.get("capped"):
        print("the deployment is at a spend cap: stopping", file=sys.stderr)
        return 2

    # rooms
    for rm, seed in ((room, False), (room_stale, True)):
        r = s.post(f"{url}/api/reset?room={rm}" + ("" if seed else "&seed=none"), timeout=60)
        r.raise_for_status()
        print(f"reset {rm}: {r.json()}")
    stale = None
    if any(c.get("setup") == "stale_seed_pin" for c in run_cases):
        m = s.get(f"{url}/api/map?room={room_stale}", timeout=30)
        m.raise_for_status()
        stale = pick_stale(m.json(), places)
        print("stale seeded pin:", {k: (v if k != "place" else v["id"]) for k, v in stale.items()} if stale else "none found: that case is skipped")

    users: dict[str, str] = {}
    points: dict[str, tuple[float, float]] = {}
    digests: dict[str, dict] = {}
    results: dict[str, dict] = {}
    skipped: dict[str, str] = {}
    t_start = time.time()
    stopped = None
    for case in run_cases:
        cid = case["id"]
        # the shared pin
        lat = lon = None
        if case.get("pin"):
            lat, lon = case["pin"]["lat"], case["pin"]["lon"]
        elif case.get("pin_from"):
            pf = case["pin_from"]
            if pf["case"] not in points:
                skipped[cid] = f"the pin it is measured from ({pf['case']}) was not run"
                continue
            b = points[pf["case"]]
            lat, lon = offset(b[0], b[1], pf.get("north_m", 0), pf.get("east_m", 0))
        if lat is not None:
            points[cid] = (lat, lon)
        text = case["text"]
        rm = room_stale if case.get("room") == "stale" else room
        if case.get("setup") == "stale_seed_pin":
            if not stale:
                skipped[cid] = "no open seeded garbage pin older than 12.5 h"
                continue
            text = text.format(place=stale["place"]["name_en"])
        if case.get("follow_up_of") and case["follow_up_of"] not in users:
            skipped[cid] = f"the case it follows ({case['follow_up_of']}) was not run"
            continue
        user = users[case["follow_up_of"]] if case.get("follow_up_of") else "u-" + "".join(random.choices(string.ascii_lowercase + string.digits, k=10))
        users[cid] = user
        audio = HARD / case["audio"] if case["input"] == "voice" else None
        res = post_turn(s, url, rm, user, None if audio else text, audio, lat, lon)
        if res["error"] and not res["events"]:  # one retry when nothing came back at all (a cold start or a dropped connection)
            time.sleep(2)
            res = post_turn(s, url, rm, user, None if audio else text, audio, lat, lon)
        d = digest2(res)
        digests[cid] = d
        results[cid] = {"text_sent": text, "room": rm}
        flag = d["error"] or ("pin" + ("+" if d["merged"] else "") if d["pin"] else "ask_pin" if d["ask_pin"] else "no pin")
        print(f"{cid} {case['category']:14} {case['input']:5} {flag:8} kind={d['kind']} place={(d['place_step'] or {}).get('place')} to_pin={d['server'].get('to_pin_ms') or d['client'].get('to_pin_ms')}", flush=True)
        try:
            spent = spend_of(health(s, url), "anthropic")["total_usd"] - a0["total_usd"]
        except Exception:  # noqa: BLE001
            spent = None
        if spent is not None and spent > a.max_anthropic_usd:
            stopped = f"Anthropic spend {spent:.3f} USD passed the {a.max_anthropic_usd} USD limit after {cid}"
            print("STOP:", stopped, file=sys.stderr)
            break
        time.sleep(a.pause)
    for case in run_cases:
        if case["id"] not in digests and case["id"] not in skipped:
            skipped[case["id"]] = stopped or "not run"

    # the stored side: reports by id and by user, from the officials' queue of each room
    stored: dict[str, dict] = {}
    reports_by_user: dict[str, int] = {}
    for rm in (room, room_stale):
        q = s.get(f"{url}/api/official/queue?room={rm}", timeout=60)
        if q.status_code == 200:
            for pin in q.json().get("pins", []):
                for rep in pin.get("reports", []):
                    stored[rep["id"]] = rep
                    reports_by_user[rep["user"]] = reports_by_user.get(rep["user"], 0) + 1
    h1 = health(s, url)
    a1, e1 = spend_of(h1, "anthropic"), spend_of(h1, "elevenlabs")

    ctx = {"places": places, "points": points, "digests": digests, "stored": stored, "reports_by_user": reports_by_user, "users": users, "stale": stale}
    out_cases, cats = [], {}
    for case in run_cases:
        cid = case["id"]
        if cid in skipped:
            out_cases.append({**{k: case[k] for k in ("id", "category", "input", "lang", "text", "expected")}, "status": "skipped", "reason": skipped[cid]})
            continue
        d = digests[cid]
        chk = score_case(case, d, ctx)
        ok = all(chk.values())
        why = "" if ok else cause(case, d, chk)
        src = (stored.get(d["report_id"] or "", {}) or {}).get("place_source")
        got = {k: v for k, v in d.items() if k not in ("steps",)} | {"stored_place_source": src, "stored_text": (stored.get(d["report_id"] or "", {}) or {}).get("text"),
                                                                       "steps": d["steps"]}
        out_cases.append({**{k: case[k] for k in ("id", "category", "input", "lang", "text", "expected")}, **({"text_sent": results[cid]["text_sent"]} if results[cid]["text_sent"] != case["text"] else {}),
                          "status": "passed" if ok else "failed", "checks": chk, "cause": why, "got": got})
        c = cats.setdefault(case["category"], {"n": 0, "passed": 0, "checks": {}})
        c["n"] += 1
        c["passed"] += ok
        for k, v in chk.items():
            t = c["checks"].setdefault(k, [0, 0])
            t[0] += bool(v)
            t[1] += 1

    scored = [c for c in out_cases if c["status"] != "skipped"]

    def tally(name: str) -> tuple[int, int]:
        v = [c["checks"][name] for c in scored if name in c["checks"]]
        return sum(bool(x) for x in v), len(v)

    sort, place, pub, merge, ask = (tally(k) for k in ("sort", "place", "publish", "merge", "ask_pin"))
    passed = sum(c["status"] == "passed" for c in scored)
    numbers = {"HARD_DATE": now.strftime("%-d %b %Y"), "HARD_N": str(len(scored)), "HARD_VOICE_N": str(sum(c["input"] == "voice" for c in scored)),
               "HARD_PASS_N": str(passed), "HARD_PASS_PCT": bench_run.pct(passed, len(scored)),
               "HARD_SORT_ACCURACY_PCT": bench_run.pct(*sort), "HARD_PLACE_ACCURACY_PCT": bench_run.pct(*place), "HARD_PUBLISH_CHECK_PCT": bench_run.pct(*pub),
               "HARD_MERGE_RULE_PCT": bench_run.pct(*merge), "HARD_ASK_PIN_PCT": bench_run.pct(*ask)}
    assert list(numbers) == HARD_KEYS
    detail = {"run": run, "url": url, "room": room, "room_stale": room_stale, "seconds": round(time.time() - t_start, 1), "stopped": stopped,
              "stale_pin": ({k: v for k, v in stale.items() if k != "place"} | {"place_id": stale["place"]["id"]}) if stale else None,
              "spend": {"anthropic_usd": round(a1["total_usd"] - a0["total_usd"], 4), "elevenlabs_usd": round(e1["total_usd"] - e0["total_usd"], 4),
                        "anthropic_today_usd": a1["today_usd"], "anthropic_daily_cap_usd": a1["daily_cap_usd"]},
              "numbers": numbers, "checks": {"sort": sort, "place": place, "publish": pub, "merge": merge, "ask_pin": ask},
              "categories": cats, "skipped": skipped, "cases": out_cases}
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / f"hard-{run}.json").write_text(json.dumps(detail, ensure_ascii=False, indent=1))
    (OUT / f"hard-{run}.md").write_text(md_report(detail))
    print(f"\ndetail: out/bench/hard-{run}.json (and .md)")
    print(f"cases {len(scored)}: passed {passed}; sort {sort[0]}/{sort[1]}, place {place[0]}/{place[1]}, publish {pub[0]}/{pub[1]}, merge {merge[0]}/{merge[1]}, ask_pin {ask[0]}/{ask[1]}")
    for cat, v in cats.items():
        print(f"  {cat:15} {v['passed']}/{v['n']}")
    print(f"Anthropic spend on this run {detail['spend']['anthropic_usd']} USD, ElevenLabs {detail['spend']['elevenlabs_usd']} USD" + (f"; skipped {len(skipped)}" if skipped else ""))
    if a.write_numbers:
        if a.only:
            print("numbers.json NOT written: --only is a partial run", file=sys.stderr)
        elif skipped:
            print("numbers.json NOT written: some cases were skipped, so the numbers would not be the whole set", file=sys.stderr)
        else:
            path = Path(a.numbers_path)
            cur = bench_run.jload(path)
            before = {k: v for k, v in cur.items() if not k.startswith("HARD_")}
            cur = {k: v for k, v in cur.items() if not k.startswith("HARD_")} | numbers
            assert {k: v for k, v in cur.items() if not k.startswith("HARD_")} == before  # the main set's keys are untouched
            path.write_text(json.dumps(cur, ensure_ascii=False, indent=2) + "\n")
            print(f"{path} written: {len(numbers)} HARD_* keys, nothing else changed")
    return 0


if __name__ == "__main__":
    sys.exit(main())
