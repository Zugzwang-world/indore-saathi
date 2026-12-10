# B16 TREE lane

Built from [docs/briefs/B16-loop-round-4.md](../../briefs/B16-loop-round-4.md), presses 4 and 5 (R72, R73, R74, R79, R81, "Five rules", "The word budget", "Pacing", "The infographic kit", appendices A and B), with [LANES.md](../LANES.md), then the lead's round 1 list (items 1 to 5, 11 Dec 00:28 and 00:38) and round 2 list (items 1 to 4, 01:04). Owns `web/src/components/story/loop/scenes/b4/` only, and this round beat 4's words in `web/content/story/loop.json`. Port 5604. Frames and films in `$OUT4/tree/` (`OUT4=/Users/hrishikesh/code/indore-saathi/.claude/worktrees/loop4/out/loop-4`).

## What is there

- `b4/cues.ts`: the two cue sheets (`ONE`, `CLIMB`), written first. No time is typed: each cue starts when the pacing rule lets it, so a word changed in loop.json moves everything after it. A `tail` cue runs in the end of the read time before it and lands as that read time ends, never before. The scenes read every time from here. `PACE` = `paceOf` of both: `[]`.
- `b4/tree.tsx`: round 3's tree kept as drawn, under the taller strip; levels 1 to 5 are 122 apart, the leaf level 78 below.
- `b4/one.tsx`, step `one-tree`, 22.8 s: the faint tree and the five gauges' bare scales draw as the strip lands, one landing: "Bins · BCC Food Court" and the three counts as report slips (earlier faint, tonight's bright) with their numbers and two-word names, "7 evenings" 1, "28 evenings" 4, "7 days" 2. Then five checks, one landing each: the box lights, its threshold ("> 9", PT.big) travels from the box to its tick on the track, then tonight's value flies from its count on the strip to the gauge, and the row's count name (above the scale's left end), the threshold, the value and Yes or No land together as the branch arrives at the next box. Then faint copies of the tree gather into a stack, "many trees, added" under it, and 0.20 rises from beside those words to its place: "0.20 reports expected tonight", one landing. Then tonight's report is taken out (the strip's bright slips dim) and 0.18 rises from the same place: "0.18 without tonight's report" (two runs, so press 5 can carry the figure) with tonight's bright slip, one landing; the slips come back.
- `b4/climb.tsx`, step `climb`, 12.2 s: press 5 opens on press 4's end frame. Press 4 steps back to the top left (its words fade, its drawing stays, dim) while its answer lines stay whole where they were, and 0.20 travels from its line into the sum (0.9 s). The sum lands whole and 0.20 gains its third decimal as it lands: 0.203 "reports expected" × 2 "severity" (sliding up from Sanitation's lit weight among the seven departments') × 1.2 "open here" (from our report slip) = 0.49 "priority"; "reports expected tonight" then fades. Then 0.18 travels from its line into the sum before the report (1.6 s), which lands "before" 0.180 × 2 × 1.0 = 0.36, a step dimmer; its line then fades, and the stepped-back panel fades away. Then "The chief's list" with our row at 69 among its real neighbours (43 to 46 and 66 to 70, the rows between folded). Our bar grows to 0.49 as the row climbs (RankList, held), the rows between make way, the rank ticks 69 to 45; it lands with a faint amber 69 in the margin at the trail's foot and the list's size, "56 places × 7 departments × 6 slots = 2,352 rows". The step's title is "The forecast moves the chief's list".
- `b4/index.tsx`: the module (`one-tree`, `climb`), the backdrop.

## Calls (one line each)

- [D] Round 1 item 1 (34 s): a travel may run in the last 900 ms of the read time before it (`tail`), landing as the read time ends; paceOf and the probe both allow it, and it is what brings five checks to 2.4 to 3.0 s each with their count names on.
- [D] A check is one landing: count name, threshold, value and Yes or No, as the value arrives (cue kind `text`, 900 ms, the fly inside it). The branch lights with it.
- [D] Count names "7 evenings", "28 evenings", "7 days" (the slot is 18:00 to 21:00, an evening; c7_place is any hour): two words each, the same on the strip and on the gauge rows; "Here," and the slot's hours are gone, the strip's heading was "Bin reports · BCC Food Court" (round 3: "Bins · BCC Food Court").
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

- [D] Round 3 item 4: each threshold is born in its box. Box i lights (the root 400 ms before the first check, the others as the branch above arrives), its "> N" travels 900 ms from the box to its tick on the track, the tick lights amber, a 200 ms breath, then tonight's value flies 900 ms from the strip; the check lands as the value arrives (cue 2.0 s, `CHECK` in cues.ts). The waiting "> N" is `data-pace="off"` until 100 ms before the check lands, so it is read with its check, not as a landing of its own. No new words.
- [D] Round 3 items 2 and 3: 0.20 and 0.18 both rise from just right of "many trees, added", under the tree's last level, and travel along the bottom to their places; the leaf's leader to the answer is gone, the leaf only lights. "many trees, added" is written as the stack settles and is read with 0.20 (`off` until then). 0.18 is its own landing (`without`, 0.9 s, after 0.20's read time): the strip's bright slips dim under a veil in the strip's colour, 0.18 travels, and the slips come back 0.9 s after it lands.
- [D] Round 3 item 1: press 5 carries 0.20 in 0.9 s (was 1.4; the step-back still takes 1.4 s, a shape), and "before" waits 200 ms past the sum's read time (`hold: 200`), so the probe's early-by-100 ms "before" now clears 3900 by 100. Press 4 22.8 s + press 5 12.2 s = 35.0 s.
- [D] Round 3 budget: the strip's heading is "Bins · BCC Food Court" (one word fewer, 300 ms), and the gather (0.9 s) runs inside the end of check 5's read time; with those the 35.0 s cap holds.
- [D] Round 3 item 5, press 4: thresholds PT.big, weight 800; the row names weight 800 and stepped back by 0.15, not 0.4; "many trees, added" and "0.18 without tonight's report" at PT.head (0.18 weight 800); the answer block 8 units higher and the thresholds 54 under the track, so the line clears the honest label.
- [D] Round 3 item 5, press 5: the sum's names at PT.body, plain (KIT's `nameSize`, `nameTone`, passed to Sum and sumLayout alike); the list's size at PT.head; the rows' times at PT.head.
- [D] Round 4, press 5: the before sum at PT.big (the main sum's size), plain, stepped back by 0.15 (was PT.head, 0.55), "before" quiet; the list moved 14 down to keep the gaps. The severity chips' names plain (Sanitation still lit). The rows' scores at PT.body, weight 800 (was PT.min); the 40-unit rows hold them.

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

## Hand-back 4 (round 3 list, items 1 to 5)

Branch `worktree-agent-a31a8ad1675cca2a9`: `6fb225d` (sheets), `7ad1b60` (drawing), `fcb18c2` (layout), on loop4 `5528f84` and its merge `86e4a59` (KIT's Sum names, `29547f9`), then this lane file. Each builds.

- Lengths at rate 1: one-tree 22.8 s, climb 12.2 s, 35.0 s together (cap 35.0). paceOf `[]`. `node scripts/loop/pace.mjs --port 5604 --steps 4.1,4.2` (loop4's per-frame probe): 4.1 pass (8 landings, fastest gap 4800 ms, needs 4800), 4.2 pass (4 landings, fastest 2400 ms, needs 2400; sum to "before" now 4000 against 3900).
- `node scripts/loop/check.mjs --words`: pass (sums: all 14 multiply out).
- Words (`capture.mjs words`, 1280x720 and 1920x1080): 0 under 18 px on both steps.
- Overlap (`capture.mjs overlap`, both sizes): 0 at either end frame; mid-step only things in flight (a value leaving its own number on the strip, a "> N" arriving on its own resting copy, values crossing row names, the 2 sliding past "severity", the held row over its plate).
- Sheets: `$OUT4/tree/b4s1-1280-sheet.png` shows "> 9" leaving the root at 3.80 s and "> 2" leaving box 4 at 11.00 s, 0.20 rising beside "many trees, added" at 17.10 s and 0.18 at 19.95 s; the dense sheet has the strip's bright slips dimmed at 21.22 s and back by 22.80 s.
- End frames: `$OUT4/tree/b4s1-1920-end.png`, `b4s1-1280-end.png`, `b4s2-1920-end.png`, `b4s2-1280-end.png`. Films: `$OUT4/tree/b4s1-1920.mp4`, `b4s2-1920.mp4`.

### For the lead

- KIT: one wish, not blocking: Gauge `tickAt` (the scale's grey tick drawn only from that time), so the track has no tick before its cut-off arrives; today the grey tick is there from the start and lights amber when "> N" lands on it.
- Both 4.1's first gap (strip to check 1) and 4.2's "before" to the list run at exactly their read time (the `tail` rule); the probe passes them with 0 ms to spare.

## Hand-back 5 (round 4 list, items 1 to 3)

Branch `worktree-agent-a31a8ad1675cca2a9`: `e8ae312` on loop4's merge (`b01bd0f`, the cleanup), then this lane file. Each builds.

- All three done in press 5, no new time: one-tree 22.8 s, climb 12.2 s. `node scripts/loop/pace.mjs --port 5604 --steps 4.1,4.2`: both pass (4.1: 8 landings, fastest 4800 ms, needs 4800; 4.2: 4 landings, fastest 2400 ms, needs 2400).
- `node scripts/loop/check.mjs --words`: pass. Words (`capture.mjs words`, 1280x720 and 1920x1080): 0 under 18 px. Overlap (both sizes): 0 at either end frame. `npm run build`: pass.
- None of the deleted labels is read by b4.
- `$OUT4/tree`: all four end frames fresh, `b4s2-1920.mp4` and `b4s2-1280-sheet.png` fresh; press 4's film and sheets are round 3's (press 4 unchanged).
