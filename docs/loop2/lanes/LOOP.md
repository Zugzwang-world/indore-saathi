# LOOP: the loop, the arrival, the closing page (B14)

Brief: `docs/briefs/B14-loop-round-2.md` (R52, R53, R60, R61, C45; "The page"; "The living hold"; "The closing page"; "The look, and the bar"; "What AI slop is"; "Motion"; "Words"; appendix A; "The contracts", the `loop/ring/` block; "LOOP: the signature picture"). Owns `loop/ring/`, `loop/Arrival.tsx`, `loop/Future.tsx`, `loop/future.css`, `loop/future-art.tsx`. Port 5408. Frames under `$OUT2/loop/`.

## State

- **The closing page: landed, words and layout, building in order.** The loop large on the left, turning, with the three year marks (2036 warms up at 1.5 s); on the right, in build order: "Our plan for Indore", the three steps on the years (a drawing from the cast, the year in amber, the head, one line), the hook on two lines, "Indore Saathi" (the largest words) and its tagline. Gone: the source line, "Built for", the links. Builds in 7.6 s by CSS (`.is-build`), so the capture sets it to each frame's time. Every word through `say(7, key)`. Fits 1280x720 with no scroll (checked: scrollHeight 720). Sunrise: a warm light low behind the loop that rises as the page builds.
- **The Ring: first drawing landed.** One component for every k. k 0: a flat ring seen from above, five points, the travelling light, the current stop glowing (fractional `at` slides the glow between stops), a hub of the chief's colour. k 1: the same ring tilted into a small round world: five stations standing on it, each a small living picture of its beat on `life` (a phone with a report card rising; beads of light dropping into a bucket; a wall of lit nights with a wave running along it and tonight's window in amber; a tree of light whose light climbs a limb and flares its leaves; a lamp's light falling on a small map, pooling where a report is likely); the chief and the eight agents (CAST-T's `Chief` and `Agent`, their own icons and colours) on a floor of the chief's light in the middle; the stop names (never under 18 px: measured); the three year marks. The return arc (Forecast to Report) is amber beads flowing home. A stream of light travels the ring always (one turn in 9 s; 1.5 times as fast while a step plays; amber on the return arc). Click or Enter on a station calls `onStop(stop)` when k > 0.9. No figures (C45).
- **The Arrival: landed.** The loop large (its box carries `data-loop-ring`), the year marks under it (only 2026 lit), then the hook from `say(0, 'hook')`. A low dusk glow behind.
- Open: ART's tokens (`loop/art/`, about 00:49) replace `ring/palette.ts`; full quality in the look (rim light, bloom through KIT's `Lights`, grain); the closing page's three drawings in motion (lamps warming in step with the build, people arriving); the ring's motion polish (the stations' anticipation and settle as the light reaches them).

## Contract notes

- `Ring`'s export and props kept. `at` may be fractional between 1 and 5 (the lead's change). One optional prop added, LOOP's own: `lightNow` (ms): the newest lit year mark warms up after that delay (a CSS animation `lr-warm`, so the capture sets it). The closing page passes it.
- While k < 1 with `years` 3, the Ring draws 2036 unlit, so ENGINE's floating ring (years 3 during the move into the closing page) and the closing page's own ring (2036 warming up after it lands) never disagree.
- `data-loop-ring` is on the square box the Ring fills in the Arrival (`.lp-a-ring`) and on the closing page (`.lp-f-ring`).
- The arrival's styles live in `future.css` (LOOP owns it; `loop.css` is ENGINE's). `Arrival` imports it.

## Calls

- The large loop is a tilted ring (a small round world, seen from a little above), not a flat diagram: the stations stand on it, so the stops are pictures, not icons in circles (slop list). The thumbnail is the same ring flattened (the camera rises as it shrinks).
- The year marks are three lamps with their years under them, not a timeline: no line joins them, because equal spacing would misstate 1 year against 9.
- The closing page's three steps sit in a row to the right of the loop, each drawing above its year, head and line, as the brief asks; the year is the step's own heading in amber, so the ring's year marks and the steps' years answer each other.
- The closing page's drawings use the cast as it stands (stub palette) so they follow CAST-T and CAST-P as they change.
- No ink outlines (the look): shapes are told apart by colour and light.

## Frames

- `$OUT2/loop/ring-v1.png` (?ring: k 0, 0.5, 1 and the arrival, first pass), `arrival-1280.png`, `closing-1280.png`.
