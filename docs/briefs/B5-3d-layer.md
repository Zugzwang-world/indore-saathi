# B5: the 3D layer (isolated lane, tonight)

From the thinking partner, 26 Nov 2026. The founder asked for the 3D work to run tonight, with the idle capacity. This overrides DECISIONS 17 for tonight only; the Coordinator logs that.

It runs in its own Claude Code session, in its own worktree (`../indore-saathi-3d`) on branch `lane-3d`. It is the lowest priority and must never be able to break the core. Build from this brief and say so in the hand-back.

## Why, and the limits

- **Why:** the carry-in's hook is a light 3D layer. Two real Indore places, with the Saathi assistant one key away.
- **What it doesn't do:** it moves little of the AI score, so it takes nothing from the core lanes.
- **Isolation:**
  - its own session
  - its own folders: `blender/`, `scripts/blender/`, `scripts/fal_call.py`, `web/src/explore/`, `web/public/3d/`, `out/3d/`
  - a lazy-loaded route that `/`, `/chat` and `/tour` never load

  The only shared files it may change are `web/package.json` and `web/package-lock.json`, to add `three`. It notes that in the hand-back. The worktree installs its own `node_modules`, because of the new package.
- **Spend:** fal through its ledger only, at most 15 USD (the founder raised the shared fal cap to 20 USD on 27 Nov, DECISIONS 74: run every call with `KIT_FAL_CAP_USD=20`; the shared ledger enforces the total, and the Media lane may use up to 5 USD of it). Blender through `run_blender.sh` and the machine-wide lock.
- **Verify first:** look up the current fal model ids (text-to-image, image-to-3D, auto-rigging) and the Quaternius character pack's licence (CC0) and download. Record each with its date and source in `blender/NOTES.md`. Every id is unverified in this brief.

## Priority 1: the opening shot (guaranteed value for the video)

- A Blender render of about 12 to 15 seconds: Rajwada at dusk, then a sweep across the city, ending on the Brilliant Convention Centre. 1920x1080, saved to `out/3d/opening.mp4`.
- Rendered from a frozen commit, as CLAUDE.md asks for long runs.
- B4 opens the video with it if it exists.
- A caption in the corner: "Stylised 3D".

## Priority 2: `/explore` (desktop only)

### Places

**Ground**
- The OSM building footprints and roads within about 300 m of Rajwada and of BCC.
- Fetched with the Data lane's Overpass script, and its OSM points (BCC at 22.7628, 75.8822).
- Extruded to simple, stylised buildings.

**Rajwada**
- A stylised low-poly model built in Blender Python from reference photos: stone lower storeys, wooden upper storeys with arched windows, the central gate.
- Lighting baked in. No photogrammetry, no fal image-to-3D for the building, so it stays recognisable and light.

**BCC**
- A stylised modern block with its entrance and a parking road. The labels "Food court", "Gate 2" and "Parking road" match `places.json`.

**Export:** GLB with meshopt or Draco compression, at most 15 MB per place.

### People

**The hero:** an original Indore citizen. fal text-to-image, then image-to-3D, then auto-rigging with walk and idle animations, all through the ledger. No real person, no known character.

**Background people:** Quaternius CC0 characters with their animations.

### Runtime: three.js, at `web/src/explore/ExplorePage.tsx`

**Controls**
- Walk with WASD or the arrow keys; a mouse-orbit camera.
- **Space** opens the Saathi chat as a panel, as the real chat for room `demo`.
- **F** opens fast travel between Rajwada and the venue: a short fade, plus a mini-map with the route.
- Optional stretch: an auto ride for a short stretch. Only if everything else is done.

**Live data**
- Poll `/api/map?room=demo`.
- Pins near each place float as markers in their kind colours, with their counts.
- Crowds: figures stand near a pin, as many as its count, at most 12.

**Voice guide:** at Rajwada, a "Hear its story" prompt plays the sourced story (B3 item 2a), once that exists.

**Labels:** "Stylised 3D, not to scale". Simulated pins are marked as on the map.

**Performance:** smooth on the founder's Mac at 1440x900, with no long stall on first load. Phones see a "3D explore is for desktop" card with a link to the map.

## Hand-back

- Push `lane-3d`.
- Write `blender/NOTES.md`: what was built, the model ids and licences with dates, fal spend, and the frame rate measured on the Mac.
- Leave the route wiring to the Coordinator. Hand back `ExplorePage.tsx` and say where it mounts.

## The Coordinator's merge rule

Merge `lane-3d` only if:
- the build passes, and `/explore` is a lazy chunk that `/`, `/chat` and `/tour` don't load
- DEMO.md G1 to G3 and the tour still pass on a preview
- `/explore` loads both places on that preview

Otherwise it waits on its branch for the founder in the morning. `out/3d/opening.mp4` is used by B4 either way.
