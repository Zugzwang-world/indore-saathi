#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Generated materials and a dusk sky for the opening shot and /explore, made on fal through the ledger.

    uv run blender/textures_fal.py materials [NAME ...]   # PATINA seamless PBR materials (base colour + normal)
    uv run blender/textures_fal.py facades [NAME ...]     # Z-Image Turbo seamless tiling: building fronts with windows
    uv run blender/textures_fal.py sky                    # Flux 3, a 2:1 dusk sky panorama for the opening shot

Files land in <main checkout>/out/3d/tex/<name>/; the picked ones are copied into blender/tex/ (renders from a frozen
commit need them) and web/public/3d/tex/ (the runtime). No people, no text, no logos in any prompt.
Estimates are entered high on purpose (PATINA may bill its PBR maps as extra megapixels): est 0.06 per material,
0.03 per facade, 0.048 per sky image. Notes start with "b5 tex"; hero_fal.py's 15 USD lane guard applies.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import hero_fal as H  # noqa: E402

fal_call = H.fal_call
OUT = fal_call.repo_root() / "out" / "3d" / "tex"
PATINA = "fal-ai/patina/material"
TILE = "fal-ai/z-image/turbo/tiling"
SKY = "blackforestlabs/flux-3/text-to-image"

MATERIALS = {
    "stone": "weathered pale sandstone ashlar wall of an old Indian palace, light beige and grey blocks of mixed widths, "
             "fine lime mortar joints, gentle age stains, even soft light, seamless",
    "teak": "old dark teak wood wall boards of a Maratha-era palace, vertical planks with fine carved grooves and small "
            "rosette details, warm brown with darker grain, even soft light, seamless",
    "plaster": "painted lime plaster wall, off-white with subtle stains, hairline cracks and soft patches, even light, seamless",
    "paving": "worn grey and buff sandstone paving slabs in a running bond pattern, top-down, even light, seamless",
    "asphalt": "dark grey asphalt road surface with fine aggregate and faint wear, top-down, even light, seamless",
    "lawn": "short green lawn grass with a few darker patches, top-down, even light, seamless",
    "cladding": "light grey aluminium composite facade cladding panels with thin dark joints in a regular grid, even light, seamless",
}
FACADES = {
    "old": "flat straight-on front elevation of an Indian old-city house wall, a regular grid of identical bays: off-white "
           "and pale yellow plastered wall, each bay one wooden window with faded green shutters and a thin concrete "
           "sunshade above, a moulded band at each floor, orthographic, no perspective, no doors, no signs, no text, no people, seamless",
    "modern": "flat straight-on front elevation of a modern Indian apartment block, a regular grid of identical bays: "
              "beige painted wall, each bay a dark aluminium sliding window with a small grey sunshade and a narrow "
              "railing, orthographic, no perspective, no signs, no text, no people, seamless",
}
SKY_PROMPT = (
    "Equirectangular 360-degree panorama of the sky at dusk over the flat plains of central India: the lower part a hazy "
    "violet-grey horizon band with no buildings and no ground, warm orange and rose afterglow low in the west fading "
    "into deep violet-blue overhead, scattered soft altocumulus clouds lit pink and gold from below, a few faint stars "
    "near the top, no sun disc, no birds, no aircraft, no text, no watermark. Wide, calm, cinematic, photographic."
)


def get(url: str, dest: Path) -> Path:
    fal_call.download(url, dest)
    print("saved", dest, flush=True)
    return dest


def materials(names):
    fal_call.verify_model(PATINA)
    for n in names:
        H.guard(0.06)
        r = fal_call.fal(PATINA, {"prompt": MATERIALS[n], "maps": ["basecolor", "normal"], "image_size": "square_hd",
                                  "output_format": "jpeg", "enable_prompt_expansion": False, "seed": 2700},
                         0.06, note=f"b5 tex material {n}")
        (OUT / n).mkdir(parents=True, exist_ok=True)
        (OUT / n / "result.json").write_text(json.dumps(r, indent=2))
        for i, im in enumerate(r.get("images", [])):
            get(im["url"], OUT / n / f"{i}_{(im.get('file_name') or 'img').split('.')[0]}.jpg")


def facades(names):
    fal_call.verify_model(TILE)
    for n in names:
        H.guard(0.03)
        r = fal_call.fal(TILE, {"prompt": FACADES[n], "image_size": "square_hd", "output_format": "jpeg",
                                "tiling_mode": "both", "seed": 2700}, 0.03, note=f"b5 tex facade {n}")
        (OUT / f"facade_{n}").mkdir(parents=True, exist_ok=True)
        get(r["images"][0]["url"], OUT / f"facade_{n}" / "basecolor.jpg")


def sky():
    fal_call.verify_model(SKY)
    for k in range(2):
        H.guard(0.048)
        r = fal_call.fal(SKY, {"prompt": SKY_PROMPT, "resolution": "2k", "aspect_ratio": "2:1", "output_format": "jpeg"},
                         0.048, note=f"b5 tex sky {k + 1}")
        get(r["images"][0]["url"], OUT / "sky" / f"sky_{k + 1}.jpg")


def main():
    step = sys.argv[1] if len(sys.argv) > 1 else ""
    names = sys.argv[2:]
    if step == "materials":
        materials(names or list(MATERIALS))
    elif step == "facades":
        facades(names or list(FACADES))
    elif step == "sky":
        sky()
    else:
        print(__doc__)
    print(f"b5 rows {H.lane_total():.3f} USD; whole ledger {fal_call.ledger_total():.3f} of cap {fal_call.cap_usd():g}")


if __name__ == "__main__":
    try:
        main()
    except fal_call.Stop as e:
        raise SystemExit(f"textures_fal: {e}") from None
