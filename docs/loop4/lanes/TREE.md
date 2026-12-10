# B16 TREE lane

Built from [docs/briefs/B16-loop-round-4.md](../../briefs/B16-loop-round-4.md), presses 4 and 5 (R72, R73, R74, R79, R81, "Five rules", "The word budget", "Pacing", "The infographic kit", appendices A and B), with [LANES.md](../LANES.md). Owns `web/src/components/story/loop/scenes/b4/` only. Port 5604. Frames and films in `$OUT4/tree/` (`OUT4=/Users/hrishikesh/code/indore-saathi/.claude/worktrees/loop4/out/loop-4`).

## What is there

- `b4/cues.ts`: the two cue sheets (`ONE`, `CLIMB`), written first. No time is typed: each cue starts when the pacing rule lets it (the last cue's end plus its read time), so a word changed in loop.json moves everything after it. The scenes read every time from here. `PACE` = `paceOf` of both: `[]`.
- `b4/tree.tsx`: round 3's tree kept as drawn (the layout, the elbows, the leaders, the faint tree), moved under the taller strip; levels 1 to 5 are 122 apart so each gauge's tick words and the next gauge never meet; the leaf level 78 below.
- `b4/one.tsx`, step `one-tree` (40.9 s): the faint tree draws; the strip lands (Tonight · BCC Food Court · bins · 18:00 to 21:00, and the three counts as report slips, earlier faint, tonight's bright: 0 + 1 = 1, 3 + 1 = 4, 1 + 1 = 2, with their numbers and short names); the five gauges land with their ticks ("more than 9" ...), one per check, level with its box, one scale 0 to 12. Then per check: the box lights, its count lights on the strip, tonight's value flies (Fly) from the strip to the gauge, the marker drops on its side of the tick and Yes or No lights, the branch lights to the next box; earlier gauges step back. The leaf fills, three faint copies of the tree gather behind it ("many trees, added"), and the answer flies from the leaf: "0.20 reports expected here tonight", "0.18 before the report" faint under it.
- `b4/climb.tsx`, step `climb` (32.4 s): press 4 steps back into the left third (its words fade, its drawing stays, dim); 0.20 flies into the sum and lands as 0.203 "reports expected"; × 2 "severity" with its origin (the seven departments' weights, two lines, Sanitation's lit, a line up to "severity"); × 1.2 "open here" with our one report slip under it; = 0.49 "priority"; the sum before the report, stepped back (0.180 × 2 × 1.0 = 0.36); the chief's list with "56 places × 7 departments × 6 time slots = 2,352 rows" once, the real rows 43 to 46 and 66 to 70 (FIGS's `climb.moves`), the 19 between folded; our bar grows 0.36 to 0.49; our row climbs (RankList, held, `first` 43), the rows between make way one each, the rank ticks 69 to 45.
- `b4/index.tsx`: the module (`one-tree`, `climb`), the backdrop. `models.tsx` is deleted.

## Calls (one line each)

- [D] The pacing rule decides the length, not the brief's targets: with the brief's words the floor is about 41 s and 32 s (the strip alone is 26 words, 8.7 s of read time; the five ticks 15 words, 5.4 s; each check 3.5 s). The lead chooses what to cut; see "For the lead".
- [D] The five gauges land at once with the tree (their ticks are the tree's thresholds, one landing) and light one at a time; per-check landings would add about 4 s.
- [D] Tonight's value sits at the gauge's left end (valueLabel '' and my own Words), not under the marker: under the marker (y + 62) it fell on the next gauge's tick words ("2" over "more than 2"). KIT request below.
- [D] Every word of the strip lands at once as its slips settle (the probe reads runs 150 ms apart as separate landings); the "·" in loop.json's `strip` is drawn as a thin rule, not read.
- [D] On press 5 the neighbours' rows and the six unlit department weights are `data-pace="off"`: context, read during the climb and the hold; our row, the header, the product and Sanitation's weight are read. Their cues are marked `off` in the sheet.
- [D] The sum's factors land at the cue sheet's times through a warp of the kit's even `step`, and inside each landing the value, the sign and the name settle in the same 100 ms (the probe read them as three landings 200 ms apart). The before sum lands whole in 100 ms.
- [D] Our row is drawn at 0.9 while it climbs, so all its words land together when it stops (the probe keys a run by its place; a slow glide makes each word settle on a different frame).
- [D] Press 5 keeps the climb on the end frame: a thin amber trail in the list's left margin from our row's old place (the 69 row) up to 45, with an arrowhead; no words (the rows' own ranks say 69 and 45).
- [D] Department names come from beat 1's `agent_<id>`; slots from words.ts `hoursOf`; "2,352" from fig('SUMMIT_RANK_OF') (B15's key, the same figure); counts and ranks are the files' integers.
- [D] Word budget: press 4's end frame has 38 words outside the gauge rows (cells); press 5's has 36 outside the list's rows and the severity row.

## Hand-back 1 (round 1)

Branch `worktree-agent-a31a8ad1675cca2a9`. paceOf: `[]` on both sheets. The lead's probe (`pace.mjs --steps 4.1,4.2` on 5604): 4.1 pass (9 landings, fastest gap 9100 ms needs 8700), 4.2 pass (8 landings, fastest gap 2100 ms needs 1800).

- End frames: `$OUT4/tree/b4s1-1920-end.png`, `b4s1-1280-end.png`, `b4s2-1920-end.png`, `b4s2-1280-end.png`. Films: `$OUT4/tree/b4s1-1920.mp4` (42.9 s with the hold), `b4s2-1920.mp4` (34.4 s). Sheets: `b4s1-1280-sheet-dense.png`, `b4s2-1280-sheet-dense.png`.
- Words: 0 under 18 px at 1280x720 and 1920x1080 on 4.1 and 4.2 (`capture.mjs words`). Overlap (`capture.mjs overlap`, every 500 ms, 1280x720): 0 at either end frame; mid-step only the flying value over the strip's words as it leaves (4.1) and the climbing row over the rows it passes, on its plate (4.2).

### For the lead

- Lengths: one-tree 40.9 s, climb 32.4 s at rate 1 (the brief's 20 and 10). Cheapest cuts, each in loop.json: the strip's `strip` to "Tonight · BCC Food Court · bins" (-0.9 s); the count names to four words ("This time, 7 days", "This time, 28 days", "Any hour, 7 days": -0.9 s); drop the before sum on press 5 (-3.5 s); drop the list's product line to "2,352 rows" (-3.0 s).
- Words: none missing; every label read is beat 4's (plus beat 1's department names).
- KIT: (1) Sum: land each factor's value, sign and name together, and take a time per factor (`ats`), so the warp can go; (2) Gauge: an option to write the value at the scale's left end (or anywhere but under the marker), so stacked gauges 122 apart do not collide.
