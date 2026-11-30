#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""The stall owner of the compact Rajwada scene (B8 SCENE lane): an original, fictional Indore street-food vendor, made
on fal through the shared ledger (scripts/fal_call.py), the same way as the B5 citizens.

    KIT_FAL_CAP_USD=20 uv run blender/owner_fal.py concept   # Flux 3 Klein text-to-image, 2 candidates (about 0.02 USD)
    KIT_FAL_CAP_USD=20 uv run blender/owner_fal.py mesh 1    # Meshy 7.1 image-to-3D from candidate 1 (0.8 USD)
    KIT_FAL_CAP_USD=20 uv run blender/owner_fal.py rig       # Meshy multi-animation rig: idle, talk, wave, agree (0.8 USD)

Then pack it: scripts/blender/run_blender.sh people blender/prep_people.py --only owner --out web/public/3d

No real person, no known character, no brand: the prompt describes a made-up vendor in everyday clothes.
Spend: every row's note starts with "b8 scene"; this script refuses a call that would take those rows past 5.5 USD (the
B8 lead's split for this lane, docs/story/LOG.md S-10), on top of fal_call's cap on the whole ledger (KIT_FAL_CAP_USD=20).
Models re-checked live on 29 Nov 2026 (ids and prices in blender/NOTES.md, "B8 scene"). Meshy action ids from the public
catalogue https://api.meshy.ai/web/public/animations/resources (680 presets, read 29 Nov 2026).
Files land in <main checkout>/out/3d/owner/ with state.json holding every result.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import fal_call  # noqa: E402

LANE_CAP_USD = 5.5
NOTE = "b8 scene"
OUT = fal_call.repo_root() / "out" / "3d" / "owner"
STATE = OUT / "state.json"
T2I = "blackforestlabs/flux-3/klein/text-to-image"
I23D = "meshy/v7.1/image-to-3d"
RIG_MULTI = "meshy/rigging/multi-animation"
# Meshy: Idle (0), Talk with Hands Open (313), Big Wave Hello (28), Agree Gesture (25); the basic walk comes with every rig
CLIPS = {"idle": 0, "talk": 313, "wave": 28, "agree": 25}

PROMPT = (
    "Full-body character design sheet for a 3D game model, front view. An original, fictional Indian street-food stall "
    "owner from Indore, a cheerful man of about 50, slightly stocky, in a cream half-sleeve cotton kurta over loose white "
    "pyjama, a plain maroon cotton apron tied at the waist, a red-and-white checked cotton gamchha towel over his left "
    "shoulder, brown leather sandals. Short black hair greying at the sides, a full black-and-grey moustache, warm brown "
    "skin, a friendly welcoming smile. Standing straight in a relaxed A-pose: arms held slightly away from the body, palms "
    "facing the legs, feet a little apart, looking at the camera. The whole body is in frame from the top of the head to "
    "the feet, centred, with space around it. Plain flat light-grey background, soft even studio light, no cast shadow. "
    "Stylised, semi-realistic, clean shapes and solid colours, like a modern 3D game character. No text, no logo, no brand "
    "marks, no other people, nothing in his hands."
)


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
    t = lane_total()
    if t + est > LANE_CAP_USD:
        raise SystemExit(f"{NOTE} lane stop: rows {t:.3f} + {est:.3f} would pass {LANE_CAP_USD} USD")
    print(f"{NOTE} rows {t:.3f} USD; whole ledger {fal_call.ledger_total():.3f} of cap {fal_call.cap_usd():g}")


def load() -> dict:
    return json.loads(STATE.read_text()) if STATE.is_file() else {}


def save(s: dict) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    STATE.write_text(json.dumps(s, indent=2))


def show(status, t):
    print(f"  {t:4d}s {status}", flush=True)


def main() -> None:
    step = sys.argv[1] if len(sys.argv) > 1 else ""
    s = load()
    if step == "concept":
        fal_call.verify_model(T2I)
        payload = {"prompt": PROMPT, "image_size": "portrait_4_3", "num_images": 2, "output_format": "png",
                   "enable_prompt_expansion": False, "seed": 2911}
        est = fal_call.estimate(T2I, payload)
        guard(est)
        r = fal_call.fal(T2I, payload, est, note=f"{NOTE} owner concept, 2 images")
        s["concept"] = r
        for i, im in enumerate(r["images"], 1):
            fal_call.download(im["url"], OUT / f"concept_{i}.png")
            print("saved", OUT / f"concept_{i}.png")
        save(s)
    elif step == "mesh":
        i = int(sys.argv[2]) if len(sys.argv) > 2 else 1
        fal_call.verify_model(I23D)
        payload = {"image_url": s["concept"]["images"][i - 1]["url"], "pose_mode": "a-pose", "topology": "triangle",
                   "target_polycount": 9000, "should_remesh": True, "should_texture": True, "enable_pbr": False,
                   "symmetry_mode": "auto"}
        guard(0.8)
        r = fal_call.fal_queue(I23D, payload, 0.8, note=f"{NOTE} owner image-to-3D from concept {i}", on_status=show)
        s["mesh"] = r
        fal_call.download(r["model_glb"]["url"], OUT / "mesh.glb")
        if r.get("thumbnail"):
            fal_call.download(r["thumbnail"]["url"], OUT / "mesh_thumb.png")
        print("saved", OUT / "mesh.glb")
        save(s)
    elif step == "rig":
        fal_call.verify_model(RIG_MULTI)
        payload = {"model_url": s["mesh"]["model_glb"]["url"], "height_meters": 1.68,
                   "animation_action_ids": list(CLIPS.values())}
        guard(0.8)
        r = fal_call.fal_queue(RIG_MULTI, payload, 0.8, note=f"{NOTE} owner rig: idle, talk, wave, agree", on_status=show)
        s["rig"] = r
        save(s)
        out = OUT / "rig"
        out.mkdir(parents=True, exist_ok=True)
        if r.get("rigged_character_glb"):
            fal_call.download(r["rigged_character_glb"]["url"], out / "rigged.glb")
        names = {v: k for k, v in CLIPS.items()}
        for clip in r.get("animations") or []:
            f = clip.get("animation_glb")
            if f:
                fal_call.download(f["url"], out / f"clip_{names.get(clip.get('action_id'), clip.get('action_id'))}.glb")
        walk = (r.get("basic_animations") or {}).get("walking_glb")
        if walk:
            fal_call.download(walk["url"], out / "clip_walk.glb")
        print("saved", sorted(x.name for x in out.iterdir()))
    else:
        print(__doc__)
    print(f"{NOTE} rows {lane_total():.3f} USD; whole ledger {fal_call.ledger_total():.3f} of cap {fal_call.cap_usd():g}")


if __name__ == "__main__":
    try:
        main()
    except fal_call.Stop as e:
        raise SystemExit(f"owner_fal: {e}") from None
