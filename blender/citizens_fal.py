#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Original Indore citizens for the crowds and the opening shot, made on fal through the ledger (scripts/fal_call.py).

    uv run blender/citizens_fal.py concepts [NAME ...]   # Flux 3 concept, one per citizen (0.048 USD each)
    uv run blender/citizens_fal.py mesh [NAME ...]       # Meshy 7.1 image-to-3D, in parallel (0.8 USD each)
    uv run blender/citizens_fal.py rig [NAME ...]        # Meshy multi-animation rig: idle, stand and chat, phone call (0.8 each)

Every person is made up: the prompts describe everyday Indore clothes and ages, never a real person, a known character
or a brand. Files land in <main checkout>/out/3d/citizens/<name>/; state in out/3d/citizens/state.json.
Spend: notes start with "b5 citizen"; blender/hero_fal.py's lane guard (15 USD for b5 rows) applies to every call.
Models checked live at use time (fal's public model list); ids and prices in blender/NOTES.md.
"""
from __future__ import annotations

import json
import sys
import threading
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import hero_fal as H  # noqa: E402  (fal_call, guard, show, save_multi, the lane cap)

fal_call = H.fal_call
OUT = fal_call.repo_root() / "out" / "3d" / "citizens"
STATE = OUT / "state.json"
T2I = "blackforestlabs/flux-3/text-to-image"
I23D = "meshy/v7.1/image-to-3d"
CLIPS = {"idle": 0, "chat": 56, "phone": 50}  # Meshy: Idle, Stand and Chat, Phone Call Gesture (walking comes with every rig)

PEOPLE = {
    "asha": "an original, fictional Indian woman of about 30 from Indore, in a teal cotton salwar kameez with small white "
            "block-print motifs and a light cream dupatta pinned neatly over one shoulder, black hair in a low bun, flat brown sandals",
    "ramesh": "an original, fictional Indian man of about 65 from Indore, an ordinary retired neighbour, in a pale-blue "
              "cotton kurta over loose white pyjama, a brown cotton shawl folded over one shoulder, short grey hair, "
              "clean-shaven, no glasses, brown leather sandals",
    "neha": "an original, fictional Indian college student of about 20 from Indore, in a mustard-yellow short kurti over "
            "blue jeans, plain white sneakers, a plain navy backpack on both shoulders, long black hair in a single braid",
    "vikram": "an original, fictional Indian man of about 40 from Indore, a shopkeeper, in a light-blue checked half-sleeve "
              "shirt tucked into grey trousers, a black belt, black sandals, short black hair and a moustache",
    "kamla": "an original, fictional Indian woman of about 55 from Indore, in a maroon cotton saree with a thin gold border, "
             "the pallu over her left shoulder, grey-streaked hair in a bun, a few thin bangles, flat sandals",
}

TEMPLATE = (
    "Full-body character design sheet for a 3D game model, front view. {desc}. Standing straight in a relaxed A-pose: "
    "arms held slightly away from the body, palms facing the legs, feet a little apart, looking at the camera with a calm, "
    "friendly expression. The whole body is in frame from the top of the head to the feet, centred, with space around it. "
    "Plain flat light-grey background, soft even studio light, no cast shadow. Stylised, semi-realistic, clean shapes and "
    "solid colours, like a modern 3D game character. No text, no logo, no brand marks, no other people."
)

_LOCK = threading.Lock()


def load() -> dict:
    return json.loads(STATE.read_text()) if STATE.is_file() else {}


def save(s: dict) -> None:
    with _LOCK:
        OUT.mkdir(parents=True, exist_ok=True)
        STATE.write_text(json.dumps(s, indent=2))


def concepts(names, s):
    fal_call.verify_model(T2I)
    for n in names:
        H.guard(0.048)
        r = fal_call.fal(T2I, {"prompt": TEMPLATE.format(desc=PEOPLE[n]), "resolution": "1k", "aspect_ratio": "3:4",
                               "output_format": "jpeg"}, 0.048, note=f"b5 citizen {n} concept")
        s.setdefault(n, {})["concept"] = r
        fal_call.download(r["images"][0]["url"], OUT / n / "concept.jpg")
        print("saved", OUT / n / "concept.jpg", flush=True)
        save(s)


def parallel(names, fn):
    errs = []

    def run(n):
        try:
            fn(n)
        except BaseException as e:  # report and go on with the others
            errs.append(f"{n}: {e}")

    ts = [threading.Thread(target=run, args=(n,)) for n in names]
    for t in ts:
        t.start()
    for t in ts:
        t.join()
    if errs:
        print("errors:", *errs, sep="\n  ")


def mesh(names, s):
    fal_call.verify_model(I23D)
    H.guard(0.8 * len(names))  # the whole batch must fit under the lane cap before any job starts

    def one(n):
        payload = {"image_url": s[n]["concept"]["images"][0]["url"], "pose_mode": "a-pose", "topology": "triangle",
                   "target_polycount": 9000, "should_remesh": True, "should_texture": True, "enable_pbr": False,
                   "symmetry_mode": "auto"}
        r = fal_call.fal_queue(I23D, payload, 0.8, note=f"b5 citizen {n} image-to-3D", on_status=lambda st, t: None)
        s[n]["mesh"] = r
        fal_call.download(r["model_glb"]["url"], OUT / n / "mesh.glb")
        if r.get("thumbnail"):
            fal_call.download(r["thumbnail"]["url"], OUT / n / "mesh_thumb.png")
        print("mesh", n, "done", flush=True)
        save(s)

    parallel(names, one)


def rig(names, s):
    fal_call.verify_model(H.RIG_MULTI)
    H.guard(0.8 * len(names))

    def one(n):
        payload = {"model_url": s[n]["mesh"]["model_glb"]["url"], "height_meters": 1.62 if n in ("asha", "neha", "kamla") else 1.70,
                   "animation_action_ids": list(CLIPS.values())}
        r = fal_call.fal_queue(H.RIG_MULTI, payload, 0.8, note=f"b5 citizen {n} rig: idle, chat, phone", on_status=lambda st, t: None)
        s[n]["rig"] = r
        H.save_multi(r, CLIPS, OUT / n)
        print("rig", n, "done", flush=True)
        save(s)

    parallel(names, one)


def main():
    step = sys.argv[1] if len(sys.argv) > 1 else ""
    names = sys.argv[2:] or list(PEOPLE)
    s = load()
    if step == "concepts":
        concepts(names, s)
    elif step == "mesh":
        mesh(names, s)
    elif step == "rig":
        rig(names, s)
    else:
        print(__doc__)
    print(f"b5 rows {H.lane_total():.3f} USD; whole ledger {fal_call.ledger_total():.3f} of cap {fal_call.cap_usd():g}")


if __name__ == "__main__":
    try:
        main()
    except fal_call.Stop as e:
        raise SystemExit(f"citizens_fal: {e}") from None
