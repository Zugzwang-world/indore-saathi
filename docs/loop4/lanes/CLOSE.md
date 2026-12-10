# CLOSE (B16): press 8, "The loop closes"

Built from `docs/briefs/B16-loop-round-4.md` (press 8; R74, R78, R79, R81, C74, C78; the five rules, the word budget,
pacing, the infographic kit). Owns `loop/scenes/b6/closes/` and, for the closing lap only, `loop/ring/`.

## Round 5, gate Q7 the frame budget (the lead, 01:55), done by 02:20 IST

- Measured on the dev page's production build at 1920x1080 (`capture.mjs perf --beat 6 --step 1`), machine load 45 to 100
  from outside the run. Before: work median 20.7 ms, p95 95.6, worst 513.8.
- What was heavy: the street (BCC, 1,890 of the step's 1,970 SVG nodes) re-rendered on every frame for all 18.3 s, and in
  the step back (2.3 to 2.9 s) the night rect's fade over the whole view made the browser re-raster the whole street at
  every frame (30 to 60 ms of non-React work a frame). The kit's switches (lights, glow, filters, blend) moved nothing
  beyond the noise; hiding the street took the step back to about 13 ms.
- Cut 1: the street is one memoized element; from T.ring's end (2.9 s) it gets the end's props (t LEN, life LEN, or 0
  under reduced motion) and is never rendered again. Its acts are done by then, its idle sways are sub-pixel under the
  86% night, so nothing is seen to stop, and a still at the end is the same as before.
- Cut 2: the night and its vignette are one HTML div in a foreignObject with `will-change: opacity` (one CSS radial
  gradient, 0.86 inside, 0.93 at the edge, as the two SVG layers made it), so the fade is the compositor's.
- After (three runs): work median 7.7, 7.9, 9.3 ms; p95 23, 22.7, 12.9; worst 81.9, 101.2, 36.2. The median is inside
  with margin; the worst is not yet: the remaining worst frames are all in the street's own act (0 to 2.9 s): the lamp
  coming on (2.0 to 2.2 s, a large area re-rastered) and React spikes of 15 to 47 ms at 2.73 to 2.85 s (likely GC
  under the load; the step back frames are 15 to 25 ms otherwise). From 3 s to the end every half second's worst is
  under 23 ms.
- End frame at 1920 against round 4's: 0.04% of pixels differ by more than 8 levels (antialiasing); same picture. 6.1
  18.3 s, probe pass; words pass; the site build passes.

## Round 4 (the lead, 01:34), done by 01:45 IST

Still **18.3 s**. paceOf: [] ; `pace.mjs --steps 6.1` pass (3 landings, fastest gap 3.9 s against 3.9 s); words 0 under
18 px and overlap 0 at 1280x720 and 1920x1080; `check.mjs --words` pass; build clean. Frames and film re-taken in
`$OUT4/close/`.
- 1. "of 560" is PT.head, weight head, full foreground (plain tone is C.fg), beside 222 at `est()`'s width of "222" plus
  12; the chart is a little narrower and lower (pitch 72, width 44, height 160) so it stays clear of the ring's track.
- 2. "Sample reports" is PT.body (a size up), plain tone, pace-off, under the rows.

## Round 3 list (the lead, 01:20), done by 01:35 IST

Still **18.3 s**. paceOf: [] ; `pace.mjs --steps 6.1` pass (3 landings, fastest gap 3.9 s against 3.9 s); words 0 under
18 px; overlap 0 at both sizes; `check.mjs --words` pass; build clean. Frames and film re-taken in `$OUT4/close/`
(`b6s1-1920-end.png`, `b6s1-1280-end.png`, `b6s1-1920.mp4`, 20.3 s).
- 1. "of 560" now stands beside the brightest bar's count: "222 of 560" (it lands with the counts). The heading is
  "trouble spots named ahead" (press 9's `tile_named`) and, on its second line, only "Simulated" (pace-off). The chart is
  narrower (bar pitch 76, width 46, height 180) so "of 560" clears the ring's track; the Forecast stop is untouched.
  The claim is now 10 words (3.9 s) and the counts' landing 15 (5.4 s): the feed and counts start 0.6 s earlier, the lap
  and the close stay where they were.
- 2. "Fixed tonight" is the head (PT.head); "Sample reports" is a tag under the three rows, right-aligned, PT.min, plain
  tone (bright enough at 640x360), pace-off, shown whenever the rows show.
- 3. The faint lines above "Fixed tonight" are gone (they read as an empty table).
- 4. "days of history" and the heading's small line are one size up (PT.body and PT.head).

## Round 2 list (the lead, 01:02), done by 01:12 IST

Press 8 is **18.3 s** (the lead's 0.3 s for one word). paceOf: [] ; `pace.mjs --steps 6.1` pass (3 landings, fastest gap
4.5 s against 4.5 s); `capture.mjs words` 0 under 18 px; `capture.mjs overlap` 0 at both sizes; `check.mjs --words` pass;
build clean. Frames and film re-taken: `$OUT4/close/b6s1-1920-end.png`, `b6s1-1280-end.png`, `b6s1-1920.mp4` (20.3 s).
- 1. "Simulated" now sits on the chart's heading line, right after "of 560": "of 560 · Simulated" (pace-off, PT.body,
  weight head, readable at 640x360). Nothing under the bars but the days and "days of history".
- 2. The heading's second part takes the heading's tone and a size up (PT.body, plain, weight body).
- 3. One name: line 1 reads press 9's own key `tile_named` ("trouble spots named ahead"); `curve_of` is now
  "of {{MODEL_DAY90_HITS_M}}" (line 2). As one key of six words it failed `check.mjs --words` (labels five at most); two
  lines, two keys, each within the budget. On one line it would reach the Forecast stop.
- The claim's landing is 12 words (4.5 s); the feed, counts, lap and close each start 0.3 s later.
- Gate Q5 (the lead, 01:12): press 1's "Sample reports" (beat 1's `sample` key, the same words) stands right of
  "Fixed tonight" on the head's line whenever the three reports' words show (from the pass's landing to the end);
  pace-off, PT.min, readable at 640x360. pace.mjs, words, overlap and check.mjs --words unchanged (pass).

## Round 1 list (the lead, 00:28 to 00:40), done by 01:00 IST on `worktree-agent-a9b53a9bf6ac13097`

Press 8 is **18.0 s** at rate 1 (was 24.7 s). `paceOf(SHEET)`: **[]** (`cd web && node
src/components/story/loop/scenes/b6/closes/pace.dev.mjs`). `node scripts/loop/pace.mjs --port 5607 --steps 6.1`: pass, 3
landings, fastest gap 4.2 s against 4.2 s needed. `capture.mjs words`: 0 under 18 px at 1280x720 and 1920x1080.
`capture.mjs overlap`: 0 findings at both. `node scripts/loop/check.mjs --words`: pass. `npm run build`: clean.

The step, in order (times from `b6/closes/cues.ts`):
- 0 to 2.3 s, BCC as forecast. Three ticks land one at a time where the fixes happen: bins emptied (0.8 s), Gate 2's jam
  rolling (1.55 s, over the cars, below where the loop will stand), the lamp back on (2.3 s). "Crews simulated" is
  carried from press 7's end frame (same words, place and size; quiet, pace-off), over a soft dark so it reads over the cars.
- 2.3 s: the street steps back, the loop grows large (0.6 s).
- 2.9 to 5.6 s: each tick lifts off as its ticked slip and travels to the chief, one after another (0.9 s each).
- 5.6 s: the chief passes them on (0.9 s) into three new rows under "Fixed tonight" beside the History stop; the folded
  thin lines above are the earlier history.
- 6.75 s: one landing, "Fixed tonight" with the claim beside the Models stop: "More history, better forecasts", "spots
  named ahead, of 560" (11 words, 4.2 s).
- 9.65 s, the feed: a light runs History to Models just under the ring's track, the Models stop glows, and the five bars
  rise out of it one at a time, left to right, each count and day riding half-bright on its bar.
- 10.95 s: as the last bar lands, the counts, the days and "days of history" brighten together (13 words, 4.8 s);
  "Simulated" stands under the axis's right end (the honest label, pace-off, readable at 640x360).
- 12.55 s: one lap of the light, 3.2 s (0.64 s a leg), each stop lighting as reached; 15.75 s home: "The loop, closed."
  2 s rest; 18.0 s.

Words changed in loop.json (beat 6, keys only press 8 reads): `curve_of` "spots named ahead, of {{MODEL_DAY90_HITS_M}}";
new `days_axis` "days of history"; new `fixed_head` "Fixed tonight". `day` is now unused by press 8.

Ring change (`loop/ring/`): `geom.ts` LAP_REST 140, LAP_TRAVEL 500 (a 640 ms leg, the 3.2 s lap); `lapDeg(hits)`;
`index.tsx` in hits mode the light follows the pops and Report pops again when the light comes home. Only press 8 passes
pops now.

Frames and film: `$OUT4/close/b6s1-1920-end.png`, `$OUT4/close/b6s1-1280-end.png`, `$OUT4/close/b6s1-1920.mp4` (20 s with
the 2 s hold). `capture.mjs mp4 --beat 6 --step 1` runs cleanly on 5607 (exit 0, no errors, three runs). The one failure
I saw (00:10) came when a scene file changed mid-capture (Vite reloads the page under the capture).

Calls (one line each):
- Item 4 as accepted by the lead (00:38): the bars rise one at a time inside one move; their counts ride half-bright and
  brighten together as one landing. Rows at the row floor would have cost 4.5 s over the budget.
- "Simulated" is pace-off, as press 7's "Crews simulated": an honest label, not timed, kept readable.
- Press 3's two sample rows are full sentences (9 and 12 words) and cannot fit the table whole, so they are dropped; the
  folded thin lines stay as the earlier history, with no words.
- The feed's light is drawn in the scene just under the ring's track (the Ring is drawn over the scene; on the track it
  would be hidden), from the stops as `ringStopOnStage` reports them.
- The Gate 2 tick sits over the jam's cars (low on the road), so it is below the loop when it grows (lead's fix).
- The ring grows in 0.6 s and the three street acts take 0.8, 0.75 and 0.75 s, to pay for "Fixed tonight" and "days of
  history" within 18 s.
- Slip colours follow press 1's mapping (garbage: sanitation, traffic: traffic, dark road: women's safety).

Open: none known. Word requests: none (the three words are in loop.json). Kit requests: none.

## Round 1 first draft (00:20), superseded

24.7 s; "Crews simulated" bottom left; press 3's rows clipped with "…"; "Day N" under each bar; the five counts written
fully formed after the bars; a 4 s lap.
