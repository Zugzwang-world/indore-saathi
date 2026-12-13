#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["requests"]
# ///
"""The cost of one query, measured with its parts (B18, "The cost measurement"): web/content/cost_split.json.

    vercel env run -e preview -- uv run scripts/bench/cost_split.py --url https://indore-saathi-git-polish-hrizzup.vercel.app
    uv run scripts/bench/cost_split.py --url URL --check     # free: parses the prices and reads both /api/health, no turn

1. Reads /api/health on the URL (each provider's total_usd) and on production (its models).
2. Sends the benchmark's 30 test notes through POST /api/turn in a fresh bench- room, exactly as scripts/bench/run.py posts
   them (multipart audio, a fresh anonymous user, voice=1, one at a time), and keeps each turn's trace.
3. Waits 10 s (a turn writes its spend at its end), then reads /api/health again.
4. Per report: claude = the anthropic delta / N; hears = the sum of every trace's transcribe.detail.seconds at the ledger's own
   Scribe price / N; speaks = the elevenlabs delta less the hearing, / N (the ledger books both voice steps under that one
   provider). The three add up to the whole delta / N. Also the median time to pin, taken as run.py takes it, and, as a check
   only, the characters spoken at the ledger's voice price.
5. Refuses ("ok": false with the reasons) when: any note failed; a cap was hit; either delta is zero; the hearing comes out
   larger than the elevenlabs delta; the URL's models differ from production's.

Prices are read from PRICES in web/server/spend.ts by parsing it, never typed here. A protected preview is reached as the smoke
reaches it: under `vercel env run`, VERCEL_OIDC_TOKEN is sent as x-vercel-trusted-oidc-idp-token to *.vercel.app hosts only.
No key is read or printed. Never writes web/content/numbers.json; the full traces go to out/bench/cost-<run>.json.
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import os
import random
import re
import statistics
import string
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[2]
CONTENT = ROOT / "web" / "content"
SPEND_TS = ROOT / "web" / "server" / "spend.ts"
OUT = ROOT / "out" / "bench"
IST = timezone(timedelta(hours=5, minutes=30))
PROD = "https://indore-saathi.vercel.app"
PAID_STEPS = ("transcribe", "understand", "reply", "voice")
# Which PRICES entry the ledger charges for a transcribe step, by the step's model (web/server/spend.ts scribeCost: Scribe v2
# runs only through fal, DECISIONS 246; Scribe v3 is the direct ElevenLabs path).
SCRIBE_PRICE_KEY = {"scribe_v2": "scribe_v2_fal", "scribe_v3": "scribe_v3"}
# Room the run needs before it starts (USD): about 0.012 a turn at Anthropic and 0.002 at the voice provider, with margin.
NEED_ROOM = {"anthropic": 0.6, "elevenlabs": 0.15}


def load_run_py():
    """scripts/bench/run.py's own digest() and secs(), so the time to pin is taken exactly as the benchmark takes it."""
    spec = importlib.util.spec_from_file_location("bench_run", ROOT / "scripts" / "bench" / "run.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)  # type: ignore[union-attr]
    return mod


def parse_prices(path: Path = SPEND_TS) -> dict[str, dict[str, float]]:
    """PRICES from web/server/spend.ts, parsed: {'scribe_v2_fal': {'per_hour': 0.48}, ...}."""
    src = path.read_text()
    m = re.search(r"export const PRICES\s*=\s*\{(.*?)\n\}\s*as const", src, re.S)
    if not m:
        raise ValueError("PRICES block not found in web/server/spend.ts")
    body = re.sub(r"/\*.*?\*/", "", m.group(1), flags=re.S)
    body = re.sub(r"//[^\n]*", "", body)
    prices: dict[str, dict[str, float]] = {}
    for name, inner in re.findall(r"['\"]?([\w-]+)['\"]?\s*:\s*\{([^}]*)\}", body):
        fields = {k: float(v) for k, v in re.findall(r"(\w+)\s*:\s*([0-9]*\.?[0-9]+)", inner)}
        if fields:
            prices[name] = fields
    if not prices:
        raise ValueError("PRICES block parsed to nothing")
    return prices


def headers_for(url: str) -> dict[str, str]:
    tok = os.environ.get("VERCEL_OIDC_TOKEN", "")
    return {"x-vercel-trusted-oidc-idp-token": tok} if tok and (urlparse(url).hostname or "").endswith(".vercel.app") else {}


def health(url: str) -> dict:
    import requests

    r = requests.get(f"{url.rstrip('/')}/api/health", headers=headers_for(url), timeout=30)
    r.raise_for_status()
    return r.json()


def totals(h: dict) -> dict[str, float]:
    return {s["provider"]: float(s.get("total_usd", 0)) for s in h.get("spend", [])}


def room_left(h: dict) -> dict[str, float]:
    out = {}
    for s in h.get("spend", []):
        left = [float(s["total_cap_usd"]) - float(s.get("total_usd", 0))] if s.get("total_cap_usd") is not None else []
        if s.get("daily_cap_usd") is not None:
            left.append(float(s["daily_cap_usd"]) - float(s.get("today_usd", 0)))
        out[s["provider"]] = min(left) if left else float("inf")
    return out


def live_turn(url: str, room: str, user: str, mp3: Path, timeout: int = 120) -> dict:
    """scripts/bench/run.py's live_turn, plus the preview's OIDC header."""
    import requests

    t0 = time.perf_counter()
    events, stamps, err = [], [], None
    try:
        with mp3.open("rb") as fh:
            r = requests.post(f"{url.rstrip('/')}/api/turn", data={"room": room, "user": user, "voice": "1"}, headers=headers_for(url),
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


def trace_of(res: dict) -> list[dict]:
    done = next((e for e in res["events"] if e.get("type") == "done"), None)
    if done and done.get("trace"):
        return done["trace"]
    return [e["step"] for e in res["events"] if e.get("type") == "step"]


def note_facts(note_id: str, res: dict, digest: dict) -> dict:
    """What one turn adds to the measurement, and whether it failed."""
    tr = trace_of(res)
    steps = {s["step"]: s for s in tr}
    problems = []
    if res["error"]:
        problems.append(res["error"])
    if not any(e.get("type") == "done" for e in res["events"]):
        problems.append("no done event")
    for e in res["events"]:
        if e.get("type") == "error":
            problems.append(f"error event: {e.get('message')}")
        if e.get("type") == "cap":
            problems.append("cap event")
    capped = any(s["step"] == "cap" for s in tr) or any(e.get("type") == "cap" for e in res["events"])
    if capped and "cap event" not in problems:
        problems.append("cap step in the trace")
    if "transcribe" not in steps:
        problems.append("no transcribe step")
    for name in PAID_STEPS:
        s = steps.get(name)
        if s is not None and not s.get("ok"):
            problems.append(f"{name} not ok: {json.dumps(s.get('detail'))[:120]}")
    t = steps.get("transcribe") or {}
    v = steps.get("voice") or {}
    return {
        "id": note_id,
        "failed": bool(problems),
        "problems": problems,
        "capped": capped,
        "stt_model": t.get("model"),
        "tts_model": v.get("model"),
        "transcribe_seconds": float((t.get("detail") or {}).get("seconds") or 0),
        "voice_chars": int((v.get("detail") or {}).get("chars") or 0),
        "steps": {s["step"]: {"ok": s.get("ok"), "ms": s.get("ms")} for s in tr},
        "pin": bool(digest.get("pin")),
        "to_pin_ms": (digest["server"].get("to_pin_ms") or digest["client"].get("to_pin_ms")) if digest.get("pin") else None,
    }


def write(path: Path, data: dict) -> None:
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--url", required=True, help="the preview to measure on (its models must equal production's)")
    ap.add_argument("--prod", default=PROD, help="production, read only for its models")
    ap.add_argument("--out", default=str(CONTENT / "cost_split.json"))
    ap.add_argument("--wait", type=float, default=10.0, help="seconds after the last note before the second health read")
    ap.add_argument("--pause", type=float, default=0.5, help="seconds between notes, as run.py")
    ap.add_argument("--check", action="store_true", help="free: parse the prices and read both healths, send no turn, write nothing")
    a = ap.parse_args()

    out_path = Path(a.out)
    now = datetime.now(IST)
    run = f"{now:%Y%m%d-%H%M}"
    room = f"bench-{run}"
    base = {"date": now.strftime("%-d %b %Y"), "measured_at": now.isoformat(timespec="seconds"), "url": a.url, "room": room,
            "source": "scripts/bench/cost_split.py (B18, The cost measurement)"}

    prices = parse_prices()
    h_prod, h0 = health(a.prod), health(a.url)
    models, prod_models = h0.get("models") or {}, h_prod.get("models") or {}
    print(f"prices parsed from web/server/spend.ts: {', '.join(prices)}")
    print(f"models  {a.url}: {models}")
    print(f"models  {a.prod}: {prod_models}")
    print(f"spend before: {totals(h0)}  room left: {room_left(h0)}  capped: {h0.get('capped')}")

    pre = []
    if models != prod_models:
        pre.append(f"the preview's models differ from production's: {models} vs {prod_models}")
    if h0.get("capped"):
        pre.append("a cap was hit before the run (the preview's /api/health says capped)")
    for p, need in NEED_ROOM.items():
        left = room_left(h0).get(p, 0.0)
        if left < need:
            pre.append(f"a cap is too near to run: {p} has {left:.4f} USD of room, the run needs about {need}")
    if a.check:
        print("check: " + ("would refuse: " + "; ".join(pre) if pre else "ready (no turn sent, nothing written)"))
        return 1 if pre else 0
    if pre:
        write(out_path, {"ok": False, "reason": pre[0], "reasons": pre, **base, "count": 0, "models": models, "prod_models": prod_models})
        print(f"REFUSED before any turn: {'; '.join(pre)}\nwrote {out_path.relative_to(ROOT)}")
        return 2

    rp = load_run_py()
    notes = json.loads((CONTENT / "test-notes" / "notes.json").read_text())
    user = "u-" + "".join(random.choices(string.ascii_lowercase + string.digits, k=10))
    t_start = time.time()
    print(f"START {datetime.now(IST):%H:%M:%S} IST: {len(notes)} notes into room {room}")
    facts, raw = [], []
    for n in notes:
        mp3 = CONTENT / "test-notes" / n["audio"]
        res = live_turn(a.url, room, user, mp3)
        f = note_facts(n["id"], res, rp.digest(res))
        facts.append(f)
        raw.append({"id": n["id"], "events": [ev for ev in res["events"] if ev.get("type") != "audio"], "stamps": [round(s) for s in res["stamps"]],
                    "audio_events": sum(1 for ev in res["events"] if ev.get("type") == "audio"), "error": res["error"]})
        print(f"{n['id']} {'FAILED ' + '; '.join(f['problems']) if f['failed'] else 'ok'}  heard {f['transcribe_seconds']} s  "
              f"spoke {f['voice_chars']} chars  to_pin {f['to_pin_ms']} ms", flush=True)
        time.sleep(a.pause)
    time.sleep(a.wait)
    h1 = health(a.url)
    print(f"STOP {datetime.now(IST):%H:%M:%S} IST ({time.time() - t_start:.0f} s)")

    b, e = totals(h0), totals(h1)
    d_anth = round(e.get("anthropic", 0) - b.get("anthropic", 0), 6)
    d_voice = round(e.get("elevenlabs", 0) - b.get("elevenlabs", 0), 6)
    n = len(facts)
    stt_models = {f["stt_model"] for f in facts if f["stt_model"]}
    tts_models = {f["tts_model"] for f in facts if f["tts_model"]}
    reasons = []
    failed = [f for f in facts if f["failed"]]
    if failed:
        reasons.append("notes failed: " + "; ".join(f"{f['id']} ({', '.join(f['problems'])})" for f in failed))
    if any(f["capped"] for f in facts) or h1.get("capped"):
        reasons.append("a cap was hit during the run")
    if d_anth <= 0:
        reasons.append(f"the anthropic delta is {d_anth} (zero or less)")
    if d_voice <= 0:
        reasons.append(f"the elevenlabs delta is {d_voice} (zero or less)")
    if len(stt_models) != 1 or next(iter(stt_models)) not in SCRIBE_PRICE_KEY:
        reasons.append(f"the transcribe model is not one the ledger prices: {sorted(stt_models)}")
    if n != len(notes):
        reasons.append(f"{n} notes measured, {len(notes)} expected")

    audio_s = round(sum(f["transcribe_seconds"] for f in facts), 1)
    scribe_key = SCRIBE_PRICE_KEY.get(next(iter(stt_models)), "") if len(stt_models) == 1 else ""
    scribe_per_hour = prices.get(scribe_key, {}).get("per_hour")
    hears_total = round(audio_s / 3600 * scribe_per_hour, 6) if scribe_per_hour else 0.0
    if scribe_key and scribe_per_hour is None:
        reasons.append(f"PRICES has no per_hour for {scribe_key}")
    if hears_total > d_voice:
        reasons.append(f"the hearing ({hears_total} USD) is larger than the elevenlabs delta ({d_voice} USD)")
    tts_key = next(iter(tts_models)) if len(tts_models) == 1 else ""
    tts_per_1k = prices.get(tts_key, {}).get("per_1k_chars")
    chars = sum(f["voice_chars"] for f in facts)
    speaks_by_chars = round(chars / 1000 * tts_per_1k, 6) if tts_per_1k else None

    pin_ms = [f["to_pin_ms"] for f in facts if f["to_pin_ms"]]
    detail = {"run": run, **base, "count": n, "spend_before": h0.get("spend"), "spend_after": h1.get("spend"), "notes": facts, "raw": raw}
    OUT.mkdir(parents=True, exist_ok=True)
    detail_path = OUT / f"cost-{run}.json"
    write(detail_path, detail)

    measured = {
        "count": n,
        "models": models,
        "prod_models": prod_models,
        "prices": {"source": "PRICES in web/server/spend.ts, parsed", "scribe": {"key": scribe_key, "per_hour": scribe_per_hour},
                   "voice": {"key": tts_key, "per_1k_chars": tts_per_1k}},
        "spend_before_usd": b,
        "spend_after_usd": e,
        "delta_usd": {"anthropic": d_anth, "elevenlabs": d_voice, "total": round(d_anth + d_voice, 6)},
        "hearing": {"audio_seconds": audio_s, "usd": hears_total},
        "time_to_pin": {"median_ms": round(statistics.median(pin_ms)) if pin_ms else None, "median_s": rp.secs(pin_ms, "median"),
                        "pins": len(pin_ms), "how": "server to_pin_ms, else the client's, over the notes that made a pin (scripts/bench/run.py)"},
        "check_only": {"voice_chars": chars, "speaks_by_chars_usd_per_report": round(speaks_by_chars / n, 6) if speaks_by_chars is not None and n else None},
        "detail": str(detail_path.relative_to(ROOT)),
    }
    if reasons:
        write(out_path, {"ok": False, "reason": reasons[0], "reasons": reasons, **base, **measured})
        print("REFUSED: " + "; ".join(reasons))
        print(f"wrote {out_path.relative_to(ROOT)} (ok false) and {detail_path.relative_to(ROOT)}")
        return 2

    per = {"claude": round(d_anth / n, 6), "hears": round(hears_total / n, 6), "speaks": round((d_voice - hears_total) / n, 6),
           "total": round((d_anth + d_voice) / n, 6)}
    write(out_path, {"ok": True, **base, "per_report_usd": per,
                     "parts": {"claude": "Understands and replies: the anthropic delta / count",
                               "hears": "Hears: the transcribe seconds at the ledger's Scribe price / count",
                               "speaks": "Speaks: the elevenlabs delta less the hearing / count"}, **measured})
    print(f"per report USD: claude {per['claude']}  hears {per['hears']}  speaks {per['speaks']}  total {per['total']}")
    print(f"median time to pin {measured['time_to_pin']['median_s']} s over {len(pin_ms)} pins; check: speaks by chars {measured['check_only']['speaks_by_chars_usd_per_report']} USD a report")
    print(f"wrote {out_path.relative_to(ROOT)} and {detail_path.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
