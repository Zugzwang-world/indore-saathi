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
    uv run scripts/bench/hard.py --before docs/verify/2026-11-27-j3-hard-run1.json       # no network: HARD_BEFORE_PASS_N and HARD_BEFORE_PASS_PCT, from the whole run before the fixes
    uv run scripts/bench/hard.py --rescore FILE | --combine FILE FILE [--write-numbers]  # no network: score a saved run again, or join runs of the same code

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
        elif t == "done" and not d["report_id"]:
            d["report_id"] = ev.get("report_id")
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


# Words that make a reply say "ask for the other one separately", and "I could not hear that clearly", in English, Hinglish and Hindi.
# A reply is checked by these, so they are generous: a rewording that keeps the meaning should pass.
SEPARATE_RX = re.compile(r"separate|separately|another message|next message|new message|one at a time|one report at a time|second (issue|problem|one|report)|other (issue|problem|one)|its own (message|report|pin)|own message|a message of its own|on its own|by itself|in a new message"
                         r"|alag|doosr|dusr|दूसर|अलग|अगले (संदेश|मैसेज)|एक[- ]एक", re.I)
UNCLEAR_RX = re.compile(r"couldn.?t (hear|catch|make out)|could not (hear|catch|make out)|did(n.?t| not) (hear|catch)|not (clear|audible)|unclear|say (it|that) again|repeat|once more"
                        r"|try again|speak again|सुनाई|साफ़|साफ|स्पष्ट|दोबारा|दुबारा|फिर से|समझ नहीं|समझ नही|dobara|dubara|phir se|sunai|saaf|samajh nahi|shor|शोर", re.I)


def has_any(words: list[str], text: str) -> bool:
    return any(w.lower() in text.lower() for w in words)


def score_case(case: dict, d: dict, ctx: dict) -> dict:
    e = case["expected"]
    got_pin = d["pin"] is not None
    chk: dict[str, bool] = {}
    want = e.get("publish")
    # unclear_ok: a voice note that may be unreadable. A pin must then be right; no pin is right only with a "could not hear clearly" reply.
    unclear = bool(e.get("unclear_ok")) and not got_pin
    if e.get("unclear_ok") and got_pin:
        want = True
    chk["publish"] = True if want == "either" else (got_pin == bool(want))
    if unclear:
        chk["unclear"] = bool(UNCLEAR_RX.search(d["reply_text"] or ""))
    if e.get("is_report") and e.get("kind") and not unclear:
        accepted = e.get("kind_any") or [e["kind"]]
        # A follow-up that names the place ("Near Palasia chowk") is no report itself: the kind is the waiting report's, shown on the pin.
        got_kind = d["pin"]["kind"] if case.get("follow_up_of") and d["pin"] else d["kind"]
        chk["sort"] = got_kind in accepted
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
    if e.get("issues") == 1 and e.get("filed_words"):
        # Two problems in one message, one pin per turn (Coordinator, 27 Nov): the first is filed, the reply names it and asks for the other
        # separately, and the pin's summary describes only the filed one. The reply must not say both were filed.
        reply = d["reply_text"] or ""
        pin_text = " ".join([(d["pin"] or {}).get("summary") or "", (d["pin"] or {}).get("summary_hi") or ""])
        chk["reply_names_filed"] = has_any(e["filed_words"], reply)
        chk["reply_asks_separate"] = bool(SEPARATE_RX.search(reply))
        chk["summary_single"] = not has_any(e.get("other_words", []), pin_text)
    if e.get("issues") == 2:
        n = ctx["reports_by_user"].get(ctx["users"].get(case["id"]))
        chk["complete"] = (n or 0) >= 2 if n is not None else bool(ctx.get("prior", {}).get(case["id"], {}).get("complete"))  # a rescore of an older file keeps what was measured
    return chk


def cause(case: dict, d: dict, chk: dict) -> str:
    """A first guess at which part is at fault; the report states the real cause after reading the trace."""
    e = case["expected"]
    if d["error"]:
        return "turn error"
    if chk.get("unclear") is False:
        return "reply (the voice note was unreadable and the reply does not say it could not hear)"
    if d.get("heard") and re.search(r"[؀-ۿ]", d["heard"]) and not chk.get("publish", True):
        return "transcription (Hindi or Hinglish speech written in Arabic script)"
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
    if chk.get("reply_asks_separate") is False or chk.get("reply_names_filed") is False:
        return "reply (two issues: does not name the filed issue and ask for the other separately)"
    if chk.get("summary_single") is False:
        return "sorter or summary (the pin's summary mixes both issues)"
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


def assemble(run_cases: list[dict], digests: dict, skipped: dict, ctx: dict, sent: dict, date_str: str):
    """Score every case and add up: the per-case records, the per-category tallies, the five headline tallies and the HARD_* numbers."""
    out_cases, cats = [], {}
    for case in run_cases:
        cid = case["id"]
        meta = {k: case[k] for k in ("id", "category", "input", "lang", "text", "expected")}
        if cid in skipped:
            out_cases.append({**meta, "status": "skipped", "reason": skipped[cid]})
            continue
        d = digests[cid]
        chk = score_case(case, d, ctx)
        ok = all(chk.values())
        why = "" if ok else cause(case, d, chk)
        rep = ctx["stored"].get(d["report_id"] or "", {}) or {}
        got = {k: v for k, v in d.items() if k != "steps"} | {"stored_place_source": rep.get("place_source"), "stored_text": rep.get("text"),
                                                                "reports_for_user": ctx["reports_by_user"].get(ctx["users"].get(cid)), "steps": d["steps"]}
        out_cases.append({**meta, **({"text_sent": sent[cid]} if sent.get(cid) and sent[cid] != case["text"] else {}),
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

    checks = {k: tally(k) for k in ("sort", "place", "publish", "merge", "ask_pin")}
    passed = sum(c["status"] == "passed" for c in scored)
    numbers = {"HARD_DATE": date_str, "HARD_N": str(len(scored)), "HARD_VOICE_N": str(sum(c["input"] == "voice" for c in scored)),
               "HARD_PASS_N": str(passed), "HARD_PASS_PCT": bench_run.pct(passed, len(scored)),
               "HARD_SORT_ACCURACY_PCT": bench_run.pct(*checks["sort"]), "HARD_PLACE_ACCURACY_PCT": bench_run.pct(*checks["place"]),
               "HARD_PUBLISH_CHECK_PCT": bench_run.pct(*checks["publish"]), "HARD_MERGE_RULE_PCT": bench_run.pct(*checks["merge"]),
               "HARD_ASK_PIN_PCT": bench_run.pct(*checks["ask_pin"])}
    assert list(numbers) == HARD_KEYS
    return out_cases, cats, checks, numbers, passed, scored


def write_numbers(path: Path, numbers: dict) -> None:
    """Only the HARD_* keys given change; every other key (the main set's, the cost, the seeds, the other HARD_* keys such as HARD_BEFORE_*) stays as it is."""
    assert all(k.startswith("HARD_") for k in numbers), "this writer only touches HARD_* keys"
    cur = bench_run.jload(path)
    rest = {k: v for k, v in cur.items() if k not in numbers}
    path.write_text(json.dumps({**cur, **numbers}, ensure_ascii=False, indent=2) + "\n")  # an existing key keeps its place, a new one goes last
    assert {k: v for k, v in bench_run.jload(path).items() if k not in numbers} == rest
    print(f"{path} written: {', '.join(numbers)}; nothing else changed")


def write_before(run_file: Path, numbers_path: Path) -> int:
    """HARD_BEFORE_PASS_N and HARD_BEFORE_PASS_PCT from a saved run of the whole set made before the fixes: no network, no paid call.
    The README can then say "N of M before the fixes, N of M after" from measured keys (the "after" ones are HARD_PASS_N and HARD_N)."""
    d = bench_run.jload(run_file)
    cases = d.get("cases", [])
    if d.get("skipped") or any(c["status"] == "skipped" for c in cases):
        print(f"{run_file.name} has skipped cases: it is not a whole run", file=sys.stderr)
        return 2
    n = d["numbers"]
    passed = sum(c["status"] == "passed" for c in cases)
    if str(passed) != n["HARD_PASS_N"] or str(len(cases)) != n["HARD_N"]:
        print(f"{run_file.name}: its cases ({passed} of {len(cases)}) do not agree with its own numbers ({n['HARD_PASS_N']} of {n['HARD_N']}); score it again first", file=sys.stderr)
        return 2
    write_numbers(numbers_path, {"HARD_BEFORE_PASS_N": n["HARD_PASS_N"], "HARD_BEFORE_PASS_PCT": n["HARD_PASS_PCT"]})
    print(f"before the fixes: {n['HARD_PASS_N']} of {n['HARD_N']} ({n['HARD_PASS_PCT']} percent), run {d['run']} on {d['url']}")
    return 0


def rescore(path: Path, cases: list[dict], places: dict, numbers_path: str | None = None) -> int:
    """Score a saved run again with the current scoring code (no network, no spend): after a fix to the scoring itself."""
    detail = bench_run.jload(path)
    by_id = {c["id"]: c for c in cases}
    saved = detail["cases"]
    run_cases = [by_id[c["id"]] for c in saved]
    digests = {c["id"]: c["got"] for c in saved if c["status"] != "skipped"}
    skipped = {c["id"]: c["reason"] for c in saved if c["status"] == "skipped"}
    points: dict[str, tuple[float, float]] = {}
    for c in cases:  # the shared points are plain arithmetic on the cases, so they are rebuilt, not stored
        if c.get("pin"):
            points[c["id"]] = (c["pin"]["lat"], c["pin"]["lon"])
        elif c.get("pin_from") and c["pin_from"]["case"] in points:
            b = points[c["pin_from"]["case"]]
            points[c["id"]] = offset(b[0], b[1], c["pin_from"].get("north_m", 0), c["pin_from"].get("east_m", 0))
    stored = {g["report_id"]: {"text": g.get("stored_text"), "place_source": g.get("stored_place_source")} for g in digests.values() if g.get("report_id")}
    stale = None
    if detail.get("stale_pin"):
        stale = {**{k: v for k, v in detail["stale_pin"].items() if k != "place_id"}, "place": places[detail["stale_pin"]["place_id"]]}
    ctx = {"places": places, "points": points, "digests": digests, "stored": stored, "users": {cid: cid for cid in digests},
           "reports_by_user": {cid: g.get("reports_for_user") for cid, g in digests.items()}, "stale": stale,
           "prior": {c["id"]: c.get("checks", {}) for c in saved}}
    sent = {c["id"]: c.get("text_sent") for c in saved}
    out_cases, cats, checks, numbers, passed, scored = assemble(run_cases, digests, skipped, ctx, sent, detail["numbers"]["HARD_DATE"])
    for new, old in zip(out_cases, saved):
        if new["status"] != old["status"]:
            print(f"{new['id']}: {old['status']} -> {new['status']}")
    detail |= {"numbers": numbers, "checks": checks, "categories": cats, "cases": out_cases, "rescored": "scoring code changed after the run; the run itself was not repeated"}
    path.write_text(json.dumps(detail, ensure_ascii=False, indent=1))
    path.with_suffix(".md").write_text(md_report(detail))
    print(f"rescored {path.name}: passed {passed} of {len(scored)}; " + ", ".join(f"{k} {v[0]}/{v[1]}" for k, v in checks.items()))
    if numbers_path:
        if skipped or len(saved) != len(cases):
            print("numbers.json NOT written: the file does not hold every case of the set", file=sys.stderr)
        else:
            write_numbers(Path(numbers_path), numbers)
    return 0


def combine(paths: list[str], cases: list[dict], places: dict, numbers_path: str | None) -> int:
    """One scored result from several runs of the same code on the same set (a run that stopped at its spend limit, then the rest).
    A case counts from the latest file that ran it; the file says which runs it was made of. Scoring is done again from the saved facts."""
    parts, merged = [], {}
    base = None
    for p in paths:
        d = bench_run.jload(Path(p))
        base = base or d
        ran = [c["id"] for c in d["cases"] if c["status"] != "skipped"]
        for c in d["cases"]:
            if c["status"] != "skipped":
                merged[c["id"]] = c
        parts.append({"file": Path(p).name, "run": d["run"], "room": d["room"], "cases_run": len(ran), "seconds": d["seconds"], "spend": d["spend"]})
    base = dict(base)
    base["cases"] = [merged.get(c["id"]) or {**c, "status": "skipped", "reason": "not run in any of the files"} for c in base["cases"]]
    base["skipped"] = {c["id"]: c["reason"] for c in base["cases"] if c["status"] == "skipped"}
    base["run"] = "+".join(x["run"].split("-")[-1] if i else x["run"] for i, x in enumerate(parts))
    base["combined_from"] = parts
    base["seconds"] = round(sum(x["seconds"] for x in parts), 1)
    base["spend"] = {**base["spend"], "anthropic_usd": round(sum(x["spend"]["anthropic_usd"] for x in parts), 4), "elevenlabs_usd": round(sum(x["spend"]["elevenlabs_usd"] for x in parts), 4)}
    base["stopped"] = None
    out = OUT / f"hard-{base['run']}.json"
    out.write_text(json.dumps(base, ensure_ascii=False, indent=1))
    print(f"combined {len(parts)} files into {out.name}")
    return rescore(out, cases, places, numbers_path)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--rescore", metavar="FILE", help="score a saved out/bench/hard-<run>.json again (no network); for a fix to the scoring code only")
    ap.add_argument("--before", metavar="FILE", help="write HARD_BEFORE_PASS_N and HARD_BEFORE_PASS_PCT from the saved whole run made before the fixes (docs/verify/2026-11-27-j3-hard-run1.json); no network, no paid call")
    ap.add_argument("--combine", nargs="+", metavar="FILE", help="one scored result from several saved runs of the same code (a run that stopped at its limit, then the rest); no network")
    ap.add_argument("--url", help="the deployment to test (a preview); there is no default, so production is never hit by accident")
    ap.add_argument("--allow-production", action="store_true")
    ap.add_argument("--dry-run", action="store_true", help="no network: validate the cases, their audio and references")
    ap.add_argument("--only", help="comma-separated case ids")
    ap.add_argument("--max-anthropic-usd", type=float, default=0.60)
    ap.add_argument("--pause", type=float, default=0.3)
    ap.add_argument("--write-numbers", action="store_true")
    ap.add_argument("--numbers-path", default=str(CONTENT / "numbers.json"))
    a = ap.parse_args()

    if a.before:
        return write_before(Path(a.before), Path(a.numbers_path))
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
    if a.combine:
        return combine(a.combine, cases, places, a.numbers_path if a.write_numbers else None)
    if a.rescore:
        return rescore(Path(a.rescore), cases, places, a.numbers_path if a.write_numbers else None)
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
        if d["pin"] is None and d["report_id"] and (d["steps"].get("understand") or {}).get("kind") == "emergency":
            # B7: an emergency is officials-only, so the citizen's turn sends no `pin` event; read its pin from the officials' queue.
            try:
                q = s.get(f"{url}/api/official/queue", params={"room": rm}, timeout=20).json()
                hit = next((p for p in q.get("pins", []) if d["report_id"] in (p.get("report_ids") or [])), None)
                if hit:
                    d["pin"], d["merged"] = hit, bool((d["steps"].get("merge") or {}).get("merged_into"))
                    d["kind"] = d["kind"] or hit.get("kind")
            except Exception as e:  # noqa: BLE001
                print(f"{cid}: could not read the emergency pin from the queue ({e})", file=sys.stderr)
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
    out_cases, cats, checks, numbers, passed, scored = assemble(run_cases, digests, skipped, ctx, {cid: r["text_sent"] for cid, r in results.items()}, now.strftime("%-d %b %Y"))
    sort, place, pub, merge, ask = (checks[k] for k in ("sort", "place", "publish", "merge", "ask_pin"))
    detail = {"run": run, "url": url, "room": room, "room_stale": room_stale, "seconds": round(time.time() - t_start, 1), "stopped": stopped,
              "stale_pin": ({k: v for k, v in stale.items() if k != "place"} | {"place_id": stale["place"]["id"]}) if stale else None,
              "spend": {"anthropic_usd": round(a1["total_usd"] - a0["total_usd"], 4), "elevenlabs_usd": round(e1["total_usd"] - e0["total_usd"], 4),
                        "anthropic_today_usd": a1["today_usd"], "anthropic_daily_cap_usd": a1["daily_cap_usd"]},
              "numbers": numbers, "checks": checks,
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
            write_numbers(Path(a.numbers_path), numbers)
    return 0


if __name__ == "__main__":
    sys.exit(main())
