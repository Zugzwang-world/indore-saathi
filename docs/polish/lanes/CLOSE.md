# CLOSE (B18): "The loop closes" (R98), beat 6's first screen

Built from `docs/briefs/B18-final-polish.md` ("The loop closes", the six rules, the reads, U2, U3, appendices A to C).
Owns `loop/scenes/b6/closes/` and, for this screen only, `loop/ring/`. Port 5708; frames under `$OUT5/close/`.

## Round 1 (done 23:20 IST, branch `worktree-agent-ab3bc5daaa38f685a`)

The screen is one `Part` (`b6/closes/index.tsx`), six blocks, times from `b6/closes/cues.ts` (the cue sheet, written first):

| Block | End (ms from the screen's start) | What lands |
| --- | --- | --- |
| `loop-report` | 1,150 | the ring draws itself in the centre (600 ms); Report lights; its card lands (19:10, the report's own words, "Sample report") |
| `loop-signals` | 2,100 | a light runs Report → Signals and lights the arc; Signals lights; its card (Where, When, What: names plain, values amber) |
| `loop-history` | 3,050 | → History; its card ("Fixed tonight", three ticked rows, "Sample reports") |
| `loop-models` | 4,000 | → Models; its card (tree 0 small, tonight's path lit; 0.203 beside it, "reports expected tonight") |
| `loop-forecast` | 4,950 | → Forecast; its card (the top three and ours from `round5.recap.forecast`, bars on one scale, red where `centre`) |
| `loop-closed` | 7,450 | one lap of the light, 400 ms a leg, each station answering, the return arc lit; "The loop, closed." in the middle |

Checks (dev page 5708): `pace.mjs --steps 6.1..6.6` pass (each block ends 0 to 50 ms after its last motion; motion 0.9 to
2.5 s); `check.mjs` b6-s1..s6: numbers all from the data, no banned word; `check.mjs --words`: all six within budget;
`npm run build` clean. Frames: `$OUT5/close/r1/b6s{1..6}-{1920,1280}-end.png`.

Gone (U2): the bars 23 to 222 "of 560", "More history, better forecasts", "trouble spots named ahead", the street behind,
the cast in the middle, the opening where slips fly into and out of the loop.

## Round 2 (the lead's list of 23:27), done 23:40 IST

- 1. Forecast rows each carry their department (`round5.rows[i].dept`) on a second line under the place, plain; the place
  stays bold. Ours (Sanitation at the food court) is amber on both lines, as the list screen writes ours, with "food court"
  after its bar on the department's line (C114's part, one line).
- 2. One grid: five cards of one size, 510 x 340 units; each side column two cards with a 35-unit gap, the same 35 between
  the Report card and the side cards; the ring moved down (centre y 580) to sit between the columns. Every word on the
  screen is 30 units or more (PT.min); the report's words and the History rows are a size up.
- 3. The Forecast bars are thin lines (12 units) after the department word, on one scale from one origin, a faint track
  showing the scale's full length; red for the centre's rows (C112), light cream for the others. The track is cut away
  behind ours's "food court".
- 4. The only grey (quiet) labels are "Sample report" (Report card) and "Sample reports" (History card), both 30 units.
  "food court" is no longer quiet.
- [D] Leaders meet a card's edge level with the station where they can, else clamped clear of its rounded corners (Signals
  and Forecast now meet their cards a little above the station's level).
- [D] The cards are opaque (their face is the surface colour over the night), so the knockout behind "food court" matches.
- Fixed: the current card's amber edge did not draw (an rgba colour fed to mixLab); it is now an amber edge laid over the
  card's own, so the station on stage has its card edged in amber, as its heading.
- Checks (23:50): pace.mjs 6.1 to 6.6 pass; check.mjs b6-s1..s6: numbers from the data, no banned word; check.mjs
  --words: within budget on all six (the Forecast block lands 2, and 16 in table rows).

Checks: pace.mjs 6.1 to 6.6 pass (unchanged timings, 7.5 s of motion); check.mjs and check.mjs --words on b6-s1..s6 (see
the hand-back); build clean. Frames: `$OUT5/close/r2/b6s{1..6}-{1920,1280}-end.png`.

## Round 3 (the lead's list of 23:45), done 23:50 IST

- 1. Ours's part sits with its place: the second line reads "Sanitation · food court" (C114), and every row's bar starts at
  one x after the widest second line, so the four bars line up on one scale (shorter bars: about 150 units at full).
- 2. The direction: one filled arrowhead between each pair of stations (34 units long, amber, a thin dark edge), drawn
  with the ring, so Report → Signals → History → Models → Forecast → Report reads at a glance.
- 3. The stations: the circles a little larger (radius 46, was 40; the ring's own size kept), each picture about 1.6 times
  as large and clipped to its circle (scale 0.54 to 0.62, set per picture so none is cut).
- 4. "Fixed tonight" and its three rows stay.

Checks (23:54): pace.mjs 6.1 to 6.6 pass; check.mjs b6-s1..s6 numbers from the data, no banned word; --words within budget on all six (Forecast lands 2, and 18 in table rows); build clean. Frames: `$OUT5/close/r3/b6s{1..6}-{1920,1280}-end.png`.

## Calls

- [D] The ring is drawn in the scene (flat, centred, five stations 72 degrees apart, Report at the top, clockwise), not the
  engine's large Ring: that one draws the chief and his agents in the middle and its own stop names, and its tilt makes the
  stops uneven. The stations are the loop's own five pictures (`ring/stations.tsx`), held still (`l` 0).
- [D] One loop in the frame: the floating Ring (the thumbnail by the title) hides on this screen through its `quiet`. The
  part sets `ring: { large: false, quiet: { at: 0, dur: 300, k: 1 } }`; `ring/index.tsx` hides the Ring above a quiet of
  0.6 (gone at 1). No other screen sets a quiet, so nothing changes elsewhere; on the economics screen the store eases the
  quiet back out over 400 ms and the thumbnail fades back in (checked on 6.7's end frame). The lead may swap this for an
  engine flag.
- [D] The arcs light as the report comes round (one a block), and the lap lights the last one, Forecast → Report: the loop
  closes visibly. The current card has an amber edge and heading; the card before steps back to cream, at full reading
  strength (the end frame shows all five equal).
- [D] Forecast rows: the place's name over a bar on one full-width scale (a faint track behind every bar, so ours reads as
  low, not missing); no priority figures, to stay at 14 words; ours's part ("food court") on a second line (C114). The
  Event ops row at the centre has no part, as the files hold it.
- [D] Models: the tree is drawn here from `figs.tree.nodes` (a tidy layout, dots and lines, no numbers on it), its path from
  `round5.tree.path`; 0.203 stands beside the tree, never at the leaf (C109).
- [D] Signals: values amber, names plain (as R91 asks of the signals screen). "BCC Food Court" as `recap.signals.where`
  holds it (C114: elsewhere it stays).
- [D] No ambient life on this screen: the scene's only clock is `t`, so nothing moves between presses.
- Advisor (cue sheet, 23:02): it confirmed the timings, pushed the thumbnail hide through `quiet` (honoured on the thumbnail,
  held across blocks, eased as a picture of t) rather than `react.hits`, reuse of `STATIONS`, sizing from the Forecast row
  and the report's sentence first, and no digits in `cues.ts`'s notes. All taken.

## Open

- The Forecast rows are tight (8 units between bars); at 1280x720 they read but are close.
- Words: none needed; every word is in loop.json (stops, beat 2's `sample`, `where`, `when`, `what`; beat 1's `sample`;
  beat 6's `fixed_head`, `closed`; beat 4's `expected_here`). Figures: `round5.recap`, `round5.rows`, `round5.tree.path`.
- For the lead: whether the Forecast card should show the four priorities (0.49 on ours ties it to the list screen); with
  them the block lands about 18 words.
