#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow>=10"]
# ///
"""Makes chapter 5's flow sample photos (B9 DATA lane): the lit and unlit lamp, water logging cleared, a pothole filled.

    uv run scripts/seed/flow_samples.py list                      # the images, their prompts and what is already made
    KIT_FAL_CAP_USD=24 uv run scripts/seed/flow_samples.py gen lamp-off [--seed 7]    # one fal call (the spend ledger of scripts/fal_call.py)
    KIT_FAL_CAP_USD=24 uv run scripts/seed/flow_samples.py gen lamp-lit --seed 3      # an edit of the chosen lamp-off
    uv run scripts/seed/flow_samples.py build                     # raw -> web/public/samples/flows/*.jpg (640 px, quality 70) and crew-samples.json `by_flow`

Models: blackforestlabs/flux-3/klein/text-to-image and .../edit-image (FLUX.3 Klein, fal.ai), 0.009 USD per megapixel (fal pricing
API, 30 Nov 2026). Raw output goes to out/fal/b9-data/<name>.<seed>.jpg (gitignored); `choose NAME SEED` records which take is used
(out/fal/b9-data/chosen.json), so `build` is repeatable. No people, no text, no brands in any prompt. Every photo is an AI-generated
"sample photo", labelled so wherever it is shown. The generation spends fal's ledger; `build` makes no network call.
"""
from __future__ import annotations

import argparse
import base64
import io
import json
import sys
import urllib.parse
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))
RAW = ROOT / "out" / "fal" / "b9-data"
CHOSEN = RAW / "chosen.json"
SAMPLES = ROOT / "web" / "public" / "samples"
FLOWS_DIR = SAMPLES / "flows"
CREW = ROOT / "web" / "content" / "crew-samples.json"
T2I = "blackforestlabs/flux-3/klein/text-to-image"
EDIT = "blackforestlabs/flux-3/klein/edit-image"
SIZE = {"width": 1024, "height": 768}
NO_PEOPLE = (
    "Nobody is in the picture: no people, no figures, no faces, no shadows of people, no vehicles with drivers. "
    "Every surface is blank and unmarked: no signboards, no banners, no text, no letters, no numbers, no logos, no brand names, no posters."
)
KEEP = "Keep everything else exactly as it is: the same place, camera angle, framing, buildings, walls and lighting conditions. Photo-real documentary phone photograph. No people, no text, no logos."

# name -> (mode, base image name for edits, prompt)
SPECS: dict[str, tuple[str, str | None, str]] = {
    "lamp-off": (
        "t2i", None,
        "A candid smartphone photograph taken in the dead of night in a narrow paved lane between old plain plastered stone houses in the old city "
        "of an Indian town. One plain black metal streetlight pole with a lamp head stands at the side of the lane, and its lamp is switched OFF: "
        "the lamp head is dark glass with no glow at all. The whole scene is very dark and underexposed, deep shadows, nearly black, with only a faint "
        "cool blue-grey light from the night sky that lets you just make out the pole, the dark lamp head, the closed wooden shutters and the paving. "
        "No warm light anywhere, no glowing windows. " + NO_PEOPLE + " Handheld phone camera look, noisy, natural night colours, documentary and unposed.",
    ),
    "lamp-lit": (
        "edit", "lamp-off",
        "Edit this photograph: the streetlight on the pole is now switched ON and glowing with a bright warm yellow-white light, clearly lit, "
        "casting a warm pool of light over the paving, the walls and the shutters of the lane around it, while the sky stays dark night. " + KEEP,
    ),
    "water-before": (
        "t2i", None,
        "A candid smartphone photograph in daylight, taken from standing height looking down a quiet street after heavy monsoon rain: a wide pool of muddy "
        "brown standing water covers the road, and the roadside drain grating beside it is blocked with silt, plastic bags and leaves so the water cannot "
        "drain away. On both sides are plain blank plastered walls and closed grey roller shutters, and the street beyond the pool is completely empty and "
        "deserted. " + NO_PEOPLE + " Handheld phone camera look, natural colours, overcast light, documentary and unposed.",
    ),
    "water-after": (
        "edit", "water-before",
        "Edit this photograph: show the same street after the water crew has cleared the drain, some hours later. There is no water on the road at all: "
        "the whole road surface is dry, plain grey, with no puddle, no mud and no standing water anywhere, and the roadside drain grating is open and clean, "
        "free of silt, plastic and leaves. The light is brighter, with no rain. " + KEEP,
    ),
    "pothole-before": (
        "t2i", None,
        "A candid smartphone photograph in daylight, taken from standing height and angled slightly downward, of one large deep pothole in the middle of a "
        "grey asphalt road in an Indian town, its edges broken and crumbled, loose stones and a little muddy water inside it. The road beyond it is empty "
        "and the background is plain blank plastered walls, out of focus, with nothing on them. " + NO_PEOPLE + " Handheld phone camera look, natural colours, bright daylight, documentary and unposed.",
    ),
    "pothole-after": (
        "edit", "pothole-before",
        "Edit this photograph: show the same road after the roads crew has repaired it. The pothole is completely filled with fresh dark black asphalt, "
        "levelled, rolled and smooth, flush with the surrounding road, with no hole, no loose stones and no water left. " + KEEP,
    ),
}

# The photos each flow uses: role -> image name (or an existing file under web/public/samples/ for the sanitation flows).
BY_FLOW: dict[str, dict[str, str]] = {
    # rejected = the crew's first photo (the check does not accept it), verified = the one it accepts. For the display pair, `after` is
    # `verified` and `before` is `rejected` (the same picture), unless a `before` is stored too (sanitation: the visitor's own bins photo).
    "women_safety": {"rejected": "lamp-off", "verified": "lamp-lit"},
    "water": {"rejected": "water-before", "verified": "water-after"},
    "roads": {"rejected": "pothole-before", "verified": "pothole-after"},
    # The existing pairs (B7 and B8), reused: no new image.
    "sanitation": {"rejected": "@story-crew-overflowing.jpg", "verified": "@story-crew-cleared.jpg", "before": "@story-bins.jpg"},
    "sanitation_2": {"rejected": "@crew-overflowing.jpg", "verified": "@crew-cleared.jpg"},
}
OUT_NAME = {  # image name -> its published file name under web/public/samples/flows/
    "lamp-off": "women-safety-lamp-off.jpg", "lamp-lit": "women-safety-lamp-lit.jpg",
    "water-before": "water-before.jpg", "water-after": "water-after.jpg",
    "pothole-before": "roads-before.jpg", "pothole-after": "roads-after.jpg",
}


def chosen() -> dict[str, int]:
    return json.loads(CHOSEN.read_text()) if CHOSEN.is_file() else {}


def raw_path(name: str, seed: int) -> Path:
    return RAW / f"{name}.{seed}.jpg"


def cmd_list(_a: argparse.Namespace) -> None:
    ch = chosen()
    for name, (mode, base, prompt) in SPECS.items():
        have = sorted(p.name for p in RAW.glob(f"{name}.*.jpg")) if RAW.is_dir() else []
        print(f"{name:15s} {mode:5s} base={base or '-':14s} chosen={ch.get(name, '-')} takes={have}")
        print(f"    {prompt[:140]}...")


def cmd_gen(a: argparse.Namespace) -> None:
    import fal_call as fc

    mode, base, prompt = SPECS[a.name]
    payload: dict = {"prompt": prompt, "image_size": SIZE, "output_format": "jpeg", "enable_prompt_expansion": False, "enable_safety_checker": True, "seed": a.seed}
    if mode == "edit":
        ch = chosen()
        if base not in ch:
            sys.exit(f"{a.name} edits {base}: run `choose {base} SEED` first")
        payload["image_urls"] = [fc.data_uri(raw_path(base, ch[base]))]
        model = EDIT
    else:
        model = T2I
    est = 0.018  # what the ledger charged each Klein call on 29 Nov (the list price for a 0.8 MP image is about 0.009)
    result = fc.fal(model, payload, est, note=f"b9 data lane: flow sample {a.name} (seed {a.seed})")
    urls = fc.media_urls(result)
    if not urls:
        sys.exit(f"no image in the result: {json.dumps(result)[:300]}")
    RAW.mkdir(parents=True, exist_ok=True)
    dest = fc.download(urls[0], raw_path(a.name, a.seed))
    print(f"saved {dest}; ledger {fc.ledger_total():.4f} of cap {fc.cap_usd():g} USD")


def cmd_choose(a: argparse.Namespace) -> None:
    if not raw_path(a.name, a.seed).is_file():
        sys.exit(f"no take {raw_path(a.name, a.seed)}")
    ch = chosen()
    ch[a.name] = a.seed
    RAW.mkdir(parents=True, exist_ok=True)
    CHOSEN.write_text(json.dumps(ch, indent=1))
    print(f"chosen: {ch}")


def jpeg_bytes(src: Path, max_px: int, quality: int) -> bytes:
    im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    if max(im.size) > max_px:
        s = max_px / max(im.size)
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=quality, optimize=True, progressive=True)  # no metadata is carried over
    return buf.getvalue()


def cmd_build(_a: argparse.Namespace) -> None:
    ch = chosen()
    FLOWS_DIR.mkdir(parents=True, exist_ok=True)
    made: dict[str, bytes] = {}
    for name, out in OUT_NAME.items():
        if name not in ch:
            print(f"skip {name}: no chosen take yet")
            continue
        data = jpeg_bytes(raw_path(name, ch[name]), 640, 70)
        (FLOWS_DIR / out).write_bytes(data)
        made[name] = data
        print(f"{FLOWS_DIR.relative_to(ROOT)}/{out}: {len(data) / 1024:.0f} KB")
    text = CREW.read_text()
    d = json.loads(text)
    assert json.dumps(d, ensure_ascii=False) == text.rstrip("\n"), "crew-samples.json is not in the compact format this script rewrites"
    by_flow: dict[str, dict[str, str]] = {}
    for flow, roles in BY_FLOW.items():
        row: dict[str, str] = {}
        for role, ref in roles.items():
            if ref.startswith("@"):
                data = jpeg_bytes(SAMPLES / ref[1:], 640, 70)
            elif ref in made:
                data = made[ref]
            else:
                continue
            row[role] = "data:image/jpeg;base64," + base64.b64encode(data).decode()
        if row:
            by_flow[flow] = row
    d["by_flow"] = by_flow
    d["_note_by_flow"] = (
        "B9: by_flow[flow id] = the photos chapter 5's flows use (web/content/flows.json): rejected (the crew's first photo, which the photo check "
        "does not accept), verified (the one it accepts), and before only where it differs from rejected (the sanitation flow's visitor photo); "
        "after is verified. 640 px JPEG data URLs of the files in "
        "web/public/samples/flows/ (AI-generated sample photos, fal FLUX.3 Klein, 30 Nov 2026; sanitation and sanitation_2 reuse the existing story and crew "
        "pairs). Labelled sample photo where shown. Made by scripts/seed/flow_samples.py."
    )
    CREW.write_text(json.dumps(d, ensure_ascii=False) + ("\n" if text.endswith("\n") else ""))
    print(f"{CREW.relative_to(ROOT)}: {len(text)} -> {CREW.stat().st_size} bytes; by_flow {list(by_flow)}")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("list").set_defaults(fn=cmd_list)
    g = sub.add_parser("gen")
    g.add_argument("name", choices=list(SPECS))
    g.add_argument("--seed", type=int, default=1)
    g.set_defaults(fn=cmd_gen)
    c = sub.add_parser("choose")
    c.add_argument("name", choices=list(SPECS))
    c.add_argument("seed", type=int)
    c.set_defaults(fn=cmd_choose)
    sub.add_parser("build").set_defaults(fn=cmd_build)
    a = ap.parse_args()
    a.fn(a)


if __name__ == "__main__":
    main()
