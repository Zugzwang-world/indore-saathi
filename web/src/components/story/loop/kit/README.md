# loop/kit: what makes chapter 6 move like a film

B14 KIT (`docs/briefs/B14-loop-round-2.md`, "Motion" and "The contracts"). Everything here is a pure function of `t` (ms on the step's clock) or of `life` (the clock that never stops, for idle motion that says nothing new): the same frame every time, forwards, backwards or shuffled. No `Date.now()`, no `Math.random()`, no CSS animation: anything random comes from a seed.

```ts
import { spring, anticipate, settle, squash, impact, pose, track, rush, along, sway, burst, phase, eased,
         Camera, Layer, Lights, Glow, Count } from '../kit'           // from a beat in loop/scenes/bN/
import { useTimeline } from '../kit/timeline'                          // GSAP, only if you need a morph or a drawn stroke
```

The safe area is 1600 x 900 units with the ground at 760 (`engine/kit.ts`: `SAFE_W`, `SAFE_H`, `GROUND`). See every helper at work in `demo.tsx` (`KitDemo({ t, life })`, 9 s): run the kit's page (below) and open `?demo`.

## Timing

- **`phase(t, start, dur, ease?)`**: 0 to 1 over `dur` ms from `start`, eased (default `inOut`). The workhorse.
  `const p = phase(t, 1200, 600, 'out')`
- **`eased(name, u)`**: one of the named eases at u. `linear, in, out, inOut, smooth, site, snap` stay inside 0 to 1; `soft` (about 4 %) and `back` (about 10 %) pass the end, for things, never text or numbers.
- **`track(t, [[ms, value, ease?], ...])`**: one number through keys, eased into each key by that key's ease.
  `const x = track(t, [[0, 200], [900, 640, 'out'], [1400, 600, 'soft']])`
- **`rush(i, n, spread, seed?)`**: when item i of a group of n starts: the first at once, the rest in a rush, the last one late. A group arrives as a group, never 100 ms apart.
  `const start = 2000 + rush(i, 6, 700)`

## Acting

- **`spring(t, start, { from, to, stiffness, damping })`**: a released spring, closed form. Defaults pass the end by about 17 % and settle in about a second; `damping >= 2 * sqrt(stiffness)` never passes it.
  `const s = spring(t, 2900, { stiffness: 260, damping: 12 })   // a card popping out of a phone`
- **`anticipate(t, start, dur, back = 0.12)`**: a little the wrong way first (the first 30 % of `dur`), then through to 1 on a strong ease out.
  `const lift = anticipate(t, 1200, 1300, 0.18)   // she dips, then rises`
- **`settle(t, start, dur, over = 0.08)`**: to `1 + over` by 55 % of `dur`, then gently home. For a thing that lands.
  `const k = settle(t, 3500, 1600, 0.04)`
- **`squash(k, amount = 0.22)` and `impact(t, at, dur = 360)`**: `squash` turns k (1 a full squash, -1 a full stretch) into `[sx, sy]` with the area kept; `impact` is the k of a landing at `at`: hit, hold, spring back. Scale about the feet.
  `const [sx, sy] = squash(t < 6000 ? -0.9 * fall * fall : impact(t, 6000, 420), 0.3)`
- **`pose(t, keys, late?)`**: the rig. Keys are `[ms, { joint: degrees or units }, ease?]`; a joint a key leaves out keeps its value. A joint in `late` runs that many ms behind and arrives on a soft ease that passes its mark a little: follow-through for a forearm, a head, a dupatta.
  `const her = pose(t, [[0, { shR: 8, elR: -10, dup: 0 }], [2500, { shR: 62, elR: -96, dup: -16 }, 'out']], { elR: 110, dup: 260 })`
- **`warmUp(t, start, dur, seed?)`**: a lamp coming on: it catches, stutters in its own pattern (from the seed) and warms to 1 on an ease in. Lamps warm up; they never snap on.
  `const lamp = Math.min(1, warmUp(t, 600, 1100, 4) * (1 + 0.04 * sway(9, life, 3)))`
- **`sway(seed, t, speed = 0.5)`**: smooth noise from -1 to 1 for idle life: breath, weight, a leaf, a lamp's flicker. Feed it `life`, not `t`.
  `const breathe = 1 + 0.014 * sway(3, life, 0.22)`

## Paths and particles

- **`along(d, p)`**: the point at fraction p (by length) of an SVG path, and its direction in degrees. Each `d` is measured once (256 samples), then it is arithmetic.
  `const at = along('M 896 498 C 960 330, 1120 250, 1250 262', k)`
- **`burst(seed, t, o)`**: particles with no state, each a function of t: a one-off burst (`n`) or a stream (`every` ms, for ever). Options: `x, y, at, n | every, until, life, angle, spread, speed, vary, gravity, drag, size, area, stagger`. Returns the motes alive at t: `{ i, x, y, r, a, k, v }`.
  `burst(21, t, { x: 1250, y: 262, at: 4950, n: 18, life: 900, spread: 300, speed: 220, gravity: 260, drag: 2.2 })`
  `burst(33, life, { x: 1040, y: 380, at: 0, every: 260, life: 4200, angle: -95, speed: 22, area: 30 })   // motes off a lamp`

## Camera and layers

- **`<Camera t view shots>`**: shots are keys `{ at, x, y, zoom, ease? }`: at `at` the camera looks at (x, y) at `zoom`; from the shot before it eases there on that shot's `ease`. Give a shot twice to hold. One idea a step: a push, a pan, a rise.
  `<Camera t={t} view={view} shots={[{ at: 0, x: 800, y: 450, zoom: 1 }, { at: 3300, x: 860, y: 560, zoom: 1.4 }]}>`
  Optional `life` and `drift` (units, keep it under about 6): on a held frame the camera wanders that far, slowly, and the layers part a little; exactly still when `life` is 0 (reduced motion). `<Camera ... life={life} drift={4}>`
- **`<Layer depth still?>`**: depth 0 at the lens (moves 1.7 times the camera), 0.5 where the action is (1 time; anything in the Camera outside a Layer moves like this), 1 at the horizon (0.08 times). `still`: drawn once, then only moved (its children are compared by value, so `<Layer still><BccSet view={view} time="dusk" /></Layer>` is fine; measured: 0 redraws in 30 frames of a moving camera).
  `<Layer depth={0.95} still><Sky /></Layer> <Layer depth={0.5}>{actors}</Layer> <Layer depth={0.04} still><Railing /></Layer>`

## Light

- **`<Lights blur? strength? mode?>`**: bloom. Draw the light sources again inside it (a lamp's head, a phone's screen, sparks, a lit window), at the same places; it blurs them as one layer and lays them over the picture. `mode`: `'screen'` (default, soft: a cream card stays cream) or `'add'` (plus-lighter: hot, burns bright things to white; lamps and sparks only). Put it last inside the Camera, with the same Layer depths as the things it lights. One `Lights` a scene.
  `<Lights blur={12}><Layer depth={0.5}><rect x={1020} y={362} width={44} height={20} rx={8} fill={LAMP} /></Layer></Lights>`
- **`<Glow x y r color k?>`**: a pool of light: a wide radial gradient that falls off like real light, no filter. `k` 0 to 1: a lamp warming, a glow that breathes. One `<circle>`: the gradient is shared by every Glow of that colour, and `k` is its `fill-opacity`.
  `<Glow x={1040} y={760} r={300} color={LAMP} k={0.55 * lamp} />`

- **`<Shadow x y w lift? k?>`**: a soft shadow on the ground under a thing `w` wide and `lift` above it: it shrinks and fades as the thing rises. A shadow answers the thing that casts it.
  `<Shadow x={1240} y={GROUND} w={50} lift={GROUND - 22 - tokenY} />`

## Figures

- **`<Count to k x y size anchor? fill? weight? font?>`**: counts the first number in `to` (fig()'s string) up as k goes 0 to 1: eases in, lands at k = 0.82, then settles its size by 4.5 % (never its place). Tabular figures, and the digits not reached yet are held as invisible zeros, so the width never changes while it counts (measured: 312.93 to 312.94 units for "20,155" at 96). At k = 1 it is exactly `to`.
  `<Count to={fig('REPORTS_N')} k={phase(t, 6200, 2000, 'linear')} x={800} y={140} size={84} />`

## GSAP: the timeline bridge (`./timeline.ts`)

**Verdict (9 Dec 2026, 23:27 IST): the proof passed.** One 6-second timeline with a MorphSVG morph (and a rotational one), a DrawSVG stroke drawn and undrawn, a MotionPath move with autoRotate, and overshooting eases (elastic, back and a CustomEase), filmed at 20 times in order, then in shuffled order on the same page, then shuffled on a fresh page, then on 4 fresh pages that each built the timeline at a time other than 0: every picture equal to the in-order one byte for byte, and every animated attribute equal, 20 different pictures in all (`dev/film.mjs`; `$OUT2/kit/proof/verdict.json`). Two things it needed:

1. **The bridge replays forwards.** A backward seek starts again from 0, so in a gap between two tweens of one property the one that ended is the one that drew last, whatever order the frames are asked in. Without this, 3 of 20 times differed (a DrawSVG dash 0.1 against 0.1007 px; a morph's end string against its cubic copy).
2. **Chromium must raster whole frames** for byte-equal pictures: `--disable-partial-raster`. Without it, the same page state filmed after a different frame differs in up to about 100 anti-aliased pixels (44 of 64 comparisons, all with equal attributes, the static dashed line included: it is the browser, not GSAP or the kit). The capture needs that flag wherever frames are compared byte for byte.

```ts
const ref = useTimeline((tl, root) => {
  const q = (s: string) => root.querySelector(s)
  tl.fromTo(q('.road'), { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 2.5, ease: 'power1.inOut' }, 0)
    .to(q('.blob'), { morphSVG: STAR, duration: 2, ease: 'power2.inOut' }, 0.5)
    .to(q('.dot'), { motionPath: { path: ROUTE, autoRotate: true }, duration: 4 }, 1)
}, t)
return <g ref={ref}><path className="road" d={ROAD} /><path className="blob" d={BLOB} /><g className="dot">...</g></g>
```

Rules: positions in seconds, `t` in ms. `build` runs once (again only when `deps` change). No `play()`, no callbacks, no `delayedCall`, no `gsap.to()` outside `build`, no `"random(...)"`, no stagger from `"random"`, no `repeatRefresh`. React never sets a property the timeline animates. Registered: MorphSVG, DrawSVG, MotionPath, CustomEase (`CustomEase` is exported). Read `~/code/gsap-skills/skills/` gsap-core, gsap-timeline, gsap-plugins, gsap-react and gsap-performance first. Prefer the plain helpers above; reach for GSAP for a morph or a drawn stroke.

## The frame budget

The budget: no step's median frame over 12 ms, no frame over 33 ms, at 1920x1080. Measured on `?busy`, a scene heavier than any step should be (a still skyline of a few hundred blocks, 24 people each posed and breathing, 14 lamps with pools and cones, about 330 motes, 6 cards in flight, a camera that never stops; about 1,500 to 2,000 SVG nodes), production build, `dev/perf.mjs`, 360 frames. "Work" is a frame's main-thread time (React, style, layout, paint); "dropped" are frames that took two vsyncs or more.

| Light | Chromium as the capture launches it | With GPU raster (`--use-angle=metal --enable-gpu-rasterization`) |
| --- | --- | --- |
| Lights (bloom), screen | work median 10.4 ms, worst 15.6; 22 of 360 frames at 33.4 ms | work median 10.7 ms, worst 17.5; none dropped |
| Lights (bloom), add | work median 10.2 ms, worst 13.3; 15 of 360 frames at 33.4 ms | work median 8.6 ms, worst 10.7; none dropped |
| Glow only | work median 8.6 to 9.0 ms, worst 12.8 to 13.9; none dropped | work median 7.8 ms, worst 12.9; none dropped |
| None | work median 8.3 ms, worst 12.8 to 13.6; none dropped | work median 7.4 ms, worst 9.3; none dropped |

Measured 9 Dec 2026, 23:28 to 23:33 IST, with a dozen other agents working on the Mac: the numbers move by 1 to 2 ms from run to run.

So the light layer holds the budget, and **Lights is the bloom** (no fall-back to gradients). On the headless software raster it costs about 2 ms of work and drops about 1 frame in 25 to exactly two vsyncs on this busy scene; with the GPU, as Chrome runs on the stage Mac, it drops none. Keep the light sources few and small (a lamp's head, not the lamp's pool: that is a `Glow`), use one `Lights` a scene, and keep still scenery in `Layer still`. The development page is React's development build and about 1.5 times slower: measure on a production build.

**The frame budget in a scene (B14 M8 pass, `docs/loop2/lanes/KIT.md`):** React builds every element of the scene every frame unless a component is memoised, and in the dev build that is most of a frame. Memoise what does not change (`React.memo` on a component with number and string props, `<Layer still>`, or the sets' `Still` by key); round a value that wobbles every frame (a twinkle, a breathing light) to steps so the memo holds; give small people no rim (each rim is an SVG filter pass a frame). `kit/dev/census.mjs` shows what each component draws and how much of it changes; `kit/dev/ablate.mjs` measures a step with one thing removed (`?kitoff=lights,glow,filters,blend,still,motes`).

## The kit's own page

From `web/`: `npx vite --config src/components/story/loop/kit/dev/vite.config.ts --port 5402` (or `npx vite build` with the same config and an `--outDir` under `out/`, then `npx vite preview ... --port 5402` for production timings).

- `?demo` KitDemo playing, with a scrub bar; `?demo&capture` still, driven by `window.__kseek(t, life)`.
- `?proof[&t=ms]` the bridge's proof. `node web/src/components/story/loop/kit/dev/film.mjs` films it and says pass or fail.
- `?busy&light=bloom|glow|none` the busy scene. `node web/src/components/story/loop/kit/dev/perf.mjs [--gpu]` measures it.
- `?check` the kit's promises in the browser. `node web/src/components/story/loop/kit/dev/verify.mjs` prints them.
