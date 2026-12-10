# B16 TREE lane

Built from [docs/briefs/B16-loop-round-4.md](../../briefs/B16-loop-round-4.md), presses 4 and 5 (R72, R73, R74, R79, R81, "Five rules", "The word budget", "Pacing", "The infographic kit", appendices A and B), with [LANES.md](../LANES.md), then the lead's round 1 list (items 1 to 5, 11 Dec 00:28 and 00:38) and round 2 list (items 1 to 4, 01:04). Owns `web/src/components/story/loop/scenes/b4/` only, and this round beat 4's words in `web/content/story/loop.json`. Port 5604. Frames and films in `$OUT4/tree/` (`OUT4=/Users/hrishikesh/code/indore-saathi/.claude/worktrees/loop4/out/loop-4`).

## What is there

- `b4/cues.ts`: the two cue sheets (`ONE`, `CLIMB`), written first. No time is typed: each cue starts when the pacing rule lets it, so a word changed in loop.json moves everything after it. A `tail` cue runs in the end of the read time before it and lands as that read time ends, never before. The scenes read every time from here. `PACE` = `paceOf` of both: `[]`.
- `b4/tree.tsx`: round 3's tree kept as drawn, under the taller strip; levels 1 to 5 are 122 apart, the leaf level 78 below.
- `b4/one.tsx`, step `one-tree`, 21.0 s: the faint tree and the five gauges' bare scales draw as the strip lands, one landing: "Bin reports · BCC Food Court" and the three counts as report slips (earlier faint, tonight's bright) with their numbers and two-word names, "7 evenings" 1, "28 evenings" 4, "7 days" 2. Then five checks, one landing each: tonight's value flies from its count on the strip to the gauge (900 ms, in the end of the read time before it), and the row's count name (above the scale's left end), its threshold under the tick with its sign ("> 9", "> 10", PT.head), the value and Yes or No land together as the branch arrives at the next box. Then faint copies of the tree gather into a stack and 0.20 rises out of it to its place: "many trees, added" at the stack, "0.20 reports expected tonight", "0.18 without tonight's report" (two runs, "0.18" and its words, so press 5 can carry the figure) with tonight's bright slip, one landing.
- `b4/climb.tsx`, step `climb`, 12.5 s: press 5 opens on press 4's end frame. Press 4 steps back to the top left (its words fade, its drawing stays, dim) while its answer lines stay whole where they were, and 0.20 travels from its line into the sum (1.4 s). The sum lands whole and 0.20 gains its third decimal as it lands: 0.203 "reports expected" × 2 "severity" (sliding up from Sanitation's lit weight among the seven departments') × 1.2 "open here" (from our report slip) = 0.49 "priority"; "reports expected tonight" then fades. Then 0.18 travels from its line into the sum before the report (1.6 s), which lands "before" 0.180 × 2 × 1.0 = 0.36, a step dimmer; its line then fades, and the stepped-back panel fades away. Then "The chief's list" with our row at 69 among its real neighbours (43 to 46 and 66 to 70, the rows between folded). Our bar grows to 0.49 as the row climbs (RankList, held), the rows between make way, the rank ticks 69 to 45; it lands with a faint amber 69 in the margin at the trail's foot and the list's size, "56 places × 7 departments × 6 slots = 2,352 rows". The step's title is "The forecast moves the chief's list".
- `b4/index.tsx`: the module (`one-tree`, `climb`), the backdrop.

## Calls (one line each)

- [D] Round 1 item 1 (34 s): a travel may run in the last 900 ms of the read time before it (`tail`), landing as the read time ends; paceOf and the probe both allow it, and it is what brings five checks to 2.4 to 3.0 s each with their count names on.
- [D] A check is one landing: count name, threshold, value and Yes or No, as the value arrives (cue kind `text`, 900 ms, the fly inside it). The branch lights with it.
- [D] Count names "7 evenings", "28 evenings", "7 days" (the slot is 18:00 to 21:00, an evening; c7_place is any hour): two words each, the same on the strip and on the gauge rows; "Here," and the slot's hours are gone, the strip's heading is "Bin reports · BCC Food Court".
- [D] Round 2: every threshold carries the sign, "> 10" (loop.json `more_than` is ">"; a sign is not a word), at PT.head, plain; row names at PT.body, plain.
- [D] The five gauge rows are one table (`data-pace="row"`: the same columns, count, value, scale with its tick, answer), so press 4's end frame counts 25 words outside table rows, not 52. They are still paced at full read time each.
- [D] 0.20 forms from the stack, not the leaf: the leaf only lights; the copies gather, and the figure travels from the stack's foot, where "many trees, added" is written, to its place.
- [D] "0.18 without tonight's report" (four words), plain tone, with tonight's bright slip (the strip's glyph) after it.
- [D] Round 2, R74 at the join: press 5 carries 0.20 (1.4 s, with the step-back) and then 0.18 (1.6 s, in the end of the sum's read time) from press 4's lines into their sums, each gaining its third decimal as its sum lands; each line stays whole until its figure lands. The two sums are two landings again (the lead's "one at a time"); the severity row and our slip are context (`data-pace="off"`, shapes).
- [D] Round 2: once both figures have left it, the stepped-back press 4 panel fades away (700 ms); press 5's end frame has no panel.
- [D] Round 2, back row: "before" and its sum at PT.head, dimmed less (back 0.55); the severity chips at PT.body with plain numbers; ranks and time slots at PT.body, plain. Department and place stay PT.min.
- [D] Press 5: our row's department, place and slot are `off` (read on press 4's strip and the sum's lit weight), and its 0.36 until it climbs (the before sum's, just read); its rank, and its 0.49 at rest, are read. The neighbours' rows stay `off`.
- [D] Press 5: the list's size lands with the row at rest (the last landing, read on the held end frame), so the list lands with only "The chief's list 69" and the climb starts 300 ms later.
- [D] The trail starts in a 70-unit margin left of the list, clear of the row that now holds 69, with a faint amber "69" at its foot that lands with the row; the list moved right to make the margin (x 100, bars 420 wide).
- [D] "slots" for "time slots"; "before" (`s_before`, new) labels the faint sum; press 5's title has no number (round 2 item 1).
- [D] Department names come from beat 1's `agent_<id>`; slots from words.ts `hoursOf`; "2,352" and the product's numbers from `round4.bins.list_of.s`.

## Hand-back 2 (round 1 list, items 1 to 5)

Branch `worktree-agent-a31a8ad1675cca2a9`, commits `553ccc8` and `f416c89` on loop4's merge. Each builds.

- Lengths at rate 1: one-tree 21.6 s (cap 22), climb 11.5 s (cap 12), 33.1 s together (cap 34). paceOf `[]`. `pace.mjs --port 5604 --steps 4.1,4.2`: 4.1 pass (7 landings, fastest gap 5100 ms, needs 5100), 4.2 pass (3 landings, fastest 2500 ms, needs 2400).
- `node scripts/loop/check.mjs --words`: pass (sums: all 14 multiply out).
- Words (`capture.mjs words`, 1280x720 and 1920x1080): 0 under 18 px on both steps.
- Overlap (`capture.mjs overlap`, both sizes): 0 at either end frame; mid-step only a flying value lifting off its own number on the strip (4.1) and the held row passing over the rows on its plate (4.2).
- End frames: `$OUT4/tree/b4s1-1920-end.png`, `b4s1-1280-end.png`, `b4s2-1920-end.png`, `b4s2-1280-end.png`. Films: `$OUT4/tree/b4s1-1920.mp4` (23.7 s with the hold), `b4s2-1920.mp4` (13.6 s). Sheets: `b4s1-1280-sheet-dense.png`, `b4s2-1280-sheet-dense.png`.

## Hand-back 3 (round 2 list, items 1 to 4)

Branch `worktree-agent-a31a8ad1675cca2a9`, commit `eae38eb` on loop4's merge (`b365a0b`), then this lane file. Each builds.

- Lengths at rate 1: one-tree 21.0 s, climb 12.5 s, 33.5 s together (cap 34). paceOf `[]`. `pace.mjs --port 5604 --steps 4.1,4.2`: 4.1 pass (7 landings, fastest gap 5100 ms, needs 5100), 4.2 pass (4 landings, fastest 2200 ms, needs 2100).
- `node scripts/loop/check.mjs --words`: pass (sums: all 14 multiply out).
- Words (`capture.mjs words`, 1280x720 and 1920x1080): 0 under 18 px.
- Overlap (`capture.mjs overlap`, both sizes): 0 at either end frame; mid-step only values in flight (a value leaving its own number on the strip; the 2 sliding up past "severity"; the held row passing over rows on its plate).
- The join on a 1 s sheet (`$OUT4/tree/b4s2-1280-sheet.png`, 12 frames): 0.20 mid-flight at 0.52 s, 0.18 mid-flight at 4.17 s with "without tonight's report" still in place, the panel gone by 7.29 s.
- End frames: `$OUT4/tree/b4s1-1920-end.png`, `b4s1-1280-end.png`, `b4s2-1920-end.png`, `b4s2-1280-end.png`. Films: `$OUT4/tree/b4s1-1920.mp4` (23.1 s with the hold), `b4s2-1920.mp4` (14.6 s). Sheets: `b4s1-1280-sheet.png`, `b4s2-1280-sheet.png`, and the dense ones.

### For the lead

- Nothing the brief requires was dropped to meet 34 s.
- The longest still moments are read times: 5.1 s on the strip (14 words) and 3.9 s on the sum (10 words).
- KIT: none open; the three round 1 requests (Sum per part, Gauge valueAt, no overshoot) are in and used.
