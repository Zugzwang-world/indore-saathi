#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""B9 SCENE lane: fal-made materials and facade textures for the rebuilt Rajwada, through the shared ledger.

    KIT_FAL_CAP_USD=24 uv run blender/textures_b9.py [NAME ...]     # all, or some of: window door gallery stone wood plaster

Flux 3 Klein makes the facade pieces (straight-on elevations mapped one per window, the gate door, the gallery over the
gate); PATINA makes the tiling stone, wood and plaster. Files land in <main checkout>/out/3d/tex_b9/<name>/; the picked
ones become web/public/3d/tex/rj_<name>.webp (the runtime maps them onto rajwada_palace.py's meshes by name). No people, no text, no logos in any prompt.
Lane guard: rows noted "b9 scene" stop at 7 USD, and nothing runs once the whole ledger would pass 20.3 USD.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import fal_call  # noqa: E402

NOTE = "b9 scene"
LANE_CAP_USD = 7.0
LEDGER_STOP_USD = 20.3
OUT = fal_call.repo_root() / "out" / "3d" / "tex_b9"
KLEIN = "blackforestlabs/flux-3/klein/text-to-image"
PATINA = "fal-ai/patina/material"

STYLE = ("orthographic, perfectly straight-on, no perspective, centred and symmetrical, even soft daylight, photographic "
         "texture, no people, no text, no signs, no logos")
KLEIN_JOBS = {
    "window": ("portrait_4_3", "Flat front elevation of one tall arched window from the wooden upper floors of Rajwada, the "
               "18th-century Holkar palace in Indore, India: a cusped scalloped arch frame of carved wood painted deep "
               "maroon red, two closed wooden shutters with small rectangular panels, a thin border of cream lime "
               "plaster around it; the window fills the whole frame edge to edge. " + STYLE),
    "door": ("portrait_4_3", "Flat front elevation of the great gate of Rajwada palace in Indore, India: two tall door "
             "leaves of dark weathered teak in a grid of square panels, a round iron stud at each panel corner, set "
             "inside a cusped multifoil arch of carved grey-buff stone; the arch and the door fill the whole frame. " + STYLE),
    "gallery": ("landscape_16_9", "Flat front elevation of a wide carved wooden jharokha gallery over a palace gate in "
                "Indore, India, 18th-century Maratha style: a row of seven small cusped arches on slender carved wooden "
                "columns, dark openings, a carved wooden balustrade below with small panels, deep maroon red paint and "
                "natural teak; the gallery fills the whole frame edge to edge. " + STYLE),
}
PATINA_JOBS = {
    "stone": "weathered grey-buff sandstone wall of an 18th-century Maratha palace in central India, regular ashlar "
             "blocks with fine lime joints, faint carved bands, light age stains, even soft light, seamless",
    "wood": "old wooden wall boards painted deep maroon red, fine carved beading, the paint worn at the edges showing "
            "brown teak beneath, Maratha palace in central India, even soft light, seamless",
    "plaster": "aged cream lime plaster wall of an 18th-century palace in central India, warm off-white with soft "
               "patches, faint grey weathering streaks under ledges, a few hairline cracks, even soft light, seamless",
}
EST = {"klein": 0.025, "patina": 0.06}


def lane_total() -> float:
    total = 0.0
    p = fal_call.ledger_path()
    if p.is_file():
        for line in p.read_text().splitlines():
            try:
                row = json.loads(line)
            except ValueError:
                continue
            if str(row.get("note", "")).startswith(NOTE):
                total += float(row.get("actual_usd", row.get("est_usd", 0)) or 0)
    return round(total, 4)


def guard(est: float) -> None:
    lane, whole = lane_total(), fal_call.ledger_total()
    if lane + est > LANE_CAP_USD:
        raise SystemExit(f"b9 scene lane stop: {lane:.3f} + {est:.3f} would pass {LANE_CAP_USD} USD")
    if whole + est > LEDGER_STOP_USD:
        raise SystemExit(f"b9 scene ledger stop: {whole:.3f} + {est:.3f} would pass {LEDGER_STOP_USD} USD")
    print(f"b9 scene rows {lane:.3f} USD; whole ledger {whole:.3f} of cap {fal_call.cap_usd():g}", flush=True)


def klein(name: str) -> None:
    size, prompt = KLEIN_JOBS[name]
    guard(EST["klein"])
    r = fal_call.fal(KLEIN, {"prompt": prompt, "image_size": size, "num_images": 2, "output_format": "png"},
                     EST["klein"], note=f"{NOTE} tex {name}, 2 images")
    (OUT / name).mkdir(parents=True, exist_ok=True)
    (OUT / name / "result.json").write_text(json.dumps(r, indent=2))
    for i, im in enumerate(r.get("images", [])):
        fal_call.download(im["url"], OUT / name / f"{i}.png")
        print("saved", OUT / name / f"{i}.png", flush=True)


def patina(name: str) -> None:
    guard(EST["patina"])
    r = fal_call.fal(PATINA, {"prompt": PATINA_JOBS[name], "maps": ["basecolor"], "image_size": "square_hd",
                              "output_format": "jpeg", "enable_prompt_expansion": False, "seed": 3011},
                     EST["patina"], note=f"{NOTE} tex {name}")
    (OUT / name).mkdir(parents=True, exist_ok=True)
    (OUT / name / "result.json").write_text(json.dumps(r, indent=2))
    for i, im in enumerate(r.get("images", [])):
        fal_call.download(im["url"], OUT / name / f"{i}.jpg")
        print("saved", OUT / name / f"{i}.jpg", flush=True)


def main() -> None:
    names = sys.argv[1:] or [*KLEIN_JOBS, *PATINA_JOBS]
    fal_call.verify_model(KLEIN)
    fal_call.verify_model(PATINA)
    for n in names:
        if n in KLEIN_JOBS:
            klein(n)
        elif n in PATINA_JOBS:
            patina(n)
        else:
            raise SystemExit(f"unknown texture {n}")
    print(f"b9 scene rows {lane_total():.3f} USD; whole ledger {fal_call.ledger_total():.3f} of cap {fal_call.cap_usd():g}")


if __name__ == "__main__":
    try:
        main()
    except fal_call.Stop as e:
        raise SystemExit(f"textures_b9: {e}") from None
