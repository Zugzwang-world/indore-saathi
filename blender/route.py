#!/usr/bin/env python3
"""The fast-travel mini-map's data: the big roads between Rajwada and BCC and a route along them.

    python3 -I blender/route.py            # writes web/public/3d/route.json

Reads blender/data/osm_corridor.json (Rajwada's frame: metres, x east, y north). The route is the shortest path over
the OSM big roads (motorway to tertiary) from the road point nearest Rajwada to the one nearest BCC (Dijkstra), with a
straight dash to each place at the ends. OSM (c) OpenStreetMap contributors, ODbL.
"""
from __future__ import annotations

import heapq
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WANT = {"motorway", "trunk", "primary", "secondary", "tertiary"}


def to_local(lat0, lon0):
    kx = math.cos(math.radians(lat0)) * 111320.0
    return lambda lat, lon: ((lon - lon0) * kx, (lat - lat0) * 110540.0)


def simplify(pts, tol):
    if len(pts) < 3:
        return pts
    a, b = pts[0], pts[-1]
    dx, dy = b[0] - a[0], b[1] - a[1]
    L = math.hypot(dx, dy) or 1e-9
    i, dmax = 0, -1.0
    for k in range(1, len(pts) - 1):
        d = abs(dy * (pts[k][0] - a[0]) - dx * (pts[k][1] - a[1])) / L
        if d > dmax:
            i, dmax = k, d
    if dmax <= tol:
        return [a, b]
    return simplify(pts[: i + 1], tol)[:-1] + simplify(pts[i:], tol)


def main():
    places = {p["id"]: p for p in json.loads((ROOT / "web/content/places.json").read_text())}
    raj, bcc = places["rajwada"], places["bcc"]
    bx, by = to_local(raj["lat"], raj["lon"])(bcc["lat"], bcc["lon"])
    data = json.loads((ROOT / "blender/data/osm_corridor.json").read_text())
    roads = [r for r in data["roads"] if r["k"] in WANT]
    key = lambda p: (round(p[0], 1), round(p[1], 1))
    graph: dict = {}
    for r in roads:
        pts = [key(p) for p in r["p"]]
        for a, b in zip(pts, pts[1:]):
            d = math.dist(a, b)
            graph.setdefault(a, []).append((b, d))
            graph.setdefault(b, []).append((a, d))
    nodes = list(graph)
    start = min(nodes, key=lambda n: math.dist(n, (0, 0)))
    goal = min(nodes, key=lambda n: math.dist(n, (bx, by)))
    dist, prev = {start: 0.0}, {}
    q = [(0.0, start)]
    while q:
        d, n = heapq.heappop(q)
        if n == goal:
            break
        if d > dist.get(n, 1e18):
            continue
        for m, w in graph[n]:
            nd = d + w
            if nd < dist.get(m, 1e18):
                dist[m], prev[m] = nd, n
                heapq.heappush(q, (nd, m))
    if goal in dist:
        path = [goal]
        while path[-1] != start:
            path.append(prev[path[-1]])
        path.reverse()
        route = [(0.0, 0.0)] + path + [(bx, by)]
        how = "shortest path over the OSM big roads"
    else:
        route = [(0.0, 0.0), (bx, by)]
        how = "straight line (the road graph in the band does not connect)"
    length = sum(math.dist(a, b) for a, b in zip(route, route[1:]))
    out = {
        "frame": "metres from Rajwada's places.json point: x east, y north",
        "rajwada": [0, 0], "bcc": [round(bx, 1), round(by, 1)],
        "route": [[round(x, 1), round(y, 1)] for x, y in simplify(route, 6.0)],
        "route_m": round(length), "route_how": how,
        "roads": [{"k": r["k"], "p": [[round(x), round(y)] for x, y in simplify([tuple(p) for p in r["p"]], 8.0)]} for r in roads],
        "source": "OSM (c) OpenStreetMap contributors, ODbL; " + data.get("source", ""),
    }
    path = ROOT / "web/public/3d/route.json"
    path.write_text(json.dumps(out, separators=(",", ":")))
    print(f"route {length / 1000:.2f} km, {len(out['route'])} points ({how}); {len(out['roads'])} roads; {path.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
