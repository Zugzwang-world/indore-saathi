#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Look up candidate OpenStreetMap points for Indore places (Nominatim, bounded to Indore's box).

    uv run scripts/seed/osm_lookup.py "Rajwada Indore" "56 Dukan Indore"
    uv run scripts/seed/osm_lookup.py --file queries.txt          # one query per line
    uv run scripts/seed/osm_lookup.py --polygon "Brilliant Convention Centre"   # also prints the outline

Follows the OSMF Nominatim usage policy (operations.osmfoundation.org/policies/nominatim/): at most 1 request a
second, a generic User-Agent with no personal details, answers cached on disk (out/seed/osm_cache.json) so a query
is never sent twice. Prints osm_type, osm_id, class/type, lat, lon and the display name of the top candidates.
"""
from __future__ import annotations

import argparse
import json
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

UA = "IndoreSaathi/0.1 (hackathon prototype)"
BASE = "https://nominatim.openstreetmap.org/search"
VIEWBOX = "75.70,22.85,76.00,22.60"  # left,top,right,bottom
CACHE = Path(__file__).resolve().parents[2] / "out" / "seed" / "osm_cache.json"
_last = [0.0]


def load_cache() -> dict:
    return json.loads(CACHE.read_text()) if CACHE.is_file() else {}


def search(query: str, polygon: bool = False, limit: int = 5, cache: dict | None = None) -> list[dict]:
    cache = cache if cache is not None else load_cache()
    key = f"{query}|{int(polygon)}|{limit}"
    if key in cache:
        return cache[key]
    wait = 1.1 - (time.time() - _last[0])
    if wait > 0:
        time.sleep(wait)
    params = {"q": query, "format": "jsonv2", "viewbox": VIEWBOX, "bounded": "1", "countrycodes": "in", "limit": str(limit), "addressdetails": "0"}
    if polygon:
        params["polygon_geojson"] = "1"
    req = urllib.request.Request(f"{BASE}?{urllib.parse.urlencode(params)}", headers={"User-Agent": UA, "Accept-Language": "en"})
    with urllib.request.urlopen(req, timeout=30) as r:
        rows = json.loads(r.read())
    _last[0] = time.time()
    cache[key] = rows
    CACHE.parent.mkdir(parents=True, exist_ok=True)
    CACHE.write_text(json.dumps(cache, ensure_ascii=False))
    return rows


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("queries", nargs="*")
    ap.add_argument("--file")
    ap.add_argument("--polygon", action="store_true")
    ap.add_argument("--limit", type=int, default=4)
    a = ap.parse_args()
    qs = list(a.queries)
    if a.file:
        qs += [l.strip() for l in Path(a.file).read_text().splitlines() if l.strip() and not l.startswith("#")]
    cache = load_cache()
    for q in qs:
        rows = search(q, a.polygon, a.limit, cache)
        print(f"== {q}")
        if not rows:
            print("   (no result)")
        for r in rows:
            print(f"   {r['osm_type']} {r['osm_id']}  {r.get('category')}/{r.get('type')}  {float(r['lat']):.5f},{float(r['lon']):.5f}  {r.get('display_name','')[:90]}")
            if a.polygon and r.get("geojson", {}).get("type") in ("Polygon", "MultiPolygon"):
                g = r["geojson"]
                ring = g["coordinates"][0] if g["type"] == "Polygon" else g["coordinates"][0][0]
                print("      outline:", [[round(x, 6) for x in p] for p in ring])


if __name__ == "__main__":
    main()
