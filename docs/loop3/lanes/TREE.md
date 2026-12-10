# B15 TREE lane

Built from [docs/briefs/B15-loop-round-3.md](../../briefs/B15-loop-round-3.md), presses 4 and 5 (R67, R68, R69, C48, C50, C51, C52, C57, "The plain kit", appendix A beat 4, appendix B), with [LANES.md](../LANES.md). Owns `web/src/components/story/loop/scenes/b4/` only. Port 5513. Frames in `$OUT3/TREE/` (`OUT3=/Users/hrishikesh/code/indore-saathi/.claude/worktrees/loop3/out/loop-3`).

## What is there

Beat 4 is two steps on a quiet dark backdrop (`TIME.machine.sky`, nothing else), words, boxes and lines only.

- `b4/tree.tsx`, step `one-tree` (16.6 s at rate 1, figure at 14.6 s). Tonight's row (`round3.history.tonight`) rises from the foot (where beat 3 leaves it) to the top as a strip: "Tonight", place, day, slot (`SUMMIT_GARBAGE_SLOT`), and the three signals the questions ask about, by `round3.names` and value. The first Sanitation tree (`figs.tree.nodes`, 29 nodes) draws whole and faint, level by level: a tidy top-down layout (leaves in order, Yes left, No right, a split over its two children), boxes for questions, flat bars for leaves, elbow lines, levels 100 units apart; "Yes" and "No" named once at the root's two branches. Then `round3.path.steps`, 2.2 s each: the box lights, a hairline runs to the question's row (each question sits at its own level's height, so it is beside its box), the question writes in and stays; the strip's signal lights and its value travels to the row through clear ground (down beside its strip column, along the gap under the strip, down the gutter between tree and words, along its own empty line), the signal's name writes in before it; Yes or No lights (a pill), the chosen branch draws in amber to the next box. At the leaf: the leaf fills amber, "One small answer.", then "A model adds up many small trees like this one.", then the model's answer `say('answer')` (bright), then "A garbage report here on about {SUMMIT_GARBAGE_IN10} evenings in 10." with the kit's `TenBar`. No tree count anywhere.
- `b4/models.tsx`, step `seventeen` (9.0 s, figure at 6.9 s). One table: the eight departments down (`figs.agents` order, `say(1, 'agent_<id>')`, each with the cast's `Agent` at s 0.28 with its gear), two questions across (`say('demand')`, `say('ttf')`), each question's `trained_<kind>` line wrapped under it (quiet). Column one ticks down the rows, then column two; a cell exists only if `figs.models` has that kind for that agent; each is a drawn tick and "1 model". Then the row under the table: "Is this report real?", a tick and "1 model", "One model, for every department", and `trained_doubt` wrapped under it. Then the Sanitation row lit amber with "Our report", then the footer. No figure for the time to fix.
- `b4/index.tsx`: the module (two steps, keys, figureAt) and the backdrop; step 1 fades out over step 2's first 500 ms.

B14's `TreeArt.tsx`, `grove.ts`, `s1-one-tree.ts`, `s2-corrects.ts`, `s3-seventeen.ts`, `tree.ts` are deleted (the grove, the candelabra, "each corrects", the error curve, the lanterns, "199 trees / Still wrong").

## Calls (one line each)

- [D] Questions sit on the right at their own level's height, so each is beside its box and joined by a horizontal hairline; the path runs down the tree's right side (No is right), close to its words.
- [D] Hairlines draw under the faint tree, so where one passes a box of another branch it goes behind it, not into it.
- [D] Both Yes and No are shown on every row, the chosen one lit in a pill: a stranger sees it was a yes-or-no question. "Yes" and "No" also name the root's two branches once (quiet), so the tree's left and right read.
- [D] Line two of each question is the signal's full plain name and the row's value ("Reports here at this time, last 7 days: 1"), the brief's example with FIGS's plainer names; the name is quiet, the value bright.
- [D] The value never crosses other words on its way (the craft check found it crossing questions on a straight line); its only overlap is with its own original as it leaves the strip.
- [D] The strip's heading is `say(4, 'row')` and the chance line `say(4, 'chance')`, both from loop.json only (FIGS added them); a missing label hides the element instead of throwing (`maybe()`). The chance is drawn only when `round3.chance` has no `stub` flag: the model's answer, after the bridge, never the leaf's.
- [D] Text in this beat is Nunito 700 (800 for headers and bright values), not the kit's 600, so `measure()` (the cast's Nunito widths, 700 to 900) places every word exactly; nothing is under 30 units (19.1 px at 1280x720, the stage's real scale).
- [D] Step lengths: one-tree 16.6 s (brief: about 16), seventeen 9.0 s (brief: about 9).
- [D] No handIn or handOut anchors: beat 3 and 5 are other lanes', and an anchor pair moves the whole frame at the cross-fade.

## Open, for the lead

- B14's beat 4 labels nothing reads now: corrects, wrong, total, lgbm, once, wrong_guess, unit_trees, errors_left, models_sum, errors_unit, errors_first, errors_last.

## Hand-back 1 (17:45 IST)

Commits on `worktree-agent-aa37c65977a58759d`: `dca9304` (the rebuild), `605577e` (the value's route, the root's Yes and No), `ffd1a47` (agents fit their rows). Build and `tsc -p api` pass on each.

- End frames: `$OUT3/TREE/b4s1-1920-end.png`, `b4s1-1280-end.png`, `b4s2-1920-end.png`, `b4s2-1280-end.png`.
- Sheets (12 frames, 1280x720): `$OUT3/TREE/b4s1-1280-sheet.png`, `b4s2-1280-sheet.png`. Ghost of step 1: `b4s1-1280-ghost.png`. Board: `board-1440.png`. Film: `$OUT3/TREE/b4-1920.mp4` (both steps, 30 fps). The chapter walked with the keys at 1440x900: `$OUT3/TREE/chapter/chapter-sheet.png` (screens 7 and 8 are 4.1 and 4.2).
- Perf at 1920x1080: 4.1 median 2.6 ms, p95 6.1, worst 12.4, 0 gaps over 33 ms of 997; 4.2 median 2.4 ms, p95 6.9, worst 13.3, 0 over 33 of 540. Inside the budget.
- Words: 0 under 18 px on both end frames at 1280x720. Overlap: 0 at either end frame; mid-step only the moving value on its own original as it leaves the strip.
- Plays in chapter 6: `?beat=4&step=1`, `?beat=4&step=2`, and `?board` shows 4.1 one-tree 16.6 s and 4.2 seventeen 9.0 s in the chapter's order.

## Hand-back 2 (17:58 IST)

Commits: `c5f80f5` (list 1, 2, 4), `ec3182a` (fits for the longer words), merge of loop3 at `a5e280a` (FIGS's words), `ee1fc94` (list 3 and zero overlaps). Build and `tsc -p api` pass on each.

- [D] List 1: the strip reads "Tonight  BCC Food Court, garbage, Mon 14 Dec, 18:00 to 21:00"; the kind is `summit.reports[0].kind`.
- [D] List 2: a hairline whose level has another box to its right leaves its own box on a slant, runs under that level's boxes and rises on a slant at the gutter, so it meets only its own box (q5 and the leaf); hairlines are thin amber at half strength, so they read as leaders, not tree edges. The q5 leader crosses one grey edge (the stem under its neighbour), never a box.
- [D] List 3: the answer breaks at its colon when both halves fit ("On the chief's list for tonight:" / "45th of 2,352, up from 69th before this report."); the footer goes on one line if it fits, else by whole sentences, never one word alone ("8 + 8 + 1 = 17 models. Trained once, on the simulated half year." / "LightGBM: decision trees added together.").
- [D] List 4: rows share what the words leave (row height 48 to 60, 52 now); the doubt's trained-for line runs under its question across the table. The tick stays: with "1 model" it reads as "has one", and the doubt row's tick ties it to the table.
- [D] Overlap at any ms, not only the end frames, is now 0 on step 1: the strip fades in as it rises (beat 3's "Highlighted" line was under it at 0 ms), the tree draws once the strip is up (the root's Yes and No met it at 750 ms), the value's road runs 30 under the strip, and the moving value appears only once clear of its own original.
- End frames, same names: `$OUT3/TREE/b4s1-1920-end.png`, `b4s1-1280-end.png`, `b4s2-1920-end.png`, `b4s2-1280-end.png`. Film: `$OUT3/TREE/b4-1920.mp4`.
- Words: 0 under 18 px at 1280x720 and 1920x1080 on 4.1 and 4.2. Overlap: 0 findings at any ms on 4.1 and 4.2 at both sizes.
- Perf at 1920x1080: 4.1 median 3.0 ms, p95 6.3, worst 10.2, 0 over 33 ms of 997; 4.2 median 2.8 ms, p95 6.9, worst 10.7, 0 over 33 of 540.

## Hand-back 3 (18:01 IST): the lead's two fixes

- [D] Press 4: every leader now leaves its own box at full amber for a short run (14 units, 3 wide) before it goes on thin; the fifth question's then slants under its neighbour. The leaf's neighbours sit 8 units from it, too close for a run from its side, so its leader leaves from its foot, where the path flows on. The grey boxes those two leaders pass under (level 5 and the leaf level, right of the path) are at 40%. Nothing else in the tree changed.
- [D] Press 5: "Our bins report" sits under "Sanitation" in the name column (30 units, amber); the Sanitation row is 32 units taller to hold it, the other rows stay 48. Nothing at the right edge.
- Step lengths unchanged (16.6 s and 9.0 s). Words: 0 under 18 px; overlap: 0 at any ms; 4.1 and 4.2 at 1280x720 and 1920x1080.
