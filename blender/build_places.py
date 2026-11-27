"""The two walkable places for /explore (B5 priority 2): Rajwada and BCC, each a GLB with its lighting baked in.

    scripts/blender/run_blender.sh places blender/build_places.py --out web/public/3d [--only rajwada] [--size 2048]

Per place, in metres around its places.json point (x east, y north):
  - OSM buildings within about 320 m, extruded (heights guessed by type), their light baked into vertex colours
    (a fixed sun from the south-west plus sky: one directional term and an ambient term, and a darker foot);
  - OSM roads as flat ribbons, and a ground disc;
  - the landmark (Rajwada or BCC) modelled in blender/city_lib.py, its light baked by Cycles into a texture
    (sun and sky, with shadows and bounce light);
writes <out>/<place>.glb (Draco) and <out>/<place>.json (footprints for walking, the landmark outline, label points).
The runtime draws everything unlit (MeshBasicMaterial): what you see is the baked light.
"""
from __future__ import annotations

import argparse
import json
import math
import sys
import time
from pathlib import Path

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
import city_lib as C  # noqa: E402

R_MAX = 330.0


def args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", type=Path, default=Path("web/public/3d"))
    ap.add_argument("--only", default="")
    ap.add_argument("--size", type=int, default=2048)
    ap.add_argument("--samples", type=int, default=96)
    return ap.parse_args(argv)


def gpu():
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        prefs.compute_device_type = "METAL"
        prefs.get_devices()
        for d in prefs.devices:
            d.use = True
        bpy.context.scene.cycles.device = "GPU"
    except Exception as e:  # CPU still works, slower
        print("no GPU for Cycles:", e)


def bake_landmark(ob, size: int, samples: int, name: str) -> None:
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    gpu()
    sc.cycles.samples = samples
    sc.cycles.use_denoising = False
    me = ob.data
    uv = me.uv_layers.new(name="bake")
    me.uv_layers.active = uv
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.002, area_weight=0.0, scale_to_bounds=True)
    bpy.ops.object.mode_set(mode="OBJECT")
    img = bpy.data.images.new(f"{name}_baked", size, size, alpha=False)
    m = ob.data.materials[0]
    nt = m.node_tree
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    uvn = nt.nodes.new("ShaderNodeUVMap")
    uvn.uv_map = "bake"
    nt.links.new(uvn.outputs["UV"], tex.inputs["Vector"])
    nt.nodes.active = tex
    sc.render.bake.use_pass_direct = True
    sc.render.bake.use_pass_indirect = True
    sc.render.bake.use_pass_color = True
    sc.render.bake.margin = 6
    t = time.time()
    bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT", "COLOR"}, use_clear=True, margin=6)
    print(f"{name}: baked {size}px in {time.time() - t:.0f}s")
    # the baked image becomes the base colour (sRGB, as the bake wrote it)
    bs = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    for l in list(bs.inputs["Base Color"].links):
        nt.links.remove(l)
    nt.links.new(tex.outputs["Color"], bs.inputs["Base Color"])
    bs.inputs["Emission Strength"].default_value = 0.0
    for l in list(bs.inputs["Emission Strength"].links):
        nt.links.remove(l)
    img.file_format = "JPEG"


def light_rig():
    sc = bpy.context.scene
    w = bpy.data.worlds.new("sky")
    sc.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = C.lin("#b9cde6")
    bg.inputs["Strength"].default_value = 0.9
    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy = 3.2
    sun.color = (1.0, 0.95, 0.86)
    sun.angle = math.radians(3)
    so = bpy.data.objects.new("sun", sun)
    sc.collection.objects.link(so)
    so.rotation_euler = (-C.SUN_WEB).to_track_quat("-Z", "Y").to_euler()


def build_place(pid: str, a) -> dict:
    C.reset()
    P = C.places()
    p = P[pid]
    f = C.to_local(p["lat"], p["lon"])
    data = C.load(f"osm_{pid}.json")
    t0 = time.time()
    if pid == "rajwada":
        outline = [(-44.5, -32.8), (45.0, -32.8), (45.0, 32.0), (-44.5, 32.0)]
    else:
        outline = C.clean(C.load("outline_bcc.json")["p"])
    city = C.MB(f"{pid}_city")
    n, foot = C.add_buildings(city, data, skip=[C.offset_poly(C.clean(outline), 4.0)], modern=(pid == "bcc"),
                              lit=C.LIT_WEB, max_r=R_MAX, ao=0.22)
    # ground and roads (colours are final: the runtime draws them unlit)
    city.mat = C.TEX_ASPHALT
    C.add_roads(city, data["roads"], col=C.lin("#9a958d"), minor_col=C.lin("#b0aa9e"), max_r=R_MAX, z=0.05)
    city.mat = 0
    city.disc(0, 0, R_MAX + 30, 0.0, C.lin("#d6cdbb"), seg=72)
    polys = [C.clean(b["p"]) for b in data["buildings"]] + [C.clean(outline)]
    polys = [q for q in polys if len(q) >= 3]
    if pid == "rajwada":
        # the garden with Ahilya Bai's statue, north-east of the palace (OSM park way 1526425187, centre about (90, 52))
        city.mat = C.TEX_LAWN
        city.prism([(52, 36), (128, 36), (128, 72), (52, 72)], 0.0, 0.08, C.lin("#b9d59a"), lit=C.LIT_WEB, top=True)
        city.mat = 0
        city.cylinder(90, 54, 0.08, 1.6, 1.4, C.lin("#e8dcc4"), seg=10, lit=C.LIT_WEB)  # the statue's plinth
        city.cylinder(90, 54, 1.6, 3.6, 0.45, C.lin("#7a6a58"), seg=8, lit=C.LIT_WEB)
        keep = [(-60, 33, 50, 105)]  # the open ground in front of the gate stays open
        # the paved forecourt in front of the gate (generated sandstone paving), up to the houses across the square
        city.mat = C.TEX_PAVING
        city.prism([(-46, 32.5), (50, 32.5), (50, 92), (-46, 92)], 0.0, 0.04, C.lin("#e8e0d0"), lit=C.LIT_WEB)
        city.mat = 0
    else:
        keep = [(60, -80, 160, 20)]  # the open ground east of Gate 2, where you arrive
    nt = C.add_trees(city, polys, data["roads"], 260, seed=31 if pid == "rajwada" else 37, max_r=R_MAX, keep_out=keep, lit=C.LIT_WEB)
    print(f"{pid}: {nt} trees")
    # one object per material (walls with each facade, roads, lawn, the rest), so /explore can texture each
    city_objs = list(city.build_split().values())
    for o in city_objs:
        C.assign(o, C.mat_vcol(f"{pid}_city_bake", rough=0.9))  # diffuse while the landmark bakes, unlit after
    print(f"{pid}: {n} buildings ({time.time() - t0:.1f}s)")

    lm = C.MB(f"{pid}_landmark")
    labels = {}
    if pid == "rajwada":
        info = C.rajwada(lm)
        labels["rajwada"] = [0.0, 40.0]
        spawn = [10.0, 75.0]
    else:
        g2 = f(P["bcc-gate-2"]["lat"], P["bcc-gate-2"]["lon"])
        info = C.bcc(lm, outline, gate2_pt=g2)
        spawn = [112.0, -38.0]  # open ground east of Gate 2, nothing tall within 30 m (checked against the footprints)
    ob_lm = lm.build()
    C.assign(ob_lm, C.mat_vcol(f"{pid}_landmark", rough=0.8))
    C.add_textures(ob_lm.data.materials[0])  # generated sandstone, teak, paving, cladding: baked in with the light
    if info.get("sign"):
        info["sign"].data.materials[0].node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = C.lin("#24405f")
    light_rig()
    bake_landmark(ob_lm, a.size, a.samples, pid)
    for o in city_objs:
        C.assign(o, C.mat_vcol(o.name, unlit=True))
    if info.get("sign"):  # bake the sign's light into its vertex colours instead: a flat dark blue reads fine
        so = info["sign"]
        me = so.data
        ca = me.color_attributes.new("col", "FLOAT_COLOR", "CORNER")
        ca.data.foreach_set("color", list(C.lin("#24405f")) * len(me.loops))
        C.assign(so, C.mat_vcol("sign", unlit=True))

    # labels from places.json within reach of this place
    for q in P.values():
        x, y = f(q["lat"], q["lon"])
        if math.hypot(x, y) < R_MAX and q["id"] not in labels:
            labels[q["id"]] = [round(x, 1), round(y, 1)]
    road_lines = []
    for r in data["roads"]:
        w = C.ROAD_W.get(r["k"])
        if not w or w < 4:
            continue
        pts = [[round(x, 1), round(y, 1)] for x, y in r["p"] if math.hypot(x, y) < R_MAX + 40]
        if len(pts) >= 2:
            road_lines.append({"k": r["k"], "w": w, "p": pts})
    meta = {
        "place": pid, "name": p["name_en"], "lat": p["lat"], "lon": p["lon"], "radius_m": R_MAX,
        "landmark": [[round(x, 1), round(y, 1)] for x, y in C.clean(outline)],
        "buildings": foot, "roads": road_lines, "labels": labels, "spawn": spawn,
        "frame": "metres from the place's places.json point: x east, y north (three.js: x, -z)",
        "source": "OSM (c) OpenStreetMap contributors, ODbL; " + data.get("source", ""),
    }
    if pid == "bcc":
        meta["gate2"] = [round(info["gate2"][0], 1), round(info["gate2"][1], 1)]
    return meta


def export(pid: str, out: Path, meta: dict) -> None:
    out.mkdir(parents=True, exist_ok=True)
    for ob in bpy.context.scene.objects:
        ob.select_set(ob.type == "MESH")
    path = out / f"{pid}.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(path.resolve()), export_format="GLB", use_selection=True, export_apply=True,
        export_vertex_color="ACTIVE", export_image_format="JPEG", export_jpeg_quality=82,
        export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6,
        export_draco_position_quantization=14, export_draco_color_quantization=8, export_draco_texcoord_quantization=16,
        export_materials="EXPORT", export_animations=False, export_lights=False, export_cameras=False,
    )
    (out / f"{pid}.json").write_text(json.dumps(meta, separators=(",", ":"), ensure_ascii=False))
    print(f"{pid}: {path} {path.stat().st_size / 1e6:.2f} MB; json {(out / f'{pid}.json').stat().st_size / 1e3:.0f} KB")


def main():
    a = args()
    for pid in ("rajwada", "bcc"):
        if a.only and pid != a.only:
            continue
        meta = build_place(pid, a)
        export(pid, a.out, meta)


main()
