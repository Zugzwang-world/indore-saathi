#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""The hero of /explore: an original Indore citizen, made on fal through the ledger (scripts/fal_call.py).

    uv run blender/hero_fal.py image        # text-to-image, 2 candidates (about 0.02 USD)
    uv run blender/hero_fal.py mesh 1       # image-to-3D from candidate 1 (0.8 USD)
    uv run blender/hero_fal.py rig          # auto-rig with idle, plus Meshy's basic walk and run (0.8 USD)
    uv run blender/hero_fal.py rig2         # re-rig with more clips: idle, wave, phone call, walking with phone (0.8 USD)

Models (each checked live with fal's public model list at use time; ids, prices and schemas recorded in blender/NOTES.md):
  text-to-image  blackforestlabs/flux-3/klein/text-to-image
  image-to-3D    meshy/v7.1/image-to-3d
  auto-rigging   meshy/rigging
No real person and no known character: the prompt describes a made-up young man in everyday Indore clothes.

Spend: every row's note starts with "b5 " and this script refuses a call that would take the b5 rows past 15 USD
(the founder's limit for this lane, raised from 5 on 27 Nov 2026), on top of fal_call's own cap on the whole ledger
(KIT_FAL_CAP_USD=20).
Files land in <main checkout>/out/3d/hero/ with state.json holding every result.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import fal_call  # noqa: E402

LANE_CAP_USD = 15.0  # the founder raised this lane to 15 USD of the shared 20 (27 Nov 2026); it was 5
OUT = fal_call.repo_root() / "out" / "3d" / "hero"
STATE = OUT / "state.json"

T2I = "blackforestlabs/flux-3/klein/text-to-image"
I23D = "meshy/v7.1/image-to-3d"
RIG = "meshy/rigging"
RIG_MULTI = "meshy/rigging/multi-animation"  # Meshy animation ids from https://api.meshy.ai/web/public/animations/resources (27 Nov 2026)


def save_multi(r: dict, ids: dict, out: Path) -> None:
    """Download a multi-animation rig: the rigged mesh, one GLB per clip (named by our clip name), the basic walk."""
    out.mkdir(parents=True, exist_ok=True)
    if r.get("rigged_character_glb"):
        fal_call.download(r["rigged_character_glb"]["url"], out / "rigged.glb")
    names = {v: k for k, v in ids.items()}
    for clip in r.get("animations") or []:
        f = clip.get("animation_glb")
        if f:
            fal_call.download(f["url"], out / f"clip_{names.get(clip.get('action_id'), clip.get('action_id'))}.glb")
    walk = (r.get("basic_animations") or {}).get("walking_glb")
    if walk:
        fal_call.download(walk["url"], out / "clip_walk.glb")
    print("saved", sorted(x.name for x in out.iterdir()))

PROMPT = (
    "Full-body character design sheet for a 3D game model, front view. An original, fictional young man from Indore, "
    "India, about 25, standing straight in a relaxed A-pose: arms held slightly away from the body, palms facing his "
    "legs, feet a little apart, looking at the camera with a friendly smile. He wears a mustard-yellow cotton kurta "
    "that ends above the knee, slim light-blue jeans, simple brown leather sandals, and a small dark-green cloth bag "
    "on a strap across his chest. Short neat black hair, light stubble, warm brown skin. The whole body is in frame "
    "from the top of the head to the feet, centred, with space around it. Plain flat light-grey background, soft even "
    "studio light, no cast shadow. Stylised, semi-realistic, clean shapes and solid colours, like a modern 3D game "
    "character. No text, no logo, no other people."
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
            if str(row.get("note", "")).startswith("b5"):
                total += float(row.get("actual_usd", row.get("est_usd", 0)) or 0)
    return round(total, 4)


def guard(est: float) -> None:
    t = lane_total()
    if t + est > LANE_CAP_USD:
        raise SystemExit(f"b5 lane stop: b5 rows {t:.3f} + {est:.3f} would pass {LANE_CAP_USD} USD")
    print(f"b5 rows {t:.3f} USD; whole ledger {fal_call.ledger_total():.3f} of cap {fal_call.cap_usd():g}")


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
    if step == "image":
        fal_call.verify_model(T2I)
        payload = {"prompt": PROMPT, "image_size": "portrait_4_3", "num_images": 2, "output_format": "png",
                   "enable_prompt_expansion": False, "seed": 2611}
        est = fal_call.estimate(T2I, payload)
        guard(est)
        r = fal_call.fal(T2I, payload, est, note="b5 hero concept image")
        s["image"] = r
        for i, im in enumerate(r["images"], 1):
            fal_call.download(im["url"], OUT / f"concept_{i}.png")
            print("saved", OUT / f"concept_{i}.png")
        save(s)
    elif step == "mesh":
        i = int(sys.argv[2]) if len(sys.argv) > 2 else 1
        fal_call.verify_model(I23D)
        url = s["image"]["images"][i - 1]["url"]
        payload = {"image_url": url, "pose_mode": "a-pose", "topology": "triangle", "target_polycount": 12000,
                   "should_remesh": True, "should_texture": True, "enable_pbr": False, "symmetry_mode": "auto"}
        est = 0.8
        guard(est)
        r = fal_call.fal_queue(I23D, payload, est, note=f"b5 hero image-to-3D from concept {i}", on_status=show)
        s["mesh"] = r
        fal_call.download(r["model_glb"]["url"], OUT / "hero_mesh.glb")
        if r.get("thumbnail"):
            fal_call.download(r["thumbnail"]["url"], OUT / "hero_mesh_thumb.png")
        print("saved", OUT / "hero_mesh.glb")
        save(s)
    elif step == "rig":
        fal_call.verify_model(RIG)
        payload = {"model_url": s["mesh"]["model_glb"]["url"], "height_meters": 1.72, "enable_animation": True,
                   "animation_action_id": 0}  # 0 is Meshy's "Idle" preset; walking and running come with every rig
        est = 0.8
        guard(est)
        r = fal_call.fal_queue(RIG, payload, est, note="b5 hero auto-rig with idle, walk, run", on_status=show)
        s["rig"] = r
        files = {"rigged_character_glb": "hero_rigged.glb", "animation_glb": "hero_idle.glb"}
        for k, name in files.items():
            if r.get(k):
                fal_call.download(r[k]["url"], OUT / name)
                print("saved", OUT / name)
        for k, name in {"walking_glb": "hero_walk.glb", "running_glb": "hero_run.glb"}.items():
            f = (r.get("basic_animations") or {}).get(k)
            if f:
                fal_call.download(f["url"], OUT / name)
                print("saved", OUT / name)
        save(s)
    elif step == "rig2":
        fal_call.verify_model(RIG_MULTI)
        ids = {"idle": 0, "wave": 28, "phone": 50, "phonewalk": 124}
        payload = {"model_url": s["mesh"]["model_glb"]["url"], "height_meters": 1.72, "animation_action_ids": list(ids.values())}
        est = 0.8
        guard(est)
        r = fal_call.fal_queue(RIG_MULTI, payload, est, note="b5 hero re-rig: idle, wave, phone call, walking with phone", on_status=show)
        s["rig2"] = r
        save_multi(r, ids, OUT / "rig2")
        save(s)
    else:
        print(__doc__)
        print(f"b5 rows so far: {lane_total():.3f} USD")


if __name__ == "__main__":
    try:
        main()
    except fal_call.Stop as e:
        raise SystemExit(f"hero_fal: {e}") from None
