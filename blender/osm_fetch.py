#!/usr/bin/env python3
"""Fetch OSM building footprints and roads for the 3D layer, through the Data lane's Overpass script (its run()
and its cache), and write them compact, in local metres, to blender/data/osm_<name>.json.

    python3 -I blender/osm_fetch.py            # rajwada, bcc (300 m each) and the corridor between them (opening shot)

Local frame: x east, y north, metres, from the origin given per area (Rajwada's or BCC's centre from places.json,
web/content/places.json). OSM data (c) OpenStreetMap contributors, ODbL.
"""
from __future__ import annotations

import importlib.util
import json
import math
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "blender" / "data"
spec = importlib.util.spec_from_file_location("osm_overpass", ROOT / "scripts" / "seed" / "osm_overpass.py")
ov = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ov)  # the Data lane's script: run(ql) with its cache in out/seed/osm_cache.json

MIRRORS = [ov.URL, "https://overpass.private.coffee/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter"]

PLACES = {p["id"]: p for p in json.loads((ROOT / "web" / "content" / "places.json").read_text())}
RAJ = PLACES["rajwada"]
BCC = PLACES["bcc"]


def run(ql: str) -> dict:
    last = None
    for attempt in range(6):
        ov.URL = MIRRORS[attempt % len(MIRRORS)]
        try:
            return ov.run(ql)
        except Exception as e:  # 429, 502, 504 and timeouts: try the next mirror after a pause
            last = e
            print(f"  overpass {ov.URL.split('/')[2]}: {e}; retrying", file=sys.stderr)
            time.sleep(10 + 10 * attempt)
    raise SystemExit(f"overpass failed: {last}")


def to_local(lat0: float, lon0: float):
    kx = math.cos(math.radians(lat0)) * 111320.0
    ky = 110540.0

    def f(lat: float, lon: float) -> list[float]:
        return [round((lon - lon0) * kx, 2), round((lat - lat0) * ky, 2)]

    return f


def height_of(tags: dict) -> float | None:
    for k in ("height", "building:height"):
        v = tags.get(k)
        if v:
            try:
                return float(str(v).replace("m", "").strip())
            except ValueError:
                pass
    lv = tags.get("building:levels")
    if lv:
        try:
            return float(lv) * 3.2
        except ValueError:
            pass
    return None


def compact(d: dict, lat0: float, lon0: float) -> dict:
    f = to_local(lat0, lon0)
    buildings, roads = [], []
    for e in d["elements"]:
        if e.get("type") != "way" or "geometry" not in e:
            continue
        t = e.get("tags", {})
        pts = [f(p["lat"], p["lon"]) for p in e["geometry"]]
        if "building" in t:
            if len(pts) >= 4:
                buildings.append({"id": e["id"], "p": pts[:-1] if pts[0] == pts[-1] else pts, "h": height_of(t),
                                  "k": t.get("building"), "n": t.get("name")})
        elif "highway" in t:
            roads.append({"id": e["id"], "p": pts, "k": t["highway"], "n": t.get("name")})
    return {"origin": {"lat": lat0, "lon": lon0}, "buildings": buildings, "roads": roads,
            "source": "OpenStreetMap contributors (ODbL), Overpass API, fetched " + time.strftime("%d %b %Y")}


def place_ql(lat: float, lon: float, r: int) -> str:
    return (f'[out:json][timeout:120];(way["building"](around:{r},{lat},{lon});'
            f'way["highway"](around:{r},{lat},{lon}););out geom tags;')


def corridor(pieces: int = 8, band_m: int = 550) -> dict:
    """The opening shot's sweep: buildings in a band along the line Rajwada to BCC, and the bigger roads, fetched in
    short pieces (one query for the whole band times out on the public Overpass servers), joined by OSM id."""
    seen: dict[tuple[str, int], dict] = {}
    for i in range(pieces):
        a, b = i / pieces, (i + 1) / pieces
        la1, lo1 = RAJ["lat"] + (BCC["lat"] - RAJ["lat"]) * a, RAJ["lon"] + (BCC["lon"] - RAJ["lon"]) * a
        la2, lo2 = RAJ["lat"] + (BCC["lat"] - RAJ["lat"]) * b, RAJ["lon"] + (BCC["lon"] - RAJ["lon"]) * b
        line = f"{la1:.5f},{lo1:.5f},{la2:.5f},{lo2:.5f}"
        ql = (f'[out:json][timeout:120];(way["building"](around:{band_m},{line});'
              f'way["highway"~"^(motorway|trunk|primary|secondary|tertiary)$"](around:{band_m + 250},{line}););out geom tags;')
        d = run(ql)
        for e in d["elements"]:
            seen[(e["type"], e["id"])] = e
        print(f"  corridor piece {i + 1}/{pieces}: {len(d['elements'])} ways", flush=True)
        time.sleep(3)
    return {"elements": list(seen.values())}


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    jobs = [
        ("rajwada", place_ql(RAJ["lat"], RAJ["lon"], 320), RAJ["lat"], RAJ["lon"]),
        ("bcc", place_ql(BCC["lat"], BCC["lon"], 320), BCC["lat"], BCC["lon"]),
    ]
    only = set(sys.argv[1:])
    if not only or "corridor" in only:
        jobs.append(("corridor", None, RAJ["lat"], RAJ["lon"]))
    for name, ql, lat0, lon0 in jobs:
        if only and name not in only:
            continue
        t = time.time()
        d = corridor() if ql is None else run(ql)
        c = compact(d, lat0, lon0)
        path = OUT / f"osm_{name}.json"
        path.write_text(json.dumps(c, separators=(",", ":"), ensure_ascii=False))
        print(f"{name}: {len(c['buildings'])} buildings, {len(c['roads'])} roads, {path.stat().st_size // 1024} KB, {time.time() - t:.0f}s")


if __name__ == "__main__":
    main()
