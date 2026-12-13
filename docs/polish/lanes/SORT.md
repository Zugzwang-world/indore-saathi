# SORT (B18): "Two answers for every place tonight" and "Crews go out before the complaints"

Lane: scene-builder, port 5707, owns `web/src/components/story/loop/scenes/b5/answers/` and `b5/cover/`. Built from `docs/briefs/B18-final-polish.md` (R96, R97, C100, C112, C113, C114) and `docs/polish/LANES.md`. Frames: `$OUT5/sort/`.

## Cue sheet (written first; `answers/cues.ts`, `cover/cues.ts`)

Answers (ms from the screen's start, rate 1):
- `answers-reports`, ends 1,670: the rule and "Reports tonight?" (0 to 400); the ten rows write in top to bottom in `round5.rows`' order, 80 ms apart, 350 ms each; each row's reports expected lands 150 ms after its row, its violet bar grows over 400 ms; Emergency, "Officials only", under the last row.
- `answers-fix`, ends 3,060: "Hours to fix?" (350 ms); each row's hours and bar, 60 ms apart.
- `answers-priority`, ends 4,740: "Priority" and "expected × severity × open here" (400 ms); each row's sum as written writes in left to right (400 ms), its cream bar after, 70 ms apart.
- `answers-sort`, ends 7,090: every row flies to its place in `round5.sorted` (1,400 ms, eased, moving rows on plates), then the four centre rows turn red (500 ms): a band, an edge, the place's name and part.

Crews (t = 0 is the answers' end frame, drawn by the same `Table`):
- `crews-room`, ends 1,500: the answer columns fold away under the priority, which slides left (each row keeps its product and bar; the factors and the formula leave; Emergency's line leaves); the city of lights arrives under a fading cover of the answers' own ground (500 to 1,300), the chief under it, "Crews simulated".
- `crews-ahead`, ends 4,000: the three crews placed ahead (`round5.crews`, not the citizen's) leave the chief 450 ms apart, 900 ms travel each; each row ticks with the task over "time · hours to fix"; a line from the row to its crew; "Placed ahead" over the crews' column with a bracket down the three rows.
- `crews-citizen`, ends 5,600: the citizen's crew the same way; a gap opens under our row and "A citizen reported" lands in it.

## Round 1 (hand-back 23:20 IST)

Done:
- Both screens rebuilt on `round5` (FIGS's values, merged 6e62f0b): rows from `round5.rows`, the order from `round5.sorted`, each crew's row from `crews[].row`, never a fixed index. Seven blocks with loop.json's ids; the lead's `asScreen` keeps them as they are.
- One shared `Table` (`answers/table.tsx`): the answers screen draws it at its `t`; the crews screen draws it at the answers' end state and folds it, so its first frame is the answers' end frame by construction.
- `pace.mjs --steps 5.1..5.7`: all pass (motion 1.5, 1.2, 1.5, 2.2, 1.3, 2.4, 1.5 s; tails 100 to 200 ms). `check.mjs`: b5-s1 to s7 every number from its own data, no banned word. `check.mjs --words`: all seven within budget. `--timing`: none of mine over 4 s. Build passes.
- End frames, 1920x1080 and 1280x720: `$OUT5/sort/r1/b5s{1..7}-{1920,1280}-end.png` (s1 to s4 the answers' blocks, s5 to s7 the crews').

Calls:
- [D] The table head sits higher (y 46 to 98, under the band) and rows are 72 units (were 78): ten rows and Emergency's line fit at 1280x720 with nothing under 30 units but the centre rows' part (28 units, 18.7 px).
- [D] The department is its own column (agent, department, ×severity chip; the slot beneath), the place its own (name; the part beneath, smaller): a centre row reads "Brilliant Convention Centre" over "food court" (C114) and its department is told apart by the department column.
- [D] Our row is drawn exactly as the others in blocks 1 to 3 (round 4's amber is gone: [F] no highlight from the start). "Looks real" stays on our row in quiet cream, with its slip and magnifier. With the red, our slip alone turns to its own amber (the citizen's report), so "where are the citizen's bins?" has an answer; nothing else changes colour but the red.
- [D] The red (C112) is Emergency's `#FF5A47`: a faint band, a left edge and the place's name and part on the four centre rows. Numbers stay cream.
- [D] The tree marks beside the two questions are dropped (room); the band's line says the model answers.
- [D] Open slips stay only where open here is above one (Rajwada, Bengali Square, ours), on the place's second line; the formula keeps its legend (chip round "severity", slip after "open here").
- [D] Crews: the formula leaves with the fold ("Priority" stays over the column); "Placed ahead" stands over the crews' column with a bracket down the three rows, so only one gap opens (under our row, for "A citizen reported"). The crew's task is on line 1, "18:00 · 2.1 h to fix" on line 2 in the crew's ink (the chief's green; the citizen's amber).
- [D] The slot is drawn as round5 writes it ("18:00 to 21:00"), not reformatted.

Open (round 2):
- The sort's middle frames are busy (rows cross on plates at once): try a cascade by distance, or the movers lifting right.
- The map is narrow (1,375 to 1,590): the crews at the centre crowd each other; spread the places.
- No pixel check yet of the crews' first frame against the answers' last (same component, same state; to measure).
- `capture.mjs words --steps 5.1,...` checked 0 screens (my flags?); the smallest type is 28 units by construction.

Asks: none for words or figures. For the lead: does `check.mjs --words`' "table rows" count stand (96 words in table rows on block 1)?

## Round 2 (the lead's list of 23:24; hand-back about 23:50 IST)

1. The sort is now an insertion, top place first: for each place in `round5.sorted`, the row that belongs there flies up to it on a clean ease (820 ms) while the rows it passes step down one place to make way; a row already in place does not move; flights 170 ms apart, each on a plate (opaque within the first fifth of its flight) and stepping 24 units right as it passes. The red comes on 120 ms after the last landing (450 ms). Block motion 2.4 s (was 2.2 s, all at once). Sheet: `$OUT5/sort/r2/b5s4-1280-sheet-dense.png`.
2. The crews' map: the folded list ends at 1,252 (was 1,326; the department cell lost its chip, the crews' column moved left with it), the map runs 1,262 to the edge, and it is fitted to the three places the crews go to (Rajendra Nagar, Rajwada food stalls, the centre), so they stand apart; two crews at the centre stand 46 units either side of it. Each crew's figure and its line read alone on the 1920 end frame.
3. [D, the lead] The ×N severity chip is gone from the department cell on both screens (line 2 is the slot alone); the formula lost its chip round "severity" with it (it kept the slip after "open here", the rows' open slips). Columns re-spaced: place 346, reports 800, hours 966, priority 1,116.
4. The seam, measured (`$OUT5/sort/r2/seam-answers-end.png`, `seam-crews-0ms.png`, 1920x1080): below the band the two frames differ in 3 pixels of antialiasing (ImageMagick AE 2.8 of 1.8 M); the band itself differs (the title and line change: the lead's). No jump.
5. Noted: the band line becomes "Highest priority first." (FIGS).

Checks: `pace.mjs --steps 5.1..5.7` all pass (motion 1.5, 1.2, 1.5, 2.4, 1.3, 2.4, 1.5 s; tails 100 to 200 ms); `check.mjs` and `--words` below.
- Final round 2 checks (23:45): `pace.mjs --steps 5.1..5.7` all pass (motion 1.5, 1.2, 1.5, 2.4, 1.3, 2.4, 1.5 s). `check.mjs`: b5-s1 to s7, every number from its own data, no banned word. `check.mjs --words`: all within budget (table rows counted apart). The seam, after the last change: below the band, AE 0.12 (identical).
- Also: the sum's product sits a little further from "=" (real Nunito runs wider than `est`), and the formula's spacing closed up after the chip left.
- Frames: `$OUT5/sort/r2/b5s{1..7}-{1920,1280}-end.png`, the sort `b5s4-1280-sheet-dense.png`, the seam `seam-answers-end.png`, `seam-crews-0ms.png`, `seam-crews-100ms.png`.

## Round 3 (the lead's lists of 23:43 and 23:49; hand-back about 00:10 IST)

1. A key to the red: a swatch cut from a red row (its band and its red edge) and loop.json's `red_key` in the same red, at 30 units, in the head's free corner over the department and place columns (y of the column heads). It lands with the red in block 4 (same 450 ms) and stays through the crews screen; the Table draws it, so the seam holds (AE 0.12 below the band). [D] Not under the last row: on the crews screen the citizen's gap pushes the last row to about 1,000 of 1,080, and on the answers screen "Officials only" fills the place column's foot. Until FIGS's `red_key` lands, the key reads the centre rows' own place name ("Brilliant Convention Centre", from round5), so no sentence is typed in a scene file.
2. "Looks real" stays: the brief names it under this screen's "Stays" (R96: "'Looks real' on our row").
3. Each crew's name under its figure on the map, at 30 units in its line's ink (green placed ahead, amber the citizen's), on a dark plate so the routes do not cut it; it fades in as the crew lands. [D] The name is round5's `unit` ("marshal", "volunteers", "sweeper"), which matches the figures drawn (one marshal, two volunteers); a `short` field from FIGS would take its place. Two crews at the centre now stand 84 units either side of it, so their names read apart.
4. "The chief" (beat 1's word, `labels.chief`) under the chief at 30 units in the chief's green; "Crews simulated" moved over the map's top right.
5. The back-row read: each Priority cell's sum ("0.203 × 2 × 1.2 =") is now plain cream at 32 units (was the soft grey at 30); the column has the room (the product ends by 1,450 of 1,580).

Checks (00:05): `pace.mjs --steps 5.1..5.7` all pass (motion 1.5, 1.2, 1.5, 2.4, 1.3, 2.4, 1.5 s; tails 100 to 200 ms). `check.mjs`: b5-s1 to s7, every number from its own data, no banned word. `--words`: all within budget (crews-ahead lands 2, crews-citizen 3, the rest 0; table rows apart). The seam: AE 0.12 at 0 ms below the band.
Frames: `$OUT5/sort/r3/b5s{1..7}-{1920,1280}-end.png`, the seam `seam-answers-end.png`, `seam-crews-0ms.png`, `seam-crews-100ms.png`.

## Round 4 (the press read r2, the lead's list of 23:59; hand-back about 00:18 IST)

1. b5s5 (crews-room) in two moves, so nothing passes over text: the two answers, the sums' factors, the questions, the formula and Emergency fade in place (0 to 400 ms) while "Priority" and the products wait; then the priority slides left and the list narrows (400 to 1,150 ms); the city of lights, the chief and "Crews simulated" come in only once the sliding priorities have cleared the map's side (from 925 ms, 700 ms). One block, motion 1.7 s.
2. b5s4: the red starts 150 ms before the last flight ends (it was 120 ms after), so it reads as the sort's end; block motion 2.1 s (was 2.4 s).
3. b5s7: no row moves. "A citizen reported" stands over the citizen's crew as "Placed ahead" stands over theirs, in the empty crew cell of the row above (Chhatri Bagh's), so the gap under our row is gone. [D] If a crew ever sat in that cell, the gap comes back (the code checks).
Also: FIGS's `red_key` has landed, so the key now reads "Red: Brilliant Convention Centre".

Checks (00:15): `pace.mjs --steps 5.1..5.7` all pass (motion 1.5, 1.2, 1.5, 2.1, 1.7, 2.4, 1.5 s; tails 100 to 200 ms). `check.mjs`: b5-s1 to s7, every number from its own data, no banned word. `--words`: all within budget. The seam: AE 0.12 at 0 ms below the band.
Frames: `$OUT5/sort/r4/` (dense sheets `b5s4-`, `b5s5-`, `b5s7-1280-sheet-dense.png`; end stills of all seven at 1920 and 1280; the seam).
