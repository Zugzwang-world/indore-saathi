# KIT lane (B14): what makes chapter 6 move like a film

Built from `docs/briefs/B14-loop-round-2.md` ("Motion", "The frame budget", "The contracts", "KIT"). Owns `web/src/components/story/loop/kit/`, `loop/engine/kit.ts`, `loop/engine/motion.ts`. Branch: the harness's `worktree-agent-ab734381b49cd1778`. Port 5402. Frames and numbers under `$OUT2/kit/`. Every scene lane reads `web/src/components/story/loop/kit/README.md`.

## Done

- **Floor (23:20 IST):** `engine/kit.ts` has `SAFE_W = 1600`, `SAFE_H = 900`, `GROUND = 760`, every old export kept. `loop/kit/index.ts` exports every signature in the brief's `loop/kit/` block, and `loop/kit/timeline.ts` exports `useTimeline`. Floor commit: `a1801b7` (the lead may merge it now).
- **The real things (23:33 IST):** every helper a pure function of t: closed-form `spring`; `anticipate`; `settle` with overshoot; `squash` keeping area, and `impact` for a landing; `pose` with eased keys and `late` joints that follow through on a soft overshoot; `along` from a cached 256-point sample of the path; `sway` from seeded smooth noise; `burst` with stateless motes (one-off or a stream). `Camera` with keyed shots (eased, zoom in log space) and `Layer` with depth parallax (near 1.7 times, the action 1, the horizon 0.08) and `still` memoised by value. `Lights` (one blurred layer over the picture, screen by default, `mode="add"` for plus-lighter) and `Glow` (a wide radial gradient). `Count` (tabular figures, invisible zeros hold the width, lands at k = 0.82 and settles its size).
- **The timeline bridge: PASSED** (23:27 IST). One 6-second timeline with MorphSVG (linear and rotational), DrawSVG, MotionPath with autoRotate, elastic, back and a CustomEase, filmed at 20 times in order, shuffled on the same page, shuffled on a fresh page, and built at 4 other times on fresh pages: every picture byte-equal and every animated attribute equal, 20 distinct pictures (`dev/film.mjs`; `$OUT2/kit/proof/verdict.json`, the frames beside it). The bridge is offered.
- **The frame budget: Lights holds it.** On `?busy` (heavier than any step: 24 posed people, 14 lamps, about 330 motes, 6 cards, a moving camera, about 2,000 SVG nodes) at 1920x1080, production build: Lights work median 10.2 to 10.4 ms, worst 13.3 to 15.6 ms; on the headless software raster 15 to 22 of 360 frames take two vsyncs (33.4 ms); with GPU raster none. Glow only: median 8.6 to 9 ms, none dropped. Numbers in `$OUT2/kit/perf.json` and `perf-gpu.json`, pictures `busy-*.png`.
- **`KitDemo`** (`loop/kit/demo.tsx`, default export, `{ t?, life?, view? }`, 9 s): with `t`, SVG for the 1600 x 900 safe area, to mount inside an `<svg viewBox={viewFor(w, h)}>`; mounted bare (`<KitDemo />`, as ENGINE's `?kit` does today), it plays itself in its own `<svg>`, looping. Checked on ENGINE's dev page at `?kit` (`$OUT2/kit/engine-kit-page.png`). Contact sheet: `$OUT2/kit/demo/sheet.png`.
- **More (23:35 IST):** `warmUp` (a lamp catches, stutters, warms), `Shadow` (shrinks and fades as its thing rises), and the `Camera`'s optional `life` and `drift` (a held frame's slow wander, still at life 0).
- **The kit's own page** (`loop/kit/dev/`, never in the production build): `?demo`, `?proof`, `?busy`, `?check`; scripts `film.mjs` (the proof), `perf.mjs` (the budget), `verify.mjs` (the promises: still layer 0 redraws in 30 camera frames; Count one width; helpers repeat).
- **`loop/kit/README.md`**: each helper in two lines with an example, the bridge's verdict, the budget's numbers.

## Open

- Waiting for the lead's list. ENGINE can mount `KitDemo` at `?kit`.

## For the lead (contract and capture)

- **The capture needs `--disable-partial-raster`** (`launch({ args: ['--disable-partial-raster'] })` in `scripts/loop/capture.mjs`) wherever frames are compared byte for byte: without it the same page state filmed after a different frame differs in up to about 100 anti-aliased pixels (measured: 44 of 64 comparisons, all with equal DOM). That is ENGINE's file, not mine.
- The perf pass in the capture measures gaps between frames (always about 16.7 ms at 60 fps), so it cannot read the budget's "median 12 ms". `dev/perf.mjs` measures each frame's main-thread work (start of frame to the task after its paint) and the gaps. ENGINE may copy it.

## Calls

- `pose`'s eases are named (`EaseName`: linear, in, out, inOut, smooth, site, snap, soft, back, outIn); the brief names the type but not its members.
- A `Shot` is a key: the camera is at shot i at its `at` and eases to shot i+1 by that shot's `at`, on that shot's `ease`. To hold, give a shot twice. Zoom eases in log space.
- `Layer` depth: 0 at the lens follows the camera 1.7 times, 0.5 (the action) 1 time, 1 (the horizon) 0.08 times. Things in a Camera but not in a Layer move as depth 0.5.
- `Layer still` is a `React.memo` whose comparison walks the children's types and props by value (plain objects and arrays too, functions ignored), so `<Layer still><BccSet view={view} time="dusk" /></Layer>` is drawn once even though the scene makes new elements each frame.
- `Count` counts only the first number in `to`; the digits it has not reached are invisible zeros (aria-hidden), so the width never changes. It finishes counting at k = 0.82 and then settles its size (4.5 %), never its place.
- `Lights` blends with `screen` by default: `plus-lighter` burned a cream card to flat white on the busy scene. `mode="add"` gives plus-lighter for lamps and sparks. The blur is one SVG `feGaussianBlur` on the layer's group.
- The bridge, on a backward seek, puts the timeline at 0 and plays it forwards to t (a forward seek goes straight on). Without it 3 of 20 times differed in the proof: in a gap between two tweens of one property, which one drew last depended on the order of the frames.
- The bridge's `build` runs inside `useGSAP` (scope, revert on change) with `defaults: { lazy: false }`, and records every tween once (to the end and back to 0) before the first seek.
- Extra, optional props beyond the brief's signatures (additive only): `Count` takes `anchor`, `fill`, `weight`, `font`; `Lights` takes `mode`; `Camera` takes `life` and `drift`. Extra exports: `impact`, `warmUp`, `track`, `rush`, `hash`, `eased`, `phase`, `REST`, `lensAt`, `follow`, `sameTree`, `useLens`, `countText`, `Shadow`, and `CustomEase` from `timeline.ts`.
- `KitDemo`'s props are optional: ENGINE's `?kit` mounts it bare (`<Demo />`), so with no `t` it plays itself in its own `<svg>`.
- The kit's page scripts are named `film.mjs` and `verify.mjs`, not `proof.mjs` and `check.mjs`: on this Mac's case-blind disk Vite resolved `./Proof` to `proof.mjs`.
- Perf was measured on a production build of the kit's page (`vite build` into `out/loop/kit-dist`, `vite preview` on 5402): React's development build is about 1.5 times slower.

## Hand-back 1 (23:36 IST)

Landed: the floor (`a1801b7`), the real helpers, the bridge with its proof (passed), Lights within the budget, KitDemo, the README. Paths: `$OUT2/kit/proof/` (20 frames and `verdict.json`), `$OUT2/kit/demo/sheet.png` (12 frames at 1280x720), `$OUT2/kit/busy-bloom.png`, `busy-glow.png`, `busy-none.png` (1920x1080), `$OUT2/kit/perf.json`, `perf-gpu.json`. Perf line: Lights on the busy scene, work median 10.4 ms, worst 15.6 ms; no dropped frame with GPU raster.

## The frame budget pass (M8, 03:16 to 04:00 IST)

GATE's M8 (median 12 ms, no frame over 33 ms, 1920x1080, `capture.mjs perf --gpu` on ENGINE's dev page) failed on 9 of 14 steps. Measured with three new scripts in `loop/kit/dev/` (each run back to back in one browser with the GPU flags, as the capture):

- `ablate.mjs --steps 6.1,5.1 --variants base,filters,glow,...` plays the step and measures each frame as the capture does, split into `js` (the tick: React's render and commit) and `paint` (style, layout, paint, to the task after it), with one thing removed per variant (`?kitoff=` in `kit/diag.ts`: `lights`, `glow`, `filters`, `blend`, `still`, `motes`; `noskin`; `sharedglow` puts back the old Glow).
- `census.mjs --steps ...` walks React's tree at three moments of each step and counts the SVG elements each component draws, its filters and gradients, and how many of them change from one frame to the next. This is where the per-lane lists come from.
- `hot.mjs --steps ...` runs Chrome's sampling profiler over a step and sums the time by file and by function.

### What the numbers say

1. **Most of GATE's time is React's development build.** ENGINE's dev page runs under `vite dev` inside `<StrictMode>`. On 6.1 the profile is about 10 of 21 ms in React's dev-only code (`ReactElement`, `jsxDEV`, `validateProperty`, `warnUnknownProperties`) and only about 1 ms in the loop's own files. The same nine steps, back to back on the same machine (03:22 and 03:23 IST), dev build against a production build of the same page (`vite build` and `vite preview`):

   | Step | Dev build (median / worst ms) | Production build (median / worst ms) |
   | --- | --- | --- |
   | 1.1 | 10.2 / 46.6 | 4.5 / 10.3 |
   | 1.2 | 10.7 / 41.2 | 4.4 / 6.2 |
   | 2.2 | 5.5 / 20.5 | 2.6 / 5.3 |
   | 4.1 | 4.6 / 18.9 | 2.2 / 5.3 |
   | 5.1 | 14.4 / 64.8 | 4.7 / 8.0 |
   | 5.2 | 11.8 / 57.9 | 4.7 / 19.6 |
   | 6.1 | 17.5 / 82.0 | 5.9 / 12.7 |
   | 6.2 | 16.7 / 87.1 | 6.2 / 11.9 |
   | 6.3 | 11.1 / 99.6 | 6.3 / 47.4 |

   On the production build every median is under 12 ms and 8 of 9 steps have no frame over 33 ms; 6.3 is the one left, and it is filters (below). The site ships the production build, so this is what a judge sees. **Proposal for GATE and ENGINE:** measure M8 on a production build of the dev page, `cd web && npx vite build --config src/components/story/loop/dev/vite.config.ts --outDir ../out/loop/dev-dist && npx vite preview --config src/components/story/loop/dev/vite.config.ts --outDir ../out/loop/dev-dist --port 5402`, then the same `capture.mjs perf --gpu`. Scene work still matters: the dev build is where the lanes work, and the lists below make both faster.
2. **The Mac is noisy tonight** (load average 9 to 14): the same step and build measured twice in a row differs by up to 40 % (6.1 dev: 26.1 and 36.1 ms medians in two runs of the same build a minute apart). Compare only variants run back to back, as the scripts do.
3. **One thing removed at a time** (production build, back to back, 03:24 to 03:28 IST): SVG filters are the one big paint cost. 6.3 with filters off: median 7.1 to 5.0 ms, worst 25.7 to 16.6 ms, frames over 33 ms 15 to 0; 1.1: 11.7 to 6.8 ms. Lights (the bloom) off: 6.3 7.1 to 4.4 ms median, but the worst frame is unchanged (30 ms), so the bloom is not what breaks the budget. Blend modes and `Layer still` changed nothing beyond the noise: no scene in these steps uses `Layer still`. Glow off: 1.2 6.8 to 5.0 ms; other steps within the noise. Nothing in these steps uses the kit's `burst`, so there were no kit motes to remove.

### Fixed in the kit

- **`Glow` is one circle** on a gradient shared by every Glow of its colour (one hidden `<defs>` for the page, outside React), with its strength as the circle's `fill-opacity` instead of in six stops. Commits `795f8f4` and `9e12748`. 7 fewer elements for React per Glow, one gradient per colour instead of one per Glow: 6.1 3,698 to 3,446 elements and 428 to 390 gradients, 1.2 2,712 to 2,262, 5.1 4,586 to 4,172. The look is kept: end-frame stills of 1.2, 5.1 and 6.1 at 1920x1080, old against new, differ by at most 2 levels of 255 (`$OUT2/kit/perf2/stills/before-*.png` and `after3-*.png`). A first try with `opacity` instead of `fill-opacity` made Chrome draw the circle in its own layer and moved the anti-aliasing of the rim-filtered figure in 5.1 by up to 59 levels; `fill-opacity` does not. `?kitoff=sharedglow` puts the old Glow back for a comparison.
- **Before and after, back to back** (production build of the dev page, GPU flags, 1920x1080, 03:34 to 03:37 IST; `$OUT2/kit/perf2/prod-ab/`), work median / worst ms, and frames whose gap was over 33.4 ms:

  | Step | GATE (dev build) | Before (old Glow) | After (kit now) |
  | --- | --- | --- | --- |
  | 1.1 | 17.1 / 110 | 4.8 / 9.7, 0 of 480 | 4.7 / 12.7, 0 of 480 |
  | 1.2 | 19.3 / 93 | 4.5 / 6.3, 0 of 445 | 4.4 / 11.7, 0 of 445 |
  | 2.2 | 11 / 41 | 2.9 / 6.6, 0 of 361 | 3.0 / 7.5, 0 of 361 |
  | 4.1 | 8 / 35 | 2.0 / 5.3, 0 of 480 | 2.4 / 7.9, 0 of 480 |
  | 5.1 | 16.4 / 81 | 6.7 / 11.7, 0 of 438 | 6.1 / 9.0, 0 of 438 |
  | 5.2 | 17 / 90 | 6.6 / 26.8, 0 of 481 | 6.0 / 27.5, 0 of 481 |
  | 6.1 | 29.1 / 126 | 5.9 / 12.0, 0 of 420 | 7.7 / 19.6, 2 of 420 |
  | 6.2 | 25.1 / 133 | 9.3 / 18.9, 2 of 541 | 10.2 / 21.8, 1 of 541 |
  | 6.3 | 18.2 / 159 | 6.0 / 33.5, 22 of 600 | 6.4 / 28.7, 22 of 600 |

  The Glow change does not show in time beyond tonight's noise, on either build (dev build, 6.1 alternated three times: old 26.1, 36.1, 25.1 ms, new 26.3, 27.1, 26.5 ms; 5.1: old 21.9, 22.7, 25.2, new 26.6, 22.9, 23.3). It is fewer elements and gradients, nothing more. What gets the nine steps into the budget is the build they are measured on and the lane lists below; on a production build every median is in, and 6.3 is the one step with frames over 33 ms, from its 30 rim filters.
- **Not done, and why:** bloom at half resolution (SVG has no resolution control on a filter that Chrome honours; the bloom is not what breaks the worst frames); cached filter rasters (Chrome does not keep an SVG filter's output between frames when anything inside it moves, and the filters that cost are CAST's rims, not the kit's); `still` by default (the heavy static drawing in these steps is not inside a `Layer`, so a default would save nothing there); skipping offscreen work (the one offscreen case is in a scene, listed for S1).

### Per lane: the hot spots, ranked, with what to change

The counts are SVG elements React draws for that component in one frame (census), with how many of them actually change from one frame to the next. React builds every one of them every frame unless the component is memoised; in the dev build that is most of the cost. Three ways to skip the redraw, all already in the code: `React.memo` on a component whose props are numbers and strings; the kit's `<Layer depth={d} still>` (compares the children by value); the sets' `Still` (`sets/common.tsx`, `<Still k={key} draw={() => ...} />`, redrawn only when the key changes, so the parent does not even build the elements).

**S1, 1.1 and 1.2 (beat 1):**
1. The people: 14 of CAST's `Figure` draw about 960 of the 1,944 elements (`Figure` 507, `Features` 257, `Head` 125, `Hand` 75), and each puts its own rim filter on its group: 14 filter passes a frame. Filters off took 1.1 from 11.7 to 6.8 ms (production build). Change: give the back rows of the `Crowd` (`b1/bcc.tsx` line 93, `IN_LIGHT.crowd`) `rim: 0` so they draw no filter; people under about 100 px on screen do not show a rim anyway.
2. The set, drawn again every frame and never changing: `Stall` 112 (4 of them), `Car` 114 (6, with 6 gradients), `Near` 60, `RimFilter` 72 (9), `RimShape` 56, `Grad` 64. Change: wrap the BCC set's far and near parts in `<Layer depth={…} still>` (or `Still` by key); React then skips about 450 elements a frame.

**S1, 5.1 (tonight's forecast):**
1. ART's `GroundPool`: 4 pools draw 2,485 of the 3,428 elements, each block's colour through Lab colour maths every frame; 47 of them change a frame. Change: memoise the pools (`b5/forecast.tsx` line 170 is the only caller; its props are numbers), and round `k` to steps of 1/32 so a pool redraws only when its light steps.
2. `b5/forecast.tsx` line 159: `<NightWindow x={-9999} y={0} w={0} h={0} k={0 * sway(…)} />` in each of the 30 nights: 30 invisible windows, 480 elements and 60 gradients a frame for nothing. Delete the line.
3. `Nights` 199 (5): memoise.

**S1, 5.2 (crews, placed first):**
1. The forecast's pools are still drawn under the fading forecast: `GroundPool` 948 elements, 0 changing. Memoise them (as 5.1) or stop drawing them once their opacity is 0.
2. 11 people with 11 rim filters (`Figure` 413, `Features` 201, `Head` 75, `Hand` 68): as 1.1, no rim for the small ones.
3. `Stall`, `Car`, `RimFilter`: static, inside `<Layer still>`.

**S2, 2.2:**
1. `Bead` (`b2/props.tsx`): 30 beads, 201 elements, 17 changing a frame. Memoise `Bead` so a bead redraws only when its own props change.
2. Static: `Rail` 52, `Walls` 39, `Defs` 37, `Grad` 43 (9 gradients): `<Layer still>` or `memo`.
3. `Lights`: 40 elements, 22 changing (its glows breathe): fine as it is. GATE's median (11 ms) is in budget; the worst frame is the dev build's (production: 5.3 ms).

**S3, 4.1:**
1. CAST's `RowStrip`: 7 rows, 552 of the 994 elements, 14 gradients, 0 changing. Memoise it, or put the rows in `<Layer still>`. GATE's median (8 ms) is in budget; the worst frame is the dev build's (production: 5.3 ms).
2. `Marble` 65 (5, 10 gradients): memoise.

**S4, 6.1 (the memory):**
1. 360 `NightWindow`s (`b6/props.tsx` over ART's window, two gradients each): 3,183 of the 5,556 elements and 360 of the gradients; 222 change a frame. This step has the highest paint of all (4.6 ms, production). Change: (a) draw the dim texture windows (not near, not gold) as one memoised group, since their props only change while the lap passes; (b) the twinkle `tw` in `b6/memory.tsx` (line 202) moves every window every frame: round it (for example to 1/64) or give it only to the near windows; (c) ask ART for one gradient pair per (warmth, light step) instead of one per window, or flat fills for windows under about 12 px on screen.
2. `NightScene` (`b6/props.tsx`): 37 small evenings, 1,573 elements, 301 changing. Memoise it and round its `x`, `y`, `w`, `h` to half a unit so a still window's evening is not redrawn.
3. `AgentFigure` 107, `Near` 91, `MemorySky` 75, `ModelsStation` 52, `FarCity` 39: static, memoise or `Layer still`.

**S4, 6.2:**
1. `NightScene`: 14, 952 elements, 112 changing: memoise, as 6.1.
2. 25 people with 25 rim filters (`Figure` 847, `Features` 416, `Head` 219, `Hand` 129): no rim for the small ones, or one rim filter on the crowd's group instead of one on each person.
3. `NightWindow` 28 (28 gradients), `Near` 182, `FarCity` 78, `Defs` 78 (20 gradients): static, memoise.

**S4, 6.3 (crews ready):**
1. 30 people, 30 filter passes a frame (`Figure` 1,034, 292 changing; `Features` 512; `Hand` 178). Filters off took this step from 7.1 to 5.0 ms median and from 15 to 0 frames over 33 ms (production build): the one step still over budget on a production build, and this is why. `ready.tsx` shares one filter definition through `LightOf` (`filter: uid-rim`), but every figure still applies it to its own group, so Chrome runs it 30 times. Change: the crew without a rim at the wide shot, or ask CAST for a way to put one rim filter on the crowd's group.
2. `RimFilter` 99 (12) and `Near` 184, `FarCity` 80, `Defs` 78: static, memoise.

**LOOP:** not on GATE's failing list (the arrival and the closing page were not among the nine), so nothing for LOOP.
