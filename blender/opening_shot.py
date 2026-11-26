"""The opening shot (B5 priority 1): Rajwada at dusk, a sweep across the city, ending on the Brilliant Convention Centre.

    scripts/blender/run_blender.sh opening blender/opening_shot.py --out out/3d/frames            # all frames
    scripts/blender/run_blender.sh opening-test blender/opening_shot.py --out out/3d/test --frames 1,120,250,360 --pct 50

Renders PNG frames with EEVEE; scripts/blender/encode_opening.sh turns them into out/3d/opening.mp4 with the captions.
Run the full render from a frozen worktree (CLAUDE.md, long runs). Stylised 3D: OSM footprints extruded with guessed
heights, procedural blocks where OSM has none, the two landmarks modelled by hand (blender/city_lib.py).
"""
from __future__ import annotations

import argparse
import math
import random
import sys
import time
from pathlib import Path

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
import city_lib as C  # noqa: E402

FPS = 24
FRAMES = 360  # 15 s
FOG = (C.lin("#8a6a74"), 2300.0)  # the generated sky's horizon colour (about #936669), a touch cooler


def args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", type=Path, default=Path("out/3d/frames"))
    ap.add_argument("--frames", default="", help="comma list or a-b (default all)")
    ap.add_argument("--pct", type=int, default=100)
    ap.add_argument("--samples", type=int, default=24)
    ap.add_argument("--save-blend", type=Path)
    return ap.parse_args(argv)


def sky_image(nt, path, az_glow: float, glow_u: float, v_horizon: float, el_top: float):
    """A sky picture (not a true panorama) mapped by direction: u from the azimuth, v from the elevation."""
    if not path.exists():
        return None
    N, L = nt.nodes, nt.links
    tc = N.new("ShaderNodeTexCoord")
    sep = N.new("ShaderNodeSeparateXYZ")
    L.new(tc.outputs["Generated"], sep.inputs[0])

    def m(op, a, b=None):
        n = N.new("ShaderNodeMath")
        n.operation = op
        for i, x in enumerate((a, b)):
            if x is None:
                continue
            if isinstance(x, (int, float)):
                n.inputs[i].default_value = float(x)
            else:
                L.new(x, n.inputs[i])
        return n.outputs[0]

    az = m("ARCTAN2", sep.outputs["X"], sep.outputs["Y"])  # from north, clockwise
    u = m("FRACT", m("ADD", m("DIVIDE", m("SUBTRACT", az, math.radians(az_glow)), 2 * math.pi), glow_u + 10.0))
    el = m("ARCSINE", m("MINIMUM", m("MAXIMUM", sep.outputs["Z"], -1.0), 1.0))
    v = m("ADD", m("MULTIPLY", el, (1 - v_horizon) / math.radians(el_top)), v_horizon)
    v = m("MINIMUM", m("MAXIMUM", v, 0.002), 0.998)
    cv = N.new("ShaderNodeCombineXYZ")
    L.new(u, cv.inputs[0])
    L.new(v, cv.inputs[1])
    tex = N.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(str(path))
    tex.extension = "REPEAT"
    L.new(cv.outputs[0], tex.inputs["Vector"])
    return tex


CLIP_NAMES = ("phonewalk", "idle", "chat", "phone", "walk", "wave", "run")


def clipname(n: str) -> str:
    low = n.lower()
    for k in CLIP_NAMES:
        if low == k or low.startswith(k + ".") or low.endswith("|" + k) or ("|" + k + "|") in low or low.startswith(k + "|"):
            return k
    return low


def add_people(sc, glbs: dict, spots: list, seed: int):
    """Place figures: spots are (x, y, facing_deg, character, clip). Each is a copy of the character's armature and
    mesh (the mesh data shared), playing its clip from the NLA at a random offset, so groups do not move in step."""
    R = random.Random(seed)
    loaded = {}
    for name, path in glbs.items():
        if not path.exists():
            continue
        before = set(bpy.data.objects)
        acts0 = set(bpy.data.actions)
        bpy.ops.import_scene.gltf(filepath=str(path))
        objs = [o for o in bpy.data.objects if o not in before]
        arm = next((o for o in objs if o.type == "ARMATURE"), None)
        if arm is None:
            continue
        for o in objs:
            if o.type == "MESH" and o.name.lower().startswith("icosphere"):
                bpy.data.objects.remove(o, do_unlink=True)
        meshes = [o for o in bpy.data.objects if o.type == "MESH" and o.parent == arm]
        clips = {clipname(a.name): a for a in bpy.data.actions if a not in acts0}
        if arm.animation_data:
            arm.animation_data.action = None
            for t in list(arm.animation_data.nla_tracks):
                arm.animation_data.nla_tracks.remove(t)
        arm.location = (0, 0, -500)  # the original stays out of sight; copies are placed
        loaded[name] = (arm, meshes, clips)
    n = 0
    for x, y, face, who, clip in spots:
        if who not in loaded:
            continue
        arm, meshes, clips = loaded[who]
        act = clips.get(clip) or clips.get("idle") or next(iter(clips.values()), None)
        a2 = arm.copy()
        sc.collection.objects.link(a2)
        a2.location = (x, y, 0)
        r0 = arm.rotation_euler
        # an imported glTF figure faces -Y (south); turn it to face `face` degrees clockwise from north
        a2.rotation_euler = (r0[0], r0[1], r0[2] + math.pi - math.radians(face))
        a2.scale = (arm.scale[0] * R.uniform(0.96, 1.04),) * 3
        for me in meshes:
            m2 = me.copy()
            sc.collection.objects.link(m2)
            m2.parent = a2
            for mod in m2.modifiers:
                if mod.type == "ARMATURE":
                    mod.object = a2
        if act:
            ad = a2.animation_data_create()
            tr = ad.nla_tracks.new()
            st = tr.strips.new(act.name, 1, act)
            if len(act.slots):
                st.action_slot = act.slots[0]
            st.frame_start = 1 - R.uniform(0, act.frame_range[1] - act.frame_range[0])
            st.repeat = 40
            st.scale = R.uniform(0.9, 1.1)
        n += 1
    print(f"people placed: {n}")


def build():
    C.reset()
    sc = bpy.context.scene
    P = C.places()
    raj, bcc = P["rajwada"], P["bcc"]
    f = C.to_local(raj["lat"], raj["lon"])
    bx, by = f(bcc["lat"], bcc["lon"])
    fb = C.to_local(bcc["lat"], bcc["lon"])
    t0 = time.time()

    corr = C.load("osm_corridor.json") if (C.DATA / "osm_corridor.json").exists() else {"buildings": [], "roads": []}
    raj_outline = [(-44.5, -32.8), (45.0, -32.8), (45.0, 32.0), (-44.5, 32.0)]
    bcc_out_local = C.clean(C.load("outline_bcc.json")["p"])
    bcc_outline = [(x + bx, y + by) for x, y in bcc_out_local]

    # ---- city: OSM buildings (corridor + both places), dedup by id
    sets = [(corr, 0.0, 0.0, False), (C.load("osm_rajwada.json"), 0.0, 0.0, False),
            (C.load("osm_bcc.json"), bx, by, True)]
    seen = set()
    city = C.MB("city")
    centres = []
    for data, dx, dy, modern in sets:
        d2 = {"buildings": [b for b in data["buildings"] if b["id"] not in seen]}
        for b in d2["buildings"]:
            seen.add(b["id"])
        # BCC's surroundings are newer and taller: treat buildings near it as modern
        mod = [b for b in d2["buildings"] if math.hypot(b["p"][0][0] + dx - bx, b["p"][0][1] + dy - by) < 900]
        old = [b for b in d2["buildings"] if b not in mod]
        C.add_buildings(city, {"buildings": old}, dx, dy, skip=[raj_outline, bcc_outline], modern=False)
        C.add_buildings(city, {"buildings": mod}, dx, dy, skip=[raj_outline, bcc_outline], modern=True)
        for b in d2["buildings"]:
            c = C.centroid(b["p"])
            centres.append((c[0] + dx, c[1] + dy))
    print(f"osm buildings: {len(seen)} ({time.time() - t0:.0f}s)")

    # ---- procedural blocks where OSM has no buildings (stylised filler), off the roads
    roads_all = []
    for data, dx, dy in ((corr, 0, 0), (C.load("osm_rajwada.json"), 0, 0), (C.load("osm_bcc.json"), bx, by)):
        for r in data["roads"]:
            roads_all.append((r["k"], [(x + dx, y + dy) for x, y in r["p"]]))
    grid = {}
    G = 30.0
    for x, y in centres:
        grid.setdefault((int(x // G), int(y // G)), 1)
    road_cells = set()
    for k, line in roads_all:
        w = C.ROAD_W.get(k, 0)
        if w < 6:
            continue
        for i in range(len(line) - 1):
            a, b = Vector(line[i]), Vector(line[i + 1])
            steps = max(1, int((b - a).length / 6))
            for s in range(steps + 1):
                p = a + (b - a) * (s / steps)
                road_cells.add((int(p.x // 10), int(p.y // 10)))
    rnd = random.Random(11)
    pal = [C.lin(h) for h in C.PALETTE]
    trees = C.MB("trees")
    tree_cols = [C.lin("#3f5a32"), C.lin("#4c6b3a"), C.lin("#355028")]
    nfill = 0
    S = 26.0
    xs = (-1700, 4600)
    ys = (-1300, 6400)
    for gx in range(int(xs[0] / S), int(xs[1] / S)):
        for gy in range(int(ys[0] / S), int(ys[1] / S)):
            x = gx * S + rnd.uniform(-5, 5)
            y = gy * S + rnd.uniform(-5, 5)
            if rnd.random() < 0.40:
                continue
            cx, cy = int(x // G), int(y // G)
            if any((cx + i, cy + j) in grid for i in (-1, 0, 1) for j in (-1, 0, 1)):
                continue
            if any((int(x // 10) + i, int(y // 10) + j) in road_cells for i in (-1, 0, 1) for j in (-1, 0, 1)):
                continue
            if math.hypot(x, y) < 140 or math.hypot(x - bx, y - by) < 480:
                continue
            if rnd.random() < 0.24:  # a clump of trees instead of a block
                for _ in range(rnd.randint(2, 5)):
                    trees.dome(x + rnd.uniform(-8, 8), y + rnd.uniform(-8, 8), rnd.uniform(1.0, 2.5), rnd.uniform(3.0, 6.0),
                               tree_cols[rnd.randrange(3)], seg=7, rings=2, point=0.3)
                continue
            near_bcc = math.hypot(x - bx, y - by) < 1400
            sx, sy = rnd.uniform(9, 19), rnd.uniform(9, 19)
            h = rnd.uniform(6, 14) if not near_bcc else rnd.uniform(8, 30 if rnd.random() < 0.25 else 16)
            if rnd.random() < 0.012:  # now and then a tower
                h = rnd.uniform(35, 70)
            col = pal[rnd.randrange(len(pal))]
            rot = rnd.uniform(-0.25, 0.25) + (0.52 if near_bcc else 0.0)
            c_, s_ = math.cos(rot), math.sin(rot)
            pts = [(x + px * c_ - py * s_, y + px * s_ + py * c_) for px, py in ((-sx / 2, -sy / 2), (sx / 2, -sy / 2), (sx / 2, sy / 2), (-sx / 2, sy / 2))]
            city.mat = C.TEX_FACADE_MOD if h >= 16 else C.TEX_FACADE_OLD
            city.prism(pts, 0, h, col, roof=C.ROOFS[rnd.randrange(len(C.ROOFS))], rnd=rnd.random())
            city.mat = 0
            if rnd.random() < 0.35:
                city.cylinder(x + rnd.uniform(-2, 2), y + rnd.uniform(-2, 2), h, h + 1.3, 0.75, C.TANK, seg=6)
            nfill += 1
    print(f"filler blocks: {nfill}")
    ob_city = city.build()
    C.assign(ob_city, C.mat_vcol("buildings", windows=True, window_dark=False, lit_threshold=0.74, emit_color=C.lin("#ffc27a"),
                                 emit_strength=2.6, fog=FOG))
    C.add_textures(ob_city.data.materials[0])  # the generated facades, tinted by each building's colour
    ob_tr = trees.build()
    C.assign(ob_tr, C.mat_vcol("trees", rough=0.9, fog=FOG))

    # ---- roads and street lights
    rd = C.MB("roads")
    rd.mat = C.TEX_ASPHALT
    C.add_roads(rd, [{"k": k, "p": line} for k, line in roads_all])
    rd.mat = C.TEX_PAVING  # Rajwada's paved forecourt, as in /explore
    rd.prism([(-46, 32.5), (50, 32.5), (50, 92), (-46, 92)], 0.0, 0.04, C.lin("#b8ab98"))
    ob_rd = rd.build()
    C.assign(ob_rd, C.mat_vcol("roads", rough=0.95, fog=FOG))
    C.add_textures(ob_rd.data.materials[0], strength=0.8)
    lamps = C.MB("lamps")
    lrnd = random.Random(5)
    for k, line in roads_all:
        w = C.ROAD_W.get(k, 0)
        if w < 9:
            continue
        acc = 0.0
        for i in range(len(line) - 1):
            a, b = Vector(line[i]), Vector(line[i + 1])
            L = (b - a).length
            if L < 0.1:
                continue
            d = (b - a) / L
            n = Vector((-d.y, d.x))
            t = (32 - acc) % 32
            while t < L:
                p = a + d * t
                for side in (-1, 1):
                    q = p + n * side * (w / 2 + 1.2)
                    lamps.box(q.x, q.y, 6.5, 0.9, 0.9, 0.5, C.lin("#ffd9a0"), emit=1.0, rnd=lrnd.random())
                t += 32
            acc = (acc + L) % 32
    ob_l = lamps.build()
    C.assign(ob_l, C.mat_vcol("lamps", emit_color=C.lin("#ffcf8a"), emit_strength=40.0))
    # Moving traffic: a few hundred warm and red lights along the big roads
    big = [line for k, line in roads_all if C.ROAD_W.get(k, 0) >= 13]
    cars = C.MB("cars")
    car_paths = []
    crnd = random.Random(9)
    for line in big:
        L = sum((Vector(line[i + 1]) - Vector(line[i])).length for i in range(len(line) - 1))
        for _ in range(int(L / 45)):
            car_paths.append((line, crnd.uniform(0, L), crnd.choice((-1, 1)), crnd.uniform(9, 14)))
    print(f"lamps on big roads; {len(car_paths)} cars")

    # ---- ground
    gr = C.MB("ground")
    gr.face([(-40000, -40000, 0), (40000, -40000, 0), (40000, 40000, 0), (-40000, 40000, 0)], col=C.lin("#3e3b36"))
    ob_g = gr.build()
    C.assign(ob_g, C.mat_vcol("ground", rough=1.0, fog=FOG))

    # ---- Rajwada (lit windows, warm floodlights)
    rj = C.MB("rajwada")
    info = C.rajwada(rj, emit_windows=True)
    ob_rj = rj.build()
    C.assign(ob_rj, C.mat_vcol("rajwada", rough=0.75, emit_color=C.lin("#ffb766"), emit_strength=5.0, fog=FOG))
    C.add_textures(ob_rj.data.materials[0])  # generated sandstone, teak and paving (blender/textures_fal.py)
    for x in range(-40, 44, 10):
        L = bpy.data.lights.new(f"flood{x}", "SPOT")
        L.energy = 6000
        L.color = (1.0, 0.72, 0.42)
        L.spot_size = math.radians(70)
        L.spot_blend = 0.6
        o = bpy.data.objects.new(f"flood{x}", L)
        sc.collection.objects.link(o)
        o.location = (x, 44.0, 0.6)
        tgt = Vector((x * 0.95, 32.0, 16.0))
        o.rotation_euler = (tgt - o.location).to_track_quat("-Z", "Y").to_euler()
    gl = bpy.data.lights.new("gate", "POINT")
    gl.energy = 3000
    gl.color = (1.0, 0.7, 0.4)
    og = bpy.data.objects.new("gate", gl)
    sc.collection.objects.link(og)
    og.location = (0, 38, 4)

    # ---- BCC (lit glass and sign)
    bc = C.MB("bcc")
    g2 = fb(C.places()["bcc-gate-2"]["lat"], C.places()["bcc-gate-2"]["lon"])
    binfo = C.bcc(bc, bcc_out_local, gate2_pt=g2, emit_windows=True)
    ob_b = bc.build()
    ob_b.location = (bx, by, 0)
    if binfo["sign"]:
        binfo["sign"].location.x += bx
        binfo["sign"].location.y += by
    C.assign(ob_b, C.mat_vcol("bcc", rough=0.4, emit_color=C.lin("#ffd8a8"), emit_strength=1.2, fog=FOG))
    C.add_textures(ob_b.data.materials[0])
    for i, (dx, dy) in enumerate(((-60, -70), (40, -90), (110, -20))):
        L = bpy.data.lights.new(f"bccflood{i}", "SPOT")
        L.energy = 25000
        L.color = (0.95, 0.9, 1.0)
        L.spot_size = math.radians(60)
        o = bpy.data.objects.new(f"bccflood{i}", L)
        sc.collection.objects.link(o)
        o.location = (bx + dx, by + dy, 2.0)
        o.rotation_euler = (Vector((bx, by, 10)) - o.location).to_track_quat("-Z", "Y").to_euler()

    # ---- people: original citizens made on fal (blender/citizens_fal.py) and the hero, in the square and at the venue
    web3d = C.ROOT / "web" / "public" / "3d"
    glbs = {n: web3d / f"citizen_{n}.glb" for n in ("asha", "ramesh", "neha", "vikram", "kamla")}
    glbs["hero"] = web3d / "hero.glb"
    square = [  # x, y (metres from Rajwada's centre, its gate faces north at y = 34), facing (deg from north), who, clip
        (17.5, 77.0, 235, "hero", "phone"),  # the citizen with Saathi on his phone, close to the opening camera
        (-6.0, 44.0, 120, "asha", "chat"), (-3.5, 45.5, 250, "kamla", "chat"), (-7.5, 47.0, 160, "ramesh", "idle"),
        (11.0, 51.0, 80, "vikram", "chat"), (13.5, 51.5, 260, "neha", "chat"),
        (-20.0, 58.0, 200, "neha", "phone"), (-24.0, 55.5, 170, "ramesh", "idle"), (30.0, 46.0, 190, "asha", "idle"),
        (33.0, 48.5, 230, "vikram", "phone"), (-35.0, 50.0, 100, "kamla", "chat"), (-32.5, 51.0, 280, "asha", "chat"),
        (40.0, 60.0, 210, "ramesh", "idle"), (-12.0, 68.0, 90, "vikram", "chat"), (-9.5, 68.5, 270, "kamla", "chat"),
        (5.0, 40.0, 180, "neha", "idle"), (-28.0, 76.0, 150, "asha", "phone"), (45.0, 72.0, 120, "kamla", "idle"),
        (47.5, 73.0, 290, "ramesh", "chat"), (-40.0, 66.0, 140, "vikram", "idle"), (24.0, 40.5, 175, "ramesh", "phone"),
        (-16.0, 41.0, 200, "asha", "idle"),
    ]
    venue = []
    vr = random.Random(5)
    for cx, cy, k in ((-30, -58, 5), (0, -64, 4), (25, -70, 3), (92, -20, 6), (-62, -46, 3)):
        for j in range(k):
            a_ = vr.uniform(0, 2 * math.pi)
            venue.append((bx + cx + math.cos(a_) * vr.uniform(0.8, 3.0), by + cy + math.sin(a_) * vr.uniform(0.8, 3.0),
                          vr.uniform(0, 360), vr.choice(list(glbs)[:5]), vr.choice(("idle", "chat", "phone"))))
    add_people(sc, glbs, square + venue, seed=27)

    # ---- sky and sun: dusk, the sun just above the horizon in the west-south-west
    w = bpy.data.worlds.new("dusk")
    sc.world = w
    w.use_nodes = True
    nt = w.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    # the generated dusk sky (blender/textures_fal.py, Flux 3), wrapped round the horizon: its glow toward the sun
    # (WSW, 250 degrees), the horizon row at 10% from the bottom, the top of the picture 60 degrees up; the seam ESE
    S = 0.55
    sky = sky_image(nt, C.TEX_DIR / "sky_dusk.jpg", az_glow=250, glow_u=0.2, v_horizon=0.10, el_top=60)
    if sky is None:  # no picture: Blender's own dusk sky
        sky = nt.nodes.new("ShaderNodeTexSky")
        sky.sky_type = "MULTIPLE_SCATTERING"
        sky.sun_elevation = math.radians(1.2)
        sky.sun_rotation = math.radians(250)
        sky.sun_intensity = 0.25
        sky.air_density = 1.2
        sky.aerosol_density = 2.5
        S = 0.22
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = S
    out = nt.nodes.new("ShaderNodeOutputWorld")
    # below the horizon (past the ground's far edge) the haze colour, blended in over a degree or two
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Generated"], sep.inputs[0])
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = 0.035
    mr.inputs["From Max"].default_value = -0.01
    nt.links.new(sep.outputs["Z"], mr.inputs["Value"])
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    nt.links.new(mr.outputs[0], mix.inputs[0])
    nt.links.new(sky.outputs[0], mix.inputs[6])
    mix.inputs[7].default_value = tuple(c / S for c in FOG[0][:3]) + (1.0,)
    nt.links.new(mix.outputs[2], bg.inputs[0])
    nt.links.new(bg.outputs[0], out.inputs[0])
    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy = 1.2
    sun.color = (1.0, 0.62, 0.38)
    sun.angle = math.radians(2)
    so = bpy.data.objects.new("sun", sun)
    sc.collection.objects.link(so)
    az = math.radians(250)
    d = Vector((math.sin(az), math.cos(az), math.tan(math.radians(4))))  # towards the sun
    so.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()

    # ---- camera: Rajwada's gate, up and over the city, down to BCC's south-west side
    cam = bpy.data.cameras.new("cam")
    cam.lens = 30
    cam.clip_start = 0.5
    cam.clip_end = 14000
    co = bpy.data.objects.new("cam", cam)
    sc.collection.objects.link(co)
    sc.camera = co
    tg = bpy.data.objects.new("target", None)
    sc.collection.objects.link(tg)
    tr = co.constraints.new("TRACK_TO")
    tr.target = tg
    tr.track_axis = "TRACK_NEGATIVE_Z"
    tr.up_axis = "UP_Y"
    sm = Vector(binfo["sign_mid"]) + Vector((bx, by))
    sn = Vector(binfo["sign_normal"])
    end_cam = sm + sn * 200 + Vector((sn.y, -sn.x)) * 60
    keys = [
        (1, (24, 88, 2.4), (0, 32, 8.5)),
        (96, (2, 72, 10), (0, 32, 17)),
        (160, (30, 125, 115), (600, 1050, 25)),
        (250, (bx * 0.48, by * 0.50, 290), (bx * 0.85, by * 0.82, 0)),
        (306, (bx - 420, by - 820, 180), (sm.x, sm.y, 10)),
        (360, (end_cam.x, end_cam.y, 92), (sm.x - sn.x * 45, sm.y - sn.y * 45, 4)),
    ]
    for fr, cp, tp in keys:
        co.location = cp
        co.keyframe_insert("location", frame=fr)
        tg.location = tp
        tg.keyframe_insert("location", frame=fr)
    # (keyframes default to Bezier with auto-clamped handles under factory settings: smooth starts and stops)

    # ---- cars: small glowing boxes moved along the big roads each frame (headlights one way, tail lights the other)
    car_objs = []
    if car_paths:
        head = C.mat_vcol("carlight", emit_color=C.lin("#ffe0b0"), emit_strength=25.0)
        for i, (line, s0, dirn, v) in enumerate(car_paths[:900]):
            mb = C.MB(f"car{i}")
            col = C.lin("#ffe2b8") if dirn > 0 else C.lin("#ff3a2a")
            mb.box(0, 0, 0.6, 3.2, 1.6, 0.7, col, emit=1.0)
            o = mb.build()
            C.assign(o, head)
            segs = [(Vector(line[i]), Vector(line[i + 1])) for i in range(len(line) - 1)]
            segs = [(a, b) for a, b in segs if (b - a).length > 0.01]
            if segs:
                car_objs.append((o, segs, sum((b - a).length for a, b in segs), s0, dirn, v))

    def place_cars(fr):
        t = fr / FPS
        for o, segs, L, s0, dirn, v in car_objs:
            s = (s0 + dirn * v * t) % L
            for a, b in segs:
                l = (b - a).length
                if s <= l and l > 0:
                    d = (b - a) / l
                    n = Vector((-d.y, d.x)) * (-2.5 * dirn)
                    p = a + d * s + n
                    o.location = (p.x, p.y, 0)
                    o.rotation_euler = (0, 0, math.atan2(d.y, d.x))
                    break
                s -= l

    # ---- render settings
    sc.render.engine = "BLENDER_EEVEE"
    sc.render.fps = FPS
    sc.frame_start, sc.frame_end = 1, FRAMES
    sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
    sc.eevee.use_shadows = True
    sc.eevee.use_raytracing = False
    sc.render.use_motion_blur = True
    sc.render.motion_blur_shutter = 0.18
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.exposure = 0.35
    sc.render.image_settings.file_format = "JPEG"  # 95: about a quarter of a PNG's size, no visible loss after H.264
    sc.render.image_settings.quality = 95
    sc.render.image_settings.color_mode = "RGB"

    # Compositor: a soft bloom on the lights
    ng = bpy.data.node_groups.new("comp", "CompositorNodeTree")
    sc.compositing_node_group = ng
    ng.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    rl = ng.nodes.new("CompositorNodeRLayers")
    gl = ng.nodes.new("CompositorNodeGlare")
    gl.inputs["Type"].default_value = "Bloom"
    gl.inputs["Quality"].default_value = "High"
    gl.inputs["Threshold"].default_value = 1.0
    gl.inputs["Strength"].default_value = 0.55
    gl.inputs["Size"].default_value = 0.6
    go = ng.nodes.new("NodeGroupOutput")
    ng.links.new(rl.outputs["Image"], gl.inputs["Image"])
    ng.links.new(gl.outputs["Image"], go.inputs[0])
    print(f"scene built in {time.time() - t0:.0f}s")
    return place_cars


def main():
    a = args()
    place_cars = build()
    sc = bpy.context.scene
    sc.eevee.taa_render_samples = a.samples
    sc.render.resolution_percentage = a.pct
    if a.save_blend:
        bpy.ops.wm.save_as_mainfile(filepath=str(a.save_blend.resolve()))
    if a.frames:
        if "-" in a.frames:
            s, e = a.frames.split("-")
            frames = list(range(int(s), int(e) + 1))
        else:
            frames = [int(x) for x in a.frames.split(",")]
    else:
        frames = list(range(1, FRAMES + 1))
    a.out.mkdir(parents=True, exist_ok=True)
    t0 = time.time()
    for i, fr in enumerate(frames):
        path = a.out / f"frame_{fr:04d}.jpg"
        if path.exists() and not a.frames:
            continue
        sc.frame_set(fr)
        place_cars(fr)
        sc.render.filepath = str(path.resolve())
        t = time.time()
        bpy.ops.render.render(write_still=True)
        print(f"frame {fr} {time.time() - t:.1f}s ({i + 1}/{len(frames)}, {time.time() - t0:.0f}s total)", flush=True)


main()
