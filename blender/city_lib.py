"""Shared Blender helpers for the 3D layer (B5): OSM extrusion, roads, the stylised Rajwada and BCC, materials.

Imported by blender/opening_shot.py and blender/build_places.py (run through scripts/blender/run_blender.sh).
Frames: every builder works in local metres, x east, y north, z up. The opening shot puts Rajwada's centre at the
origin and BCC at its offset from places.json; the web GLBs centre each place on itself.

Stylised, not to scale in detail: Rajwada is a seven-storey palace, stone below and wood above, with a big arched
wooden gate, built here from its OSM outline (way 191830230, 90 x 65 m) and public descriptions (MP Tourism, Indore
district site, Wikipedia: three stone floors, the upper floors wood, a large wooden door with iron studs; it faces the
garden with Ahilya Bai's statue, which OSM puts to its north). BCC is a modern hall from its OSM outline (way 439506066).
"""
from __future__ import annotations

import json
import math
import random
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "blender" / "data"


def load(name: str) -> dict:
    return json.loads((DATA / name).read_text())


def places() -> dict:
    return {p["id"]: p for p in json.loads((ROOT / "web" / "content" / "places.json").read_text())}


def to_local(lat0: float, lon0: float):
    kx = math.cos(math.radians(lat0)) * 111320.0
    ky = 110540.0
    return lambda lat, lon: ((lon - lon0) * kx, (lat - lat0) * ky)


def reset() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def lin(h: str, a: float = 1.0) -> tuple:
    """A hex colour (sRGB) as linear RGBA."""
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    f = lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return (f(c[0]), f(c[1]), f(c[2]), a)


def scale(c: tuple, k: float) -> tuple:
    return (c[0] * k, c[1] * k, c[2] * k, c[3])


# ---------------------------------------------------------------------------------------------------------------------
# Polygons


def area2(pts) -> float:
    return sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts))) / 2


def clean(pts) -> list:
    out = []
    for p in pts:
        if not out or abs(p[0] - out[-1][0]) > 0.05 or abs(p[1] - out[-1][1]) > 0.05:
            out.append((float(p[0]), float(p[1])))
    if len(out) > 2 and abs(out[0][0] - out[-1][0]) < 0.05 and abs(out[0][1] - out[-1][1]) < 0.05:
        out.pop()
    if len(out) >= 3 and area2(out) < 0:
        out.reverse()
    return out


def centroid(pts) -> tuple:
    return (sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts))


def inside(pt, poly) -> bool:
    x, y = pt
    c = False
    j = len(poly) - 1
    for i in range(len(poly)):
        xi, yi = poly[i]
        xj, yj = poly[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi + 1e-12) + xi:
            c = not c
        j = i
    return c


def offset_poly(pts, d: float) -> list:
    """Move each edge of a CCW polygon outward by d (negative: inward), joining at the bisectors."""
    n = len(pts)
    out = []
    for i in range(n):
        p0, p1, p2 = Vector(pts[i - 1]), Vector(pts[i]), Vector(pts[(i + 1) % n])
        e1 = (p1 - p0).normalized()
        e2 = (p2 - p1).normalized()
        n1 = Vector((e1.y, -e1.x))
        n2 = Vector((e2.y, -e2.x))
        b = (n1 + n2)
        if b.length < 1e-6:
            b = n1
        b.normalize()
        k = d / max(0.3, b.dot(n1))
        q = p1 + b * k
        out.append((q.x, q.y))
    return out


# ---------------------------------------------------------------------------------------------------------------------
# Mesh building: verts, faces and per-corner attributes, made in one go with from_pydata (keeps face and loop order)


class MB:
    def __init__(self, name: str):
        self.name = name
        self.v: list = []
        self.f: list = []
        self.uv: list = []
        self.col: list = []
        self.emit: list = []
        self.rnd: list = []
        self.matl: list = []
        self.mat = 0  # the material id given to the faces added next (see TEX below); 0 = the vertex colour alone

    def face(self, vs, uvs=None, col=(0.8, 0.8, 0.8, 1), emit=0.0, rnd=0.0, cols=None):
        base = len(self.v)
        self.v.extend(vs)
        self.f.append(tuple(range(base, base + len(vs))))
        self.uv.extend(uvs or [(0.0, -5.0)] * len(vs))
        self.col.extend(cols or [col] * len(vs))
        self.emit.extend([emit] * len(vs))
        self.rnd.extend([rnd] * len(vs))
        self.matl.extend([float(self.mat)] * len(vs))

    def prism(self, pts, z0, z1, wall, roof=None, rnd=0.0, emit=0.0, lit=None, bottom=False, top=True, ao=0.0):
        """Walls and a flat roof. lit=(sun, ambient, diffuse) bakes simple light into the colours (for the web)."""
        n = len(pts)
        u = 0.0
        for i in range(n):
            x0, y0 = pts[i]
            x1, y1 = pts[(i + 1) % n]
            L = math.hypot(x1 - x0, y1 - y0)
            if L < 1e-3:
                continue
            c = wall
            if lit:
                nx, ny = (y1 - y0) / L, -(x1 - x0) / L
                c = shade(wall, (nx, ny, 0.0), lit)
            cb = scale(c, 1 - ao) if ao else c
            self.face([(x0, y0, z0), (x1, y1, z0), (x1, y1, z1), (x0, y0, z1)],
                      [(u, z0), (u + L, z0), (u + L, z1), (u, z1)], cols=[cb, cb, c, c], emit=emit, rnd=rnd)
            u += L
        if top:
            r = roof or wall
            if lit:
                r = shade(r, (0, 0, 1), lit)
            m = self.mat
            if m in (TEX_FACADE_OLD, TEX_FACADE_MOD):
                self.mat = 0  # a roof is not a facade
            self.face([(x, y, z1) for x, y in pts], col=r, rnd=rnd)
            self.mat = m
        if bottom:
            self.face([(x, y, z0) for x, y in reversed(pts)], col=wall, rnd=rnd)

    def box(self, cx, cy, z0, sx, sy, sz, col, rot=0.0, lit=None, emit=0.0, rnd=0.0, top=True, bottom=False):
        c, s = math.cos(rot), math.sin(rot)
        pts = [(-sx / 2, -sy / 2), (sx / 2, -sy / 2), (sx / 2, sy / 2), (-sx / 2, sy / 2)]
        pts = [(cx + x * c - y * s, cy + x * s + y * c) for x, y in pts]
        self.prism(pts, z0, z0 + sz, col, lit=lit, emit=emit, rnd=rnd, top=top, bottom=bottom)

    def panel(self, origin, right, normal, w, h, col, arch=True, off=0.03, emit=0.0, rnd=0.0, z0=0.0, lit=None):
        """A flat window or door shape on a facade: a rectangle with a round arch on top (arch=True)."""
        o = Vector(origin) + Vector(normal) * off
        r = Vector(right).normalized()
        up = Vector((0, 0, 1))
        pts = []
        if arch and h > w / 2:
            spring = h - w / 2
            pts = [(-w / 2, 0), (w / 2, 0), (w / 2, spring)]
            for k in range(1, 8):
                a = math.pi * k / 8
                pts.append((math.cos(a) * w / 2, spring + math.sin(a) * w / 2))
            pts.append((-w / 2, spring))
        else:
            pts = [(-w / 2, 0), (w / 2, 0), (w / 2, h), (-w / 2, h)]
        vs = [tuple(o + r * x + up * (y + z0)) for x, y in pts]
        if r.cross(up).dot(Vector(normal)) < 0:  # face outward
            vs.reverse()
        c = shade(col, tuple(Vector(normal)), lit) if lit else col
        self.face(vs, col=c, emit=emit, rnd=rnd)

    def ribbon(self, line, width, z, col, rnd=0.0):
        for i in range(len(line) - 1):
            a, b = Vector(line[i]), Vector(line[i + 1])
            d = b - a
            if d.length < 0.05:
                continue
            nrm = Vector((-d.y, d.x)).normalized() * (width / 2)
            ext = d.normalized() * (width / 2 * 0.9)  # overlap the joints a little
            a2, b2 = a - ext, b + ext
            self.face([(a2.x - nrm.x, a2.y - nrm.y, z), (b2.x - nrm.x, b2.y - nrm.y, z),
                       (b2.x + nrm.x, b2.y + nrm.y, z), (a2.x + nrm.x, a2.y + nrm.y, z)], col=col, rnd=rnd)

    def disc(self, cx, cy, r, z, col, seg=48):
        self.face([(cx + r * math.cos(2 * math.pi * k / seg), cy + r * math.sin(2 * math.pi * k / seg), z) for k in range(seg)], col=col)

    def cylinder(self, cx, cy, z0, z1, r, col, seg=12, lit=None):
        pts = [(cx + r * math.cos(2 * math.pi * k / seg), cy + r * math.sin(2 * math.pi * k / seg)) for k in range(seg)]
        self.prism(pts, z0, z1, col, lit=lit)

    def dome(self, cx, cy, z0, r, col, seg=12, rings=5, lit=None, point=0.0):
        """A half sphere (point > 0 pulls the top up into an onion-ish tip)."""
        ring = []
        for j in range(rings + 1):
            a = (math.pi / 2) * j / rings
            rr = r * math.cos(a)
            zz = z0 + r * math.sin(a) * (1 + point * (j / rings) ** 2)
            ring.append([(cx + rr * math.cos(2 * math.pi * k / seg), cy + rr * math.sin(2 * math.pi * k / seg), zz) for k in range(seg)])
        for j in range(rings):
            for k in range(seg):
                k2 = (k + 1) % seg
                q = [ring[j][k], ring[j][k2], ring[j + 1][k2], ring[j + 1][k]]
                nn = Vector(q[0]) - Vector((cx, cy, z0))
                c = shade(col, tuple(nn.normalized()), lit) if lit else col
                if j == rings - 1:
                    self.face([q[0], q[1], q[2]], col=c)
                else:
                    self.face(q, col=c)

    def build_split(self, collection=None) -> dict:
        """One object per material id (named <name>_m<id>), so the runtime can give each its own texture. Faces of a
        top-down material ("xy" in TEX) get their x, y in metres as UVs."""
        groups: dict[int, list[int]] = {}
        for fi, f in enumerate(self.f):
            groups.setdefault(int(self.matl[f[0]]), []).append(fi)
        out = {}
        for mid, fis in sorted(groups.items()):
            sub = MB(f"{self.name}_m{mid}")
            for fi in fis:
                idx = self.f[fi]
                vs = [self.v[i] for i in idx]
                uvs = [(v[0], v[1]) for v in vs] if TEX.get(mid, ("", 0, ""))[2] == "xy" else [self.uv[i] for i in idx]
                sub.mat = mid
                sub.face(vs, uvs=uvs, cols=[self.col[i] for i in idx], emit=self.emit[idx[0]], rnd=self.rnd[idx[0]])
            out[mid] = sub.build(collection)
        return out

    def build(self, collection=None):
        me = bpy.data.meshes.new(self.name)
        me.from_pydata(self.v, [], self.f)
        uvl = me.uv_layers.new(name="UVMap")
        uvl.data.foreach_set("uv", [c for p in self.uv for c in p])
        ca = me.color_attributes.new("col", "FLOAT_COLOR", "CORNER")
        ca.data.foreach_set("color", [c for p in self.col for c in p])
        me.color_attributes.active_color = ca
        if any(self.emit):
            ea = me.attributes.new("emit", "FLOAT", "CORNER")
            ea.data.foreach_set("value", self.emit)
        ra = me.attributes.new("rnd", "FLOAT", "CORNER")
        ra.data.foreach_set("value", self.rnd)
        if any(self.matl):
            ma = me.attributes.new("mat", "FLOAT", "CORNER")
            ma.data.foreach_set("value", self.matl)
        me.validate(clean_customdata=False)
        me.update()
        ob = bpy.data.objects.new(self.name, me)
        (collection or bpy.context.scene.collection).objects.link(ob)
        return ob


SUN_WEB = Vector((-0.45, -0.55, 0.70)).normalized()  # baked light for the web: sun high in the south-west


def shade(c, n, lit) -> tuple:
    sun, amb, dif = lit
    k = amb + dif * max(0.0, Vector(n).dot(sun))
    return (c[0] * k, c[1] * k, c[2] * k, c[3])


LIT_WEB = (SUN_WEB, 0.60, 0.48)

# ---------------------------------------------------------------------------------------------------------------------
# OSM city: extruded footprints and roads

PALETTE = ["#efe3cf", "#e9d6b9", "#f2e8d8", "#e7c9a9", "#f0dcc2", "#e3d3c3", "#d9c4ad", "#f3eadc", "#e8cfc1",
           "#dccfb8", "#efd9b0", "#e6e0d4"]
PALETTE_MODERN = ["#dfe3e6", "#cfd6db", "#e8e6e1", "#c9d2d8", "#e2ddd3", "#d5d9dc"]
ROOFS = [lin(h) for h in ("#9b958c", "#a8a196", "#8c877f", "#b3ab9e", "#7f7a73", "#a39486")]
TANK = lin("#26282b")
ROAD_W = {"motorway": 20, "trunk": 18, "primary": 16, "secondary": 13, "tertiary": 10, "unclassified": 7, "residential": 6.5,
          "service": 4.5, "living_street": 5, "pedestrian": 6, "footway": 2.2, "path": 1.8, "steps": 2.0}


def bld_height(b: dict, modern: bool) -> float:
    if b.get("h"):
        return max(3.5, min(120.0, b["h"]))
    rnd = random.Random(b["id"])
    k = b.get("k") or "yes"
    if k in ("commercial", "office", "retail", "hotel") or (b.get("n") and modern):
        return rnd.uniform(18, 42) if modern else rnd.uniform(10, 18)
    if k in ("apartments",):
        return rnd.uniform(18, 36)
    if k in ("garage", "shed", "roof", "kiosk", "hut"):
        return rnd.uniform(3, 4.5)
    if k in ("temple", "religious", "mosque", "church"):
        return rnd.uniform(8, 14)
    return rnd.uniform(6.5, 15.5) if not modern else rnd.uniform(8, 22)


def add_buildings(mb: MB, data: dict, dx=0.0, dy=0.0, skip=None, modern=False, lit=None, max_r=None, ao=0.0, tanks=True,
                  facades=True):
    pal = [lin(h) for h in (PALETTE_MODERN + PALETTE if modern else PALETTE)]
    n = 0
    foot = []
    for b in data["buildings"]:
        pts = clean([(x + dx, y + dy) for x, y in b["p"]])
        if len(pts) < 3 or abs(area2(pts)) < 6:
            continue
        c = centroid(pts)
        if max_r and math.hypot(*c) > max_r:
            continue
        if skip and any(inside(c, s) for s in skip):
            continue
        h = bld_height(b, modern)
        rnd = random.Random(b["id"] * 7 + 1)
        col = pal[rnd.randrange(len(pal))]
        roof = ROOFS[rnd.randrange(len(ROOFS))] if rnd.random() < 0.7 else scale(col, rnd.uniform(0.78, 0.9))
        m0 = mb.mat
        if facades:
            mb.mat = TEX_FACADE_MOD if (h >= 16 or (modern and h >= 11)) else TEX_FACADE_OLD
        mb.prism(pts, 0.0, h, col, roof=roof, rnd=rnd.random(), lit=lit, ao=ao)
        mb.mat = 0
        if tanks and rnd.random() < 0.35 and abs(area2(pts)) > 40:  # the black water tank on an Indian roof
            tx, ty = c[0] + rnd.uniform(-1.5, 1.5), c[1] + rnd.uniform(-1.5, 1.5)
            if inside((tx, ty), pts):
                mb.cylinder(tx, ty, h, h + 1.3, 0.75, TANK, seg=8, lit=lit)
        mb.mat = m0
        foot.append({"p": [[round(x, 1), round(y, 1)] for x, y in pts], "h": round(h, 1)})
        n += 1
    return n, foot


def add_roads(mb: MB, roads: list, dx=0.0, dy=0.0, z=0.04, col=None, minor_col=None, widths=ROAD_W, max_r=None):
    col = col or lin("#6d6a66")
    minor_col = minor_col or lin("#8a857e")
    for r in roads:
        w = widths.get(r["k"])
        if not w:
            continue
        line = [(x + dx, y + dy) for x, y in r["p"]]
        if max_r:
            line = [p for p in line if math.hypot(*p) < max_r + 40]
            if len(line) < 2:
                continue
        zz = z + (0.02 if w >= 9 else 0.0)
        mb.ribbon(line, w, zz, col if w >= 6 else minor_col)


def seg_dist(p, a, b) -> float:
    ax, ay = a
    bx, by = b
    dx, dy = bx - ax, by - ay
    L2 = dx * dx + dy * dy or 1e-9
    t = max(0.0, min(1.0, ((p[0] - ax) * dx + (p[1] - ay) * dy) / L2))
    return math.hypot(p[0] - ax - dx * t, p[1] - ay - dy * t)


def add_trees(mb: MB, buildings: list, roads: list, count: int, seed: int, max_r: float, keep_out=(), lit=None):
    """Stylised trees (trunk and a rounded crown) on open ground: off the footprints and the roads, outside keep_out
    rectangles (x0, y0, x1, y1). Indore is a green city; the trees break up the open ground."""
    R = random.Random(seed)
    grid = {}
    for i, b in enumerate(buildings):
        for x, y in b:
            grid.setdefault((int(x // 25), int(y // 25)), set()).add(i)
    rgrid = {}
    for r in roads:
        w = ROAD_W.get(r["k"], 0)
        if not w:
            continue
        pts = r["p"]
        for a, b in zip(pts, pts[1:]):
            for t in (0.0, 0.5, 1.0):
                x, y = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
                rgrid.setdefault((int(x // 25), int(y // 25)), []).append((a, b, w))
    crowns = [lin("#5d8a46"), lin("#4f7c3c"), lin("#6c9a50"), lin("#46703a")]
    trunk = lin("#6b4a33")
    n = tries = 0
    while n < count and tries < count * 40:
        tries += 1
        x, y = R.uniform(-max_r, max_r), R.uniform(-max_r, max_r)
        if math.hypot(x, y) > max_r - 8 or any(x0 <= x <= x1 and y0 <= y <= y1 for x0, y0, x1, y1 in keep_out):
            continue
        cell = (int(x // 25), int(y // 25))
        near = set()
        for i in (-1, 0, 1):
            for j in (-1, 0, 1):
                near |= grid.get((cell[0] + i, cell[1] + j), set())
        if any(inside((x, y), offset_poly(buildings[k], 3.0)) for k in near):
            continue
        if any(seg_dist((x, y), a, b) < w / 2 + 2.5 for a, b, w in rgrid.get(cell, [])):
            continue
        s = R.uniform(0.8, 1.35)
        mb.cylinder(x, y, 0, 2.4 * s, 0.22 * s, trunk, seg=6, lit=lit)
        mb.dome(x, y, 1.9 * s, 2.6 * s, crowns[R.randrange(len(crowns))], seg=8, rings=3, lit=lit, point=0.25)
        n += 1
    return n


# ---------------------------------------------------------------------------------------------------------------------
# Rajwada


def rajwada(mb: MB, lit=None, emit_windows=False, seed=7):
    """The palace in its own frame (OSM outline x -44.5..45, y -32.8..32; the gate faces north, +y)."""
    R = random.Random(seed)
    stone = lin("#cdbb9c")
    stone2 = lin("#bfae90")
    wood = lin("#7b4a2b")
    wood2 = lin("#8d5a35")
    trim = lin("#efe2c4")
    dark = lin("#2c1d14")
    door = lin("#4d2e1b")
    frame = lin("#b98a55")
    court = lin("#b8775a")
    roof = lin("#a89a86")
    gold = lin("#d9b55a")
    S = 3.8  # stone floor height
    W = 3.3  # wood floor height
    zs = 3 * S

    def wing(x0, x1, y0, y1, wood_floors, extra=0.0):
        pts = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
        top = zs + wood_floors * W + extra
        mb.mat = TEX_STONE
        mb.prism(pts, 0, zs, stone, lit=lit, top=False, ao=0.18)
        mb.mat = 0
        mb.prism(offset_poly(pts, 0.45), zs - 0.35, zs + 0.35, trim, lit=lit, top=False)  # cornice between stone and wood
        mb.mat = TEX_TEAK
        mb.prism(pts, zs + 0.35, top, wood, roof=roof, lit=lit, top=False)  # the parapet slab is the roof
        mb.mat = 0
        mb.prism(offset_poly(pts, 0.35), top, top + 0.7, trim, roof=roof, lit=lit)  # parapet
        return top

    def facade(p0, p1, normal, z_floors, kind, spacing, skip_x=None):
        """Windows along one wall from p0 to p1 (counter-clockwise order, normal outward)."""
        a, b = Vector(p0), Vector(p1)
        L = (b - a).length
        r = (b - a).normalized()
        nrm = Vector((normal[0], normal[1], 0))
        count = max(1, int(L / spacing))
        step = L / count
        for zf, hf in z_floors:
            for k in range(count):
                t = (k + 0.5) * step
                p = a + r * t
                if skip_x and skip_x(p):
                    continue
                pos = (p.x, p.y, 0)
                if kind == "stone":
                    mb.panel(pos, (r.x, r.y, 0), nrm, 1.35, hf * 0.62, dark, z0=zf + hf * 0.12, lit=lit,
                             emit=(1.0 if emit_windows and R.random() < 0.35 else 0.0))
                else:
                    mb.panel(pos, (r.x, r.y, 0), nrm, 1.75, hf * 0.80, frame, z0=zf + 0.25, lit=lit, off=0.04)
                    mb.panel(pos, (r.x, r.y, 0), nrm, 1.25, hf * 0.66, dark, z0=zf + 0.38, lit=lit, off=0.07,
                             emit=(1.0 if emit_windows and R.random() < 0.6 else 0.0))

    # Wings around the courtyard; the front (north) wing rises to seven floors in its middle.
    wing(-44.5, 45.0, -32.8, -20.0, 1)       # rear
    wing(-44.5, -32.0, -20.0, 16.0, 1)       # west
    wing(32.5, 45.0, -20.0, 16.0, 1)         # east
    wing(-44.5, -21.0, 16.0, 32.0, 2)        # front, west part
    wing(21.0, 45.0, 16.0, 32.0, 2)          # front, east part
    top_c = wing(-21.0, 21.0, 16.0, 33.6, 4, extra=0.4)  # the seven-storey gate block, a little forward
    mb.mat = TEX_PAVING
    mb.prism([(-32.0, -20.0), (32.5, -20.0), (32.5, 16.0), (-32.0, 16.0)], 0, 0.06, court)  # courtyard floor
    mb.mat = 0

    stone_floors = [(k * S, S) for k in range(3)]
    wood2f = [(zs + 0.35 + k * W, W) for k in range(2)]
    wood4f = [(zs + 0.35 + k * W, W) for k in range(4)]
    wood1f = [(zs + 0.35, W)]
    # North faces
    facade((-21.0, 33.6), (21.0, 33.6), (0, 1), stone_floors, "stone", 3.2, skip_x=lambda p: abs(p.x) < 6.0)
    facade((-21.0, 33.6), (21.0, 33.6), (0, 1), wood4f, "wood", 2.4)
    for xa, xb in ((-44.5, -21.0), (21.0, 45.0)):
        facade((xa, 32.0), (xb, 32.0), (0, 1), stone_floors, "stone", 3.4)
        facade((xa, 32.0), (xb, 32.0), (0, 1), wood2f, "wood", 2.6)
    # The other outer faces, lighter
    facade((45.0, -32.8), (45.0, 32.0), (1, 0), stone_floors[1:], "stone", 4.0)
    facade((-44.5, 32.0), (-44.5, -32.8), (-1, 0), stone_floors[1:], "stone", 4.0)
    facade((45.0, -32.8), (-44.5, -32.8), (0, -1), stone_floors[1:], "stone", 4.0)
    facade((45.0, 16.0), (45.0, 32.0), (1, 0), wood2f, "wood", 2.8)
    facade((-44.5, 32.0), (-44.5, 16.0), (-1, 0), wood2f, "wood", 2.8)
    facade((45.0, -32.8), (45.0, 16.0), (1, 0), wood1f, "wood", 3.0)
    facade((-44.5, 16.0), (-44.5, -32.8), (-1, 0), wood1f, "wood", 3.0)
    facade((45.0, -32.8), (-44.5, -32.8), (0, -1), wood1f, "wood", 3.0)

    # Balconies along the wooden floors of the gate block
    for k in range(1, 4):
        z = zs + 0.35 + k * W
        mb.box(0, 34.0, z - 0.12, 42.0, 0.9, 0.24, wood2, lit=lit)
    for x in (-21.0, 21.0):
        mb.box(x, 33.0, 0, 1.2, 1.4, top_c, trim, lit=lit)  # corner pilasters of the gate block

    # The gate: a stone frame, the arch, and the big wooden door
    nrm = (0, 1, 0)
    mb.panel((0, 33.6, 0), (1, 0, 0), nrm, 8.6, 10.6, trim, off=0.04, lit=lit)
    mb.panel((0, 33.6, 0), (1, 0, 0), nrm, 6.8, 9.6, door, off=0.08, lit=lit)
    for k in range(5):  # door studs as rows of small squares
        for j in range(4):
            mb.panel((-2.4 + j * 1.6, 33.6, 0), (1, 0, 0), nrm, 0.22, 0.22, gold, arch=False, off=0.10, z0=1.2 + k * 1.4)
    mb.box(0, 33.9, 0, 0.12, 0.2, 7.4, dark, lit=lit)  # the seam between the two leaves

    # Chhatris (small domed pavilions) on the corners of the gate block and over the gate
    for x, r in ((-19.0, 1.5), (19.0, 1.5), (0.0, 2.1)):
        z0 = top_c + 0.7
        for dx, dy in ((-r * 0.7, -r * 0.7), (r * 0.7, -r * 0.7), (r * 0.7, r * 0.7), (-r * 0.7, r * 0.7)):
            mb.box(x + dx, 31.6 + dy, z0, 0.3, 0.3, 2.2, trim, lit=lit)
        mb.box(x, 31.6, z0 + 2.2, r * 2.1, r * 2.1, 0.35, trim, lit=lit)
        mb.dome(x, 31.6, z0 + 2.55, r, gold if x == 0 else trim, lit=lit, point=0.35)
    return {"gate": (0.0, 34.0), "top": top_c, "outline": [(-44.5, -32.8), (45.0, -32.8), (45.0, 32.0), (-44.5, 32.0)]}


# ---------------------------------------------------------------------------------------------------------------------
# BCC


def bcc(mb: MB, outline: list, gate2_pt=(84.0, -19.0), lit=None, emit_windows=False, sign_text=True, collection=None):
    """The convention centre in its own frame (OSM outline around its places.json point). gate2_pt: places.json's
    bcc-gate-2 in this frame; the canopy goes on the nearest side, there."""
    pts = clean(outline)
    mb.mat = TEX_PAVING
    mb.prism(offset_poly(pts, 16.0), 0.0, 0.12, lin("#c8c3ba"), lit=lit, top=True)  # paved apron round the hall
    mb.mat = 0
    clad = lin("#e9ecef")
    clad2 = lin("#cfd5da")
    glass = lin("#3b5f74")
    trim = lin("#5b6770")
    roof = lin("#b9c0c4")
    mb.prism(offset_poly(pts, -1.6), 0.0, 6.4, glass, roof=roof, lit=lit, emit=(1.0 if emit_windows else 0.0), top=False)
    mb.mat = TEX_CLADDING
    mb.prism(pts, 6.4, 17.0, clad, roof=roof, lit=lit, top=False)
    mb.mat = 0
    mb.prism(offset_poly(pts, 0.35), 16.6, 17.6, trim, roof=roof, lit=lit)
    # A band of vertical fins on the cladding, every 6 m
    n = len(pts)
    for i in range(n):
        a, b = Vector(pts[i]), Vector(pts[(i + 1) % n])
        L = (b - a).length
        r = (b - a).normalized()
        nrm = Vector((r.y, -r.x))
        for k in range(1, int(L / 6)):
            p = a + r * (k * 6)
            q = p + nrm * 0.55
            mb.box(q.x, q.y, 6.4, 0.35, 0.9, 10.2, clad2, rot=math.atan2(r.y, r.x), lit=lit)
    # Roof units
    c = centroid(pts)
    for dx, dy, sx, sy in ((-20, 5, 14, 9), (18, -10, 10, 10), (40, 18, 8, 6)):
        mb.box(c[0] + dx, c[1] + dy, 17.0, sx, sy, 2.2, lin("#9aa3a8"), lit=lit)

    # Gate 2 canopy: the middle of the east side (places.json bcc-gate-2), the edge facing east-south-east
    gp = Vector(gate2_pt)

    def seg_dist(i):
        a, b = Vector(pts[i]), Vector(pts[(i + 1) % n])
        t = max(0.0, min(1.0, (gp - a).dot(b - a) / (b - a).length_squared))
        return ((a + (b - a) * t) - gp).length, t

    east = min(range(n), key=lambda i: seg_dist(i)[0])
    a, b = Vector(pts[east]), Vector(pts[(east + 1) % n])
    r = (b - a).normalized()
    nrm = Vector((r.y, -r.x))
    g = gate2 = a + (b - a) * max(0.15, min(0.85, seg_dist(east)[1]))
    ang = math.atan2(r.y, r.x)
    cc = g + nrm * 4.5
    mb.box(cc.x, cc.y, 5.2, 18.0, 9.0, 0.6, trim, rot=ang, lit=lit)
    for s in (-7.5, 7.5):
        p = g + nrm * 8.2 + r * s
        mb.box(p.x, p.y, 0.5, 0.5, 0.5, 4.7, trim, rot=ang, lit=lit)

    # The longest side facing south-west carries the name
    sw = Vector((-0.55, -0.84))
    best = max(range(n), key=lambda i: (Vector((pts[(i + 1) % n][1] - pts[i][1], -(pts[(i + 1) % n][0] - pts[i][0]))).normalized().dot(sw)) * (Vector(pts[(i + 1) % n]) - Vector(pts[i])).length)
    a, b = Vector(pts[best]), Vector(pts[(best + 1) % n])
    r = (b - a).normalized()
    nrm = Vector((r.y, -r.x))
    mid = a + (b - a) * 0.5
    sign = None
    if sign_text:
        sign = add_text("BRILLIANT CONVENTION CENTRE", mid + nrm * 0.15, r, nrm, 12.2, size=2.6, collection=collection,
                        emit=emit_windows)
    return {"gate2": (gate2.x, gate2.y), "sign_mid": (mid.x, mid.y), "sign_normal": (nrm.x, nrm.y), "sign": sign}


def add_text(text, pos, right, normal, z, size=2.5, collection=None, emit=False):
    cu = bpy.data.curves.new("sign", "FONT")
    cu.body = text
    cu.size = size
    cu.extrude = 0.08
    cu.align_x = "CENTER"
    cu.align_y = "BOTTOM"
    ob = bpy.data.objects.new("sign", cu)
    (collection or bpy.context.scene.collection).objects.link(ob)
    ob.location = (pos[0], pos[1], z)
    ang = math.atan2(right[1], right[0])
    ob.rotation_euler = (math.pi / 2, 0, ang)
    m = bpy.data.materials.new("sign")
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = lin("#1f3a5a")
    if emit:
        p.inputs["Emission Color"].default_value = lin("#fff6e0")
        p.inputs["Emission Strength"].default_value = 6.0
        p.inputs["Base Color"].default_value = lin("#f4f1ea")
    cu.materials.append(m)
    # to a mesh, so the GLB carries it
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    mo = bpy.data.objects.new("sign_mesh", me)
    (collection or bpy.context.scene.collection).objects.link(mo)
    mo.matrix_world = ob.matrix_world.copy()
    bpy.data.objects.remove(ob)
    return mo


# ---------------------------------------------------------------------------------------------------------------------
# Materials


def mat_vcol(name: str, rough=0.85, emit_color=None, emit_strength=0.0, windows=False, fog=None, unlit=False, lit_threshold=0.58,
             window_dark=True):
    """Base colour from the 'col' attribute. emit_color x the 'emit' attribute glows (lit windows, glass at dusk).
    windows=True draws a procedural window grid on walls (uv: u along the wall, v height) with lit cells at random.
    fog=(colour, distance) fades to the colour with distance from the camera (the render only)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    N, Lk = nt.nodes, nt.links
    for n in list(N):
        N.remove(n)
    out = N.new("ShaderNodeOutputMaterial")
    ca = N.new("ShaderNodeVertexColor")
    ca.layer_name = "col"
    if unlit:
        em = N.new("ShaderNodeEmission")
        Lk.new(ca.outputs["Color"], em.inputs["Color"])
        Lk.new(em.outputs[0], out.inputs["Surface"])
        return m
    bs = N.new("ShaderNodeBsdfPrincipled")
    bs.inputs["Roughness"].default_value = rough
    base = ca.outputs["Color"]
    emis_val = None
    if windows:
        uvn = N.new("ShaderNodeUVMap")
        uvn.uv_map = "UVMap"
        sep = N.new("ShaderNodeSeparateXYZ")
        Lk.new(uvn.outputs["UV"], sep.inputs[0])

        def math_node(op, a, b=None, val=None):
            n = N.new("ShaderNodeMath")
            n.operation = op
            if isinstance(a, float):
                n.inputs[0].default_value = a
            else:
                Lk.new(a, n.inputs[0])
            if b is not None:
                if isinstance(b, float):
                    n.inputs[1].default_value = b
                else:
                    Lk.new(b, n.inputs[1])
            return n.outputs[0]

        u, v = sep.outputs["X"], sep.outputs["Y"]
        fu = math_node("FRACT", math_node("DIVIDE", u, 3.1))
        fv = math_node("FRACT", math_node("DIVIDE", v, 3.2))
        wu = math_node("MULTIPLY", math_node("GREATER_THAN", fu, 0.28), math_node("LESS_THAN", fu, 0.72))
        wv = math_node("MULTIPLY", math_node("GREATER_THAN", fv, 0.32), math_node("LESS_THAN", fv, 0.78))
        above = math_node("GREATER_THAN", v, 2.6)
        win = math_node("MULTIPLY", math_node("MULTIPLY", wu, wv), above)
        # a random value per window cell and per building
        cell = N.new("ShaderNodeCombineXYZ")
        Lk.new(math_node("FLOOR", math_node("DIVIDE", u, 3.1)), cell.inputs[0])
        Lk.new(math_node("FLOOR", math_node("DIVIDE", v, 3.2)), cell.inputs[1])
        rn = N.new("ShaderNodeAttribute")
        rn.attribute_name = "rnd"
        Lk.new(math_node("MULTIPLY", rn.outputs["Fac"], 977.0), cell.inputs[2])
        wn = N.new("ShaderNodeTexWhiteNoise")
        wn.noise_dimensions = "3D"
        Lk.new(cell.outputs[0], wn.inputs["Vector"])
        lit_cell = math_node("GREATER_THAN", wn.outputs["Value"], lit_threshold)
        lit_win = math_node("MULTIPLY", win, lit_cell)
        # windows darken the wall; lit ones glow warm
        if window_dark:  # without a facade texture, the grid draws dark windows too
            mix = N.new("ShaderNodeMix")
            mix.data_type = "RGBA"
            Lk.new(win, mix.inputs[0])
            Lk.new(base, mix.inputs[6])
            mix.inputs[7].default_value = lin("#1d2633")
            base = mix.outputs[2]
        emis_val = lit_win
    Lk.new(base, bs.inputs["Base Color"])
    if emit_color is not None:
        ea = N.new("ShaderNodeAttribute")
        ea.attribute_name = "emit"
        val = ea.outputs["Fac"]
        if emis_val is not None:
            mx = N.new("ShaderNodeMath")
            mx.operation = "MAXIMUM"
            Lk.new(val, mx.inputs[0])
            Lk.new(emis_val, mx.inputs[1])
            val = mx.outputs[0]
        bs.inputs["Emission Color"].default_value = emit_color
        st = N.new("ShaderNodeMath")
        st.operation = "MULTIPLY"
        st.inputs[1].default_value = emit_strength
        Lk.new(val, st.inputs[0])
        Lk.new(st.outputs[0], bs.inputs["Emission Strength"])
    shader = bs.outputs[0]
    if fog:
        fc, fd = fog
        cam = N.new("ShaderNodeCameraData")
        k = N.new("ShaderNodeMath")
        k.operation = "DIVIDE"
        Lk.new(cam.outputs["View Distance"], k.inputs[0])
        k.inputs[1].default_value = -fd
        ex = N.new("ShaderNodeMath")
        ex.operation = "EXPONENT"
        Lk.new(k.outputs[0], ex.inputs[0])
        inv = N.new("ShaderNodeMath")
        inv.operation = "SUBTRACT"
        inv.inputs[0].default_value = 1.0
        Lk.new(ex.outputs[0], inv.inputs[1])
        fe = N.new("ShaderNodeEmission")
        fe.inputs["Color"].default_value = fc
        ms = N.new("ShaderNodeMixShader")
        Lk.new(inv.outputs[0], ms.inputs[0])
        Lk.new(shader, ms.inputs[1])
        Lk.new(fe.outputs[0], ms.inputs[2])
        shader = ms.outputs[0]
    Lk.new(shader, out.inputs["Surface"])
    return m


# Generated materials (blender/textures_fal.py, PATINA on fal), as material ids on faces: file, tile size in metres,
# and how a face finds its texture coordinates ("uv": along the wall and up, as MB.prism writes them; "xy": top-down).
TEX_STONE, TEX_TEAK, TEX_PAVING, TEX_LAWN, TEX_ASPHALT, TEX_CLADDING, TEX_FACADE_OLD, TEX_FACADE_MOD = 1, 2, 3, 4, 5, 6, 7, 8
# id: (file, tile size in metres (x, y), coordinates, how it meets the vertex colour: "replace" or "tint" = multiply)
TEX = {
    TEX_STONE: ("stone.jpg", (2.6, 2.6), "uv", "replace"),
    TEX_TEAK: ("teak.jpg", (2.2, 2.2), "uv", "replace"),
    TEX_PAVING: ("paving.jpg", (3.6, 3.6), "xy", "replace"),
    TEX_LAWN: ("lawn.jpg", (3.0, 3.0), "xy", "replace"),
    TEX_ASPHALT: ("asphalt.jpg", (4.0, 4.0), "xy", "replace"),
    TEX_CLADDING: ("cladding.jpg", (3.2, 3.2), "uv", "replace"),
    TEX_FACADE_OLD: ("facade_old.jpg", (14.0, 10.0), "uv", "tint"),   # 5 bays across, about 3 floors up
    TEX_FACADE_MOD: ("facade_modern.jpg", (30.0, 29.0), "uv", "tint"),  # 10 bays across, 9 floors up
}
TEX_DIR = ROOT / "blender" / "tex"


def add_textures(m, strength: float = 1.0):
    """Layer the generated textures over a mat_vcol material's base colour, by the faces' 'mat' attribute. A missing
    file is skipped, so the scene still builds without them. strength < 1 keeps some of the vertex colour."""
    nt = m.node_tree
    N, Lk = nt.nodes, nt.links
    bs = next((n for n in N if n.type == "BSDF_PRINCIPLED"), None)
    if bs is None or not bs.inputs["Base Color"].links:
        return
    base = bs.inputs["Base Color"].links[0].from_socket
    attr = N.new("ShaderNodeAttribute")
    attr.attribute_name = "mat"
    uvn = N.new("ShaderNodeUVMap")
    uvn.uv_map = "UVMap"
    geo = N.new("ShaderNodeNewGeometry")
    for tid, (fname, size, mode, blend) in TEX.items():
        path = TEX_DIR / fname
        if not path.exists():
            continue
        img = bpy.data.images.get(fname) or bpy.data.images.load(str(path))
        tex = N.new("ShaderNodeTexImage")
        tex.image = img
        sc = N.new("ShaderNodeVectorMath")
        sc.operation = "MULTIPLY"
        sc.inputs[1].default_value = (1.0 / size[0], 1.0 / size[1], 1.0)
        Lk.new((uvn.outputs["UV"] if mode == "uv" else geo.outputs["Position"]), sc.inputs[0])
        col_out = tex.outputs["Color"]
        if blend == "tint":  # the facade's detail under the building's own colour: colour x texture x 1.25
            mt = N.new("ShaderNodeMix")
            mt.data_type = "RGBA"
            mt.blend_type = "MULTIPLY"
            mt.inputs[0].default_value = 1.0
            Lk.new(base, mt.inputs[6])
            Lk.new(tex.outputs["Color"], mt.inputs[7])
            br = N.new("ShaderNodeMix")
            br.data_type = "RGBA"
            br.blend_type = "MULTIPLY"
            br.inputs[0].default_value = 1.0
            Lk.new(mt.outputs[2], br.inputs[6])
            br.inputs[7].default_value = (1.25, 1.25, 1.25, 1.0)
            col_out = br.outputs[2]
        Lk.new(sc.outputs[0], tex.inputs["Vector"])
        cmp = N.new("ShaderNodeMath")
        cmp.operation = "COMPARE"
        cmp.inputs[1].default_value = float(tid)
        cmp.inputs[2].default_value = 0.5
        Lk.new(attr.outputs["Fac"], cmp.inputs[0])
        k = N.new("ShaderNodeMath")
        k.operation = "MULTIPLY"
        k.inputs[1].default_value = strength
        Lk.new(cmp.outputs[0], k.inputs[0])
        mix = N.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        Lk.new(k.outputs[0], mix.inputs[0])
        Lk.new(base, mix.inputs[6])
        Lk.new(col_out, mix.inputs[7])
        base = mix.outputs[2]
    Lk.new(base, bs.inputs["Base Color"])


def assign(ob, m):
    ob.data.materials.clear()
    ob.data.materials.append(m)
