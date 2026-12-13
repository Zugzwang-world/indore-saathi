# B18 TREE lane

Built from [docs/briefs/B18-final-polish.md](../../briefs/B18-final-polish.md), the screen "Decision trees learn the patterns" (R93, R94, C109), with [LANES.md](../LANES.md). Owns `loop/scenes/b4/one.tsx`, `b4/tree.tsx`, `b4/cues.ts`. Port 5705. Frames in `$OUT5/tree/` (`OUT5=/Users/hrishikesh/code/indore-saathi/.claude/worktrees/polish/out/polish`).

## The cue sheet (cues.ts, written before the drawing)

Six blocks, 11.2 s at rate 1; each ends 200 ms after its last motion; nothing moves between presses.

| Block | Ends (ms from the screen's start) | Lands |
| --- | --- | --- |
| tree-q1 | 2400 | the tree draws, quiet (0-800); box 1 lights with its number (600-900); question 1 on the right, bright (800-1200); "Tonight: 1" (1300-1600); No, and the taken branch with a small No (1700-2200) |
| tree-q2 to q5 | +1700 each (4100, 5800, 7500, 9200) | the line before dims, box k lights with its number (0-400); question k (200-600); "Tonight: N" (600-900); Yes or No and the taken branch (1000-1500) |
| tree-answer | 11200 | the five lines dim and the path steps back; the leaf lights (0-300); the panel (300-700); 0.203 (500-1100); "reports expected tonight" (900-1300); what it is the answer for (1100-1500); "0.180 without tonight's report" (1400-1800) |

`ANSWER_AT` (the seam LIST reads): `{ x: 1019.5, y: 726, size: 132 }`, the centre of 0.203's baseline in the panel and its size, measured (round 2).

## Done (round 1)

- Tree 0 laid out tidy: six levels at one pitch (150), every leaf on the last level, evenly spaced, in order (Yes left, No right); every box centred over its two children; each level's fork bars on one line. Quiet (no number, threshold or word in it; no copies behind it).
- Tonight's path: each lit box is the badge (amber, its number inside, from `round5.tree.questions[].n`); the current box has a ring; each taken branch draws with a small Yes or No beside the stem, on the side it takes.
- The walk: five numbered lines from `round5.tree.questions`: the question on two lines (broken before " at "), "Tonight:" and the value over Yes or No at the right edge. The line being asked is bright, its answer amber; earlier lines dim to half.
- Block 6: the leaf lights, the walk and the path step back; the panel lower right: 0.203 at 132 units (3.7 times the next figure, 36), amber, the brightest thing; "reports expected tonight"; `round5.bins.meaning`; "0.180 without tonight's report", all on the panel's left edge. No line from the leaf to the panel.
- Gone: the strip and its counts, every "> N", the gauges, "many trees, added", the faded copies, 0.20 and 0.18. Round 4's exports (OneTree, answerLines, CARRY, CLIMB, ONE, SUM_SLIDE, dept, listSize, the strip, the gauges) deleted after LIST dropped them (lead, 23:06).
- `check.mjs` numbers: b4-s1 to s6 all from their own data, no banned word. `pace.mjs --steps 4.1..4.6`: all six pass (tails 0 to 200 ms). `npm run build` passes.

## Open

- `check.mjs --words` still fails each question as "over a legend's eight" until FIGS's exemption for the walk reaches polish (the lead, 23:14). Block 6's 15 words stand: the tree's blocks may land 16 (the lead, 23:14, [D]).

## Calls (one line each)

- [D] The tree as a dendrogram: every leaf on the last level, so all six levels sit at one pitch and the leaves read as one even row; R93's "looks very random" read as the uneven leaf heights and spans.
- [D] The badge is the lit box itself (its number inside), not a separate mark beside it: no collisions on the tight hops (box 5 to the leaf is half a leaf pitch).
- [D] A taken branch's Yes or No sits beside the stem under its box, on the side it takes, above the bar; marked `data-pace="off"` (it repeats the walk's answer), so block 4 lands 16.
- [D] Questions broken onto two lines before " at " (what is counted / where and over what time); words unchanged.
- [D] "Tonight:" and the value on the question's first line, Yes or No under them, both right-aligned at the screen's right edge, so the five answers stand in one column.
- [D] Earlier lines dim to half (not to the quiet tone) so the end frame is still read whole at 1280x720; the lit path steps back to about 0.4 at the answer so 0.203 is the only full amber.
- [D] The meaning line at PT.min in the quiet tone (small, as the brief says); 0.180 at PT.head (36) so 0.203 is at least three times any other figure.

## Hand-back 1 (round 1)

Branch `worktree-agent-a17408ea7e837478b`. End frames, 1920x1080 and 1280x720: `$OUT5/tree/r1/b4s{1..6}-{1920,1280}-end.png`.

## Hand-back 2 (round 2 list, items 1 to 4)

- Item 1: `ANSWER_AT` measured with getBBox on block 6's end frame at 1920x1080: 0.203's left 844, width 351.05 (est() said 358), baseline 726, size 132, so `{ x: 1019.5, y: 726, size: 132 }`, committed in `cues.ts` (`FIG_Y` 726, `FIG_W` 351). Sent to the lead at 23:20.
- Item 2: looked at all twelve end frames as a stranger. At 1280x720 the walk's second lines and "Tonight:" are PT.body (32 units, 21 px); `capture.mjs words` on 4.1 to 4.6 at 1280x720 and 1920x1080: 0 under 18 px. `capture.mjs overlap` on all six blocks, both sizes, every 250 ms: 0 findings. The panel's left edge clears the tree's last leaf by 45 units (was 25 after the first widening).
- Item 3: the leaf now lights in full amber with the same ring the box being asked carries (the walk and the path step back to half as it does); the last branch into it steps back only to 0.8, so the eye runs down the path to the lit end. No line leaves the leaf or touches the panel; the panel comes 300 ms after the leaf.
- Item 4: the tree widened evenly to x 20 to 740 (leaf pitch 51.4, was 50) and the levels to a 154 pitch (76 to 846), boxes 48 x 36; still one pitch for every level. A wider tree crowded the panel, so the gain is small.
- `pace.mjs --steps 4.1..4.6`: all pass, each block's tail 200 ms. `check.mjs` numbers: b4-s1 to s6 all from their own data, no banned word. `check.mjs --words`: every block lands 16 or fewer. `npm run build` passes.
- Frames: `$OUT5/tree/r2/b4s{1..6}-{1920,1280}-end.png`, with `words.json` and `overlap.json`.

Calls:
- [D] The lit leaf carries the current box's ring at the answer: the same mark for "the path is here now", so the end reads as the walk's last place.
- [D] The last branch steps back to 0.8 at the answer (the rest of the path to about 0.43).
