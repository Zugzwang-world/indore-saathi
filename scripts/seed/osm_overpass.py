#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Find OpenStreetMap objects in Indore's box whose name matches a regex (Overpass API), when Nominatim finds nothing.

    uv run scripts/seed/osm_overpass.py "56 Dukan|Chhappan|Sarwate"
    uv run scripts/seed/osm_overpass.py --id way:439506066          # one object's centre and outline

One request per call, a generic User-Agent, answers cached in out/seed/osm_cache.json (never sent twice).
"""
from __future__ import annotations

import argparse
import hashlib
import json
import urllib.parse
import urllib.request
from pathlib import Path

UA = "IndoreSaathi/0.1 (hackathon prototype)"
URL = "https://overpass-api.de/api/interpreter"
BOX = "22.60,75.70,22.85,76.00"  # south,west,north,east
CACHE = Path(__file__).resolve().parents[2] / "out" / "seed" / "osm_cache.json"


def run(ql: str) -> dict:
    cache = json.loads(CACHE.read_text()) if CACHE.is_file() else {}
    key = "overpass|" + hashlib.sha1(ql.encode()).hexdigest()
    if key in cache:
        return cache[key]
    req = urllib.request.Request(URL, data=urllib.parse.urlencode({"data": ql}).encode(), headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=120) as r:
        out = json.loads(r.read())
    cache[key] = out
    CACHE.parent.mkdir(parents=True, exist_ok=True)
    CACHE.write_text(json.dumps(cache, ensure_ascii=False))
    return out


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("regex", nargs="?")
    ap.add_argument("--id", help="type:id, for example way:439506066")
    a = ap.parse_args()
    if a.id:
        t, i = a.id.split(":")
        d = run(f"[out:json][timeout:60];{t}({i});out geom tags;")
    else:
        rx = a.regex.replace('"', "")
        d = run(f'[out:json][timeout:90];(nwr["name"~"{rx}",i]({BOX});nwr["name:en"~"{rx}",i]({BOX}););out center tags qt;')
    for e in d["elements"]:
        c = e.get("center") or {"lat": e.get("lat"), "lon": e.get("lon")}
        t = e.get("tags", {})
        kind = t.get("amenity") or t.get("highway") or t.get("place") or t.get("railway") or t.get("shop") or t.get("tourism") or t.get("leisure") or t.get("building")
        if c.get("lat") is not None:
            print(f"{e['type']} {e['id']}  {c['lat']:.5f},{c['lon']:.5f}  {t.get('name')}  ({kind})")
        if a.id and "geometry" in e:
            print("   outline:", [[round(p["lon"], 6), round(p["lat"], 6)] for p in e["geometry"]])


if __name__ == "__main__":
    main()
