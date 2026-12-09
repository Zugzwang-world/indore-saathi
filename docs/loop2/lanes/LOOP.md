# LOOP: the loop, the arrival, the closing page (B14)

Brief: `docs/briefs/B14-loop-round-2.md` (R52, R53, R60, R61, C45; "The page"; "The living hold"; "The closing page"; "The look, and the bar"; "What AI slop is"; "Motion"; "Words"; appendix A; "The contracts", the `loop/ring/` block; "LOOP: the signature picture"). Owns `loop/ring/`, `loop/Arrival.tsx`, `loop/Future.tsx`, `loop/future.css`, `loop/future-art.tsx`. Port 5408. Frames under `$OUT2/loop/`.

## State

- **List 3 (01:09 to 01:50): landed.** The arrival builds in the loop's own order in 2.8 s (`Ring`'s new `build` prop, ms since the arrival appeared, on the life clock): the phone lights, a report leaves it, the ring draws itself behind the report, each stop grows in as the report reaches it, the chief and then his agents step up onto the floor, the years and the hook last. The light eases into each stop and rests there (`lightDeg` now eases, DWELL 0.14 of each leg) and each stop answers it once a lap (`hit`, ms since the light reached it): the phone flares and the next report rises, the jar takes a bead, one more window lights, a limb lights and grows a leaf, the lantern's beam sweeps the map; on the return arc the light is the crews' amber, coming home as the next report. Behind the arrival, Indore's skyline at dusk on the horizon (`ring/skyline.tsx`: Rajwada's tiers, blocks with lit windows, a mast) and the BCC hall lit; "BCC" in the hook is in the hall's warm colour; the hook twice its size. The years in proportion on a thin line (2026 to 2027 one step, to 2036 nine), only 2026 lit. The stop names off the light's path (over the back stops, under and outside the front ones), quieter (600 weight, 74%). The closing page: a real sunrise (the sky indigo to peach over 1.5 s, the sun's rim rising above the skyline behind the loop, the night windows going out, a warm rim on every stop and figure); the steps as one unit that grows (one ring over one ward; the ring round the lit BCC with its crowd; many rings lit across the city), the ring's own year row off; every part enters its own way (a drawing grows, a year lights, a head cuts in, a line fades); the hook's second line after a 1 s pause with only "listen" warm; the loop's light flies from the ring and lands in "Indore Saathi", which settles with one small overshoot; the tagline last. Settles in 7.25 s.

- **The closing page: landed, words and layout, building in order.** The loop large on the left, turning, with the three year marks (2036 warms up at 1.5 s); on the right, in build order: "Our plan for Indore", the three steps on the years (a drawing from the cast, the year in amber, the head, one line), the hook on two lines, "Indore Saathi" (the largest words) and its tagline. Gone: the source line, "Built for", the links. Builds in 7.6 s by CSS (`.is-build`), so the capture sets it to each frame's time. Every word through `say(7, key)`. Fits 1280x720 with no scroll (checked: scrollHeight 720). Sunrise: a warm light low behind the loop that rises as the page builds.
- **The Ring: first drawing landed.** One component for every k. k 0: a flat ring seen from above, five points, the travelling light, the current stop glowing (fractional `at` slides the glow between stops), a hub of the chief's colour. k 1: the same ring tilted into a small round world: five stations standing on it, each a small living picture of its beat on `life` (a phone with a report card rising; beads of light dropping into a bucket; a wall of lit nights with a wave running along it and tonight's window in amber; a tree of light whose light climbs a limb and flares its leaves; a lamp's light falling on a small map, pooling where a report is likely); the chief and the eight agents (CAST-T's `Chief` and `Agent`, their own icons and colours) on a floor of the chief's light in the middle; the stop names (never under 18 px: measured); the three year marks. The return arc (Forecast to Report) is amber beads flowing home. A stream of light travels the ring always (one turn in 9 s; 1.5 times as fast while a step plays; amber on the return arc). Click or Enter on a station calls `onStop(stop)` when k > 0.9. No figures (C45).
- **The Arrival: landed.** The loop large (its box carries `data-loop-ring`), the year marks under it (only 2026 lit), then the hook from `say(0, 'hook')`. A low dusk glow behind.
- **List 1 (00:00 to 01:00): landed.** ART's tokens and Label throughout (`ring/palette.ts` now maps every colour to `loop/art`; no hex of its own); the council redrawn (below); the five stations in one size class, the current stop's 16% larger and lit; reports as sparks in their agents' colours, ART's beads in the jar, the forecast in the models' violet-white light with one amber pool; dusk (`TIME.arrival`) behind the arrival and sunrise (`TIME.sunrise`) on the closing page, the sun risen behind the loop's far edge; the closing loop lifted so its middle lines up with the right column; the closing page's drawings in the look (the council's own figures; lamps of iron and warm glass, no halo discs; soft floors).
- **The council** (`ring/council.tsx`): the chief is the one focal point, a lantern-headed keeper at 0.6 scale whose own mint light is the council's key; his eight agents stand round him on an ellipse in depth (none straight behind him, none overlapping), each a small lantern-headed figure in a coat of its own colour, with a stance (a lean), eyes that blink, and a head that turns to follow the travelling light, each a beat later than the last so the turn ripples round; a slow wave lifts each one's hand in turn. No halo discs, no outlines: a figure is its fill, a rim on the side facing the chief, and a contact shadow. They drop out on the thumbnail (k under 0.28).
- Open: the 2027 drawing's two people are CAST-P's (ink outlines until CAST restyles them); the ring's motion polish; a production-build perf check.

## Contract notes

- `Ring`'s export and props kept. `at` may be fractional between 1 and 5 (the lead's change). One optional prop added, LOOP's own: `lightNow` (ms): the newest lit year mark warms up after that delay (a CSS animation `lr-warm`, so the capture sets it). The closing page passes it.
- While k < 1 with `years` 3, the Ring draws 2036 unlit, so ENGINE's floating ring (years 3 during the move into the closing page) and the closing page's own ring (2036 warming up after it lands) never disagree.
- Two more optional props, LOOP's own: `sun` (`{ at?: number }`, the closing page's sunrise rim on the near side) and `labels` (the labels' floor in ring units; default 52).
- `data-loop-ring` is on the square box the Ring fills in the Arrival (`.lp-a-ring`) and on the closing page (`.lp-f-ring`).
- The arrival's styles live in `future.css` (LOOP owns it; `loop.css` is ENGINE's). `Arrival` imports it.
- New export, LOOP's own: `arrivalLights(life)` from `loop/ring`: where the arrival's three report lights are at that life time, as fractions of the ring's square box (x right, y down; r a fraction of the box's width), with their colours, left to right: the bins `REPORT_LIGHT.garbage` (#FFB547), the jam `REPORT_LIGHT.traffic` (#B89CFF), the dark road `REPORT_LIGHT.dark` (#FF7B8C); the middle one 12 units higher; each bobs 5 units on its own 1.7 s breath. Checked against the drawn sparks at 1920 (within 1 px). From beat 1's first frame (at 1) the ring no longer draws them, so the scene can pick them up there with no frame showing two sets.
- The edge: the arrival's dusk and the closing page's sunrise are gradients that end transparent before their box's edge, so both meet the page at exactly the site's ground (ART's `Edge k 1`) without drawing an edge of their own; ENGINE's stage edge and grain go over them once. LOOP draws no grain.

## Calls

- The large loop is a tilted ring (a small round world, seen from a little above), not a flat diagram: the stations stand on it, so the stops are pictures, not icons in circles (slop list). The thumbnail is the same ring flattened (the camera rises as it shrinks).
- The year marks are three lamps with their years under them, not a timeline: no line joins them, because equal spacing would misstate 1 year against 9.
- The closing page's three steps sit in a row to the right of the loop, each drawing above its year, head and line, as the brief asks; the year is the step's own heading in amber, so the ring's year marks and the steps' years answer each other.
- The closing page's drawings use the cast as it stands (stub palette) so they follow CAST-T and CAST-P as they change.
- No ink outlines (the look): shapes are told apart by colour and light.
- The closing page's sun sits behind the loop's far edge (behind Report), not at its centre: at the centre the ring's own ground would hide it and wash the council; at the far edge it reads as the sun rising behind a small round world, and the council stays the brightest thing inside the ring.
- The closing page's 2026 drawing uses the council's own figures (`AgentFigure`, `ChiefFigure`), so the chief and agents look the same on the loop and on the page.

## Frames

- `$OUT2/loop/ring-v1.png` (?ring: k 0, 0.5, 1 and the arrival, first pass), `arrival-1280.png`, `closing-1280.png`.
- Films (my own script on the capture clocks, `--disable-partial-raster`; the capture's `frames --arrival` films the same):
  `arrival-1280.mp4` and `-sheet.png` (6 s of the life clock), `closing-1280.mp4` and `-sheet.png` (the press from beat 6's
  last step, the ring's move, the 7.6 s build, the hold), the same at 1920 with `-end.png`; `move/in-sheet.png` (the arrival
  shrinking into beat 1's thumbnail) and `move/thumb-zoom.png` (the thumbnail at 8 times).

- List 1 (00:15): `ring-v3.png` (k 0, 0.5, 1), `council-zoom.png` (the council at 2.5 times), `arrival-1920.mp4` and `arrival-1280.mp4` with `-sheet.png` and `-end.png`, `closing-1920.mp4` and `closing-1280.mp4` with sheets and end frames, `move/in-1920-sheet.png` and `move/in-1280-sheet.png` (the move in, frames under `move/1920/` and `move/1280/`), `b6s1-with-orbit-1920.png` (beat 6 step 1 with S4's orbit round the ring), `phone-closing.png`. The old `move/in-sheet.png` is gone (it was round 1's ring).

## Hand-back 4: list 3 (about 01:45 IST)

- Films in `$OUT2/loop/`: `arrival-1920.mp4`, `arrival-1920-sheet.png`, `arrival-1920-ghost.png`, `arrival-1920-end.png`, the same for `closing-1920`, and both again at 1280.
- Checks: `node scripts/loop/check.mjs --timing http://localhost:5408/` (the closing page settles in 7.25 s, limit 7.5); `node scripts/loop/capture.mjs words --arrival --closing --port 5408` (no word of LOOP's under 20 px at 1280x720; the smallest under 20 are ENGINE's band and source line).
- Contract notes: `Ring` gains `build` (ms), `yearRow` (default true) and `dawn` (0 to 1), all optional; `arrivalLights(life)` no longer includes the Report station's bob, and the arrival's Report no longer bobs, so the carry into beat 1 stays exact. `lightDeg` eases (only the ring uses it). `YEARS_Y` 425, `YEARS_X` [-300, -240, 300]. New: `ring/skyline.tsx` (`Skyline`, `HORIZON`), drawn outside `[data-loop-ring]` (`.lp-a-stage`, `.lp-f-stage`) so ENGINE's move leaves it in place.
- Re-filmed after: the 2027 ring clears its year, the drawings 116 units tall, the skyline ends before the steps, the arrival hook lifted off the bottom feather. Timing re-run: settles after 7.3 s.
- Open: ENGINE's floating ring still draws the old year row for the 900 ms it flies into the closing page (it passes `years`; the closing page's own ring has no row). The horizon sits high on the arrival, so the hall and Report's label are close at 1280.

## Hand-back 3: list 2 (about 00:55 IST)

- Landed: `ed1bacf` and the commit after it (one label floor everywhere; the closing loop in from the edge; this file). Build and both type-checks pass.
- 1. The closing page's sunrise (`TIME.sunrise`, panel 15): the page warms from the site's ground at the top to a sunrise low behind the loop (its heart just under the frame, under the loop, rising as the page builds); its light catches the ring's near side as a warm rim (`Ring`'s new optional `sun` prop, LOOP's own; `sun.at` warms it in with the build). The tagline is cream with a soft night halo, so it reads on the warm band. ENGINE's `EdgeBox k 1` over the box meets the page; LOOP draws no edge of its own.
- 2. The arrival's dusk (`TIME.arrival`, panel 00): a dusk glow low under the loop, and the lower page warming to it.
- 3. Beat 6 step 1 on S4's blue hour (`firstLight`, now in loop2): the ring's colours sit on it; its ground is lighter (0.28), so it reads as a small round world in the blue hour rather than a hole; labels keep their night halo. Frames `b6s1-with-orbit-1920.png` and `-1280.png`.
- 4. ART's drift item 4: the ring's names and years are at least 52 ring units (34 of the stage's units when the ring stands large in a beat: `RING_STAGE`'s box is 648 stage units across) and never under 20 px. The same floor on the arrival and the closing page: a smaller one there made the names jump in size where ENGINE's floating ring hands over to their own ring (the first film showed it). `Ring`'s optional `labels` prop can still set another floor. The closing loop moved 22 units in from the left edge, so "Forecast" clears ENGINE's edge.
- For ENGINE (through the lead): a faint vertical seam at the arrival box's left edge. Measured at 1280: at y 60 the head's side is rgb(42,33,59), the box's side rgb(25,17,42) (EdgeBox's feather takes the box's edge to the site's ground); the same with LOOP's dusk and ring hidden, so it is the stage behind the head, not the arrival.
- Films: `arrival-1920.mp4`, `arrival-1280.mp4`, `closing-1920.mp4`, `closing-1280.mp4` with sheets and end frames; `move/in-1920-sheet.png`, `move/in-1280-sheet.png`; `phone-closing.png`.

## Hand-back 2: list 1 (00:16 IST)

- Landed: `71a57b7` (ART's tokens and Label; the council; stations in one size class; sparks, beads, the forecast's light; sunrise and dusk; the closing loop centred), `7b7d472` (`arrivalLights`), `35c73fd` (the closing page's lamps and floors in the look), and this lane file. Build and both type-checks pass.
- Perf (React work plus layout, 120 life frames at 1920x1080): production build of the dev page, the arrival median 1.5 ms, worst 3.7 ms; the closing page median 1.7 ms, worst 2.6 ms; 746 SVG nodes in the ring. (The dev build: 6 and 9.7 ms medians; React's dev mode.)
- Item 3, beat 6 step 1 with S4: the orbit and the ring read as one picture, tilted the same way (the ring's ry/rx 0.585, S4's orbit 0.573), nothing colliding (the year marks sit inside the orbit's near side). No tilt change. One small thing for S4: the ring's track is centred 0.044 r below `RING_STAGE.y` (22 of the box's 1000 units), so `ORBIT.cy = RING_STAGE.y + 0.044 * RING_STAGE.r` makes the two ellipses exactly concentric.
- Item 4, the carried lights: for S1 (through the lead), the three report lights are `REPORT_LIGHT.garbage`, `.traffic`, `.dark` (amber, violet, rose), left to right in the story's order; `arrivalLights(life)` gives their place, size and colour on the arrival's last frame in the ring's box, and the ring stops drawing them on beat 1's first frame. The carry needs S1 (or ENGINE) to draw them at that place at t 0 of beat 1 step 1 and take them to the three places (the food court, Gate 2, the parking road) as the phones' screens; ENGINE knows the arrival box in the scene's units.

## Hand-back 1 (23:58 IST)

- Landed: `d1aa3c1` (the closing page, the Ring's first drawing, the Arrival), `d94936c` (the ring in the look: no outlines,
  a rim on the track, bloom on the travelling light, the stations answer the light, the jar of beads, tonight's three
  reports waiting at Report on the arrival), `9e9a3cd` (the closing page's drawings in motion; the sun rising behind the
  loop), and the last commit (the phone's order: title, loop, steps; Report's label clear of the three waiting lights).
  Build and both type-checks pass.
- Hidden: nothing.
- Perf (dev build, `?chapter&capture` at 1920x1080, 120 life frames, React work plus layout): the arrival median 2.2 ms,
  worst 11.1 ms, 511 SVG nodes in the ring. To measure again on a production build after the freeze.
- The phone's list (390x844): the closing page stacks title, loop, steps, hook, name; no sideways scroll
  (`$OUT2/loop/phone-closing.png`).
- The closing page's words, as built (all from loop.json's `future` through `say(7, key)`): "Our plan for Indore"; 2026
  "Built and working", "One loop, running on simulated history."; 2027 "Ready for the next summit at BCC", "The city's own
  reports take the place of simulated ones. More of Indore on the map, more local businesses on board."; 2036 "Every ward,
  every night", "All of Indore on the loop. Other cities copy it."; "Indore showed India how to be clean." / "Now it can
  show India's cities how to listen."; "Indore Saathi"; "A city that listens, acts and learns."
- For the lead: `future.source`, `future.built` and `future.links` are no longer read by anything (FIGS may drop them).
