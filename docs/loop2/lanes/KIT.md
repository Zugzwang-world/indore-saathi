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
