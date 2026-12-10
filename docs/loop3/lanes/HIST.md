# HIST (B15): beat 3, "Six months of Indore, simulated"

Lane: scene-builder, owns `web/src/components/story/loop/scenes/b3/` only. Built from `docs/briefs/B15-loop-round-3.md` (press 3; R65, R66, C46, C48, C49, C57, "The plain kit", appendix A's beat 3) and the lead's messages of 17:34 and 17:41. Port 5512. Frames: `$OUT3/HIST/`.

## What the step is (one step, `history`, 16.0 s at rate 1, figureAt 13.97 s)

- 0.15 s: the header writes in (The report · Where · When · What was on · Weather · Reports here that week · Reports that night, from `say(3, 'h_*')`), then six empty ruled rows.
- 0.8 to 4.2 s: row 1 writes itself: the citizen's sample words type in (column one, `row.words`), then its six cells left to right, one at a time. Row 2 from 4.36 s (2.25 s). Rows 3 to 6 from 6.73 s, about 0.86 s each. All six are `round3.history.samples` (FIGS's simulator rows at the BCC Food Court, 18-21 slot).
- Real things get the kit's `RealMark` as their line lands: the place (wrapped "BCC" / "Food Court"), the day, a festival's name, and only "BCC" inside "Event at BCC" when `real` includes `venue` (lead, 17:34 and 17:41). One legend line at the foot, `say(3, 'legend')`, with the mark drawn under "Highlighted".
- 10.73 to 11.83 s: the fold. Rows 1 to 4 fold into many thin rules at the table's head (the table's length, written fast top to bottom), rows 5 and 6 stay readable below them.
- 11.43 s: three counts land in words in a clear band inside the rules: `say(3, 'days' | 'places' | 'reports')` (180 days, 56 places, 20,155 reports from fig()), and under them, quiet, `say(3, 'fold')` ("Every thin line is one more row like these.").
- 11.92 to 13.57 s: "Tonight" (`say(3, 'tonight')`, amber, bold) writes in above the row's left edge, then tonight's row (`round3.history.tonight`) writes in amber (`TONE.bright`) on a faint amber band: the bins report's words, BCC Food Court, Mon 14 Dec / 18:00 to 21:00, Event at BCC, Dry, 0, and the last cell an amber outlined box with "?". Then `say(3, 'last')` ("The models learn to fill this cell.") right-aligned under it. Holds to 16.0 s.

`handOut` = `{ x: 800, y: 706, s: 1 }`: the centre of tonight's row on the last frame (safe-area units, no camera). `HIST_OUT` (exported from `b3/index.tsx`) is its box `{ x: 0, y: 654, w: 1600, h: 104 }` and each column's x and width, for TREE.

## Files

- `b3/index.tsx`: the SceneModule (the clock, the fold, the counts, tonight, the legend, `HIST_OUT`).
- `b3/table.tsx`: the layout (seven columns, 1600 wide, rows 104 high), a cached canvas measure of Nunito (the kit's `est` until the face loads), `wrap` (fewest lines up to three, balanced), `cellsOf` (a row's cells as lines, marks, quiet lines), `plan` (when each cell writes), `Header`, `Rule`, `Row`. All drawn with the plain kit's `Words`, `Cell`, `RealMark`, `RULE`, `RULE_HEAD`, `PT`, `TONE`, `WEIGHT`, `write`.
- Deleted: B14's `put-in.tsx` (the put-in infographic: "56 real places", the festival card, "How a city behaves"), `history.tsx` and `sheet.tsx` (the wall of nights and the sheet art).
- Kept, not imported by beat 3: B14's `ledger.tsx`, `geom.ts` and `row.ts`. B14's `b2/room.tsx`, `b2/same18.tsx`, `b4/index.tsx` and `b4/s1-one-tree.ts` still import them, so deleting them now breaks the build. Delete all three at the T+80 cleanup once SIG's and TREE's rebuilds no longer import them (and note they import `b2/model` and `b2/props`).

## Calls (one line each)

- Own table drawing in `b3/table.tsx` instead of the kit's `Sheet`: `Sheet` draws one-line headers at one row height; this table needs two-line headers ("What / was on", "Reports here / that week", "Reports / that night") and rows that fold. Same look: the kit's rules, words, cells and marks.
- Text widths are measured from the loaded Nunito face (canvas `measureText`, cached), because `est` runs 10 to 20% wide and the marks overshot.
- When = the day, then the time slot (from `fig('SUMMIT_GARBAGE_SLOT')`, re-hourly for another slot): the slot is the row's unit and matches tonight's "18:00 to 21:00" and TREE's strip. The report's own minute (`row.time`) is not shown.
- What was on: a festival's name; else "Event at BCC" with no size word (lead, 17:47: a size would contradict press 2's crowd signal); else "Nothing on", quiet.
- Weather: "Monsoon" over "Rain the day before" (wrapped) or "Dry" in the monsoon, else one of those two. Only a cell's first word is capitalised.
- The end frame keeps the last two sample rows readable (18 Sep with Ganesh Chaturthi, 18 Nov) and folds the first four into the rules, so the frame reads top-down: headers, the history's length with its counts, two rows like ours, tonight with "?". Nothing on the end frame is under 30 units.
- Cell text at `PT.min` (30), headers at `PT.body` (32) bold; a sentence takes two lines, three only when two do not fit (row 4's words take three).
- Backdrop: the machine's warm black (`STAGE.machine.bg`) and a faint warm light from above. No set, no lamp object.
- Never throws: a missing word is '' and draws nothing.

## Asks (FIGS owns loop.json)

- Done by FIGS at 17:55: `rain` is "Rain the day before"; `h_week`, `legend` and `fold` are new. No open asks.

## Hand-back 1 (17:43 IST)

- Branch `worktree-agent-a5393c5500632c536`; loop3 merged at 17:41 (FIGS's `venue`).
- End frames: `$OUT3/HIST/b3s1-1920-end.png`, `$OUT3/HIST/b3s1-1280-end.png`. Sheet: `$OUT3/HIST/b3s1-1280-sheet.png`. Film: `$OUT3/HIST/b3s1-1920.mp4` (18 s with the hold).
- Perf: 3.1 at 1920x1080, 138 SVG nodes: work median 3.6 ms, p95 7.4, worst 12.9; gaps median 16.7, worst 16.8, 0 over 33 ms of 961: inside the budget.
- Words: 0 under 18 px at 1280x720 and 1920x1080 (smallest drawn table word 19.1 px at 1280x720). Overlap: 0 findings, 0 at the end frame.
- Plays in chapter 6: `?beat=3&step=1` and `?chapter` (stepped there with the keys; a press during the step lands on its end frame, held at 16.0 s); no console errors.

## Hand-back 2 (17:51 IST): the lead's list of 17:50

1. The fold is labelled: `say(3, 'fold')`, quiet, centred under the three counts in the band (the band is 124 high now, the block 290).
2. Tonight's row is named: "Tonight" (`say(3, 'tonight')`), amber bold, above the row's left edge (a 50-unit gap above the row), writing in just before the row.
3. "Event at BCC" with no size word; only "BCC" carries the mark, when `real` includes `venue`.
4. loop3 merged after FIGS's new words: header "Reports here, / the 7 days before" (a wrap after a comma is preferred), weather "Monsoon / Rain the / day before", the new legend on one line. Columns refit to 370, 170, 220, 202, 168, 302, 168 (1600 wide, X0 0). Row 6's words take three lines.
- Kept for the lead's cleanup: `ledger.tsx`, `geom.ts`, `row.ts`.
- Frames, same names: `$OUT3/HIST/b3s1-1920-end.png`, `$OUT3/HIST/b3s1-1280-end.png`, `$OUT3/HIST/b3s1-1280-sheet.png`, `$OUT3/HIST/b3s1-1920.mp4`.
- Perf at 1920x1080, 133 SVG nodes: median 4.6 ms, p95 12.4, worst 20.6; gaps worst 33.3, 0 over 33 ms of 961: inside the budget. (A run one minute earlier, with the Mac's load average at 27 from other lanes' captures, read median 7.3, worst 52.6, 6 over 33 ms; the same scene read median 3.6, worst 12.6 at 17:41.)
- Words: 0 under 18 px at both sizes (smallest table word 19.1 px at 1280x720). Overlap: 0 findings, 0 at the end frame.
