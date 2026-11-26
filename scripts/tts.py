#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""ElevenLabs text-to-speech with a spend ledger and a hard stop. Server-side only.

    uv run scripts/tts.py say "Kit smoke test." --out out/tts/line.mp3
    uv run scripts/tts.py say --file line.txt --out inbox/VO_S1.mp3 --model eleven_multilingual_v2 --voice VOICE_ID
    uv run scripts/tts.py models      # models that can do text to speech, with limits (needs the key; free)
    uv run scripts/tts.py voices      # premade voices (needs the key; free)
    uv run scripts/tts.py usage       # characters used of the plan's limit (needs the key; free)
    uv run scripts/tts.py ledger

From other scripts:  from tts import speak, ledger_total

Rules (same shape as the fal module):
  * Every call appends one JSON line to <repo>/out/spend/elevenlabs.jsonl (ts, model, est_usd, ok, note, chars, voice_id,
    credits when the response says). <repo> is $KIT_REPO, else the main checkout of the current git repo, else the cwd.
  * A call that would take the running total past the cap is refused before anything is sent (exit 3, no ledger line).
    Cap: $KIT_ELEVENLABS_CAP_USD, else 3. The estimate is characters/1000 x the API list price below, or --est-usd.
    On the Free plan there is no USD charge at all: the real limit is the monthly character pool (`usage` shows it).
  * The key (ELEVENLABS_API_KEY) comes from the environment, then <repo>/.env, then ~/.config/kit/keys.env. Never printed.
  * The model id is checked at use time against GET /v1/models (must exist and support text to speech), and the text
    must fit that model's maximum_text_length_per_request. Default model: eleven_flash_v2_5 (cheapest, not deprecated).
  * Default voice: $ELEVENLABS_VOICE_ID, else the first premade voice (Free plan cannot use Voice Library voices by API).
Verified 26 Nov 2026 from elevenlabs.io/docs: POST /v1/text-to-speech/{voice_id} (header xi-api-key, body text and
model_id, query output_format default mp3_44100_128), GET /v1/models, GET /v2/voices, GET /v1/user/subscription;
prices from elevenlabs.io/pricing/api (USD per 1K characters: Flash/Turbo v2.5 0.04, Multilingual v2, v3, v4 0.08);
Free includes 10,000 characters on v4, v3 and Multilingual v2 and 20,000 on Turbo-class models (same page).
Unverified: credits per character per model (the page does not say; `models` prints each model's character_cost_multiplier).
"""

from __future__ import annotations

import argparse
import fcntl
import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import UTC, datetime
from pathlib import Path

API = os.environ.get("KIT_ELEVENLABS_BASE", "https://api.elevenlabs.io")  # the override exists only to test against a local fake server
DEFAULT_CAP_USD = 3.0
DEFAULT_MODEL = "eleven_flash_v2_5"
UA = "kit-tts/1"
# USD per 1,000 characters, API list price (elevenlabs.io/pricing/api, 26 Nov 2026). Unknown models use the higher rate.
PRICE_PER_1K = {"eleven_flash_v2_5": 0.04, "eleven_flash_v2": 0.04, "eleven_turbo_v2_5": 0.04, "eleven_turbo_v2": 0.04}
PRICE_DEFAULT_PER_1K = 0.08


class Stop(SystemExit):
    def __init__(self, code: int, msg: str):
        super().__init__(msg)
        self.code = code


def repo_root() -> Path:
    if os.environ.get("KIT_REPO"):
        return Path(os.environ["KIT_REPO"]).resolve()
    try:
        common = subprocess.run(["git", "rev-parse", "--path-format=absolute", "--git-common-dir"],
                                capture_output=True, text=True, check=True).stdout.strip()
        return Path(common).parent
    except Exception:
        return Path.cwd()


def ledger_path() -> Path:
    return repo_root() / "out" / "spend" / "elevenlabs.jsonl"


def cap_usd() -> float:
    return float(os.environ.get("KIT_ELEVENLABS_CAP_USD") or DEFAULT_CAP_USD)


def _read_env_file(path: Path, name: str) -> str | None:
    if not path.is_file():
        return None
    for line in path.read_text().splitlines():
        m = re.match(rf"^(?:export\s+)?{re.escape(name)}=(.*)$", line.strip())
        if m:
            return m.group(1).strip().strip("'\"") or None
    return None


def api_key() -> str:
    name = "ELEVENLABS_API_KEY"
    key = os.environ.get(name) or _read_env_file(repo_root() / ".env", name)
    key = key or _read_env_file(Path(os.environ.get("KIT_KEYS_FILE") or Path.home() / ".config/kit/keys.env"), name)
    if not key:
        raise Stop(4, "ELEVENLABS_API_KEY missing: the founder runs `machine/key-add ELEVENLABS_API_KEY` (or `machine/key-import FILE`)")
    return key


def ledger_total() -> float:
    total, p = 0.0, ledger_path()
    if p.is_file():
        for line in p.read_text().splitlines():
            try:
                row = json.loads(line)
            except ValueError:
                continue
            total += float(row.get("actual_usd", row.get("est_usd", 0)) or 0)
    return round(total, 5)


def _record(row: dict) -> None:
    row = {"ts": datetime.now(UTC).isoformat(timespec="seconds"), **row}
    p = ledger_path()
    p.parent.mkdir(parents=True, exist_ok=True)
    with open(p, "a") as f:
        fcntl.flock(f, fcntl.LOCK_EX)
        f.write(json.dumps(row) + "\n")


def _request(method: str, path: str, body: dict | None = None, timeout: int = 60):
    req = urllib.request.Request(API + path, method=method, headers={
        "xi-api-key": api_key(), "User-Agent": UA, "Accept": "application/json, audio/mpeg",
        **({"Content-Type": "application/json"} if body is not None else {})})  # fmt: skip
    data = json.dumps(body).encode() if body is not None else None
    return urllib.request.urlopen(req, data=data, timeout=timeout)


def _json(method: str, path: str, **kw) -> dict:
    try:
        with _request(method, path, **kw) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"elevenlabs {path} HTTP {e.code}: {e.read().decode(errors='replace')[:300]}") from None


def estimate_usd(model: str, chars: int) -> float:
    return chars / 1000 * PRICE_PER_1K.get(model, PRICE_DEFAULT_PER_1K)


def tts_models() -> list[dict]:
    return [m for m in _json("GET", "/v1/models") if m.get("can_do_text_to_speech")]


# A restricted key may lack models_read or voices_read. Text to speech is the only permission the kit needs,
# so a missing read permission skips that check (the TTS call itself rejects a bad model id).
QUICKSTART_VOICE = "JBFqnCBsd6RMkjVDRZzb"  # premade voice used in elevenlabs.io/docs/eleven-api/quickstart (26 Nov 2026)


def _no_permission(e: Exception) -> bool:
    return "missing_permissions" in str(e) or "missing the permission" in str(e)


def check_model(model: str, chars: int) -> dict:
    try:
        models = tts_models()
    except RuntimeError as e:
        if not _no_permission(e):
            raise
        print(f"tts: model check skipped (the key has no models_read permission); using {model}", file=sys.stderr)
        return {}
    ms = {m["model_id"]: m for m in models}
    if model not in ms:
        raise Stop(5, f"{model} is not a text-to-speech model on ElevenLabs now; available: {', '.join(sorted(ms))}")
    limit = ms[model].get("maximum_text_length_per_request")
    if limit and chars > limit:
        raise Stop(2, f"{chars} characters is over {model}'s limit of {limit} per request: split the text")
    return ms[model]


def default_voice() -> str:
    if os.environ.get("ELEVENLABS_VOICE_ID"):
        return os.environ["ELEVENLABS_VOICE_ID"]
    try:
        voices = _json("GET", "/v2/voices?category=premade&page_size=5").get("voices", [])
    except RuntimeError as e:
        if not _no_permission(e):
            raise
        print("tts: voice list skipped (the key has no voices_read permission); using the quickstart voice", file=sys.stderr)
        return QUICKSTART_VOICE
    if not voices:
        raise Stop(5, "no premade voices listed: set ELEVENLABS_VOICE_ID or pass --voice")
    return voices[0]["voice_id"]


def speak(text: str, out: Path, model: str = DEFAULT_MODEL, voice: str | None = None, est_usd: float | None = None,
          note: str = "", output_format: str = "mp3_44100_128", timeout: int = 120) -> Path:
    """Text to an audio file. Refuses past the cap before anything is sent; records the call."""
    chars = len(text)
    est = estimate_usd(model, chars) if est_usd is None else est_usd
    cap, total = cap_usd(), ledger_total()
    if total + est > cap:
        raise Stop(3, f"elevenlabs hard stop: ledger {total:.5f} + this call {est:.5f} would pass the cap {cap:g} USD "
                      "(raise KIT_ELEVENLABS_CAP_USD on purpose, never to get past a surprise)")  # fmt: skip
    api_key()
    check_model(model, chars)
    voice = voice or default_voice()
    path = f"/v1/text-to-speech/{urllib.parse.quote(voice)}?output_format={urllib.parse.quote(output_format)}"
    try:
        with _request("POST", path, {"text": text, "model_id": model}, timeout=timeout) as r:
            audio = r.read()
            credits = r.headers.get("character-cost")  # undocumented: recorded when present
    except urllib.error.HTTPError as e:  # a rejected request is not billed
        _record({"model": model, "est_usd": 0.0, "ok": False, "note": f"{note} HTTP {e.code}", "chars": chars, "voice_id": voice})
        raise RuntimeError(f"elevenlabs HTTP {e.code}: {e.read().decode(errors='replace')[:300]}") from None
    except Exception as e:  # timeouts and the like: count it as spent, to stay safe
        _record({"model": model, "est_usd": round(est, 5), "ok": True, "note": f"{note} ERR {type(e).__name__}", "chars": chars, "voice_id": voice})
        raise RuntimeError(f"elevenlabs {type(e).__name__}: {e}") from None
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_bytes(audio)
    _record({"model": model, "est_usd": round(est, 5), "ok": True, "note": note, "chars": chars, "voice_id": voice,
             **({"credits": credits} if credits else {})})  # fmt: skip
    return out


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("say")
    s.add_argument("text", nargs="?")
    s.add_argument("--file", help="read the text from a file")
    s.add_argument("--out", required=True)
    s.add_argument("--model", default=os.environ.get("ELEVENLABS_MODEL", DEFAULT_MODEL))
    s.add_argument("--voice")
    s.add_argument("--est-usd", type=float, help="override the estimate (default: characters x the list price)")
    s.add_argument("--note", default="")
    s.add_argument("--format", default="mp3_44100_128", help="output_format; 192 kbps MP3 and 44.1 kHz PCM need a higher plan")
    for name in ("models", "voices", "usage", "ledger"):
        sub.add_parser(name)
    a = ap.parse_args()
    try:
        if a.cmd == "say":
            text = Path(a.file).read_text().strip() if a.file else (a.text or "")
            if not text:
                raise Stop(2, "no text: pass it as an argument or with --file")
            est = a.est_usd if a.est_usd is not None else estimate_usd(a.model, len(text))
            print(f"{len(text)} characters on {a.model}: estimate {est:.5f} USD; ledger {ledger_total():.5f} of cap {cap_usd():g} USD")
            out = speak(text, Path(a.out), a.model, a.voice, a.est_usd, a.note, a.format)
            print(f"saved {out} ({out.stat().st_size} bytes); ledger now {ledger_total():.5f} of cap {cap_usd():g} USD")
        elif a.cmd == "models":
            for m in tts_models():
                r = m.get("model_rates") or {}
                print(f"{m['model_id']}: max {m.get('maximum_text_length_per_request')} chars, credit multiplier {r.get('character_cost_multiplier')}")
        elif a.cmd == "voices":
            for v in _json("GET", "/v2/voices?category=premade&page_size=20").get("voices", []):
                print(f"{v['voice_id']}  {v['name']}")
        elif a.cmd == "usage":
            j = _json("GET", "/v1/user/subscription")
            print(f"{j.get('character_count')} of {j.get('character_limit')} characters used, tier {j.get('tier')}, "
                  f"resets at unix {j.get('next_character_count_reset_unix')}")  # fmt: skip
        else:
            print(f"{ledger_total():.5f} USD of cap {cap_usd():g} USD in {ledger_path()}")
    except Stop as e:
        print(f"tts: {e}", file=sys.stderr)
        sys.exit(e.code)
    except RuntimeError as e:
        print(f"tts: {e}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
