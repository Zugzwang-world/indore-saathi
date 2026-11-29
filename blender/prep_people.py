"""The figures of /explore: the hero (made on fal, blender/hero_fal.py) and the background people (Quaternius, CC0).

    scripts/blender/run_blender.sh people blender/prep_people.py --out web/public/3d

hero.glb       the fal hero: Meshy's rigged mesh with three clips, idle (Meshy preset 0), walk and run (Meshy's basic
               animations), texture at 1024 px; from <main checkout>/out/3d/hero/.
people_m.glb,  Quaternius Universal Base Characters (Standard, CC0) with clips idle and walk from the Universal Animation
people_f.glb   Library (Standard, CC0), decimated to about a quarter. The bodies come bare (the pack's outfits are paid),
               so clothes are painted by vertex: the colour attribute's red channel holds a category, k/8 for
               0 skin, 1 top (kurta or shirt), 2 bottom, 3 shoes, 4 hair, 5 eyes; the runtime picks real colours per
               figure from a palette, so one rig makes a varied crowd. Hair from the pack's head-bone hair meshes.
Assets are read from the shared cache, ~/.cache/kit/assets/quaternius (downloaded 27 Nov 2026 from itch.io, see NOTES).
"""
from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

import bpy

Q = Path(os.path.expanduser("~/.cache/kit/assets/quaternius"))
UBC = Q / "ubc-standard/x/Universal Base Characters[Standard]"
UAL = Q / "ual-standard/x/Universal Animation Library[Standard]/Unreal-Godot/UAL1_Standard.glb"


def args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", type=Path, default=Path("web/public/3d"))
    ap.add_argument("--hero-dir", type=Path, default=None)
    ap.add_argument("--ratio", type=float, default=0.26)
    ap.add_argument("--only", default="", help="hero, hero2, quaternius, citizens, owner, b8 (comma list; default: all but hero)")
    return ap.parse_args(argv)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def import_gltf(path: Path):
    before = set(bpy.data.objects)
    acts = set(bpy.data.actions)
    bpy.ops.import_scene.gltf(filepath=str(path))
    return [o for o in bpy.data.objects if o not in before], [a for a in bpy.data.actions if a not in acts]


def remove(objs):
    for o in objs:
        if o.name in bpy.data.objects:
            bpy.data.objects.remove(o, do_unlink=True)


def add_track(arm, name: str, act):
    ad = arm.animation_data or arm.animation_data_create()
    ad.action = None
    tr = ad.nla_tracks.new()
    tr.name = name
    st = tr.strips.new(name, int(act.frame_range[0]), act)
    if hasattr(st, "action_slot") and len(act.slots):
        st.action_slot = act.slots[0]
    act.use_fake_user = True


def export(path: Path, objs, anims=True, fmt="JPEG", quality=80, frame_step=1, light=False):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    path.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=str(path.resolve()), export_format="GLB", use_selection=True, export_apply=True,
        export_animations=anims, export_animation_mode="NLA_TRACKS", export_vertex_color="MATERIAL",
        export_image_format=fmt, export_jpeg_quality=quality, export_image_quality=quality, export_frame_step=frame_step,
        export_skins=True, export_morph=False,
        export_all_vertex_colors=False,
        export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6,
        export_draco_color_quantization=8, export_lights=False, export_cameras=False,
        **(dict(export_draco_position_quantization=12, export_draco_normal_quantization=8,
                export_draco_texcoord_quantization=11, export_draco_generic_quantization=10) if light else {}),
    )
    print(f"wrote {path} {path.stat().st_size / 1e6:.2f} MB")


def hero(out: Path, hdir: Path):
    reset()
    objs, _ = import_gltf(hdir / "hero_rigged.glb")
    arm = next(o for o in objs if o.type == "ARMATURE")
    ico = [o for o in objs if o.type == "MESH" and o.name.lower().startswith("icosphere")]  # the importer's bone shape
    meshes = [o for o in objs if o.type == "MESH" and o not in ico]
    remove(ico)
    if arm.animation_data:  # the rigged file's own clip (a bind pose): not wanted
        arm.animation_data.action = None
        for t in list(arm.animation_data.nla_tracks):
            arm.animation_data.nla_tracks.remove(t)
    print("hero armature", arm.name, len(arm.data.bones), "bones; meshes", [(m.name, len(m.data.polygons)) for m in meshes],
          "height", round(max(m.dimensions.z for m in meshes), 2))
    for name, f in (("idle", "hero_idle.glb"), ("walk", "hero_walk.glb"), ("run", "hero_run.glb")):
        if not (hdir / f).exists():
            continue
        o2, acts = import_gltf(hdir / f)
        if not acts:
            print("no action in", f)
            remove(o2)
            continue
        act = max(acts, key=lambda a: a.frame_range[1] - a.frame_range[0])
        act.name = name
        add_track(arm, name, act)
        print("hero clip", name, act.frame_range[:])
        remove(o2)
    for img in bpy.data.images:
        if img.size[0] > 1024:
            img.scale(1024, 1024)
    export(out / "hero.glb", [arm] + meshes)


CAT = {"skin": 0, "top": 1, "bottom": 2, "shoes": 3, "hair": 4, "eyes": 5}


def paint(ob, hem: float, cat_all: str | None = None):
    me = ob.data
    names = {g.index: g.name.lower() for g in ob.vertex_groups}
    vcat = []
    for v in me.vertices:
        if cat_all:
            vcat.append(CAT[cat_all])
            continue
        best = max(v.groups, key=lambda g: g.weight, default=None)
        bone = names.get(best.group, "") if best else ""
        z = (ob.matrix_world @ v.co).z
        if any(k in bone for k in ("hand", "thumb", "index", "middle", "ring", "pinky", "head", "neck")):
            c = "skin"
        elif any(k in bone for k in ("foot", "ball", "toe")):
            c = "shoes"
        else:
            c = "top" if z > hem else "bottom"
        vcat.append(CAT[c])
    for a in list(me.color_attributes):
        me.color_attributes.remove(a)
    while len(me.uv_layers) > 1:  # one UV map is plenty: the clothes are colours, not textures
        me.uv_layers.remove(me.uv_layers[-1])
    ca = me.color_attributes.new("col", "FLOAT_COLOR", "CORNER")
    data = []
    for loop in me.loops:
        k = vcat[loop.vertex_index] / 8
        data.extend((k, k, k, 1.0))
    ca.data.foreach_set("color", data)
    me.color_attributes.active_color = ca
    me.color_attributes.render_color_index = me.color_attributes.find("col")
    mat = bpy.data.materials.get("figure") or bpy.data.materials.new("figure")
    mat.use_nodes = True
    nt = mat.node_tree
    if not any(n.type == "VERTEX_COLOR" for n in nt.nodes):
        vc = nt.nodes.new("ShaderNodeVertexColor")
        vc.layer_name = "col"
        nt.links.new(vc.outputs["Color"], nt.nodes["Principled BSDF"].inputs["Base Color"])
    me.materials.clear()
    me.materials.append(mat)


def decimate(ob, ratio):
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    m = ob.modifiers.new("dec", "DECIMATE")
    m.ratio = ratio
    # the armature modifier must stay last and unapplied: move decimate first
    while ob.modifiers.find("dec") > 0:
        bpy.ops.object.modifier_move_up(modifier="dec")
    bpy.ops.object.modifier_apply(modifier="dec")


def person(out: Path, body: str, hair: str, hem: float, name: str, ratio: float, ual_acts: dict):
    objs, _ = import_gltf(UBC / "Base Characters/Godot - UE" / f"{body}.gltf")
    arm = next(o for o in objs if o.type == "ARMATURE")
    keep = []
    for o in objs:
        if o.type != "MESH":
            continue
        if o.name.lower().startswith("icosphere") or not o.vertex_groups:
            remove([o])
            continue
        if "eye" in o.name.lower() and "brow" not in o.name.lower():
            paint(o, hem, "eyes")
        elif "brow" in o.name.lower():
            paint(o, hem, "hair")
        else:
            paint(o, hem)
            decimate(o, ratio)
        keep.append(o)
    hobjs, _ = import_gltf(UBC / "Hairstyles/Rigged to Head Bone/glTF (Godot -Unreal)" / f"{hair}.gltf")
    hico = [h for h in hobjs if h.type == "MESH" and h.name.lower().startswith("icosphere")]
    hrest = [h for h in hobjs if h not in hico]
    remove(hico)
    for h in hrest:
        if h.type == "MESH":
            # weight it all to the body's Head bone, under the body's armature
            mw = h.matrix_world.copy()
            h.parent = arm
            h.matrix_world = mw
            for g in list(h.vertex_groups):
                h.vertex_groups.remove(g)
            vg = h.vertex_groups.new(name="Head")
            vg.add(list(range(len(h.data.vertices))), 1.0, "REPLACE")
            for m in list(h.modifiers):
                h.modifiers.remove(m)
            am = h.modifiers.new("arm", "ARMATURE")
            am.object = arm
            paint(h, hem, "hair")
            if len(h.data.polygons) > 1500:
                decimate(h, 0.5)
            keep.append(h)
    remove([o for o in hrest if o.type != "MESH"])
    if arm.animation_data:
        arm.animation_data.action = None
        for t in list(arm.animation_data.nla_tracks):
            arm.animation_data.nla_tracks.remove(t)
    for clip, act in ual_acts.items():
        add_track(arm, clip, act)
    tris = sum(len(o.data.polygons) for o in keep)
    print(f"{name}: {len(keep)} meshes, {tris} faces, height {max(o.dimensions.z for o in keep):.2f}")
    export(out / f"{name}.glb", [arm] + keep)
    remove([arm] + keep)


def rigged_with_clips(rig_glb: Path, clips: dict, out: Path, tex_px: int, max_faces: int | None = None, fmt="JPEG",
                      quality=80, frame_step=1):
    """One rigged Meshy character plus clip GLBs from the same rig (same skeleton) -> one GLB with named clips."""
    reset()
    objs, _ = import_gltf(rig_glb)
    arm = next(o for o in objs if o.type == "ARMATURE")
    ico = [o for o in objs if o.type == "MESH" and o.name.lower().startswith("icosphere")]
    meshes = [o for o in objs if o.type == "MESH" and o not in ico]
    remove(ico)
    if arm.animation_data:
        arm.animation_data.action = None
        for t in list(arm.animation_data.nla_tracks):
            arm.animation_data.nla_tracks.remove(t)
    for name, f in clips.items():
        if not f.exists():
            print("missing clip", f)
            continue
        o2, acts = import_gltf(f)
        if acts:
            act = max(acts, key=lambda x: x.frame_range[1] - x.frame_range[0])
            act.name = name
            add_track(arm, name, act)
        remove(o2)
    faces = sum(len(m.data.polygons) for m in meshes)
    if max_faces and faces > max_faces:
        for m in meshes:
            decimate(m, max_faces / faces)
    for img in bpy.data.images:
        if img.size[0] >= tex_px:  # always rescale: an untouched image is exported as its original bytes, not re-encoded
            img.scale(tex_px, tex_px)
    print(out.name, "faces", sum(len(m.data.polygons) for m in meshes), "height", round(max(m.dimensions.z for m in meshes), 2))
    export(out, [arm] + meshes, fmt=fmt, quality=quality, frame_step=frame_step, light=frame_step > 1)


def main():
    a = args()
    only = set(filter(None, a.only.split(",")))
    root = Path(os.path.expanduser("~/code/indore-saathi/out/3d"))
    if only:
        if "owner" in only or "b8" in only:  # B8 scene: the stall owner (blender/owner_fal.py): idle, talk, wave
            o = root / "owner" / "rig"
            rigged_with_clips(o / "rigged.glb", {k: o / f"clip_{k}.glb" for k in ("idle", "talk", "wave")},
                              a.out / "owner.glb", 1024, max_faces=7000, fmt="WEBP", quality=80, frame_step=2)
        if "b8" in only:  # B8 scene: lighter copies for the compact circle (WebP, fewer faces and keys, only used clips)
            r2 = root / "hero" / "rig2"
            rigged_with_clips(r2 / "rigged.glb", {k: r2 / f"clip_{k}.glb" for k in ("idle", "walk", "wave", "phone")},
                              a.out / "hero.glb", 1024, fmt="WEBP", quality=82, frame_step=2)
            for d in sorted((root / "citizens").iterdir()):
                if (d / "rigged.glb").exists():
                    rigged_with_clips(d / "rigged.glb", {k: d / f"clip_{k}.glb" for k in ("idle", "chat", "walk")},
                                      a.out / f"citizen_{d.name}.glb", 512, max_faces=4200, fmt="WEBP", quality=80, frame_step=2)
        if "hero2" in only:  # the hero re-rigged with more clips (hero_fal.py rig2): idle, wave, phone, walking with phone
            r2 = root / "hero" / "rig2"
            rigged_with_clips(r2 / "rigged.glb", {"idle": r2 / "clip_idle.glb", "walk": r2 / "clip_walk.glb",
                                                  "run": r2 / "clip_run.glb", "wave": r2 / "clip_wave.glb",
                                                  "phone": r2 / "clip_phone.glb", "phonewalk": r2 / "clip_phonewalk.glb"},
                              a.out / "hero.glb", 2048)
        if "citizens" in only:  # citizens_fal.py: one GLB each, 1024 px texture, at most 8k faces
            for d in sorted((root / "citizens").iterdir()):
                if (d / "rigged.glb").exists():
                    rigged_with_clips(d / "rigged.glb", {k: d / f"clip_{k}.glb" for k in ("idle", "chat", "phone", "walk")},
                                      a.out / f"citizen_{d.name}.glb", 1024, max_faces=8000)
        if "hero" in only:
            hdir = a.hero_dir or root / "hero"
            hero(a.out, hdir)
        if "quaternius" not in only:
            return
    hdir = a.hero_dir or (Path(__file__).resolve().parents[1].parent / "indore-saathi" / "out" / "3d" / "hero")
    if not hdir.exists():
        hdir = Path(os.path.expanduser("~/code/indore-saathi/out/3d/hero"))
    hero(a.out, hdir)
    reset()
    uobjs, uacts = import_gltf(UAL)
    want = {"idle": "Idle_Loop", "walk": "Walk_Loop"}
    acts = {k: next(x for x in uacts if x.name == v) for k, v in want.items()}
    for x in uacts:
        if x not in acts.values():
            bpy.data.actions.remove(x)
    remove(uobjs)
    person(a.out, "Superhero_Male_FullBody", "Hair_SimpleParted", 0.93, "people_m", a.ratio, acts)
    person(a.out, "Superhero_Female_FullBody", "Hair_Long", 0.56, "people_f", a.ratio, acts)


main()
