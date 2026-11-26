#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["requests"]
# ///
"""Make the Data lane's audio with ElevenLabs eleven_v4: the 8 fillers and the 30 test notes.

    uv run scripts/seed/make_audio.py fillers            # web/public/audio/fillers/<id>.mp3 from web/content/fillers.json
    uv run scripts/seed/make_audio.py notes              # web/content/test-notes/audio/<id>.mp3 from notes.json
    uv run scripts/seed/make_audio.py notes --verify     # also transcribe each file back with scribe_v3 and report the match
    uv run scripts/seed/make_audio.py notes --only n01,n02 --force

Every call goes through scripts/tts.py `speak` (spend ledger out/spend/elevenlabs.jsonl, hard stop at the cap). Existing files
are kept unless --force. Fillers use the voice in web/content/voice.json; test notes use the per-note "voice" key of notes.json
(a premade voice id, so the notes sound like different citizens) and fall back to the same voice. The key is read by tts.py and
never printed. --verify spends a little Scribe time (0.20 USD an hour of audio, so cents) and is not on the ledger.
"""
from __future__ import annotations

import argparse
import difflib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))
import requests  # noqa: E402
import tts  # noqa: E402

CONTENT = ROOT / "web" / "content"
VOICE = json.loads((CONTENT / "voice.json").read_text())


def transcribe(path: Path) -> tuple[str, str]:
    with open(path, "rb") as fh:
        r = requests.post("https://api.elevenlabs.io/v1/speech-to-text", headers={"xi-api-key": tts.api_key()},
                          data={"model_id": "scribe_v3"}, files={"file": (path.name, fh, "audio/mpeg")}, timeout=120)
    r.raise_for_status()
    j = r.json()
    return j.get("language_code", "?"), j.get("text", "")


def ratio(a: str, b: str) -> float:
    clean = lambda s: " ".join(re.sub(r"[^\w\s]", " ", s.lower()).split())  # noqa: E731
    return difflib.SequenceMatcher(None, clean(a), clean(b)).ratio()


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("what", choices=["fillers", "notes"])
    ap.add_argument("--only", help="comma-separated ids")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--verify", action="store_true")
    a = ap.parse_args()
    only = set(a.only.split(",")) if a.only else None
    if a.what == "fillers":
        rows = [(r["id"], r["text"], ROOT / "web" / "public" / r["src"].lstrip("/"), VOICE["voice_id"]) for r in json.loads((CONTENT / "fillers.json").read_text())]
    else:
        base = CONTENT / "test-notes"
        rows = [(r["id"], r["text"], base / r["audio"], r.get("voice") or VOICE["voice_id"]) for r in json.loads((base / "notes.json").read_text())]
    for id_, text, out, voice in rows:
        if only and id_ not in only:
            continue
        if out.exists() and not a.force:
            made = "kept"
        else:
            tts.speak(text, out, VOICE["model_premade"], voice, note=f"{a.what} {id_}", output_format=VOICE["output_format"])
            made = "made"
        line = f"{id_}: {made} {out.name} ({out.stat().st_size} bytes)"
        if a.verify:
            lang, heard = transcribe(out)
            line += f" | {ratio(text, heard):.2f} {lang} | {heard}"
        print(line, flush=True)
    print(f"ledger: {tts.ledger_total():.4f} USD of cap {tts.cap_usd():g}")


if __name__ == "__main__":
    main()
