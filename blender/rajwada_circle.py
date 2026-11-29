"""The compact Rajwada circle for the story's chapter 2 and /explore (B8 SCENE lane): one GLB with the palace, the square
in front of its gate, a ring of shopfronts and food carts, trees, lamp posts, a soft edge, and the one original stall.

    scripts/blender/run_blender.sh circle blender/rajwada_circle.py -- --out web/public/3d

Writes web/public/3d/rajwada_circle.glb (Draco, WebP). Stylised, not to scale. Frame: metres, x east, y north, z up,
with Rajwada's places.json point at the origin (the same frame as rajwada.glb; the gate faces north at y 33.6).

- The palace is rajwada.glb's landmark mesh and its baked texture, reused as is (blender/build_places.py made it); the
  city around it is dropped. The rest is new, low-poly and unbranded: no text anywhere except the stall's signboard and
  menu board, which are blank planes (UV 0..1) the runtime paints from web/content/story/stall.json, so a name change
  needs no Blender run.
- Objects by role (the runtime picks the material by name): palace (baked, unlit), ground (paving texture by UV in
  metres, tinted by vertex colour), set and stall (vertex colour, lit), foliage (vertex colour, lit), glow and stall_glow
  (unlit, bright: lamps, shop lights, bulbs), stall_sign and stall_menu (canvas textures).
- Empties carry the layout (glTF extras): at_* points (yaw in three.js terms: atan2(dx, dz) of the facing), ob_* round
  obstacles with radius r, at_lamp_* light positions, at_auto_* the auto's path, at_crowd_* the idle crowd.
No complaint props: no bins, litter or signs of any problem anywhere in 3D.
"""
from __future__ import annotations

import argparse
import math
import random
import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
import city_lib as C  # noqa: E402

CX, CY = 0.0, 52.0  # the circle's centre, north of the gate
R_WALK = 15.0       # the hero walks inside this radius (the runtime reads it from at_center's extras)
R_EDGE = 16.3       # bollards and hedges
L = C.lin


def args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", type=Path, default=Path("web/public/3d"))
    ap.add_argument("--src", type=Path, default=Path("web/public/3d/rajwada.glb"))
    return ap.parse_args(argv)


def polar(a_deg: float, r: float) -> tuple:
    a = math.radians(a_deg)
    return (CX + r * math.cos(a), CY + r * math.sin(a))


class Frame:
    """A local frame: origin (ox, oy), local +y facing the direction `yaw` + 90 degrees (yaw in radians)."""

    def __init__(self, ox, oy, yaw):
        self.ox, self.oy, self.c, self.s, self.yaw = ox, oy, math.cos(yaw), math.sin(yaw), yaw

    def p(self, x, y):
        return (self.ox + x * self.c - y * self.s, self.oy + x * self.s + y * self.c)

    def v(self, x, y):
        return (x * self.c - y * self.s, x * self.s + y * self.c)

    def box(self, mb, x, y, z0, sx, sy, sz, col, **kw):
        px, py = self.p(x, y)
        mb.box(px, py, z0, sx, sy, sz, col, rot=self.yaw, **kw)

    def quad(self, mb, pts, col, uvs=None):
        mb.face([(*self.p(x, y), z) for x, y, z in pts], uvs=uvs, col=col)

    def panel(self, mb, x, y, z0, w, h, col, arch=True, off=0.03):
        mb.panel((*self.p(x, y), 0), (*self.v(1, 0), 0), (*self.v(0, 1), 0), w, h, col, arch=arch, off=off, z0=z0)


def facing(a_deg: float) -> float:
    """The frame yaw for something on the ring at angle a that faces the circle's centre."""
    return math.radians(a_deg + 90)


def yaw3(fx: float, fy: float) -> float:
    """A facing (fx, fy) in Blender's frame as a three.js yaw (rotation.y of a model whose front is +z)."""
    return math.atan2(fx, -fy)


def empty(name, x, y, z=0.0, **extras):
    ob = bpy.data.objects.new(name, None)
    ob.location = (x, y, z)
    for k, v in extras.items():
        ob[k] = v
    bpy.context.scene.collection.objects.link(ob)
    return ob


# ---------------------------------------------------------------------------------------------------------------------


def ground(mb: C.MB):
    """A polar grid round the circle: warm sandstone in the square, darker paving outside; UVs in metres."""
    rings = [0, 2.6, 6, 10, 13, 15.2, 16.8, 20, 28, 44, 80]
    cols = {0: "#a8916f", 13: "#a38c6c", 15.2: "#94806a", 16.8: "#5e544c", 20: "#524a45", 28: "#47403d", 44: "#3d3735", 80: "#35302f"}

    def col(r):
        keys = sorted(cols)
        for a, b in zip(keys, keys[1:]):
            if a <= r <= b:
                t = (r - a) / (b - a)
                ca, cb = L(cols[a]), L(cols[b])
                return tuple(ca[i] + (cb[i] - ca[i]) * t for i in range(3)) + (1.0,)
        return L(cols[keys[-1]])

    seg = 72
    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        for k in range(seg):
            a0, a1 = 2 * math.pi * k / seg, 2 * math.pi * (k + 1) / seg
            q = [(CX + r0 * math.cos(a0), CY + r0 * math.sin(a0)), (CX + r1 * math.cos(a0), CY + r1 * math.sin(a0)),
                 (CX + r1 * math.cos(a1), CY + r1 * math.sin(a1)), (CX + r0 * math.cos(a1), CY + r0 * math.sin(a1))]
            vs = [(x, y, 0.0) for x, y in q]
            cs = [col(r0), col(r1), col(r1), col(r0)]
            if r0 == 0:
                vs, cs = vs[1:], cs[1:]
            mb.face(vs, uvs=[(v[0], v[1]) for v in vs], cols=cs)


def road(mb: C.MB, pts):
    """The lane the auto comes in on, outside the circle, with a kerb line."""
    dense = []
    for i in range(len(pts) - 1):
        for k in range(8):
            t = k / 8
            dense.append((pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t))
    dense.append(pts[-1])
    mb.ribbon(dense, 6.0, 0.02, L("#3a3640"))
    mb.ribbon(dense, 0.18, 0.035, L("#9c9488"))


def tree(mb_set, mb_leaf, x, y, h, r, R: random.Random):
    mb_set.cylinder(x, y, 0, h * 0.55, 0.22, L("#5b4636"), seg=7)
    greens = ["#3f6b3a", "#4a7a3f", "#365f35", "#527f45"]
    for k in range(3):
        dx, dy = R.uniform(-r * 0.35, r * 0.35), R.uniform(-r * 0.35, r * 0.35)
        rr = r * R.uniform(0.62, 0.85)
        mb_leaf.dome(x + dx, y + dy, h * 0.5 + k * r * 0.28, rr, L(R.choice(greens)), seg=9, rings=3)


def lamp(mb_set, mb_glow, x, y):
    post = L("#2a2630")
    mb_set.cylinder(x, y, 0, 0.35, 0.2, post, seg=8)
    mb_set.cylinder(x, y, 0.35, 3.9, 0.07, post, seg=6)
    mb_set.box(x, y, 3.9, 0.5, 0.5, 0.08, post)
    mb_glow.box(x, y, 3.98, 0.34, 0.34, 0.5, L("#ffd08a"))
    mb_set.box(x, y, 4.48, 0.56, 0.56, 0.1, post)
    mb_set.dome(x, y, 4.58, 0.22, post, seg=6, rings=2, point=0.6)


def shopfront(mb, glow, a_deg, r, wall, awning, R: random.Random, h=8.2, w=9.0):
    f = Frame(*polar(a_deg, r), facing(a_deg))
    d = 7.0
    trim = L("#e9dcc3")
    f.box(mb, 0, -d / 2, 0, w, d, h, wall)
    for x0 in (-w / 2, w / 2):  # pilasters
        f.box(mb, x0, 0.05, 0, 0.5, 0.3, h, trim)
    f.box(mb, 0, 0.12, 3.6, w + 0.3, 0.35, 0.3, trim)            # the band over the shop
    f.box(mb, 0, 0.12, h - 0.2, w + 0.4, 0.45, 0.35, trim)       # cornice
    f.box(mb, 0, -0.2, h + 0.15, w, 0.25, 0.8, wall)              # parapet
    # the shop: a lit interior with shelf silhouettes, a shutter half up, an awning
    f.panel(glow, 0, 0.0, 0.15, w - 1.6, 3.1, L("#ffc27a"), arch=False, off=0.02)
    for k in range(5):
        f.box(mb, -2.9 + k * 1.45, 0.05, 0.15, 0.9, 0.12, 1.1 + R.random() * 0.9, L(R.choice(["#6b4a33", "#8a5a3c", "#4f3b2e"])))
    f.box(mb, 0, 0.1, 2.5, w - 1.6, 0.1, 0.75, L("#8d8f94"))
    n = 7
    for k in range(n):  # the awning, in stripes
        x0 = -w / 2 + 0.4 + k * (w - 0.8) / n
        x1 = x0 + (w - 0.8) / n
        c = awning if k % 2 == 0 else L("#efe6d6")
        f.quad(mb, [(x0, 0.3, 3.55), (x1, 0.3, 3.55), (x1, 1.7, 3.0), (x0, 1.7, 3.0)], c)
        f.quad(mb, [(x0, 1.7, 3.0), (x1, 1.7, 3.0), (x1, 1.7, 2.75), (x0, 1.7, 2.75)], c)
    # first floor: arched windows, some lit, a little balcony
    for k in range(3):
        x = -w / 3 + k * w / 3
        lit = R.random() < 0.55
        f.panel(mb, x, 0.0, 4.6, 1.5, 2.3, trim, off=0.03)
        f.panel(glow if lit else mb, x, 0.0, 4.75, 1.1, 1.95, L("#ffcf8f") if lit else L("#2b2230"), off=0.06)
    f.box(mb, 0, 0.45, 4.4, w * 0.8, 0.9, 0.12, L("#6d4a35"))
    for k in range(9):
        f.box(mb, -w * 0.38 + k * w * 0.095, 0.85, 4.52, 0.06, 0.06, 0.8, L("#6d4a35"))
    f.box(mb, 0, 0.85, 5.3, w * 0.8, 0.08, 0.08, L("#6d4a35"))
    return f


def cart(mb, glow, a_deg, r, canopy, goods, R: random.Random):
    """A hand cart (thela) with an umbrella and one bulb; its goods are coloured mounds, no text."""
    f = Frame(*polar(a_deg, r), facing(a_deg))
    wood = L("#7a5236")
    for x in (-0.75, 0.75):  # two cycle wheels
        p = f.p(x, -0.2)
        mb.cylinder(p[0], p[1], 0.0, 0.03, 0.42, L("#1f1d22"), seg=10)
    f.box(mb, 0, -0.2, 0.55, 2.0, 1.1, 0.12, wood)
    f.box(mb, 0, -0.2, 0.67, 1.9, 1.0, 0.28, L("#8f6a46"))
    for k in range(4):
        f.box(mb, -0.6 + k * 0.4, -0.2, 0.95, 0.32, 0.8, 0.12 + R.random() * 0.1, goods)
    f.box(mb, 0.0, 0.25, 0.0, 0.06, 0.06, 0.6, wood)
    pole = f.p(0.0, -0.6)
    mb.cylinder(pole[0], pole[1], 0.6, 2.6, 0.03, L("#cfcfcf"), seg=5)
    mb.dome(pole[0], pole[1], 2.45, 1.3, canopy, seg=10, rings=2, point=-0.6)
    glow.box(pole[0], pole[1], 2.1, 0.12, 0.12, 0.16, L("#fff1c9"))
    return f


def stall(mb, glow, sign, menu, a_deg, r):
    """The one original stall: counter, kadhai, trays, back shelf, striped canopy, string lights, signboard, menu board."""
    f = Frame(*polar(a_deg, r), facing(a_deg))
    wood, wood2 = L("#6e4426"), L("#8a5a35")
    steel = L("#b9bcc0")
    saffron, cream, green = L("#e8892c"), L("#f1e6d2"), L("#2e7d4f")
    f.box(mb, 0, 0, 0, 4.0, 2.6, 0.14, L("#5a4a3e"))                      # platform
    f.box(mb, 0, 0.75, 0.14, 3.6, 0.7, 0.86, wood)                        # counter
    f.box(mb, 0, 1.11, 0.45, 3.6, 0.02, 0.25, saffron)                    # a painted band on its front
    f.box(mb, 0, 1.11, 0.25, 3.6, 0.02, 0.08, green)
    f.box(mb, 0, 0.75, 1.0, 3.75, 0.85, 0.05, steel)                      # steel top
    k = f.p(-1.15, 0.75)                                                  # the kadhai on a stove
    mb.cylinder(k[0], k[1], 1.05, 1.17, 0.18, L("#2a2a2a"), seg=10)
    mb.cylinder(k[0], k[1], 1.17, 1.27, 0.42, L("#1c1c1f"), seg=14)
    glow.disc(k[0], k[1], 0.38, 1.275, L("#e0a040"), seg=14)              # hot oil, lit
    for x, c in ((-0.25, "#f3c64a"), (0.45, "#f08a2a"), (1.15, "#f3e7b0")):  # poha, jalebi, sev trays
        f.box(mb, x, 0.75, 1.05, 0.6, 0.48, 0.05, steel)
        f.box(mb, x, 0.75, 1.1, 0.5, 0.38, 0.09, L(c))
    f.box(mb, 0, -0.95, 0.14, 3.6, 0.45, 1.7, wood2)                      # back shelf
    R = random.Random(11)
    for k2 in range(10):
        p = f.p(-1.6 + k2 * 0.36, -0.95)
        mb.cylinder(p[0], p[1], 1.84, 2.1 + R.random() * 0.15, 0.12, L(R.choice(["#d9a441", "#c2562f", "#e9d9a8", "#8fb06a"])), seg=7)
    for x, y in ((-1.9, 1.15), (1.9, 1.15), (-1.9, -1.2), (1.9, -1.2)):  # posts
        f.box(mb, x, y, 0.14, 0.12, 0.12, 2.75 if y > 0 else 3.05, wood)
    n = 9
    for k2 in range(n):                                                   # striped canopy, sloping to the front
        x0 = -2.15 + k2 * 4.3 / n
        x1 = x0 + 4.3 / n
        c = saffron if k2 % 2 == 0 else cream
        f.quad(mb, [(x0, -1.45, 3.2), (x1, -1.45, 3.2), (x1, 1.45, 2.85), (x0, 1.45, 2.85)], c)
        f.quad(mb, [(x0, -1.45, 3.2), (x0, 1.45, 2.85), (x1, 1.45, 2.85), (x1, -1.45, 3.2)], c)  # underside
        f.quad(mb, [(x0, 1.45, 2.85), (x1, 1.45, 2.85), ((x0 + x1) / 2, 1.47, 2.55)], c)          # scalloped valance
    for k2 in range(14):                                                  # string lights under the front edge
        x = -2.0 + k2 * 4.0 / 13
        p = f.p(x, 1.4)
        glow.box(p[0], p[1], 2.5 - 0.08 * math.sin(math.pi * k2 / 13), 0.08, 0.08, 0.1, L("#ffe2a1"))
    # the signboard above the canopy: a frame, and the blank face (UV 0..1) the runtime paints
    f.box(mb, 0, 1.38, 3.0, 3.9, 0.1, 1.15, L("#3b2a20"))
    f.quad(sign, [(1.85, 1.44, 3.06), (-1.85, 1.44, 3.06), (-1.85, 1.44, 4.09), (1.85, 1.44, 4.09)], (1, 1, 1, 1),
           uvs=[(0, 0), (1, 0), (1, 1), (0, 1)])
    # the menu board on an easel by the right front post, angled to the square
    m = Frame(*f.p(2.55, 1.55), f.yaw - 0.45)
    m.box(mb, 0, -0.05, 0.0, 0.06, 0.06, 1.95, wood)
    m.box(mb, -0.5, -0.05, 0.0, 0.06, 0.06, 1.0, wood)
    m.box(mb, 0.5, -0.05, 0.0, 0.06, 0.06, 1.0, wood)
    m.box(mb, 0, -0.03, 0.85, 1.16, 0.05, 1.12, L("#3b2a20"))
    m.quad(menu, [(0.52, 0.0, 0.9), (-0.52, 0.0, 0.9), (-0.52, 0.0, 1.92), (0.52, 0.0, 1.92)], (1, 1, 1, 1),
           uvs=[(0, 0), (1, 0), (1, 1), (0, 1)])
    return f


def bench(mb, a_deg, r):
    f = Frame(*polar(a_deg, r), facing(a_deg))
    stone = L("#b9a487")
    for x in (-0.8, 0.8):
        f.box(mb, x, 0, 0, 0.3, 0.45, 0.42, stone)
    f.box(mb, 0, 0, 0.42, 2.1, 0.55, 0.1, stone)


def main():
    a = args()
    C.reset()
    R = random.Random(29)
    # the palace: rajwada.glb's landmark, its baked texture kept; the OSM city around it dropped
    bpy.ops.import_scene.gltf(filepath=str(a.src.resolve()))
    for ob in list(bpy.data.objects):
        if ob.type == "MESH" and ob.name.startswith("rajwada_landmark"):
            ob.name = "palace"
        else:
            bpy.data.objects.remove(ob, do_unlink=True)
    palace = bpy.data.objects["palace"]
    palace.data.materials[0].name = "palace"
    for img in bpy.data.images:
        if img.size[0] > 2048:
            img.scale(2048, 2048)

    g, s, leaf, glow = C.MB("ground"), C.MB("set"), C.MB("foliage"), C.MB("glow")
    st, stg, sign, menu = C.MB("stall"), C.MB("stall_glow"), C.MB("stall_sign"), C.MB("stall_menu")
    ground(g)
    obstacles = []

    # the centre: a raised round platform (chabutra) round a peepal tree
    s.cylinder(CX, CY, 0, 0.45, 2.6, L("#bfa684"), seg=24)
    s.cylinder(CX, CY, 0.45, 0.52, 2.75, L("#d8c4a2"), seg=24)
    tree(s, leaf, CX, CY, 8.0, 2.6, R)
    obstacles.append(("chabutra", CX, CY, 3.0))

    # the auto's lane: in from the east, it pulls up at the gap in the edge, then leaves along the palace front
    lane = [(72, 58), (42, 57.5), (27, 55.5), (19.6, 52.5), (19.4, 46), (25, 40.2), (42, 38.6), (80, 38.2)]
    road(s, lane)
    for i, (x, y) in enumerate(lane):
        empty(f"at_auto_{i}", x, y)
    empty("at_auto_stop", 19.5, 51.0)  # where it stops (an index along the path, as a hint)
    sp = polar(0, R_WALK - 1.6)
    empty("at_spawn", sp[0], sp[1], yaw=yaw3(-1, 0.15))

    # shopfronts on the north arc, beyond the edge, facing the square
    walls = [L("#e4c99a"), L("#c9d6d8"), L("#e8b9a4"), L("#dcd0a8")]
    awn = [L("#2e6f9e"), L("#b8432f"), L("#3d8a5a"), L("#7a4aa0")]
    for k, ang in enumerate((28, 62, 96, 130)):
        shopfront(s, glow, ang, 23.5, walls[k], awn[k], R, h=7.6 + R.random() * 1.6)

    # the food stalls: two carts and the one stall with its owner, on the north-west, inside the edge
    cart(s, glow, 118, 12.8, L("#d9442e"), L("#f2c14e"), R)       # a bhutta (roast corn) cart
    cart(s, glow, 174, 12.8, L("#2f7fb6"), L("#e8e0c8"), R)       # a chai cart
    f = stall(st, stg, sign, menu, 146, 12.2)
    obstacles += [("cart_a", *polar(118, 12.6), 1.3), ("cart_b", *polar(174, 12.6), 1.3), ("stall", *f.p(0, -0.1), 2.3),
                  ("stall_l", *f.p(-1.9, 0.9), 0.8), ("stall_r", *f.p(1.9, 0.9), 0.8), ("easel", *f.p(2.55, 1.55), 0.6)]
    empty("at_stall", *f.p(0, 0), yaw=yaw3(*f.v(0, 1)))
    empty("at_owner", *f.p(0.25, 0.05), 0.14, yaw=yaw3(*f.v(0, 1)))
    empty("at_talk", *f.p(0.1, 2.55), yaw=yaw3(*f.v(0, -1)))
    empty("at_sign", *f.p(0, 1.44), 3.57)

    # the mission marker, by the stalls (the runtime draws it; nothing else here hints at a problem)
    mk = polar(168, 7.6)
    empty("at_marker", mk[0], mk[1], r=1.25)
    # Rajwada's story: a spot in front of the gate
    empty("at_gate", 0.0, 38.4, r=4.5, yaw=yaw3(0, -1))

    # lamp posts just inside the edge
    for k, ang in enumerate((22, 70, 108, 196, 238, 302, 338)):
        x, y = polar(ang, R_WALK + 0.6)
        lamp(s, glow, x, y)
        empty(f"at_lamp_{k}", x, y, 4.2)
        obstacles.append((f"lamp_{k}", x, y, 0.35))

    # the soft edge: bollards with a chain, low hedges on the sides near the palace; a gap in the east for the auto
    pts = [a2 for a2 in range(0, 360, 6) if not (-14 <= ((a2 + 180) % 360) - 180 <= 14)]
    for a2 in pts:
        x, y = polar(a2, R_EDGE)
        s.cylinder(x, y, 0, 0.75, 0.13, L("#3a3540"), seg=6)
        s.dome(x, y, 0.75, 0.13, L("#4a4450"), seg=6, rings=2)
        if a2 + 6 in pts:
            x2, y2 = polar(a2 + 6, R_EDGE)
            s.ribbon([(x, y), (x2, y2)], 0.05, 0.55, L("#222026"))
    for a2 in list(range(148, 242, 4)) + list(range(298, 346, 4)):
        if 160 < a2 < 186:
            continue  # leave the chai cart's back open
        x, y = polar(a2, R_EDGE + 1.3)
        leaf.dome(x, y, 0.0, 1.0 + R.random() * 0.2, L(R.choice(["#3c6a3a", "#467a40", "#355d34"])), seg=7, rings=2)

    # trees beyond the edge, between the shops and round the sides
    for ang in (8, 45, 79, 113, 150, 186, 214, 250, 290, 322, 350):
        x, y = polar(ang + R.uniform(-4, 4), 19.5 + R.uniform(0, 3.0))
        if y < 37:
            continue
        tree(s, leaf, x, y, 6.5 + R.random() * 2.5, 2.4 + R.random() * 0.8, R)

    for ang in (40, 215, 322):
        bench(s, ang, 9.6)
        obstacles.append((f"bench_{ang}", *polar(ang, 9.6), 1.0))

    # the idle crowd: spots and facings (the runtime picks the citizen and the clip)
    crowd = [  # (x, y, facing target x, y, clip)
        (*polar(30, 1.9), *polar(62, 1.9), "chat"), (*polar(62, 1.9), *polar(30, 1.9), "chat"),  # up on the chabutra
        (*polar(116, 10.4), *polar(118, 12.8), "idle"), (*polar(127, 10.9), *polar(118, 12.8), "chat"),
        (*polar(84, 12.6), *polar(84, 0), "idle"), (5.5, 40.6, 5.0, 33.0, "idle"), (-6.0, 41.2, -5.0, 33.0, "chat"),
        (*polar(200, 10.4), *polar(174, 12.8), "idle"), (*polar(248, 10.6), *polar(268, 10.8), "chat"),
        (*polar(268, 10.8), *polar(248, 10.6), "chat"),
    ]
    for k, (x, y, tx, ty, clip) in enumerate(crowd):
        on_platform = math.hypot(x - CX, y - CY) < 2.6
        empty(f"at_crowd_{k}", x, y, 0.52 if on_platform else 0.0, yaw=yaw3(tx - x, ty - y), clip=clip)
        if not on_platform:
            obstacles.append((f"crowd_{k}", x, y, 0.45))
    for name, x, y, r in obstacles:
        empty(f"ob_{name}", x, y, r=r)
    empty("at_center", CX, CY, r=R_WALK)

    for mb, mat in ((g, "ground"), (s, "set"), (leaf, "foliage"), (glow, "glow"), (st, "stall"), (stg, "stall_glow"),
                    (sign, "stall_sign"), (menu, "stall_menu")):
        ob = mb.build()
        C.assign(ob, C.mat_vcol(mat))

    a.out.mkdir(parents=True, exist_ok=True)
    path = (a.out / "rajwada_circle.glb").resolve()
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(
        filepath=str(path), export_format="GLB", use_selection=True, export_extras=True, export_vertex_color="ACTIVE",
        export_image_format="WEBP", export_image_quality=78, export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=7, export_draco_color_quantization=8, export_animations=False,
        export_lights=False, export_cameras=False)
    faces = sum(len(o.data.polygons) for o in bpy.data.objects if o.type == "MESH")
    print(f"rajwada_circle: {faces} faces, {path} {path.stat().st_size / 1e6:.2f} MB")


main()
