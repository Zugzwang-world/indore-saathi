# ANSWER (B16): press 6, "The answer"

Lane: scene-builder, branch `worktree-agent-adf2d284d5660dd40`, port 5605. Owns `web/src/components/story/loop/scenes/b5/answers/`. Built from `docs/briefs/B16-loop-round-4.md` (press 6) and `docs/loop4/LANES.md`.

## Round 1 (hand-back 00:12 IST)

Done:
- `cues.ts` first: the cue sheet `SHEET` (21 cues, 37.1 s at rate 1). Times are not typed: a small scheduler lands each cue as soon as KIT's rule allows (landing to landing; read time; the table's first row read, later rows 1.4 s; a travel carries; one thing at a time) plus a 200 ms margin. `paceOf(SHEET)` = []. `scripts/loop/pace.mjs --steps 5.1`: pass, 15 landings, fastest gap 2,600 ms (needs 2,400).
- `table.tsx` (the contract with CREWS): `GEOM`, `ORDER`, `Row` kept; plus `rowTop`, `SCALE`, `rowTexts`, `slotWords`, `cellAt`, `handAt`, `agentScale`, `Slip` (KIT's, placed by its centre), `Head`, `Aside`, `CalledLabel`, `Q`, `QCOLS`, `X_PRIO`, `EM_Y`.
- `index.tsx`: `part` (id `answers`, len from the sheet). The sequence: the two questions land large as the columns, each with a tree mark; tonight's row rises into its slot with two "?" (the table's first row); 0.20 flies from the first tree mark (its path lights), 7.2 h from the second; "Looks real" beside our place and a small tick on our slip (doubt is not null); the third column "Priority" with "expected × severity × open here"; our 0.20 travels in an arc over the hours into the priority and the sum resolves (0.20 × 2 × 1.2 = 0.5); the seven departments, data order, each agent lights and its row writes in whole (place, department · slot, two answers with bars on one scale per column, the sum with its bar); Emergency aside, dim, "Officials only"; the three called rows step forward (band, cream edge, agent lit and larger), the rest step back; "Called up tonight"; Sanitation's agent raises its arm and our slip travels up into its hand.
- End frames: `$OUT4/answer/b5s1-1920-end.png`, `$OUT4/answer/b5s1-1280-end.png`; film `$OUT4/answer/b5s1-1920.mp4` (39.2 s with the hold); sheet `$OUT4/answer/b5s1-1280-sheet.png`; mid frames `at-6700.png`, `at-15200.png`, `at-34200.png`.

Calls (one line each):
- 37.1 s, not 20 s: the pacing rule decides (7 department rows at 1.4 s, our two answers, the priority taught once, called up, the lift). The lead's `pace` or a cut decides if the chapter is over 165 s.
- The priority is taught on our row (the first answer flies into the column), then each department row lands whole with its two answers and its sum; a separate second pass of eight priority rows would add about 12 s.
- Our row has no agent figure: its figure cell holds our report slip (one slip is one report); the seven agents are the seven departments, Emergency the eighth, aside.
- Tree marks sit beside each question (the model that answers it); the priority column has none: it is the chief's arithmetic, not a model's answer.
- Colours: the models' answers in violet bars, the priority bars in cream, ours in amber throughout; called rows get a cream edge and band (amber stays ours).
- Time slots written "18:00–21:00" (one cell), from fig `SUMMIT_GARBAGE_SLOT` with the hours swapped.
- "expected × severity × open here" (beat 5's `header`) also names the priority on press 6.
- The badge's tick rides on our slip (not KIT's `ticked`, which means fixed on presses 7 and 8).

Open:
- No word requests. No kit requests.

## Round 1 list (lead 00:28 and 00:37; hand-back by 01:45)

Item 1, the budget (26 s): press 6 is 25.4 s at rate 1. `paceOf(SHEET)` = []; the probe passes (11 landings, fastest gap 3,700 ms, needs 3,600). Nothing in the brief was cut. Instead, landings were folded:
- The two questions and tonight's row, with its "?", land as one (the opening).
- 0.20 and 7.2 h fly together from their tree marks; the badge lands with them.
- The priority head, its formula and our sum land as one; the sum's three factors fly in together from their origins.
- The seven department rows hold the 1.4 s floor.
- The call-up and the lift are one move: the called rows step forward while Sanitation's agent lifts our slip.
- "Called up tonight" and Emergency's "Officials only" land together.

Items 2 to 5:
- R74 origins: each row's second line carries its department's severity as a chip ("Sanitation ×2 · 18:00–21:00"). Each place carries one slip per report open there, read from `round4.bins.answers[].open`: today that is ours, Rajwada's and Bengali Square's. On our row, the sum's 2 flies from our severity chip and its 1.2 from our slip, at the same moment the 0.20 flies from the first answer. Chips and slips land with their rows.
- The badge sits on our slip: a tick on the slip and "Looks real" beside it. When the slip goes up to Sanitation's hand, a dashed amber outline stays in our row, and the tick goes with the slip.
- Back row: the tree marks are 0.85 (were 0.55), with the questions moved right to fit. Secondary text is at 0.8 of the fg (was 0.66). A dimmed row dims its figure and bars to 0.45, but its words only to 0.8. Emergency and "Officials only" are at 0.78.
- The band's line in loop.json, beat 5 step 1, reads: "Each department's model answers both questions."

Frames are in `$OUT4/answer`: `b5s1-1920-end.png`, `b5s1-1280-end.png`, `b5s1-1920.mp4` (27.5 s with the hold), and the mid frames `at-4900.png`, `at-7700.png`, `at-22000.png`.

Changes in `table.tsx` for CREWS. The exports are unchanged in name, and these were added:
- the column edges moved right by 50, and the who column is 470 wide, to fit the chips and slips;
- `Row` has a new prop, `badge`;
- `rowTexts` gained `dept`, `sev`, `slot` and `badge`, and its `who` string now includes the "×n" chip text;
- new exports: `pieceAt`, `SLIP_H`, `TREE_S`, `INK.soft`.

## Round 2 list (lead 00:40; hand-back by 01:30)

Press 6 is 25.7 s at rate 1. `paceOf` is [], and the probe passes: 11 landings, the tightest gap 1,500 ms where 1,400 is needed. Later rows now get a 180 ms margin instead of 120, because one gap had measured exactly 1,400 at the probe's 100 ms steps. The rest after the last landing went from 2.2 s to 2.1 s.

1. **Rule 4.** The doubt check's mark is now a magnifier (`Looked`), not a tick, both on our slip and on the lifted slip. The words "Looks real" and the dashed outline are unchanged. The lifted slip sits at Sanitation's hand, well clear of Rajwada's own slip.
2. **R74, the other rows' answers.** Each department row's cue now starts 1.3 s before its landing. Its agent lights, its two answers drop from the header's tree marks (0.95 s each, cream, no trail; the tree marks light briefly), and the row writes in as they arrive. No words were added, and the 1.4 s spacing still holds.
3. **Legend.** In the priority formula, "severity" sits inside the rows' chip outline and a small slip follows "open here". The words are unchanged, and the formula ends by x 1590.
4. **Back row.** `INK.soft` is now 0.94 (was 0.8); the sums' factors, the department names and the time windows use it, and ours are full amber. A dimmed row keeps its text at 0.94 or more (was 0.8), while its figure and bars still dim. Chip strokes are 0.55 (were 0.42). At 640 wide (a downscale of the 1920 frame), 1.0 against 1.2 and ×3 against ×4 now read.

No row moved or changed size, and no export was renamed; `Looked` is new. Frames are in `$OUT4/answer`: `b5s1-1920-end.png`, `b5s1-1280-end.png`, `b5s1-1920.mp4` (27.8 s with the hold), and `at-14700.png` (a department's drop).
