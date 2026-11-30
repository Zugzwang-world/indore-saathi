"""Rajwada, rebuilt to its real proportions for the story's chapter 2 (B9 SCENE lane). Imported by rajwada_circle.py.

Reference: the palace's own front, seen in public photographs (Wikimedia Commons, Indore_Rajwada01.jpg and the gate and
Diwali views on the Rajwada article, read 30 Nov 2026) and the facts the scout checked (seven storeys, the lower three
of stone and the upper four of wood; the gate about 6.7 m, "nearly 22 feet"). No dimensions beyond the gate are
published, so the rest is read from the photographs: the seven-storey gate block is about as wide as it is tall.

    The gate block   30 m wide, 15.6 m deep, the front at y 33.6 facing north (+y), as rajwada.glb's was
    stone floors     0 to 12.2 m (ground 4.6, two of 3.8): grey-buff ashlar, the cusped arched gate (door 6.7 m)
                     with its carved gallery (jharokha) over it on brackets, two oriel jharokhas beside it
    wooden floors    four of 3.2 m to 25.5 m: cream plaster between arched windows in maroon frames, a maroon band
                     at every floor, a central bay that steps forward the full height
    the top          a parapet of rounded merlons (kanguras), a square pavilion at each front corner and a taller one
                     in the middle with a flagpole
    the wings        lower, three floors to 13 m, set 2 m back, cream with maroon windows, a round bastion at each end
    behind           simple blocks round the courtyard (seen only from afar)

Meshes by role (the runtime picks the material by name): palace_stone, palace_plaster, palace_wood (tiling textures,
UV in metres), palace_window, palace_door, palace_gallery (one fal-made elevation per quad, UV 0..1), palace_trim and
palace_dark (vertex colour), palace_glow (unlit: lit windows, the lanterns at the gate). Vertex colours carry the
light: the front is lit, the sides darker, the foot of each wall shaded.
"""
from __future__ import annotations

import math
import random

import city_lib as C

L = C.lin
Y0 = 33.6           # the gate block's front
XW = 15.0           # its half width
YB = 18.0           # its back
STONE_TOP = 12.2
WOOD_FLOORS = [12.7, 15.9, 19.1, 22.3]
WOOD_H = 3.2
TOP = 25.5          # the parapet's foot
WING_Y = 31.6       # the wings' front
WING_X = 44.0       # their far end
WING_TOP = 12.6
SUN = (0.15, 0.92, 0.36)      # the floodlights: from the square, a little from the east, a little up
LIT = (C.Vector(SUN).normalized(), 0.62, 0.42)
UP = (0.0, 0.0, 1.0)


class Palace:
    def __init__(self):
        self.stone, self.plaster, self.wood = C.MB("palace_stone"), C.MB("palace_plaster"), C.MB("palace_wood")
        self.window, self.door, self.gallery = C.MB("palace_window"), C.MB("palace_door"), C.MB("palace_gallery")
        self.trim, self.dark, self.glow = C.MB("palace_trim"), C.MB("palace_dark"), C.MB("palace_glow")
        self.R = random.Random(1747)

    # ---- helpers

    def quad(self, mb, cx, cy, z0, w, h, n, off=0.04, col=(1, 1, 1, 1), uv=True):
        """A rectangle on a wall with outward normal n (horizontal), centred on (cx, cy), from z0 to z0 + h; UV 0..1
        (Blender's convention, the exporter flips v)."""
        nx, ny = n
        rx, ry = -ny, nx  # the viewer's right, looking at the wall from outside: up x n
        ox, oy = cx + nx * off, cy + ny * off
        bl = (ox - rx * w / 2, oy - ry * w / 2, z0)
        br = (ox + rx * w / 2, oy + ry * w / 2, z0)
        tr = (br[0], br[1], z0 + h)
        tl = (bl[0], bl[1], z0 + h)
        c = C.shade(col, (nx, ny, 0.0), LIT)
        mb.face([bl, br, tr, tl], uvs=[(0, 0), (1, 0), (1, 1), (0, 1)] if uv else None, col=c)

    def arch_glow(self, cx, cy, z0, w, h, n, off=0.07):
        """A warm lit opening (unlit material), arched like the windows' shutters."""
        nx, ny = n
        self.glow.panel((cx, cy, 0), (-ny, nx, 0), (nx, ny, 0), w, h, L("#ffc477"), arch=True, off=off, z0=z0)

    def box(self, mb, x0, x1, y0, y1, z0, z1, col, ao=0.0, top=True):
        mb.prism([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], z0, z1, col, lit=LIT, ao=ao, top=top)

    def windows_row(self, x0, x1, y, n, z0, w, h, count, glow=0.3, skip=None, mb=None):
        """Evenly spaced window elevations along a wall from x0 to x1 at y (a north or south face) or x (an east or west
        face: n sideways), some of them lit."""
        mb = mb or self.window
        step = (x1 - x0) / count
        for k in range(count):
            t = x0 + (k + 0.5) * step
            if skip and skip(t):
                continue
            cx, cy = (t, y) if n[1] else (y, t)
            self.quad(mb, cx, cy, z0, w, h, n)
            if self.R.random() < glow:
                self.arch_glow(cx, cy, z0 + h * 0.12, w * 0.62, h * 0.74, n)

    def merlons(self, pts, z, every=1.15, size=0.42):
        """Rounded merlons (kanguras) along a parapet line (pts, closed=False)."""
        cream = L("#efe4cf")
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            d = math.hypot(bx - ax, by - ay)
            k = max(1, int(d / every))
            for i in range(k + 1):
                t = i / k
                x, y = ax + (bx - ax) * t, ay + (by - ay) * t
                self.trim.box(x, y, z, size, size, size * 0.9, cream, lit=LIT)
                self.trim.dome(x, y, z + size * 0.9, size * 0.5, cream, seg=6, rings=2, lit=LIT, point=0.5)

    def pavilion(self, x0, x1, y0, y1, z0, h, windows, dome=True):
        """A square roof pavilion: cream walls, arched windows on its front and sides, a parapet and a domed cap."""
        cream = L("#f0e6d2")
        self.box(self.plaster, x0, x1, y0, y1, z0, z0 + h, cream)
        cx = (x0 + x1) / 2
        self.windows_row(x0, x1, y1, (0, 1), z0 + 0.5, min(1.5, (x1 - x0) / windows * 0.62), h * 0.62, windows, glow=0.3)
        self.windows_row(y0, y1, x0, (-1, 0), z0 + 0.5, 1.1, h * 0.62, 1, glow=0.3)
        self.windows_row(y0, y1, x1, (1, 0), z0 + 0.5, 1.1, h * 0.62, 1, glow=0.3)
        self.box(self.wood, x0 - 0.35, x1 + 0.35, y0 - 0.35, y1 + 0.35, z0 + h, z0 + h + 0.3, L("#ffffff"))
        self.merlons([(x0, y1), (x1, y1)], z0 + h + 0.3, every=0.9, size=0.34)
        if dome:
            r = min(x1 - x0, y1 - y0) * 0.38
            self.trim.cylinder(cx, (y0 + y1) / 2, z0 + h + 0.3, z0 + h + 0.8, r * 1.05, cream, seg=10, lit=LIT)
            self.trim.dome(cx, (y0 + y1) / 2, z0 + h + 0.8, r, cream, seg=10, rings=4, lit=LIT, point=0.45)
            self.trim.cylinder(cx, (y0 + y1) / 2, z0 + h + 0.8 + r * 1.4, z0 + h + 1.5 + r * 1.4, 0.07, L("#d9b55a"), seg=5)

    # ---- the parts

    def gate_block(self):
        stone, cream, maroon = L("#ffffff"), L("#ffffff"), L("#ffffff")
        # stone floors, the band over them, the wooden floors on plaster, the parapet
        self.box(self.stone, -XW, XW, YB, Y0, 0, STONE_TOP, stone, ao=0.25, top=False)
        self.box(self.wood, -XW - 0.6, XW + 0.6, YB - 0.6, Y0 + 0.6, STONE_TOP, WOOD_FLOORS[0], maroon)
        self.box(self.plaster, -XW, XW, YB, Y0, WOOD_FLOORS[0], TOP, cream, top=False)
        self.box(self.trim, -XW - 0.3, XW + 0.3, YB - 0.3, Y0 + 0.3, TOP, TOP + 0.35, L("#efe4cf"))
        self.box(self.dark, -XW + 0.5, XW - 0.5, YB + 0.5, Y0 - 0.5, TOP + 0.3, TOP + 0.32, L("#5a4a40"))
        # the central bay steps forward the full height of the wooden floors
        self.box(self.plaster, -3.2, 3.2, Y0 - 0.2, Y0 + 0.9, WOOD_FLOORS[0], TOP, cream, top=False)
        # a maroon band at every wooden floor, round the block and the central bay
        for z in WOOD_FLOORS[1:] + [TOP - 0.2]:
            self.box(self.wood, -XW - 0.45, XW + 0.45, YB - 0.45, Y0 + 0.45, z - 0.2, z + 0.12, maroon)
            self.box(self.wood, -3.6, 3.6, Y0 + 0.45, Y0 + 1.3, z - 0.2, z + 0.12, maroon)
        # wooden floors: the front, the central bay, the sides
        for z in WOOD_FLOORS:
            self.windows_row(-XW, -3.2, Y0, (0, 1), z + 0.42, 1.55, 2.2, 3, glow=0.2)
            self.windows_row(3.2, XW, Y0, (0, 1), z + 0.42, 1.55, 2.2, 3, glow=0.2)
            self.windows_row(-3.2, 3.2, Y0 + 0.9, (0, 1), z + 0.36, 2.4, 2.4, 1, glow=0.3)
            self.windows_row(YB, Y0, -XW, (-1, 0), z + 0.42, 1.4, 2.1, 4, glow=0.2)
            self.windows_row(YB, Y0, XW, (1, 0), z + 0.42, 1.4, 2.1, 4, glow=0.2)
        # stone floors: small arched windows beside the gate, a row of niches on the ground floor
        for z, w, h in ((4.95, 1.25, 2.3), (8.85, 1.25, 2.3)):
            self.windows_row(-XW, -6.2, Y0, (0, 1), z, w, h, 3, glow=0.15)
            self.windows_row(6.2, XW, Y0, (0, 1), z, w, h, 3, glow=0.15)
        for x in (-12.4, -9.2, 9.2, 12.4):
            self.dark.panel((x, Y0, 0), (1, 0, 0), (0, 1, 0), 1.3, 2.6, L("#241812"), arch=True, off=0.04, z0=0.9)
        # the gate: the stone arch and the studded teak door (a fal elevation), set in a carved stone surround
        self.box(self.stone, -4.1, 4.1, Y0 - 0.1, Y0 + 0.35, 0, 9.6, stone, ao=0.2)
        self.quad(self.door, 0, Y0 + 0.35, 0.0, 6.9, 9.2, (0, 1), off=0.02)
        for x in (-1.0, 1.0):  # two lanterns at the gate
            self.glow.box(x * 4.6, Y0 + 0.75, 3.3, 0.32, 0.32, 0.55, L("#ffd08a"))
            self.trim.box(x * 4.6, Y0 + 0.5, 3.15, 0.12, 0.5, 0.12, L("#2a2630"))
        # the carved gallery over the gate, on brackets, under a sloping chajja
        g0, g1 = 9.7, 13.5
        self.box(self.wood, -4.8, 4.8, Y0 + 0.35, Y0 + 1.45, g0 - 0.35, g0, L("#ffffff"))
        for k in range(9):
            x = -4.4 + k * 1.1
            self.wood.prism([(x - 0.12, Y0 + 0.35), (x + 0.12, Y0 + 0.35), (x + 0.12, Y0 + 1.15), (x - 0.12, Y0 + 1.15)],
                            g0 - 1.1, g0 - 0.35, L("#ffffff"), lit=LIT)
        self.box(self.dark, -4.8, 4.8, Y0 + 0.35, Y0 + 1.4, g0, g1, L("#3a2018"), top=False)
        self.quad(self.gallery, 0, Y0 + 1.4, g0, 9.6, g1 - g0, (0, 1), off=0.03)
        self.quad(self.gallery, -4.8, Y0 + 0.9, g0, 1.05, g1 - g0, (-1, 0), off=0.03)
        self.quad(self.gallery, 4.8, Y0 + 0.9, g0, 1.05, g1 - g0, (1, 0), off=0.03)
        self.wood.prism([(-5.3, Y0 + 0.3), (5.3, Y0 + 0.3), (5.3, Y0 + 2.0), (-5.3, Y0 + 2.0)], g1, g1 + 0.18, L("#ffffff"), lit=LIT)
        self.arch_glow(-2.8, Y0 + 1.4, g0 + 0.6, 0.6, 2.2, (0, 1), off=0.05)
        self.arch_glow(1.4, Y0 + 1.4, g0 + 0.6, 0.6, 2.2, (0, 1), off=0.05)
        # two oriel jharokhas beside the gate, on the second stone floor
        for x in (-7.4, 7.4):
            self.box(self.wood, x - 1.25, x + 1.25, Y0, Y0 + 1.0, 8.4, 8.75, L("#ffffff"))
            for k in range(3):
                self.wood.prism([(x - 0.9 + k * 0.9 - 0.1, Y0), (x - 0.9 + k * 0.9 + 0.1, Y0), (x - 0.9 + k * 0.9 + 0.1, Y0 + 0.85),
                                 (x - 0.9 + k * 0.9 - 0.1, Y0 + 0.85)], 7.6, 8.4, L("#ffffff"), lit=LIT)
            self.box(self.dark, x - 1.1, x + 1.1, Y0, Y0 + 0.9, 8.75, 11.2, L("#3a2018"), top=False)
            self.quad(self.window, x, Y0 + 0.9, 8.8, 2.0, 2.4, (0, 1))
            self.wood.prism([(x - 1.5, Y0 - 0.1), (x + 1.5, Y0 - 0.1), (x + 1.5, Y0 + 1.35), (x - 1.5, Y0 + 1.35)], 11.2, 11.4, L("#ffffff"), lit=LIT)
            self.trim.dome(x, Y0 + 0.6, 11.4, 0.85, L("#efe4cf"), seg=8, rings=3, lit=LIT, point=0.5)
        # the top: merlons, the corner pavilions, the central pavilion and its flagpole
        self.merlons([(-XW + 4.6, Y0 + 0.15), (XW - 4.6, Y0 + 0.15)], TOP + 0.35)
        self.merlons([(-XW - 0.15, YB), (-XW - 0.15, Y0 - 4.6)], TOP + 0.35)
        self.merlons([(XW + 0.15, YB), (XW + 0.15, Y0 - 4.6)], TOP + 0.35)
        for x0 in (-XW, XW - 4.2):
            self.pavilion(x0, x0 + 4.2, Y0 - 4.2, Y0, TOP + 0.35, 3.6, 2)
        self.pavilion(-4.0, 4.0, Y0 - 5.0, Y0 - 0.4, TOP + 0.35, 4.2, 3, dome=False)
        self.merlons([(-4.0, Y0 - 0.4), (4.0, Y0 - 0.4)], TOP + 0.35 + 4.2 + 0.3, every=0.9, size=0.34)
        self.trim.cylinder(0, Y0 - 2.7, TOP + 4.85, TOP + 10.0, 0.07, L("#d6d0c4"), seg=5)
        self.trim.face([(0.0, Y0 - 2.7, TOP + 9.9), (1.6, Y0 - 2.7, TOP + 9.4), (0.0, Y0 - 2.7, TOP + 8.9)], col=L("#f08a2a"))
        self.trim.face([(0.0, Y0 - 2.7, TOP + 8.9), (1.6, Y0 - 2.7, TOP + 9.4), (0.0, Y0 - 2.7, TOP + 9.9)], col=L("#f08a2a"))

    def wing(self, side: int):
        """A three-floor wing from the gate block to its round bastion (side -1 west, +1 east)."""
        xa, xb = sorted((side * XW, side * WING_X))
        cream, stone = L("#ffffff"), L("#ffffff")
        y0, y1 = 20.5, WING_Y
        self.box(self.stone, xa, xb, y0, y1, 0, 1.3, stone, ao=0.3, top=False)
        self.box(self.plaster, xa, xb, y0, y1, 1.3, WING_TOP, cream, ao=0.05, top=False)
        self.box(self.wood, xa - 0.1, xb + 0.1, y0 - 0.45, y1 + 0.45, 4.6, 4.9, L("#ffffff"))   # a balcony band
        self.box(self.wood, xa - 0.1, xb + 0.1, y0 - 0.35, y1 + 0.35, 8.6, 8.85, L("#ffffff"))
        self.box(self.trim, xa - 0.1, xb + 0.1, y0 - 0.3, y1 + 0.3, WING_TOP, WING_TOP + 0.3, L("#efe4cf"))
        self.box(self.dark, xa + 0.4, xb - 0.4, y0 + 0.4, y1 - 0.4, WING_TOP + 0.25, WING_TOP + 0.27, L("#5a4a40"))
        n = int((xb - xa) / 3.4)
        for z, h, glow in ((1.7, 2.4, 0.12), (5.3, 2.5, 0.3), (9.25, 2.4, 0.3)):
            self.windows_row(xa, xb, y1, (0, 1), z, 1.3, h, n, glow=glow, skip=lambda t: abs(t) > WING_X - 4.2)
        self.merlons([(xa, y1 + 0.1), (xb, y1 + 0.1)], WING_TOP + 0.3)
        # the round bastion at the end
        bx, by, r = side * (WING_X - 0.6), y1 - 2.2, 3.4
        self.stone.cylinder(bx, by, 0, 1.3, r + 0.15, stone, seg=20, lit=LIT)
        self.plaster.cylinder(bx, by, 1.3, WING_TOP + 0.8, r, cream, seg=20, lit=LIT)
        self.trim.cylinder(bx, by, WING_TOP + 0.8, WING_TOP + 1.1, r + 0.25, L("#efe4cf"), seg=20, lit=LIT)
        pts = [(bx + (r + 0.1) * math.cos(a), by + (r + 0.1) * math.sin(a)) for a in [math.pi * k / 10 for k in range(0, 21)]]
        self.merlons(pts, WING_TOP + 1.1, every=1.1)
        for a in (60, 90, 120):
            ang = math.radians(a)
            n = (math.cos(ang), math.sin(ang))
            for z in (5.3, 9.25):
                self.quad(self.window, bx + n[0] * r, by + n[1] * r, z, 1.2, 2.3, n, off=0.05)

    def behind(self):
        """The rest round the courtyard: plain, lower, seen only from afar."""
        cream = L("#e7dcc6")
        for x0, x1, y0, y1 in ((-WING_X, WING_X, -30.0, -18.0), (-WING_X, -32.0, -18.0, 20.5), (32.0, WING_X, -18.0, 20.5),
                               (-XW, XW, 8.0, YB)):
            self.box(self.plaster, x0, x1, y0, y1, 0, 10.5, cream, ao=0.1)
        self.box(self.dark, -32.0, 32.0, -18.0, 20.5, 0, 0.05, L("#6b5546"))

    def build(self):
        self.gate_block()
        self.wing(-1)
        self.wing(1)
        self.behind()
        obs = []
        for mb in (self.stone, self.plaster, self.wood, self.window, self.door, self.gallery, self.trim, self.dark, self.glow):
            if not mb.f:
                continue
            ob = mb.build()
            C.assign(ob, C.mat_vcol(mb.name))
            obs.append(ob)
        return {"front_y": Y0, "half_width": XW, "top": TOP, "objects": obs}


def build():
    return Palace().build()
