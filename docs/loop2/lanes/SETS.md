# SETS (B14): the three places

Owns `web/src/components/story/loop/sets/` only. Brief: `docs/briefs/B14-loop-round-2.md` ("The page", "The steps", "One world, one machine", "The art bible", "The frame budget", "The contracts", "CAST-P, CAST-T and SETS"). A fresh agent takes the lane from this file, the brief and `docs/loop2/ART.md`.

## Files

- `sets/index.tsx`: the contract's exports (`BccSet`, `CitySet`, `MachineSet`, `BCC_ANCHORS`, `CITY_ANCHORS`, `MACHINE_ANCHORS`) and the extras below.
- `sets/common.tsx`: `SetAnchor`, `SetShot`, `PERSON_H` (wide 90, middle 220, close 420), `zoomFor(size, s)`, `SET_W/SET_H/SET_GROUND` (1600, 900, 760), `PAINT` (the painted extent: x -1700..3300, y -2200..2000), `Depth` (KIT's `Layer`), `Still` (memo by key), `rng(seed)`, `palette(time)` (neutral, from engine/kit.ts's `C`, until ART's tokens).
- `sets/bcc.tsx`, `sets/bcc-geo.ts`, `sets/bcc.data.json` (baked by `node web/src/components/story/loop/sets/bake.mjs` from `web/public/3d/bcc.json`; Vite refuses imports from `public/`).
- `sets/city.tsx`, `sets/machine.tsx`.
- `sets/dev/`: SETS' own look-at page (port 5417) and `shoot.mjs` (stills and films into `$OUT2/sets/`). ENGINE's `?sets` (port 5407 for this lane) shows all seven at 1280x720.

## The anchors (safe-area units; `s` = how big a person standing there is, 1 on the front line = 90 tall in the wide shot)

**BCC** (`BCC_ANCHORS`): `hall` (the lit east face), `hallDoor` (Gate 2's door under its canopy, backdrop), `foodCourt`, `bins` (left of the first stall), `binsMan` (where the man steps back to), `stall0..stall3` (the stalls' fronts), `gate2` (the gate's mouth on the kerb), `queue0..queue3` (cars nose to tail on the road into the gate), `auto` (the auto's place in the queue), `police` (by the gate's left pillar), `parkingRoad`, `deadLamp` (its foot), `deadLampHead` (its light), `womanFrom` → `woman` (under the lamp) → `womanTo`, `ladder`, `cardFood`, `cardGate`, `cardRoad` (where the three cards hover in beat 1's hold), `chief` (high above the hall, where the report lights rise), `crowd` (its middle). `BCC_CROWD`: 28 seeded spots on the forecourt, s 0.32..0.62, sorted far to near.
**BCC shots** (`BCC_SHOTS`): `wide` (zoom 1), `parkingRoad`, `gate2`, `foodCourt` (middle, zoom 2.44), `woman` (close, zoom 4.67), `rise` (zoom 0.62: the chief above, BCC small below).
**City** (`CITY_ANCHORS`): every place id in `figs.places`, plus `centre`. `cityPoint(u, v)` for any other point; `CITY_SQUASH` (a pool on the ground is an ellipse, ry = rx × squash). Shots: `wide`, `bcc` (zoom 3.2), `oldCity`.
**Machine** (`MACHINE_ANCHORS`: `buckets`, `sheet`, `grove`, `chief`, each in its own bay's frame). `MACHINE_BAYS.buckets`: `buckets`, `bucket_recent`, `bucket_time`, `bucket_calendar`, `bucket_weather`, `bucket_now`, `intake`, `table`, `city`, `chief`. `MACHINE_BAYS.history`: `sheet`, `ingredients`, `ribbon`, `chief`; `SHEET_BOX` (x 410, y 300, w 780, h 380: the sheet's inside). `MACHINE_BAYS.grove`: `grove`, `treeRoot`, `demand`, `ttf`, `doubt`, `chief`. `machineAnchor(from, name, inFrame)` carries an anchor into another bay's frame. `MachineSet`'s optional `at` (0..2) pans the arcade between bays. Shots: `wide`, `arcade` (zoom 0.5).

## Done

- 00:20 The geometry floor: BCC in five layers (sky 1, far city 0.9, hall 0.68, forecourt 0.54, near ground 0.5, then the dead lamp and the calm at 0.5), three times of day, `lamp` and `calm`; the city's 56 places at their true positions with the city's light; the machine as one arcade in three bays joined by a floor channel of light. Built on KIT's `Layer` (still). Neutral palette.

## Open

- The look (after the pick, about 00:29), ART's tokens (about 00:49), full quality by 01:59.
- Films for every set at 1280x720 and 1920x1080 into `$OUT2/sets/`; a perf line at 1920x1080.
- BCC: foreground framing at depth < 0.5; life (lamp flicker, festoon); the hall's roof line and name side; the crowd's spots vs CAST's sizes.
- City: the land's own texture (soft blocks), the far haze; whether to draw OSM's big roads from `route.json` (they cover only the Rajwada to BCC band).
- Machine: the piers and vaults as a near layer; the sheet's frame; the grove's ground and terraces.

## Calls

- The B14 safe area is used directly (`SET_W` 1600, `SET_H` 900, `SET_GROUND` 760), not imported from engine/kit.ts, so the sets were right while KIT's change was in flight. They now agree.
- BCC's backdrop is a true perspective of `bcc.json` (the hall's OSM outline, OSM's 489 footprints, 64 roads) from a lens on the parking road's east end, 30 m up, looking north-west; heights are drawn 1.4 times so the long, low hall reads at the wide shot. Buildings nearer than 250 m, or in front of the hall, are left out so the hall stands clear.
- The near ground is a stage: the parking road and the road past Gate 2 are unfolded into one road across the front, with the three places in their true left-to-right order as the lens sees them (parking road, Gate 2, food court). People there are drawn at the stage's scale (90 tall in the wide shot), about five times the backdrop's.
- Gate 2 on the stage is the compound's vehicle gate (two pillars, a cusped metal arch, the sliding gate pushed open); the hall's own Gate 2 door is its canopy on the east face, as `city_lib.bcc` places it.
- The food court's stalls are drawn by the set (their backs and awnings); `stalls={false}` hides them where a beat stands CAST's `Stall` in the bays. Bins are CAST's (`Bin`), at `bins`.
- No text in any set: "Gate 2" and the hall's name are not labels appendix A names.
- The city has no streets: no file the loop reads holds Indore's streets except `route.json`'s band from Rajwada to BCC; the city is its lights, scattered by seed round the places.
- The machine is an arcade of cusped arches (Rajwada's kind of arch, no religious symbol): five niches for the buckets, a great arch for the sheet, three openings onto a night garden for the grove.
- SETS' look-at page runs on port 5417 (not in LANES.md's list), so ENGINE's dev page can stay on 5407.
