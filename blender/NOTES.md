# B5 hand-back: the 3D layer (lane-3d, night of 26 to 27 Nov 2026)

Built from `docs/briefs/B5-3d-layer.md` and `docs/briefs/N0-night-run.md`. The worktree is `../indore-saathi-3d`, on branch `lane-3d`, based on main at 43389a2. Nothing was pushed or merged to main.

## In short

- **Priority 1, the opening shot: done, version 2.** It is at `out/3d/opening.mp4` in the main checkout (`~/code/indore-saathi/out/3d/opening.mp4`). The first cut is kept beside it as `opening_v1.mp4`.
  - The shot is 15.0 s, 1920x1080, 24 fps, H.264. It shows Rajwada at dusk, sweeps across the city and ends on the Brilliant Convention Centre. "Stylised 3D" sits in the bottom-right corner throughout. "Rajwada, Indore" shows at 0.7 to 3.9 s and "Brilliant Convention Centre" from 11.6 s.
  - Version 2 adds a generated, clouded dusk sky, generated sandstone and carved teak on Rajwada, and generated facades, paving and asphalt across the city. People fill the square, and the hero stands in the foreground with his phone.
  - It was rendered from a frozen worktree at commit 4a7da62 (`../indore-saathi-3d-run`); v1 came from 39bfc18.
- **Priority 2, `/explore`: done, desktop only.** It shows two walkable places with live pins, crowds, the Saathi chat on Space, fast travel on F with a route map, and the story prompt at Rajwada. Phones get a "3D explore is for desktop" card with a link to the map.
- **The optional stretch, an auto ride: done.** Press R to ride a stylised green-and-yellow auto-rickshaw about 240 to 290 m along the place's OSM roads, keeping left, while the camera swings round behind it. Esc hops off.
- **Frame rate on the founder's Mac** (Apple M4, Mac16,13): a steady 60 fps at 1440x900 in Chrome. That is the display's vsync cap, held at Rajwada standing and walking and at BCC with 50 animated figures, both before and after the flair round (with the citizens and textures, 04:20 IST). Details are under "Measured" below.
- **The fal budget went from 5 to 15 USD for this lane** (the founder, 27 Nov 2026: up to 15 of the shared 20 for visual flair, opening shot first, then the hero and the two places). Every call since runs with `KIT_FAL_CAP_USD=20`, and `blender/hero_fal.py` stops the lane's own rows at 15. This lane has spent **11.282 USD** in 31 calls, none failed: 1.618 before the raise and 9.664 after. The details are under "fal spend" below.
- **The flair round (after the raise):** five original Indore citizens make the crowds and fill the opening's square. The hero gained a wave, a phone call and walking-with-phone, with a 2K texture. Generated materials cover Rajwada (sandstone, carved teak), the paving, roads and lawns, BCC (cladding) and every building (two facades). A generated dusk sky covers the opening. Still no real people, no known characters and no logos.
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

## Measured on this Mac (27 Nov 2026, about 03:45 IST; again at 04:20 after the flair round)

**After the flair round (04:20 IST),** same Chrome, same window (page 1440x698, GPU "ANGLE Metal Renderer: Apple M4"):
- Rajwada with 11 citizens: 60 fps standing and 60 walking.
- BCC with 50 citizens, 18 markers, 161 draw calls and 448k triangles: 60 fps.
- An overhead view of the whole venue with everything in frame: 60 fps.
- The last 15 one-second readings were all 59.9 to 60.1, except one 53.1 at the switch from one place to the other.
- Cold load from the production build at localhost: ready at 0.65 s, with one main-thread task of 95 ms.
- While Blender rendered the opening on the same GPU, the page dropped to about 46 fps. On the night of the demo, nothing else will render.

**Before the flair round (03:45 IST):**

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
- **Pin status:** a pin assigned to a team says so. A closed pin turns grey with a tick and "closed by officials", matching the map's tick. Its crowd stays, as many as its reports, as the brief asks, but at ease: nobody on the phone. Tonight's gate tests closed 15 of the 18 BCC pins in `demo`, and sending those crowds home emptied the venue.
- **Auto ride** (R): `blender/auto_rickshaw.py` makes `auto.glb` (4 KB, an original low-poly model with no brand). The path walks the place's OSM road graph from the nearest road, preferring straight on. The hero hides while riding and steps out on free ground at the end.

## The flair round (after the budget went to 15 USD)

**Citizens** (`blender/citizens_fal.py`, then `prep_people.py --only citizens`):
- Asha is a woman of about 30 in a teal salwar kameez and dupatta.
- Ramesh is a retired man of about 65 in a pale-blue kurta with a brown shawl. His first concept, in a white kurta, Nehru-style jacket and glasses, drifted toward a well-known public look, so I redid it as an ordinary elder.
- Neha is a college student in a mustard kurti, jeans and a backpack.
- Vikram is a shopkeeper of about 40 in a checked shirt.
- Kamla is a woman of about 55 in a maroon saree.

All five are made up. Each was made the same way:
- a Flux 3 concept in A-pose on a plain background;
- Meshy 7.1 image-to-3D at 9k polygons;
- a Meshy multi-animation rig with Idle (Meshy action 0), Stand and Chat (56) and Phone Call Gesture (50), plus Meshy's basic walk.

Each is packed as `web/public/3d/citizen_<name>.glb`, 0.57 to 0.63 MB with 8k faces, a 1024 px texture and four clips. In `/explore` they are the crowds:
- at an open pin, the first figure is on the phone (reporting it), then talkers and lookers-on;
- round a closed pin, the same number stand at ease, nobody on the phone, under the grey tick marker.

The Quaternius bodies stay only as a fallback if the citizens fail to load.

**The hero** (`hero_fal.py rig2`, then `prep_people.py --only hero2`): the same Meshy mesh, re-rigged with Idle (0), Big Wave Hello (28), Phone Call Gesture (50) and Walking with Phone (124), plus the basic walk and run. `hero.glb` is 1.14 MB with a 2048 px texture. In `/explore`:
- he waves when you arrive at a place;
- while the Saathi chat is open he holds his phone, and walks with it if you move.

The Meshy action ids come from Meshy's public animation catalogue, `https://api.meshy.ai/web/public/animations/resources` (680 presets, read 27 Nov 2026).

**Materials** (`blender/textures_fal.py`, all seamless; picked copies in `blender/tex/` and `web/public/3d/tex/`):
- PATINA (base colour plus normal): sandstone ashlar, old teak boards with carved rosettes, lime plaster, sandstone paving, asphalt, lawn and aluminium cladding.
- Z-Image Turbo tiling: an old-city facade (cream plaster, green shutters, sunshades) and a modern apartment facade.

They are applied by a material id on each face (`city_lib.TEX`, `add_textures`):
- Rajwada: sandstone on the stone floors, teak on the wooden ones, paving in the courtyard.
- BCC: cladding on the upper walls and paving on the apron.
- Every building wall: the old facade, or the modern one when 16 m or taller. The facade texture is tinted by the building's own colour.
- Roads: asphalt. Rajwada's forecourt: paving. The garden: lawn.

The landmarks' textures are baked into their light maps. In `/explore` the city meshes are split by material (`MB.build_split`), and three.js draws the facades, roads, paving and lawn as tiling textures in metres.

**Sky** (`textures_fal.py sky`): Flux 3 at 2:1, two tries; I used the first. It is a wide dusk sky, not a true panorama. `opening_shot.sky_image` maps it by direction:
- the horizon row (10% from the bottom) sits at 0 degrees and the top of the picture at 60 degrees;
- the warm glow points west-south-west, toward the sun;
- the wrap seam is east-south-east, where the camera never looks.

The haze colour comes from the picture's horizon (about #936669).

**Opening shot people** (`opening_shot.add_people`):
- 22 in Rajwada's square, in pairs and threes, chatting, on the phone or standing, each playing its clip at a random offset;
- the hero in the foreground of the first second, in profile with his phone;
- 21 on BCC's apron and at Gate 2.

## Model ids and licences (checked 27 Nov 2026)

Each fal id was checked active, with no retirement date, in fal's public model list: `GET https://api.fal.ai/v1/models?endpoint_id=...`. Each one's `license_type` there is `commercial`. Prices come from fal's pricing API through `scripts/fal_call.py price`, and input and output schemas from `https://fal.ai/api/openapi/queue/openapi.json?endpoint_id=...`.

| Use | fal id | Price | Notes |
| --- | --- | --- | --- |
| Text-to-image | `blackforestlabs/flux-3/klein/text-to-image` | 0.009 USD per megapixel | Updated 19 Nov 2026 |
| Image-to-3D | `meshy/v7.1/image-to-3d` | 0.8 USD per generation | Updated 23 Nov 2026. `meshy/v7/image-to-3d` retires 31 Dec 2026, so I used 7.1 |
| Auto-rigging | `meshy/rigging` | 0.8 USD per generation | Updated 23 Nov 2026. Output: rigged GLB, `animation_glb` (preset), and `basic_animations` (walking and running) |
| Rig with clips | `meshy/rigging/multi-animation` | 0.8 USD per generation | Updated 23 Nov 2026. One clip per Meshy action id, plus the basic walk and run |
| Concepts, sky | `blackforestlabs/flux-3/text-to-image` | 0.048 USD per image | Updated 23 Nov 2026 |
| Materials | `fal-ai/patina/material` | 0.01 USD per megapixel | Updated 20 Oct 2026. Seamless texture plus PBR maps. I entered 0.06 per call in the ledger in case the maps are billed too |
| Facades | `fal-ai/z-image/turbo/tiling` | 0.02 USD per megapixel | Updated 26 Apr 2026. Seamless tiling. Entered at 0.03 per call |

All seven ids are active, with no retirement date and `license_type: commercial` in fal's model list. I checked them again at 04:10 IST.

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
- **b5 total before the raise: 1.618 USD.**

After the raise to 15 USD (27 Nov, 04:00 to 04:05 IST), all with `KIT_FAL_CAP_USD=20`:
- 6 Flux 3 citizen concepts (Ramesh twice): 0.288 USD.
- 5 Meshy 7.1 citizen meshes: 4.0 USD.
- 5 Meshy multi-animation citizen rigs: 4.0 USD.
- 1 Meshy multi-animation re-rig of the hero: 0.8 USD.
- 7 PATINA materials: 0.42 USD.
- 2 Z-Image facades: 0.06 USD.
- 2 Flux 3 skies: 0.096 USD.

**b5 total: 11.282 USD of the lane's 15**, in 31 rows, none failed. The whole ledger stood at 11.521 of 20 at 04:10 IST. These are the ledger's estimates; fal reports no actual cost per call. The rest of this lane's 15 USD is unspent.

The cap history:
- At first, the founder told this session at most 5 USD. When the Coordinator passed on the raise to 20 (DECISIONS 74), I kept to 5 for my own rows.
- Later the founder raised this lane to 15 USD directly. `blender/hero_fal.py` now refuses a call that would take the b5 rows past 15, on top of `fal_call.py`'s 20 USD cap on the whole shared ledger.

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

## Checks after the flair round
- **Frame rate:** see "Measured" below, re-measured with the citizens and textures.
- **Load:** `rajwada.glb` 0.99 MB, `bcc.glb` 0.65 MB, `hero.glb` 1.14 MB. The five citizens (3 MB in all) and the textures (0.5 MB) load after the page is ready.
- **Opening v2:** 360 frames rendered from 4a7da62 and encoded with the same captions.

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

---

# B8 SCENE lane: the compact Rajwada circle (29 Nov 2026, branch `story-scene`)

Built from `docs/briefs/B8-story-site.md` ("The 3D scene (SCENE lane)", S2). It replaces B5's two-place `/explore`
(`world.ts` and `minimap.ts` are gone; `bcc.*`, `rajwada.*`, `route.json`, `people_*.glb` and `tex/` other than
`paving.jpg` are no longer loaded by anything, and stay in the folder only as B5's record).

## What it is

- `web/src/explore/RajwadaScene.tsx` (default export, props `{ embedded?, onMission?, offerUnlocked? }`, unchanged) and
  `web/src/explore/circle.ts` (the three.js world, a dynamic import, so three and every model load only when the scene
  mounts). `/explore` renders it full screen; a phone gets the recorded loop and "Start the mission" (`/?chapter=3`).
  `/explore?embed=1` rehearses the embedded mode inside a scrolling page; `?offer=unlocked` shows the unlocked offer.
- The circle (`blender/rajwada_circle.py` → `web/public/3d/rajwada_circle.glb`): Rajwada's landmark mesh and baked
  texture reused from `rajwada.glb` (the OSM city dropped), the square (15 m walkable radius, 52 m north of the palace
  point), a chabutra with a peepal tree, four shopfronts, two carts, the one stall with a signboard and menu board,
  seven lamp posts, trees, benches, bollards with a chain and hedges as the soft edge, light fog, a dusk sky. The layout
  travels in the GLB as empties (`at_*` points with yaw, `ob_*` obstacles with radius). No bins, litter, pins, counts
  or complaint props anywhere.
- The stall's words come from `web/content/story/stall.json` at runtime: the signboard (Hindi and English) and the menu
  board are canvases painted in the browser, so a name change needs no Blender run.
- The owner (Vitthal Kaka in stall.json): an original, fictional vendor of about 50 (cream kurta, maroon apron, checked
  gamchha), made on fal: Flux 3 Klein concept (2 images, picked 1) → Meshy 7.1 image-to-3D (9k faces) → Meshy
  multi-animation rig with Idle (0), Talk with Hands Open (313), Big Wave Hello (28), Agree Gesture (25; not shipped).
  He waves when you walk up and talks while the panel is open. `blender/owner_fal.py`, files in `<main>/out/3d/owner/`.
- Look A "Dusk over Indore": the palace re-graded in a shader (warm floodlight at its foot fading to mauve at the
  top), a hemisphere light, seven warm lamp lights and one at the stall, halos, an unlit glow material for lamps, shop
  interiors, windows and bulbs. The display type is Oswald (SIL OFL 1.1, Google Fonts), else a system condensed face.

## fal (re-verified 29 Nov 2026, 17:30 IST: `scripts/fal_call.py verify` and `price`; schemas from fal's OpenAPI)

| Use | fal id | Price | Status |
| --- | --- | --- | --- |
| Owner concept | `blackforestlabs/flux-3/klein/text-to-image` | 0.009 USD per megapixel | active, updated 19 Nov 2026 |
| Owner mesh | `meshy/v7.1/image-to-3d` | 0.8 USD per generation | active, updated 23 Nov 2026 |
| Owner rig | `meshy/rigging/multi-animation` | 0.8 USD per generation | active, updated 23 Nov 2026 |

Meshy action ids from `https://api.meshy.ai/web/public/animations/resources` (680 presets, read 29 Nov 2026): Idle 0,
Talk with Hands Open 313, Big Wave Hello 28, Agree Gesture 25.

**Spend (ledger rows noted "b8 scene"): 1.618 USD** of this lane's 5.5 (concept 0.018, mesh 0.8, rig 0.8), all on
29 Nov 2026 12:00 to 12:04 UTC, none failed. The shared ledger stood at 13.256 of 20 USD afterwards.

## Download (measured from the production build, `vite preview`, cold cache, 29 Nov 2026 18:05 IST)

- In all about 3.1 MB for `/explore`, of which the chapter's own 3D is about 3.0 MB: GLB 2.59 MB, three.js chunk
  171 KB gzipped, the Draco decoder 193 KB (64 KB gzipped), the paving texture 20 KB.
- GLBs: `rajwada_circle.glb` 0.44 MB (palace texture as WebP), `hero.glb` 0.49 MB, `auto.glb` 4 KB, then after the
  scene is up `owner.glb` 0.42 MB and the five `citizen_*.glb` 0.24 to 0.26 MB each. So the first frame needs about
  1.3 MB; the people stream in after.
- How it got small: the city round the palace dropped; WebP textures; the hero at 1024 px with idle, walk, wave and
  phone only (was 2048 px with six clips, 1.14 MB); the citizens at 512 px, 4.2k faces, idle, chat and walk (were
  0.6 MB each); animation keys every second frame and lighter Draco quantisation (`prep_people.py --only b8`).
- The phone loop `story-loop.mp4`: 720x900 (4:5), 24 fps, 18.6 s, H.264 High, muted, +faststart, 1.50 MB; poster
  `story-loop.jpg` 111 KB (the stall panel).

## Frame rate (this Mac: Apple M4, Chrome 1248 via Playwright, ANGLE Metal, 1440x900, pixel ratio 1)

- 60 fps standing and 60 fps walking (requestAnimationFrame over 5 s each), 45 draw calls, 86k triangles, with 13
  animated people and 8 point lights. `uv run scripts/scene/record_loop.py fps`.
- The embedded scene renders at a pixel ratio of at most 1.25 and stops rendering when scrolled out of view.

## Rebuild

- Circle: `scripts/blender/run_blender.sh circle blender/rajwada_circle.py --out web/public/3d` (seconds).
- People: `scripts/blender/run_blender.sh people blender/prep_people.py --only b8 --out web/public/3d` (owner, hero,
  citizens), from the fal outputs in `<main>/out/3d/`.
- Owner (paid): `KIT_FAL_CAP_USD=20 uv run blender/owner_fal.py concept|mesh 1|rig`.
- Screenshots, the loop, the frame rate: `uv run scripts/scene/record_loop.py shots|loop|fps --base <url>` against
  `cd web && npx vite build && npx vite preview --port 5199` (plain `vite` dev cannot serve three's Draco decoder from
  a worktree whose `node_modules` is a symlink to the main checkout: Vite's fs allow list refuses it with a 403).

## Notes and decisions

- The disk had 11 GB free (the lock's floor is 20 GB), so these small export runs used `KIT_DISK_FLOOR_GB=8`; no
  Cycles render ran. The floor still guards every other run.
- The owner is a man of about 50, made before DATA named him; DATA's "Vitthal Kaka" and its male premade voice fit.
- Walking into the marker triggers the mission; click-to-walk steers round the marker unless you clicked on it.

# B9 SCENE lane: Rajwada as it really looks, the guide phone, the slider (30 Nov 2026, branch `b9-scene`)

Built from `docs/briefs/B9-final-build.md` (chapter 2, "Explore") and gate F2 in `docs/story/DEMO-F.md`.

## The palace, rebuilt (`blender/rajwada_palace.py`, called by `rajwada_circle.py`)

- References: the palace's front in public photographs (Wikimedia Commons, `Indore_Rajwada01.jpg`, the gate close-up
  and the Diwali night view on the Rajwada article, read 30 Nov 2026), and the scout's checked facts: seven storeys,
  the lower three of stone and the upper four of wood; the gate "nearly 22 feet" (6.7 m). No other dimension is
  published, so the rest is read from the photographs: the gate block is about as wide as it is tall.
- The gate block 30 m wide, 15.6 m deep, its front at y 33.6 as before. Stone floors to 12.2 m (grey-buff ashlar, small
  arched windows, ground-floor niches), the cusped arched gate with its studded teak door (6.9 x 9.2 m with its stone
  arch, the door itself about 6.7 m), the carved gallery (jharokha) over it on brackets under a chajja, two oriel
  jharokhas beside it. Four wooden floors of 3.2 m to 25.5 m: cream lime plaster between arched windows in maroon
  frames, a maroon band at every floor, a central bay stepping forward the full height. The top: rounded merlons
  (kanguras), a domed pavilion at each front corner, a taller central pavilion with a saffron flag. Wings of three
  floors (12.6 m) set 2 m back, round bastions at the ends, plain blocks round the courtyard behind.
- Lit at night: about a fifth of the windows glow warm amber; two lanterns at the gate; the runtime's dusk grade (warm
  floodlight at the foot to mauve at the top) stays.
- Materials by mesh name (`circle.ts`, `palaceMaterial`): tiling stone, plaster and wood (UVs in metres), and one fal
  elevation per quad for the windows, the gate and the gallery. All unlit, lit by vertex colour.
- No Cycles bake any more: the circle builds in about a second. 8,879 faces in the whole circle GLB.

## Layout changes in the circle (the game otherwise as B8 left it)

- The stall cluster turned from the north-west to the south-west (stall at 213 degrees, carts at 186 and 240, the marker
  at 236 degrees, 7.4 m out), a bench and two chatting citizens moved to the free north-west. The hero steps out of
  the auto facing the palace, so the default camera behind him holds the gate, the stall and the marker together.
- The arrival opens on Rajwada: a slow dolly from the north-east of the square (clear of the peepal tree) with the
  whole palace in frame and a lens 8 degrees wider, then the view eases round to the auto as it pulls up. The auto
  starts 40 m out (was 24) so the palace shot lasts about 4 s.
- Facing the palace, the chase camera tilts up a little (look +0.8 m), so more of it shows while walking toward it.

## fal (b9 scene rows; `blender/textures_b9.py`, models verified active 30 Nov 2026 with `scripts/fal_call.py verify`)

| Texture | Model | Est. USD | Picked |
| --- | --- | --- | --- |
| window, door, gallery (2 images each) | `blackforestlabs/flux-3/klein/text-to-image` | 0.025 each | window 0, door 0, gallery 1 |
| stone, wood, plaster | `fal-ai/patina/material` (basecolor) | 0.06 each | stone 0, wood 0, plaster 0 (its plain lower band, tiled mirrored) |

**Spend: 0.255 USD** of this lane's 7 (ledger 13.58 before, 13.835 after, cap 24). No image-to-3D was needed: every
prop in the circle is modelled. Picked files: `web/public/3d/tex/rj_*.webp` (217 KB together); originals in
`<main>/out/3d/tex_b9/`.

## Download (production build, `vite preview`, cold cache, 30 Nov 2026 01:45 IST; `record_loop.py fps`)

- In all **3.05 MB** for `/explore` (B8: 3.1 MB): GLB 2.32 MB, three.js chunk 288 KB, the Draco decoder 193 KB, the
  palace textures 217 KB (WebP), paving 20 KB.
- `rajwada_circle.glb` **0.17 MB** (was 0.44 MB with B8's baked palace texture). First frame: the circle, the hero
  (0.49 MB), the auto and the palace textures, about 0.9 MB (B8: 1.3 MB); the owner and citizens stream in after.
- The phone loop `story-loop.mp4`: 720x900, 24 fps, **25.9 s, 1.96 MB** (CRF 29; B8 18.6 s, 1.50 MB), now with the
  palace arrival and the guide phone; poster `story-loop.jpg` 113 KB is the palace, 2 s into the arrival.

## Frame rate (this Mac: Apple M4, Chrome via Playwright, ANGLE Metal, 1440x900, pixel ratio 1)

- **60 fps standing and 60 fps walking** (requestAnimationFrame over 5 s each), 54 draw calls, 87k triangles (B8: 45
  calls, 86k triangles). `uv run scripts/scene/record_loop.py fps`.

## Rebuild

- Circle and palace: `scripts/blender/run_blender.sh circle blender/rajwada_circle.py --out web/public/3d` (about 1 s).
- Textures (paid): `KIT_FAL_CAP_USD=24 uv run blender/textures_b9.py [window door gallery stone wood plaster]`, then
  convert the picks to WebP in `web/public/3d/tex/rj_<name>.webp`.
- Shots: `uv run scripts/scene/record_loop.py guide --base <url> [--ask "Who designed the metro?"]` (the arrival, the
  default camera, the phone, a tapped question; `--ask` needs `/api`); the loop: `record_loop.py loop --crf 29`.
