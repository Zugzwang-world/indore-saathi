# The loop's dev page (B14 ENGINE)

Run it from `web/` in your worktree, on your lane's port (docs/loop2/LANES.md): lead 5400, ENGINE 5401, KIT 5402, FIGS 5403, ART 5404, CAST-P 5405, CAST-T 5406, SETS 5407, LOOP 5408, S1 5409, S2 5410, S3 5411, S4 5412, trial directions 5421, 5422, 5423.

```
cd web && npx vite --config src/components/story/loop/dev/vite.config.ts --port 5401
```

Never part of the production build (the site builds from `web/index.html`). Its dep cache is `<worktree>/out/loop/vite-cache`. There is no rail here: the stage fills the window.

## The URLs

- `?beat=N&step=K` beat N (1 to 6) on the stage as chapter 6 shows it, step K (from 1) playing from its start and holding its end. The bar: Play step, a scrub bar over the whole beat, each step's number (plays it) and its keys (seeks there), the other beats. → ← PageDown PageUp step the stage as the presenter's keys do. "stub" in the bar: the beat is the engine's stand-in, not its lane's yet.
- `&still` the step's end frame, held. `&bare` the drawing alone, filling the window (no band, no label). `&capture` the capture's clocks (no bar). `&nowords` the band's title and line hidden (the stranger test).
- `?board` every screen's end frame in one grid, in the presenter's order: the arrival, the 14 steps, the closing page (`&w=480` for larger tiles). The colour script's check.
- `?cast` `loop/cast/sheet.tsx`'s `CastSheet` (and `SHEET_PAGES`), if it exports one, at 1280, 640 and 320 px wide.
- `?sets` `BccSet` at dusk, night and dawn; `CitySet`; `MachineSet` as buckets, history and grove; each at 16:9 with the stage's framing at 1280x720 and the safe area dashed.
- `?ring` the `Ring` at k 0, 0.5 and 1, then the `Arrival`, on the life clock.
- `?kit` `loop/kit/demo.tsx`'s default export, if present.
- `?trial` each `loop/trial/dN/index.tsx` default export `TrialFrame({ frame, t, life })`, frames a and b side by side. `?trial=d2&frame=a&t=1500` one frame filling the window (without `t`, it runs on the life clock; under `&capture`, `__seek(ms)` sets it). A `TrialFrame` returns a whole element that fills its box (an `<svg>` with its own viewBox).
- `?chapter` chapter 6's stage from the arrival, stepped by the keys.
- `?script` ART's colour script (`loop/art/script.tsx`'s `ColourScript`), once it is there; the same strip sits above `?board`, so the board reads against it.

## The clocks, for scenes and for the capture

- `t`: the beat's ms on the story's clock. A step plays at its `rate` (loop.json `beats[].steps[]`) from the last step's end to its own `end` and holds; `"hold": false` plays on into the next step (or beat).
- `life`: ms on a clock that never stops while the chapter is on screen. 0 under reduced motion.
- With `&capture`: `window.__start()` plays the step on screen from its start; `__tick(ms)` adds wall ms to life and (times the rate) to `t`; `__seek(ms, life = ms, step?)` puts the beat at its own ms. Each renders before it returns. `window.__scene = { beat, step, steps, duration, rate, keys, time() }`; `window.__loop = { next, prev, go(at, step, play), snap, seek, play }`.

## The capture

`node scripts/loop/capture.mjs` (usage at the top of the file): `frames` by step (12 to a sheet, `--dense` 36), `ghost`, `sitting --steps 1.1,4.3` (each step's sheet with words, without, and its ghost, in one browser), `still`, `perf`, `mp4` (a step, a beat, or the chapter), `board`, `pair`, with `--port`, `--out $OUT2/<lane>`, `--size`, `--nowords`, `--bare`, `--reduced`.
