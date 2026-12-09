# SETS (B14): the three places

Owns `web/src/components/story/loop/sets/` only. Brief: `docs/briefs/B14-loop-round-2.md` ("The page", "The steps", "One world, one machine", "The art bible", "The frame budget", "The contracts", "CAST-P, CAST-T and SETS"). A fresh agent takes the lane from this file, the brief and `docs/loop2/ART.md`.

## Files

- `sets/index.tsx`: the contract's exports (`BccSet`, `CitySet`, `MachineSet`, `BCC_ANCHORS`, `CITY_ANCHORS`, `MACHINE_ANCHORS`) and the extras below.
- `sets/common.tsx`: `SetAnchor`, `SetShot`, `SET_PERSON_H` (wide 90, middle 220, close 420; ART's `SHOT_H`), `castS(anchor)` (the `s` to give CAST's people, 220 tall at s 1, standing at a set's anchor), `zoomFor(size, s)`, `SET_W/SET_H/SET_GROUND` (1600, 900, 760), `PAINT` (x -1700..3300, y -2200..2000), `Depth` (KIT's `Layer`), `Still` (memo by key), `rng(seed)`, the times of day (`Time`, `TIME_ORDER`, `SET_HOURS`, `hourOf`) and `palette(time)`, built from ART's tokens (TIME, LAMP, HALL, ROAD, STONE, IRON, WOOD, FOLIAGE, CLOTH in each time's light, OKLab).
- `sets/bcc.tsx`, `sets/bcc-geo.ts` (the lens, the hall's walls with their lit slots, the roof, the canopy, OSM's blocks and roads, the hall's trees), `sets/bcc.data.json` (baked by `node web/src/components/story/loop/sets/bake.mjs` from `web/public/3d/bcc.json`; Vite refuses imports from `public/`).
- `sets/city.tsx`, `sets/machine.tsx`.
- `sets/dev/`: the look-at page (`cd web && npx vite --config src/components/story/loop/sets/dev/vite.config.ts --port 5417`), `shoot.mjs` (23 stills and 5 films into `$OUT2/sets/`: `node web/src/components/story/loop/sets/dev/shoot.mjs [--size 1920x1080] [--film] [--only name]`), `perf.mjs` (each set's frame budget, as KIT's `?busy`; its header says how to build and serve the page for production).

## The props

- **`BccSet`** `{ time?, hour?, lamp?, calm?, crowd?, stalls?, uid?, view, children? }`. `time`: any of ART's times (`dusk`, `night`, `late`, `firstLight`, `gold`, `sunrise`...; `dawn` is `gold`). `hour`: one number in TIME's order (`SET_HOURS`: arrival 0, dusk 1, night 2, machine 3, late 4, firstLight 5, gold 6, sunrise 7), so beat 1 step 1 runs dusk into night as `hour` 1 to 2 inside the set (the two key times' palettes blend in OKLab with `blendPalette`, sky with `skyBetween`, and the set is drawn once; each layer is redrawn only as the blend steps, 64 steps a key). `lamp` 0..1 relights the dead lamp; `calm` 0..1 clears the jam's tail-light glow; `crowd` 0..1 fills the hall's doors with small figures; `stalls` false leaves the food court's stalls to the scene. `children` are drawn last, over the near ground (the cast stands there). At `gold` the sun is up low behind the city on the left (ART's key for gold) and the rims turn to it: the trees' rims, Gate 2's pillars (lit on the left, shaded on the right), the posts' highlight, the hall's south face; contact shadows fall to the right. Between `firstLight` and `gold` they turn as the sun rises (`sunK`).
- **`BccLights`** `{ time?, hour?, lamp? }`: the lamps' glass alone, for the scene's one KIT `Lights`.
- **`CitySet`** `{ time?, view, children? }`: ART's `late`. **`CityLights`**: the 56 places' lights.
- **`MachineSet`** `{ part, at?, focus?, view, children? }`: `at` (0 buckets, 1 history, 2 grove, and between) pans the arcade; `focus` 0..1 sets each bay's focal glow (default 1); `children` are drawn under the near arcade (its piers and scalloped arches, depth 0.3). **`MachineLights`**.

## The anchors (safe-area units; `s` = how big a person standing there is, 1 on the front line = 90 tall in the wide shot; `castS(a)` for CAST)

**BCC** (`BCC_ANCHORS`): `hall`, `hallDoor`, `foodCourt`, `bins`, `binsMan`, `stall0..stall3`, `gate2`, `queue0..queue3`, `auto`, `police`, `parkingRoad`, `deadLamp`, `deadLampHead` (its lantern), `womanFrom` → `woman` → `womanTo`, `ladder`, `cardFood`, `cardGate`, `cardRoad`, `chief`, `crowd`. `BCC_CROWD`: 28 seeded spots on the forecourt. **Shots** (`BCC_SHOTS`): `wide`, `parkingRoad` (y 606, so the dead lamp's lantern is in it), `gate2`, `foodCourt` (middle, zoom 2.44), `woman` (close, 4.67), `rise` (0.62).
**City** (`CITY_ANCHORS`): every place id in `figs.places`, plus `centre`; `cityPoint(u, v)`; `CITY_SQUASH`. Shots: `wide`, `bcc` (3.2), `oldCity` (2.4).
**Machine** (`MACHINE_ANCHORS`: `buckets`, `sheet`, `grove`, `chief`, each in its bay's frame). `MACHINE_BAYS.buckets`: `buckets`, `bucket_recent`, `bucket_time`, `bucket_calendar`, `bucket_weather`, `bucket_now` (on the wooden counter, in their niches), `intake`, `table`, `city`, `cityArch` (the scalloped window's middle), `chief`; `NICHE_BOX` (a niche's inside for CAST-T's vessels at s 1: **236 wide**, sill y 750, top y 340, the head springing at y 460; `NICHE_BOX.xs` the five middles 300, 550, 800, 1050, 1300, unchanged; neighbours share a slender pier); the window moved to x 1504 (164 wide, spring 280, sill 384), so `city` is (1504, 354) and `cityArch` (1504, 310). `MACHINE_BAYS.history`: `sheet`, `ingredients`, `ribbon`, `chief`; `SHEET_BOX` (x 410, y 300, w 780, h 380), inside the great arch's opening. `MACHINE_BAYS.grove`: `grove`, `treeRoot`, `demand`, `ttf`, `doubt`, `chief`; **the garden's floor** (dark, warm, faint rows; its back a dark warm-violet wall to a faint horizon line, the quietest thing in the frame): `GROVE` (horizon y 520, front line y 760), `grovePoint(u, d)` → `{x, y, s}` (u across, 0 the middle and ±1 the bay's edges at the front; d into the distance, 0 the front line, 1 the horizon, down to about -0.6 at the frame's bottom), `groveDepth(y)` its inverse. `machineAnchor(from, name, inFrame)`. Shots: `wide`, `arcade` (0.5).

## Done

- 00:20 (9 Dec) The geometry floor: BCC in layers, three times, `lamp` and `calm`; the city's 56 places; the machine as one arcade in three bays.
- 23:44 BCC in the look (d1's lamp-light): the sky's ramp with stars, the far city with lit windows, the hall glowing (lit glass base, glowing slots between the fins, an amber rim on the roof line, trees along its walls with a warm rim), lanterns receding down the drive to the hall's door with their pools, old-city lanterns on curled iron arms over the road with warm pools, the stone gate with its iron arch and pillar lanterns, the food court's scalloped awnings and festoon, the dead lamp's dark glass the one dark source, a foreground bollard. `BccLights`. `castS`. The look-at page shoots through KIT's Camera.
- 23:50 The machine at deep night (8 to 9% mean brightness at 1920x1080), lit by what is in it: the niches glow low from inside, one focal glow per bay (`focus`), the scalloped brass window for what comes from the city (`cityArch`), the near arcade's piers and scalloped arches as a near layer (0.3), `NICHE_BOX`, `MachineLights`.
- 23:52 The city late at night: soft lit blocks thickest round the places (seeded sizes, offsets and turns, so no gap reads as a street), a warm pool and light at each place, sky and haze at the far edge. `CityLights`.
- 23:53 For S1, `hour`; for S2, the great arch raised (apex y 120, spring 340) so `SHEET_BOX` sits inside its opening (`SHEET_BOX` unchanged).
- 00:02 (10 Dec) On ART's tokens: every colour from `loop/art/`; `hour` in TIME's order; gold's sun; ART's `Haze` between the far and middle layers; `children` on all three sets.
- 00:04 For S3, the grove bay's floor receding to a horizon (`grovePoint`, `groveDepth`); the arcade ends on a pier and the garden opens; a wooden counter under the vessels; the late city through the brass window.
- 00:18 The machine's one hanging lantern (ART's key), over the table; its glass in `MachineLights`.
- 00:20 Every still (23) at 1280x720 and 1920x1080 and five films at 1920x1080 (`bcc-lamp`, `bcc-calm`, `bcc-hour` dusk into night, `bcc-sunrise` firstLight into gold, `machine-pan` through the three bays) in `$OUT2/sets/`.
- 00:40 List 2. The niches widen to 236 (CAST-T's vessels at s 1; the basket is 224). At gold BCC's rims turn to the sun. `hour` blends in OKLab, the set drawn once (it was two drawings, the later at an opacity: that was the whole software-raster drop). Against ART's colour script: BCC's sky now starts its zenith at the wide shot's top (the bright band sits low as in panels 01, 11, 14; mean brightness night 0.19, late 0.15, gold 0.37, was 0.22, 0.17, 0.43); the machine's floor is the room's warm dark wood with the lantern's soft cone onto the counter (panels 03 to 09; 0.10 to 0.14). Every still and film shot again.
- 00:45 List 3, on ART's darker gold (BCC at gold 0.28 mean, panel 14 0.30). The foreground bollard is gone (it read as a hole at the frame's edge). At gold and sunrise the haze over the far city thins to 0.4 of ART's and the far city keeps three values: its own dark ground between the blocks, the walls in shade, the roofs catching the low sun; its lit windows fade out as the sun rises (0.12 at gold, none at sunrise). The trees' crowns are ragged clumps of leaf with a lit edge towards the key (the lamps at night, the sun at gold); the hall's far trees smaller and flatter. Every still and the five films shot again.
- 00:58 List 4 (round 1's critics on beat 4: "purple glassy glow on dark purple everywhere"). The machine's own light has no violet left: the garden's back is a dark warm-violet wall to a faint horizon line (no sky, stars, moon glow, tree line or violet haze; was a bright blue-violet band, #564485 at its brightest, hue 257, now #1C141F, hue 284 to 300, lightness 0.10 from 0.39); its floor dark and warm, the rows faint, no lawn glow; the niches' and the great arch's glow warm, the room's light and the near arcade's rims warm-dark, the floor's channel warm. The lantern's cone and the wood kept. Mean brightness at 1920x1080, before and after: garden 0.139 to 0.079, history 0.103 to 0.092, buckets 0.105 to 0.101, the arcade 0.076 to 0.058. The models' violet is now only what the scenes draw (trees, lanterns).

## The frame budget (`dev/perf.mjs`, production build, 1920x1080, 360 frames, the camera moving and each set's props running)

00:46, after list 3. With the GPU flags (Chrome on the stage Mac): every set holds 60 fps, none dropped of 360; work median BCC 1.1 ms blending (p95 8.2), 0.8 still; the city 0.5; the machine 0.5. `$OUT2/sets/perf-gpu.json`.
On the headless software raster: after list 2 (load average about 7) BCC dropped none of 360, blending or still, the city 3, the machine none. After list 3 under a load spike (load average 14.6) BCC dropped 6 blending and 18 still, the city 27 (unchanged code, so the load), the machine none. `$OUT2/sets/perf.json`. The drop list 1 saw (gaps median 50 ms) was the old blend, two whole drawings with the later at a group opacity, not the near ground: with the time held (`&still`) BCC ran at 60 before the fix.

## Open

- BCC at gold reads 0.37 mean brightness against panel 14's 0.30: the bright band is ART's own gold stops, and the set's ground is lit where the panel's is dark. ENGINE's edge and the crews bring it down a little; more means ART's gold stops or a darker ground at gold.
- While `hour` blends, each of BCC's layers is redrawn as the blend steps (64 a key): a few ms on the steps (p95 2.9 ms on the GPU, 3.8 on the software raster), none dropped.

## Calls

- The B14 safe area is used directly (`SET_W` 1600, `SET_H` 900, `SET_GROUND` 760); KIT's kit.ts now agrees.
- BCC's backdrop is a true perspective of `bcc.json` from a lens on the parking road's east end, 30 m up, looking north-west; heights drawn 1.4 times. Buildings nearer than 250 m, or in front of the hall, are left out.
- The near ground is a stage: one road across the front with the three places in their true left-to-right order (parking road, Gate 2, food court).
- Gate 2 on the stage is the compound's vehicle gate (stone pillars, an iron cusped arch, pillar lanterns, the sliding gate pushed open); the hall's own Gate 2 door is its canopy on the east face.
- The food court's stalls are drawn by the set; `stalls={false}` hides them. Bins are CAST's, at `bins`.
- No text in any set.
- The city has no streets: the ground is soft lit blocks scattered by seed round the places, each block turned and sized at random so the gaps never line up.
- The machine is an arcade of cusped arches: five niches, a great arch for the sheet, and the garden. For S3's grove the garden bay has no back wall: anything a scene draws over a wall would stand in front of it, so trees could not stand behind one.
- The niches widen to 236 (the lead: the vessels stay at s 1); the lantern stays over the intake (the chief is never in the machine).
- `hour` blends in OKLab and draws the set once; the scenes see no change.
- The jam's glow is ember, not `RED.mark` (ART: red marks a report and nothing else).
- No foreground at BCC: the one bollard read as a hole at the frame's edge (ART, the lead's call).
- The sets draw no grain and no edge darkening (ENGINE lays them once on the stage).
- SETS' look-at page runs on port 5417.
