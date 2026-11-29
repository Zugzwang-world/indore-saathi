#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow>=10"]
# ///
"""Adds the story's crew pair to web/content/crew-samples.json as `by_place["rajwada-stalls"]` (B8 DATA lane).

    uv run scripts/seed/story_crew_samples.py            # writes the file; the existing keys are left exactly as they are

The server reads these data URLs (the crew turn picks the task's place pair when there is one, else the existing pair). Each
is the 1024 px JPEG of web/public/samples/story-crew-cleared.jpg and story-crew-overflowing.jpg, at most 220 KB, no metadata.
Makes no network call.
"""
from __future__ import annotations

import base64
import io
import json
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[2]
FILE = ROOT / "web" / "content" / "crew-samples.json"
SAMPLES = ROOT / "web" / "public" / "samples"
PLACE = "rajwada-stalls"


def data_url(path: Path, max_px: int = 1024, max_kb: int = 220) -> str:
    im = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    if max(im.size) > max_px:
        s = max_px / max(im.size)
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    for q in range(88, 39, -3):
        buf = io.BytesIO()
        im.save(buf, "JPEG", quality=q, optimize=True, progressive=True)
        if buf.tell() <= max_kb * 1024:
            return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()
    raise SystemExit(f"{path} does not fit {max_kb} KB at 1024 px")


def main() -> None:
    text = FILE.read_text()
    d = json.loads(text)
    assert json.dumps(d, ensure_ascii=False) == text.rstrip("\n"), "the file's format is not the compact one this script rewrites"
    d["by_place"] = {
        PLACE: {
            "cleared": data_url(SAMPLES / "story-crew-cleared.jpg"),
            "overflowing": data_url(SAMPLES / "story-crew-overflowing.jpg"),
        }
    }
    d["_note_by_place"] = (
        "B8: by_place[place_id] = the crew pair for the story's place: cleared = web/public/samples/story-crew-cleared.jpg, "
        "overflowing = web/public/samples/story-crew-overflowing.jpg (AI-generated sample photos, fal FLUX.3 Klein, 29 Nov 2026), "
        "both at 1024 px. Labelled sample photo where shown."
    )
    FILE.write_text(json.dumps(d, ensure_ascii=False) + ("\n" if text.endswith("\n") else ""))
    print(f"{FILE.relative_to(ROOT)}: {len(text)} -> {FILE.stat().st_size} bytes; keys {list(d)}")


if __name__ == "__main__":
    main()
