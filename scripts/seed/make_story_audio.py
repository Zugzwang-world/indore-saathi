#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["requests"]
# ///
"""Make the story site's voice files once (B8 DATA lane): the stall owner's lines, the three Watch notes, Rajwada's story.
B9 adds the dark-lane report's three notes (web/content/story/darklane.json) and the owner's offer lines re-recorded without points
(`--force --only owner-offer,owner-offer-en` overwrites the two old files).

    uv run scripts/seed/make_story_audio.py --dry-run      # list the files, the characters and the estimate; spends nothing
    uv run scripts/seed/make_story_audio.py                # makes the files that do not exist yet
    uv run scripts/seed/make_story_audio.py --only watch-hi,owner-greet --force
    uv run scripts/seed/make_story_audio.py --verify       # also transcribes each file back with scribe_v3 (cents, off the ledger)

Output: web/public/audio/story/ (owner-<line id>.mp3, watch-hi|en|hinglish.mp3, rajwada-story-en|hi.mp3), in the fillers' format
(eleven_v4, mp3_44100_64). Texts come from web/content/story/stall.json (lines), web/content/story/watch.json and web/content/places.json
(story_en and story_hi of `rajwada`, read verbatim). Every call goes through scripts/tts.py `speak` (the spend ledger
out/spend/elevenlabs.jsonl, hard stop at the cap) and this script adds its own lane cap of 0.25 USD for one run.

Voices (ElevenLabs premade, all synthetic; none is a real person): the stall owner is Brian; the three Watch notes are three
different citizens (Jessica for Hindi, Chris for English, Eric for Hinglish, the voices the test notes already use); Rajwada's
story is Saathi's own voice (web/content/voice.json). The key is read by tts.py and never printed.
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))
import tts  # noqa: E402

CONTENT = ROOT / "web" / "content"
OUT = ROOT / "web" / "public" / "audio" / "story"
VOICE = json.loads((CONTENT / "voice.json").read_text())
LANE_CAP_USD = 0.25
OWNER_VOICE = "nPczCjzI2devNBz1zQrb"  # Brian, premade: deep, resonant, comforting
WATCH_VOICE = {
    "hi": "cgSgspJ2msm6clMCkdW9",  # Jessica
    "en": "iP95p4xoKVk53GoZ742B",  # Chris
    "hinglish": "cjVigY5qzO86Huf0OWal",  # Eric
}
DARK_VOICE = {  # B9: the dark-lane reporter, three different premade voices (synthetic; none is a real person)
    "en": "hpp4J3VqNfWAUOO0d1Us",  # Bella
    "hinglish": "cgSgspJ2msm6clMCkdW9",  # Jessica
    "hi": "pFZP5JQG7iQjIQuC4Bku",  # Lily
}


def rows() -> list[tuple[str, str, str, str]]:
    """(file stem, text, voice id, note)"""
    out: list[tuple[str, str, str, str]] = []
    stall = json.loads((CONTENT / "story" / "stall.json").read_text())
    for line in stall["lines"]:
        out.append((f"owner-{line['id']}", line["text"], OWNER_VOICE, f"story owner {line['id']}"))
    dark = CONTENT / "story" / "darklane.json"
    if dark.is_file():
        for note in json.loads(dark.read_text())["notes"]:
            out.append((Path(note["audio"]).stem, note["text"], DARK_VOICE[note["lang"]], f"story dark lane {note['id']}"))
    for note in json.loads((CONTENT / "story" / "watch.json").read_text()):
        stem = Path(note["audio"]).stem
        out.append((stem, note["text"], WATCH_VOICE[note["lang"]], f"story watch {note['id']}"))
    rajwada = next(p for p in json.loads((CONTENT / "places.json").read_text()) if p["id"] == "rajwada")
    out.append(("rajwada-story-en", rajwada["story_en"], VOICE["voice_id"], "story rajwada en"))
    out.append(("rajwada-story-hi", rajwada["story_hi"], VOICE["voice_id"], "story rajwada hi"))
    return out


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--only", help="comma-separated file stems")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--verify", action="store_true")
    a = ap.parse_args()
    only = set(a.only.split(",")) if a.only else None
    todo = [r for r in rows() if (not only or r[0] in only) and (a.force or not (OUT / f"{r[0]}.mp3").exists())]
    chars = sum(len(r[1]) for r in rows() if r in todo)
    est = tts.estimate_usd(VOICE["model_premade"], chars)
    print(f"{len(todo)} files to make, {chars} characters, estimate {est:.4f} USD on {VOICE['model_premade']} "
          f"(lane cap {LANE_CAP_USD} USD; ledger {tts.ledger_total():.4f} of {tts.cap_usd():g})")
    for stem, text, _voice, _note in todo:
        print(f"  {stem}.mp3  {len(text)} chars  {text[:70]}")
    if est > LANE_CAP_USD:
        sys.exit(f"refused: the estimate {est:.4f} is over this lane's cap of {LANE_CAP_USD} USD")
    if a.dry_run:
        return
    for stem, text, voice, note in todo:
        path = OUT / f"{stem}.mp3"
        tts.speak(text, path, VOICE["model_premade"], voice, note=note, output_format=VOICE["output_format"])
        line = f"{stem}: made {path.name} ({path.stat().st_size} bytes)"
        if a.verify:
            sys.path.insert(0, str(ROOT / "scripts" / "seed"))
            import make_audio  # noqa: E402

            lang, heard = make_audio.transcribe(path)
            line += f" | {make_audio.ratio(text, heard):.2f} {lang} | {heard}"
        print(line, flush=True)
    print(f"ledger: {tts.ledger_total():.4f} USD of cap {tts.cap_usd():g}")


if __name__ == "__main__":
    main()
