#!/usr/bin/env python3
"""Checks that the story sandbox's seed leaves the Rajwada food stalls empty (B8 DATA lane). Python standard library only.

    python3 scripts/seed/story_seed_check.py            # exit 0 and "story seed: ok" when nothing can absorb the visitor's report
    python3 scripts/seed/story_seed_check.py -v         # also list every seeded pin within 400 m of the stalls

A fresh `t-*` room is reset from web/content/seed/city.json (its dates move with the calendar) and last-event.json (real dates),
exactly as web/server/seed.ts does. The visitor's report is the first at the stalls only if no open or assigned garbage pin sits
within the merge distance (120 m) and window (12 h) of it. The script rebuilds the seed's pins the way seed.ts and merge.ts do
(the same jitter hash, the same merge rules, the status of each pin from its latest report), for every half hour of one week of
"now", and reports the nearest garbage pin and its age. It also lists any other pin within 120 m, of any kind.
The visitor's own report lands at the place's point plus a jitter of at most radius/3, so that much is added to the distance test.
"""
from __future__ import annotations

import json
import math
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CONTENT = ROOT / "web" / "content"
PLACE_ID = "rajwada-stalls"
MERGE_M, MERGE_H = 120, 12  # MERGE_RULES.garbage in web/server/merge.ts
DAY = timedelta(days=1)
IST = timezone(timedelta(hours=5, minutes=30))
SHIFTED = {"city"}  # SHIFTED_SEEDS in seed.ts
RULES = {  # MERGE_RULES in merge.ts: (distance m, window h); None = place kinds merge on the same place_id only
    "garbage": (120, 12), "safety": (200, 12), "water": (150, 48), "road": (100, 24 * 7), "crowd": (200, 3),
    "emergency": (150, 2), "event": None, "place": None, "other": None,
}


def hash32(s: str) -> int:
    h = 0x811C9DC5
    for ch in s:
        h ^= ord(ch)
        h = (h * 0x01000193) & 0xFFFFFFFF
    return h


def jitter(place: dict, report_id: str) -> tuple[float, float]:
    h = hash32(report_id)
    angle = ((h & 0xFFFF) / 0x10000) * 2 * math.pi
    dist = ((h >> 16) / 0x10000) * (place["radius_m"] / 3)
    d_lat = dist * math.cos(angle) / 111_320
    d_lon = dist * math.sin(angle) / (111_320 * math.cos(math.radians(place["lat"])))
    return round(place["lat"] + d_lat, 6), round(place["lon"] + d_lon, 6)


def haversine_m(a_lat: float, a_lon: float, b_lat: float, b_lon: float) -> float:
    r = 6371008.8
    d_lat, d_lon = math.radians(b_lat - a_lat), math.radians(b_lon - a_lon)
    h = math.sin(d_lat / 2) ** 2 + math.cos(math.radians(a_lat)) * math.cos(math.radians(b_lat)) * math.sin(d_lon / 2) ** 2
    return 2 * r * math.asin(min(1.0, math.sqrt(h)))


def iso(s: str) -> datetime:
    return datetime.fromisoformat(s.replace("Z", "+00:00"))


def build_pins(now: datetime, places: dict[str, dict], seeds: list[tuple[str, dict]]) -> list[dict]:
    """The seeded pins for a room at `now` (seed.ts buildSeed)."""
    today = now.astimezone(IST).date()
    reports: list[dict] = []
    for name, file in seeds:
        if name not in SHIFTED:
            reports += [dict(r, _at=iso(r["at"])) for r in file.get("reports", [])]
            continue
        days = (today - datetime.fromisoformat(file["seed_today"]).date()).days
        rs = file.get("reports", [])
        latest = max((iso(r["at"]) for r in rs), default=None)
        while latest is not None and latest + days * DAY > now:
            days -= 1
        reports += [dict(r, _at=iso(r["at"]) + days * DAY) for r in rs]
    reports.sort(key=lambda r: r["_at"])
    pins: list[dict] = []
    final: dict[int, dict] = {}
    for r in reports:
        place = places.get(r.get("place_id", ""))
        lat, lon = r.get("lat"), r.get("lon")
        if place and (lat is None or lon is None):
            lat, lon = jitter(place, r["id"])
        if lat is None or lon is None:
            continue
        best = None
        rule = RULES.get(r["kind"])
        for p in pins:
            if p["kind"] != r["kind"] or p["status"] not in ("open", "assigned"):
                continue
            hours = abs((r["_at"] - p["last_at"]).total_seconds()) / 3600
            if rule is None:
                if r["kind"] != "place" or not r.get("place_id") or p["place_id"] != r.get("place_id") or hours > 24 * 7:
                    continue
                dist = 0.0
            else:
                if hours > rule[1]:
                    continue
                dist = 0.0 if r.get("place_id") and p["place_id"] == r.get("place_id") else haversine_m(p["lat"], p["lon"], lat, lon)
                if dist > rule[0]:
                    continue
            if best is None or dist < best[0] or (dist == best[0] and p["last_at"] > best[1]["last_at"]):
                best = (dist, p)
        if best:
            p = best[1]
            p["count"] += 1
            p["last_at"] = max(p["last_at"], r["_at"])
        else:
            p = {"kind": r["kind"], "lat": lat, "lon": lon, "place_id": r.get("place_id"), "count": 1, "last_at": r["_at"], "status": "open"}
            pins.append(p)
        final[id(p)] = r
    for p in pins:
        last = final.get(id(p))
        if last and last.get("status") in ("assigned", "closed"):
            p["status"] = last["status"]
    return pins


def main() -> int:
    verbose = "-v" in sys.argv
    places = {p["id"]: p for p in json.loads((CONTENT / "places.json").read_text())}
    if PLACE_ID not in places:
        print(f"FAIL  place {PLACE_ID} is not in places.json")
        return 1
    stalls = places[PLACE_ID]
    seeds = [(n, json.loads((CONTENT / "seed" / f"{n}.json").read_text())) for n in ("city", "last-event")]
    reach = MERGE_M + stalls["radius_m"] / 3  # the visitor's report sits up to radius/3 from the point
    t0 = datetime(2026, 11, 29, 0, 0, tzinfo=timezone.utc)
    worst = None  # (distance, hours, pin)
    near: dict[tuple, float] = {}
    absorbs = 0
    samples = 0
    for step in range(7 * 48):
        now = t0 + timedelta(minutes=30 * step)
        samples += 1
        for p in build_pins(now, places, seeds):
            d = haversine_m(stalls["lat"], stalls["lon"], p["lat"], p["lon"])
            hours = (now - p["last_at"]).total_seconds() / 3600
            if d <= 400:
                key = (p["kind"], p["status"], p["place_id"], round(d))
                near[key] = min(near.get(key, 1e9), hours)
            if p["kind"] == "garbage" and p["status"] in ("open", "assigned") and d <= reach and 0 <= hours <= MERGE_H:
                absorbs += 1
            if p["kind"] == "garbage" and p["status"] in ("open", "assigned") and d <= reach:
                if worst is None or hours < worst[1]:
                    worst = (d, hours, p)
    print(f"story seed: the stalls point {stalls['lat']}, {stalls['lon']} (radius {stalls['radius_m']} m); merge test {MERGE_M} m + up to "
          f"{stalls['radius_m'] / 3:.0f} m of jitter = {reach:.0f} m, window {MERGE_H} h; {samples} 'now' times (every half hour, one week)")
    if verbose or near:
        print("seeded pins within 400 m of the stalls (kind, status, place, distance, youngest age over the sweep):")
        for (kind, status, pid, d), hours in sorted(near.items(), key=lambda kv: kv[0][3]):
            print(f"  {kind:8} {status:9} {pid or '-':14} {d:4d} m   youngest {hours:5.1f} h")
    if worst:
        print(f"nearest open or assigned garbage pin within reach: {worst[0]:.0f} m away, youngest age over the sweep {worst[1]:.1f} h "
              f"(merge window {MERGE_H} h)")
    else:
        print("no open or assigned garbage pin comes within reach of the stalls at any 'now'")
    if absorbs:
        print(f"FAIL  at {absorbs} of {samples} 'now' times a seeded garbage pin would absorb the visitor's report")
        return 1
    print("story seed: ok (nothing seeded can absorb the visitor's report; the first report at the stalls makes the first pin there)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
