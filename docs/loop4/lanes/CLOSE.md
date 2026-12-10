# CLOSE (B16): press 8, "The loop closes"

Built from `docs/briefs/B16-loop-round-4.md` (press 8; R74, R78, R79, R81, C74, C78; the five rules, the word budget,
pacing, the infographic kit). Owns `loop/scenes/b6/closes/` and, for the closing lap only, `loop/ring/`.

## Round 1 (hand-back 11 Dec, 00:20 IST; last commit on `worktree-agent-a9b53a9bf6ac13097`)

Done:
- `b6/closes/cues.ts`: the cue sheet first (14 cues), `SHEET`, `PACE = paceOf(SHEET)`, the words `W` from loop.json beat 6
  (`crews_label`, `curve_head`, `curve_of`, `simulated`, `day`, `closed`) and `round4.curve`. **paceOf: []**.
  Check from the shell: `cd web && node src/components/story/loop/scenes/b6/closes/pace.dev.mjs`.
- `b6/closes/index.tsx` exports `part` (id `closes`, len 24,700 ms, figureAt 22,700, keys, `ring`), Scene with `t` from the
  step's start. In order:
  1. 0 to 4.0 s, BCC as forecast: round 3's 5.2 hold (b1's `Bcc`, FRAME.hold), the crews at work (sanitation, traffic,
     the electrician on his ladder, a second volunteer at the crowd), "Crews simulated". Three ticks land where the fixes
     happen, one at a time: the bins emptied (ours, first), the jam at Gate 2 moving, the light back on.
  2. 4.1 s: the street steps back (night over it, BCC still there), the loop grows large (`ring.large`), the ticks become
     their report slips (KIT's `Slip`, ticked, in press 1's department colours).
  3. 5.3 to 8.2 s: the three slips travel to the chief at the loop's centre, one after another (0.9 s each).
  4. 8.3 s: the chief passes them on; they land as three new rows on a small history table beside the History stop
     (two earlier rows from press 3's samples, quiet, and the folded thin lines above; no figure typed: C74).
  5. 9.4 s: beside the Models stop, "More history, better forecasts", "trouble spots named, of 560", "Simulated", the five
     days; 15.3 s the five bars rise left to right in proportion; 16.7 s the counts 23, 161, 196, 214, 222 (round4.curve).
  6. 18.2 s: one lap of the light, 0.8 s a leg, Report → Signals → History → Models → Forecast → home to Report, each stop
     lighting as the light reaches it (`ring.react.pops`); Report lights again as it comes home; 22.3 s "The loop, closed."
- Ring change (`loop/ring/`, only the closing lap): `geom.ts` adds `LAP_REST` (200), `LAP_TRAVEL` (600), `lapDeg(hits)`;
  `index.tsx`: when a step passes `hits` (ring.react with pops), the travelling light goes where the hits say (rests at
  Report before the lap, one lap, home), and Report pops again when the light comes home. Nothing else reads `hits` now
  (round 3's 6.1 was the only user), so no other screen changes.
- End frames: `$OUT4/close/b6s1-1920-end.png`, `$OUT4/close/b6s1-1280-end.png`; film `$OUT4/close/b6s1-1920.mp4`
  (26.8 s with the hold). Working sheets in `$OUT4/close/wip/`.
- Checks on the end frame and the step (dev page on 5607): `scripts/loop/pace.mjs --steps 6.1` pass (4 landings, fastest
  gap 7.2 s against 6.9 s needed); `capture.mjs words` 0 words under 18 px at 1280x720 and 1920x1080 (smallest 19 px, the
  footer); `capture.mjs overlap` 0 findings at both sizes; `npm run build` clean.
- The street: each crew acts on its own cue (the sanitation crew empties the bin from 0.8 s, the policeman lifts his arm
  and the jam moves from 1.9 s, the electrician relights the lamp from 3.0 s); each tick lands on its fix, a short warm
  glow as it lands, the earlier ticks a step quieter (rule 1: the newest brightest). After the step back each tick stays
  on the dimmed street until it lifts off as its slip, one after another.

Calls (one line each):
- The loop grows right after the street (4.1 s), not last: the brief's item 2 sends the slips "to the chief at the loop's
  centre", so the loop must stand there; its stop names then label the two panels (no extra words). Item 5 is the lap.
- The history table sits beside the History stop (right), the curve beside the Models stop (left), so each reads with its
  stop's name; "beside the table" became "the other side of the loop".
- The ring's growth cue carries no words on the sheet: the stop names are the Ring's own (not the scene's SVG), known since
  the arrival; the probe does not read them, and the slips' travel gives them 4 s anyway.
- The table's rows are the reports' own sample words (data-pace="off"): press 1's hold labels ("Bins overflowing", "Jam at
  Gate 2", "Dark road") on the new rows, press 3's samples' opening words on the two earlier rows.
- Day labels on two lines ("Day" over the number) so five fit under their bars; the words are the brief's "Day 1" … "Day 90".
- Bars scale to the largest count (222 is the full height), zero-based, so each is in proportion.
- Length 24.7 s against the 20 s target: the read times of the curve's 25 words (header, of 560, Simulated, five days,
  five counts) are 9.3 s on their own. Cuts the lead could take: "Day" once as an axis word (-1.2 s), a 3.2 s lap (-0.8 s).

Open:
- Words: none missing (all from beat 6's labels; the row words are the sample words).
- Kit: none needed.
