#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12"
# dependencies = ["pyyaml>=6", "pillow>=10"]
# ///
"""Make the demo video's narration: one ElevenLabs file per voice-over shot, through the spend ledger.

    uv run scripts/video/make_vo.py                 # every voice-over shot whose numbers are all known
    uv run scripts/video/make_vo.py --only S6,C1    # just these shots
    uv run scripts/video/make_vo.py --dry-run       # print each line, its characters and the estimate; call nothing

The lines are the `say` of docs/video/edit.yaml with every {{KEY}} filled from web/content/numbers.json (then docs/deck/facts.json),
exactly the words the captions show. A shot whose line still has an unfilled {{KEY}} is skipped and listed. The voice is Saathi's
(Sarah, EXAVITQu4vr4xnSDxMaL, web/content/voice.json) on eleven_v4. Each call goes through scripts/tts.py, so it lands in
out/spend/elevenlabs.jsonl and is refused past that ledger's cap; on top of that this script keeps its own budget (default 0.50 USD
for the whole narration: what the manifest says was already made plus what this run would add). A line already made with the same
words, voice and model is not made again (out/video/vo/manifest.json), so rerunning costs nothing until a line changes.

Output: out/video/vo/VO_<shot>.mp3, which scripts/video/video_kit.py picks up for that shot (read together with inbox/).
"""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(HERE.parent))

import tts  # noqa: E402  (scripts/tts.py)
import video_kit as vk  # noqa: E402

VOICE = "EXAVITQu4vr4xnSDxMaL"
MODEL = "eleven_v4"


def narrator_voice(path: Path) -> tuple[str, str]:
    """B11: the narrator's voice (`narrator_voice_id` in web/content/voice.json) when the lead has chosen one, else Saathi's."""
    try:
        v = json.loads(path.read_text())
    except Exception:
        return VOICE, "Sarah (default)"
    if v.get("narrator_voice_id"):
        return v["narrator_voice_id"], v.get("narrator_voice_name", v["narrator_voice_id"])
    return v.get("voice_id", VOICE), v.get("voice_name", "Saathi's voice")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--root", default=str(HERE.parents[1]))
    ap.add_argument("--edit")
    ap.add_argument("--numbers", action="append")
    ap.add_argument("--out", help="default out/video/vo")
    ap.add_argument("--voice", help="a voice id (default: the narrator in --voice-json, else Saathi's)")
    ap.add_argument("--voice-json", help="default ROOT/web/content/voice.json")
    ap.add_argument("--model", default=MODEL)
    ap.add_argument("--budget", type=float, default=0.50, help="USD for the whole narration (default 0.50)")
    ap.add_argument("--only", help="comma-separated shot ids")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()

    root = Path(a.root).resolve()
    if not a.voice:
        a.voice, name = narrator_voice(Path(a.voice_json) if a.voice_json else root / "web/content/voice.json")
        print(f"make_vo: voice {name}")
    vk.Ctx.root = root
    vk.Ctx.edit = Path(a.edit) if a.edit else root / "docs/video/edit.yaml"
    vk.Ctx.numbers = [Path(n) for n in a.numbers] if a.numbers else [root / "web/content/numbers.json", root / "docs/deck/facts.json"]
    shots = vk.load()
    out = Path(a.out) if a.out else root / "out/video/vo"
    out.mkdir(parents=True, exist_ok=True)
    manifest_path = out / "manifest.json"
    manifest = json.loads(manifest_path.read_text()) if manifest_path.is_file() else {}
    only = set(a.only.split(",")) if a.only else None

    spent = sum(float(m.get("est_usd", 0)) for m in manifest.values())
    todo, skipped = [], []
    for s in shots:
        if s["kind"] not in vk.VO_KINDS or not s.get("say") or (only and s["id"] not in only):
            continue
        left = vk.placeholders_in(s["say"])
        if left:
            skipped.append(f"{s['id']} (no value yet for {', '.join(left)})")
            continue
        key = hashlib.sha256(f"{a.model}|{a.voice}|{s['say']}".encode()).hexdigest()[:16]
        f = out / f"VO_{s['id']}.mp3"
        if f.is_file() and manifest.get(s["id"], {}).get("key") == key:
            print(f"{s['id']}: already made ({len(s['say'])} characters), unchanged")
            continue
        todo.append((s, key, f))

    add = sum(tts.estimate_usd(a.model, len(s["say"])) for s, _, _ in todo)
    print(f"make_vo: {len(todo)} line(s) to make, {sum(len(s['say']) for s, _, _ in todo)} characters, estimate {add:.4f} USD; "
          f"already in the manifest {spent:.4f} of a {a.budget:.2f} USD budget; ledger {tts.ledger_total():.4f} of {tts.cap_usd():g}")
    for s in skipped:
        print(f"make_vo: skipped {s}")
    if spent + add > a.budget:
        sys.exit(f"make_vo: {spent:.4f} + {add:.4f} would pass the {a.budget:.2f} USD budget; nothing made")
    for s, key, f in todo:
        if a.dry_run:
            print(f"  {s['id']} ({len(s['say'])} chars): {s['say']}")
            continue
        est = tts.estimate_usd(a.model, len(s["say"]))
        tts.speak(s["say"], f, a.model, a.voice, note=f"video vo {s['id']}")
        manifest[s["id"]] = {"key": key, "chars": len(s["say"]), "est_usd": round(est, 5), "text": s["say"]}
        manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=1))
        print(f"  {s['id']}: {f} ({f.stat().st_size} bytes)")
    if not a.dry_run:
        print(f"make_vo: narration so far {sum(float(m['est_usd']) for m in manifest.values()):.4f} USD of {a.budget:.2f}")


if __name__ == "__main__":
    main()
