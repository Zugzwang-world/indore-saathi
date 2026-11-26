# B5 hand-back: the 3D layer (lane-3d, night of 26 to 27 Nov 2026)

Built from `docs/briefs/B5-3d-layer.md` and `docs/briefs/N0-night-run.md`. The worktree is `../indore-saathi-3d`, on branch `lane-3d`, based on main at 43389a2. Nothing was pushed or merged to main.

## In short

- **Priority 1, the opening shot: done.** It is at `out/3d/opening.mp4` in the main checkout (`~/code/indore-saathi/out/3d/opening.mp4`). The shot is 15.0 s, 1920x1080, 24 fps, H.264. It shows Rajwada at dusk, sweeps across the city and ends on the Brilliant Convention Centre. "Stylised 3D" sits in the bottom-right corner throughout. "Rajwada, Indore" shows at 0.7 to 3.9 s and "Brilliant Convention Centre" from 11.6 s. It was rendered from a frozen worktree at commit 39bfc18 (`../indore-saathi-3d-run`).
- **Priority 2, `/explore`: done, desktop only.** It shows two walkable places with live pins, crowds, the Saathi chat on Space, fast travel on F with a route map, and the story prompt at Rajwada. Phones get a "3D explore is for desktop" card with a link to the map.
- **The optional stretch, an auto ride: done.** Press R to ride a stylised green-and-yellow auto-rickshaw about 240 to 290 m along the place's OSM roads, keeping left, while the camera swings round behind it. Esc hops off.
- **Frame rate on the founder's Mac** (Apple M4, Mac16,13): a steady 60 fps at 1440x900 in Chrome. That is the display's vsync cap, held at Rajwada standing and walking, and at BCC with 50 animated figures. Details are under "Measured" below.
- **fal spend for this lane:** 1.618 USD of the 5 USD limit, in 3 calls through the ledger.
- **Shared files touched:** only `web/package.json` and `web/package-lock.json`. They add `three` ^0.187.0 as a dependency and `@types/three` ^0.187.0 as a devDependency. The worktree has its own `node_modules`, an APFS clone of main's plus three.

## Where it mounts (for the Coordinator)

`web/src/explore/ExplorePage.tsx` default-exports the page. Route wiring is three lines in `web/src/App.tsx`, which this branch does not touch:

```tsx
const ExplorePage = lazy(() => import('./explore/ExplorePage'))
// in TITLES:
'/explore': 'Explore Indore in 3D: Indore Saathi',
// in the switch:
case '/explore': page = <ExplorePage />; break
```

The route can stay unlinked from the navigation; the merge rule does not ask for a link.

Query parameters:
- `?room=` defaults to `demo`. `city` is never used, so the brief's "room demo" holds unless another sandbox room is given.
- `?place=bcc` starts at the venue.
- `?mock=1` uses the fixtures, as every page does.
- `?fps=1` shows a frame counter.
- `?debug=1` puts the world on `window.__explore`.

## Merge-rule checks I ran (with `/explore` wired locally, then reverted)

- `npx tsc --noEmit` passes, and `vite build` passes.
- three.js is only in `world-*.js` (681 KB, 172 KB gzipped). Only `ExplorePage-*.js` (12 KB) imports it.
- The entry chunk names `ExplorePage-*.js` only as a lazy `import()`, and `index.html` does not preload it.
- MapPage, ChatPage, TourPage and every other chunk reference neither `world-*` nor `ExplorePage-*`. `WebGLRenderer` appears only in `world-*.js`.
- Vite also emits three's bundled Draco decoder as hashed files (about 1.3 MB on disk). They are fetched only by `/explore`.
- Both places load in `/explore` from the production build (`vite preview`).
- Leaving `/explore` for `/` and coming back makes a fresh world, with no errors and 60 fps.
- I did not run DEMO.md G1 to G3 or the tour on a preview. This branch changes no file those paths use, but the gate is still the Coordinator's.

## Measured on this Mac (27 Nov 2026, about 03:45 IST)

- **Frame rate:** Chrome on its own profile (the chrome-devtools tool, not the founder's Chrome), with the window visible and focused. The window was 1440 wide; the page area was 1440x698 because of the browser's toolbars, and the drawing buffer 2160x1047, since the pixel ratio is capped at 1.5. The GPU was "ANGLE Metal Renderer: Apple M4". Counting requestAnimationFrame over 5 s windows:
  - Rajwada, standing: 60.0 fps.
  - Rajwada, walking: 60.0 fps.
  - BCC with 50 figures, 18 markers, 287 draw calls and 367k triangles: 60.0 fps.
  - The last 12 one-second readings were 58.1 to 60.1.
  - A full 33 s auto ride at Rajwada held 59.9 to 60.1.
- **Render cost:** in the app's browser pane at 1440x900 (buffer 2160x1350), timing 120 renders with `gl.finish` gave 0.39 ms per frame at Rajwada and 2.09 ms at BCC with 50 figures. That is plenty of headroom under 16.7 ms.
- **First load:** production build, cold cache, from localhost. The page was ready (both places and the hero) at 0.6 to 0.7 s after navigation. The longest main-thread task was 63 ms. In all it downloads about 2.3 MB: 172 KB of JS gzipped, 1.9 MB of GLB and a 188 KB decoder wasm. The crowd figures (two 0.2 MB GLBs) load after the page is ready.
- **Not measured:** load over the internet from Vercel; this branch is not deployed.

## What was built

### The opening shot (`blender/opening_shot.py`, `scripts/blender/encode_opening.sh`)
- **City:** 16,055 OSM building footprints in a 550 m band along the line from Rajwada to BCC. OSM has no heights here, so they are guessed by type, with a black water tank on a third of the roofs. Where OSM has no buildings, there are about 27,000 procedural blocks and clumps of trees. Roads come from OSM, with street lights on the big roads and about 900 moving car lights.
- **Light and sky:** a dusk sky (Blender's multiple-scattering sky, sun at 1.2 degrees in the west-south-west), lit windows from a procedural shader, and haze with distance.
- **Rajwada:** lit with warm floodlights; its windows glow.
- **BCC:** lit glass, its name on the south-west side, and floodlights.
- **Render:** EEVEE at 24 samples, about 1.2 s a frame for 360 frames (7 minutes), with motion blur and a soft bloom in the compositor.
- **Frames:** in `out/3d/frames` (152 MB, JPEG). They can be deleted; `encode_opening.sh` rebuilds the MP4 from them.

### The places (`blender/build_places.py`, writes `web/public/3d/{rajwada,bcc}.{glb,json}`)
- **Ground:** OSM footprints and roads within 330 m of each place's places.json point, extruded, with their light baked into vertex colours. Each place also has 260 trees on open ground. Rajwada has a lawn and statue plinth where OSM puts the garden with Ahilya Bai's statue.
- **Rajwada** (`city_lib.rajwada`), modelled in Blender Python from public descriptions. It has:
  - three stone storeys and four wooden ones in the seven-storey gate block, with arched windows and balconies;
  - the big arched wooden door with studs;
  - chhatris on top, and wings round a courtyard on the OSM outline (way 191830230, 90 x 65 m).
  - There is no photogrammetry and no fal for the building. It faces north: Wikipedia says it faces the garden with Ahilya Bai's statue, and OSM puts that garden to the north-east. This is an inference; I found no source that gives the compass direction.
- **BCC** (`city_lib.bcc`): a modern hall on its OSM outline (way 439506066) with a glass base, clad upper floors with fins and the name on the south-west side. The Gate 2 canopy sits on the side nearest places.json's `bcc-gate-2`, and there is a paved apron. "Food Court", "Gate 2" and "Parking Road" float as labels at the places.json points; "Gate 2" is moved out to the open ground in front of the gate.
- **Baked light on the landmarks:** a Cycles bake (diffuse, direct plus indirect, with shadows) into a 2048 px texture. The runtime draws all static geometry unlit, so what you see is the baked light.
- **Sizes:** rajwada.glb 0.87 MB, bcc.glb 0.57 MB, both Draco compressed. The limit was 15 MB each.

### The people (`blender/hero_fal.py`, `blender/prep_people.py`)
- **The hero:** an original, fictional young Indore man in a mustard kurta, jeans and sandals, with a green cloth bag. The prompt names no real person and no known character. The pipeline:
  - one Flux 3 Klein text-to-image call made 2 concepts; I picked concept 1 for its clearer A-pose (both are in `out/3d/hero/`);
  - Meshy 7.1 image-to-3D in A-pose, 12k polygons, textured;
  - Meshy auto-rigging with the "Idle" preset (action 0), plus Meshy's basic walk and run.
  - The result is `web/public/3d/hero.glb` (0.47 MB) with clips `idle`, `walk` and `run`. The walk and run are made in-place at runtime, so the controller moves him.
- **Background people:** Quaternius Universal Base Characters (Standard) with Idle_Loop and Walk_Loop from the Universal Animation Library (Standard), decimated to about a quarter.
  - The free bodies come bare: the pack's outfits are paid. So clothes are painted by vertex: the colour attribute's red channel holds a category (skin, top, bottom, shoes, hair, eyes).
  - The runtime picks colours per figure from an everyday-Indore palette: kurtas and shirts over jeans, trousers, salwars and pyjamas, in several skin and hair tones. One male and one female rig make a varied, dressed crowd.
  - Files: `people_m.glb` and `people_f.glb`, 0.2 MB each.

### Runtime (`web/src/explore/`)
- `ExplorePage.tsx` is the page: keys, HUD, legend, chat panel, story prompt, fast travel and the phone card. `world.ts` is the three.js world. `minimap.ts` draws the mini-map and the route map.
- **Walking:** WASD or the arrows; Shift runs. Footprint collision runs on a 20 m grid. The camera orbits with mouse drag and zooms with the wheel, and walls pull it in front of a building instead of hiding the hero. Keys typed into the chat never move the hero.
- **Space** opens the real Saathi chat for room `demo`: the `Chat` component from ChatPage, lazy-loaded, in a phone-shaped panel on the right. Escape closes it.
- **F** opens fast travel. It shows a route map of the 7.1 km shortest path over the OSM big roads, from `blender/route.py` into `route.json`. Enter goes: a short fade while a dot runs the route, then the other place.
- **Live data:** `/api/map?room=demo` is polled every 4 s, only while the tab is visible (`pollVisible`).
  - Pins within about 320 m float as markers in their kind colour, with "Kind · N reports" and the place name. Simulated pins are a hollow ring labelled "simulated", as on the map, and the legend says so.
  - Pins inside a building float above its roof.
  - Crowds: figures gather round each pin, as many as its count up to 12, and at most 72 per place. A pin on a building gathers its crowd on the nearest open ground.
- **Voice guide:** within 60 m of Rajwada's gate, "Hear its story (H)" opens the chat and sends "Tell me about Rajwada" (`storyAsk`, in the browser's language). The server answers with the sourced story (B3 item 2a). Tested with `?mock=1` only, to spend nothing.
- **Labels:** "Stylised 3D, not to scale" is in the header. A label near the camera fades out instead of filling the screen.
- **Pin status:** a pin assigned to a team says so. A closed pin turns grey with a tick and "closed by officials", and its crowd goes home, matching the map's tick.
- **Auto ride** (R): `blender/auto_rickshaw.py` makes `auto.glb` (4 KB, an original low-poly model with no brand). The path walks the place's OSM road graph from the nearest road, preferring straight on. The hero hides while riding and steps out on free ground at the end.

## Model ids and licences (checked 27 Nov 2026)

Each fal id was checked active, with no retirement date, in fal's public model list: `GET https://api.fal.ai/v1/models?endpoint_id=...`. Each one's `license_type` there is `commercial`. Prices come from fal's pricing API through `scripts/fal_call.py price`, and input and output schemas from `https://fal.ai/api/openapi/queue/openapi.json?endpoint_id=...`.

| Use | fal id | Price | Notes |
| --- | --- | --- | --- |
| Text-to-image | `blackforestlabs/flux-3/klein/text-to-image` | 0.009 USD per megapixel | Updated 19 Nov 2026 |
| Image-to-3D | `meshy/v7.1/image-to-3d` | 0.8 USD per generation | Updated 23 Nov 2026. `meshy/v7/image-to-3d` retires 31 Dec 2026, so I used 7.1 |
| Auto-rigging | `meshy/rigging` | 0.8 USD per generation | Updated 23 Nov 2026. Output: rigged GLB, `animation_glb` (preset), and `basic_animations` (walking and running) |

Quaternius:
- Universal Base Characters [Standard] (itch.io upload 15861669) and Universal Animation Library [Standard] (upload 17958403).
- Licence: CC0 1.0. It is stated on quaternius.com/packs/universalbasecharacters.html and /universalanimationlibrary.html, and in the pack's own `License.txt`.
- Downloaded on 27 Nov 2026 through itch.io's free "name your own price" flow from quaternius.itch.io, into the shared cache `~/.cache/kit/assets/quaternius/`. Nothing from the packs is committed except the processed GLBs.
- The "Ultimate Animated Character Pack" named on quaternius.com has no working itch.io page and no glTF, so I used the Universal packs instead.

Also used:
- OpenStreetMap data (c) OpenStreetMap contributors, ODbL, via the Data lane's `scripts/seed/osm_overpass.py` `run()` and its cache. I added two mirror endpoints because overpass-api.de answered 502 most of the night.
- The Draco decoder bundled with three (Apache-2.0).
- Avenir Next, the macOS system font the Media lane's video kit uses, for the captions.

## fal spend (ledger: `out/spend/fal.jsonl` in the main checkout; rows noted "b5")

- 2026-11-26 21:28 UTC, Flux 3 Klein, 2 images: 0.018 USD.
- 21:28, Meshy 7.1 image-to-3D: 0.8 USD (request 01a219c2-ccc7-7ea3-a5a8-882b6e6bcdf1).
- 21:31, Meshy rigging: 0.8 USD (request 01a219c5-1333-7973-b784-058d5614f29b).
- **b5 total: 1.618 USD.** The whole ledger stood at 1.857 USD of the 20 USD cap at 03:45 IST.

The Coordinator raised the shared cap to 20 USD (DECISIONS 74) and gave this lane up to 15. My calls ran with `KIT_FAL_CAP_USD=20` so other lanes' spend could not block them. Even so, `blender/hero_fal.py` refuses a call that would take the b5 rows past 5 USD, the limit the founder gave this session directly.

## Reviewer pass (kit:reviewer, read-only, before hand-back)

It found nothing that breaks the build, `/`, `/chat`, `/tour` or the API. It also merged `lane-3d` onto main at 56c2812 in a scratch copy with the route wired: `tsc`, `tsc -p api`, `vite build` and `npm ci --dry-run` all passed. It flagged six issues, all fixed and re-tested:
1. `fal_queue` now records a submit that fails without an HTTP answer (timeout, reset, Ctrl-C) as spent. fal may have taken the job, so it is counted, as `fal()` already did.
2. Keys do nothing until the city has loaded. Before, F then Enter during loading could leave a black screen.
3. A held Space, F, R or H toggles once.
4. Closed pins are drawn as closed (see Pin status above).
5. Markers free their geometries, materials and label textures when pins change. Leaving the page frees the textures, the timer and the WebGL context.
6. These notes are committed.

## Changes to shared or lane tools
- `scripts/fal_call.py` gains `fal_queue()` and `run --queue`: submit to `queue.fal.run`, poll, fetch.
  - The ledger row is written when fal accepts the job, so a billed job is always recorded. A refused submit is recorded at 0, and the cap check is the same as `fal()`.
  - Reason: the synchronous endpoint can drop a 2-minute Meshy job, which records it as spent while losing the result.
- New in `scripts/blender/`: `encode_opening.sh`. `run_blender.sh` and `blender_lock.sh` are unchanged.
- Every Blender run went through `run_blender.sh` and the machine-wide lock. Before each render I checked that no `record_page` or `make_video` process was running.

## Decisions to log (for DECISIONS.md)
1. Rajwada's gate faces north, toward the garden. This is inferred from Wikipedia plus OSM; I found no source naming the direction.
2. The crowd uses the free Quaternius bodies dressed by vertex categories, since the pack's outfits are paid.
3. The opening shot's in-between city is OSM footprints plus procedural blocks where OSM is empty, with guessed heights. It is labelled "Stylised 3D".
4. The fal cap: this session kept to the founder's 5 USD and spent 1.618. The calls ran under the shared 20 USD ledger cap.
5. The Draco decoder comes from three's bundle (`DRACO_GLTF_CONFIG`), not a copy in `web/public/`.
6. BCC's spawn is the open ground east of Gate 2, at (112, -38) m. Two earlier spots on the south side sat between tall buildings that hid the hall.

## Known limits
- **Not to scale in detail:** heights are guessed, the landmarks are stylised and the trees are decorative (the hero walks through them).
- **Crowds:** figures stand idle round their pin; they do not wander.
- **Pins:** a pin is placed by the flat-earth step used everywhere in this lane. Pins inside BCC's or Rajwada's outline float above the roof.
- **The story prompt** sends a live turn, so in the live demo it costs one understand call. The answer itself is content, not AI writing.

## Rebuild
- **Places:** `scripts/blender/run_blender.sh places blender/build_places.py --out web/public/3d` (about 1 minute with both bakes).
- **Figures:** `scripts/blender/run_blender.sh people blender/prep_people.py --out web/public/3d`. This needs the Quaternius cache and the hero files in `out/3d/hero/`.
- **Auto-rickshaw:** `scripts/blender/run_blender.sh auto blender/auto_rickshaw.py --out web/public/3d`.
- **Opening shot,** from a frozen worktree: `scripts/blender/run_blender.sh opening blender/opening_shot.py --out <main>/out/3d/frames`, then `scripts/blender/encode_opening.sh <main>/out/3d/frames <main>/out/3d/opening.mp4`.
- **Data:** `python3 -I blender/osm_fetch.py` (OSM), `python3 -I blender/route.py` (the route), and `uv run blender/hero_fal.py image|mesh N|rig` (the hero, paid).
