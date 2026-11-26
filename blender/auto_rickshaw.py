"""A stylised auto-rickshaw for /explore's short ride (B5's optional stretch). Original low-poly model, no brand.

    scripts/blender/run_blender.sh auto blender/auto_rickshaw.py --out web/public/3d

Writes auto.glb: about 2.7 m long, the front wheel at +y (glTF +z after export... the runtime turns it to the road),
green body and yellow canopy like Indore's CNG autos, light baked into vertex colours (drawn unlit).
"""
from __future__ import annotations

import argparse
import math
import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
import city_lib as C  # noqa: E402


def args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", type=Path, default=Path("web/public/3d"))
    return ap.parse_args(argv)


def wheel(mb: C.MB, cx, cy, cz, r, w, col, seg=14, lit=None):
    """A wheel turning about the x axis (the auto points along +y)."""
    ring = [(math.cos(2 * math.pi * k / seg) * r, math.sin(2 * math.pi * k / seg) * r) for k in range(seg)]
    for k in range(seg):
        y0, z0 = ring[k]
        y1, z1 = ring[(k + 1) % seg]
        q = [(cx - w / 2, cy + y0, cz + z0), (cx - w / 2, cy + y1, cz + z1), (cx + w / 2, cy + y1, cz + z1), (cx + w / 2, cy + y0, cz + z0)]
        n = (0, (y0 + y1) / 2, (z0 + z1) / 2)
        mb.face(list(reversed(q)), col=C.shade(col, n, lit) if lit else col)
    for side in (-1, 1):
        cap = [(cx + side * w / 2, cy + y, cz + z) for y, z in ring]
        mb.face(cap if side > 0 else list(reversed(cap)), col=C.shade(C.lin("#9a9a9a"), (side, 0, 0), lit) if lit else col)


def build(lit):
    mb = C.MB("auto")
    green = C.lin("#2f8a3a")
    yellow = C.lin("#f2c230")
    black = C.lin("#1d1d1f")
    seat = C.lin("#5a2e1e")
    chrome = C.lin("#c9ccd0")
    glass = C.lin("#33404d")
    # floor pan and rear body (the passenger box), green
    mb.prism([(-0.62, -1.25), (0.62, -1.25), (0.62, 0.35), (-0.62, 0.35)], 0.32, 0.95, green, lit=lit, bottom=True)
    # the tapered nose (the driver's cowl), green, narrowing to the front
    mb.prism([(-0.55, 0.35), (0.55, 0.35), (0.22, 1.30), (-0.22, 1.30)], 0.32, 1.05, green, roof=yellow, lit=lit, bottom=True)
    # windscreen frame and glass
    mb.prism([(-0.5, 0.42), (0.5, 0.42), (0.5, 0.5), (-0.5, 0.5)], 1.05, 1.55, glass, lit=lit)
    # canopy: yellow sides and a black roof, open at the sides above the body
    for x in (-0.6, 0.6):
        mb.box(x, -0.45, 0.95, 0.06, 0.08, 0.75, black, lit=lit)
        mb.box(x, 0.45, 0.95, 0.06, 0.08, 0.65, black, lit=lit)
    mb.prism([(-0.66, -1.30), (0.66, -1.30), (0.66, 0.55), (-0.66, 0.55)], 1.62, 1.72, yellow, roof=black, lit=lit)
    mb.prism([(-0.62, -1.28), (0.62, -1.28), (0.62, -1.2), (-0.62, -1.2)], 0.95, 1.62, yellow, lit=lit)  # back panel
    # the passenger bench and the driver's seat
    mb.box(0, -0.85, 0.95, 1.1, 0.5, 0.18, seat, lit=lit)
    mb.box(0, -1.08, 1.1, 1.1, 0.1, 0.45, seat, lit=lit)
    mb.box(0, 0.15, 0.95, 0.5, 0.35, 0.14, seat, lit=lit)
    # handlebar, headlight, mudguard
    mb.box(0, 0.75, 1.3, 0.8, 0.05, 0.05, chrome, lit=lit)
    mb.box(0, 1.31, 0.75, 0.22, 0.04, 0.16, C.lin("#fff3c4"), lit=lit)
    mb.box(0, 1.22, 0.62, 0.34, 0.3, 0.06, green, lit=lit)
    # wheels: one at the front, two behind
    wheel(mb, 0, 1.05, 0.3, 0.3, 0.16, black, lit=lit)
    for x in (-0.66, 0.66):
        wheel(mb, x, -0.75, 0.3, 0.3, 0.18, black, lit=lit)
    return mb.build()


def main():
    a = args()
    C.reset()
    ob = build(C.LIT_WEB)
    C.assign(ob, C.mat_vcol("auto", unlit=True))
    a.out.mkdir(parents=True, exist_ok=True)
    path = a.out / "auto.glb"
    bpy.ops.object.select_all(action="DESELECT")
    ob.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(path.resolve()), export_format="GLB", use_selection=True,
                              export_vertex_color="ACTIVE", export_draco_mesh_compression_enable=True,
                              export_animations=False, export_lights=False, export_cameras=False)
    print(f"auto: {len(ob.data.polygons)} faces, {path} {path.stat().st_size / 1e3:.0f} KB")


main()
