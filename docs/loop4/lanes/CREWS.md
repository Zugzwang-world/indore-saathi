# CREWS (B16): press 7, the crews

Lane: scene-builder, owns `web/src/components/story/loop/scenes/b5/cover/`. Brief: docs/briefs/B16-loop-round-4.md, "Press 7. The crews".

## Round 1 (hand-back 00:10 IST, 11 Dec)

Done:
- `cover/cues.ts`: one CueSheet (`CUES`), times computed from round4.bins.crews' strings and loop.json beat 5's words, so a change in the files moves the times. `paceOf(CUES)` = [] (KIT's landing-to-landing rule). Length 16.2 s at rate 1.
- `cover/index.tsx`: `part` (id `crews`, len 16,200, keys, figureAt 14,200). Opens on press 6's end frame (ANSWER's part drawn at its `len`, fading under the eight rows drawn with ANSWER's `Row` at `GEOM`, in `ORDER`), the rows make room on the left, the city of lights arrives beside them (round 3's CityNight, the 56 places as small lights, each row's place a GroundPool as bright as its priority, BCC's hall), the header "expected × severity × open here" lands over the bars ("Priority" beside it, carried from press 6, data-pace off), the rows sort by numeric priority (RankList, linear k; two gaps open with the sort), then the chief sends the four crews in round4.bins.crews' order, each travelling 900 ms from him to its place; its row gets a tick, the task, the time and "fix in about N h", and a dashed line to its place. "Placed ahead" with a thin line under the third crewed row; then ours: KIT's Slip ticked, "A citizen reported". The rest stay lit, without a tick, a little quieter. "Crews simulated" small at the map's foot (data-pace off).
- Frames: `$OUT4/crews/r1-b5s2-1920-end.png`, `r1-b5s2-1280-end.png`, `r1-b5s2-1280-sheet.png`, film `r1-b5s2-1920.mp4`.

Timeline (ms at rate 1): rows make room 600-1500; map 1500-2200; header 2200-2600; sort 3800-5300; crew 1 5300-6500; crew 2 8300-9500; crew 3 9900-11100; "Placed ahead" 12400-12700; crew 4 13000-14200; rest to 16200.

Calls (one line each):
- A crew's row lands its task, time and tag together; the travel for the next crew may start while the row before is read (the rule counts landing to landing).
- Later crews use the row rule (set to 1.6 s, not 1.4, a breath for the presenter); the first crew's row has its full read time.
- The time slot is written "18:00–21:00" in the compact list (fits the column); ANSWER may write it otherwise.
- The crew's task on line 1, "18:00 · fix in about 2.1 h" on line 2 (the time and the tag share a line so "volunteers for crowd" fits).
- Two gaps open in the sorted list (under the crews placed ahead, under ours) for "Placed ahead" and "A citizen reported"; drawn as row offsets, not folds (KIT's folds always draw a line).
- A thin dashed line from each crewed row to its crew on the map: the row is that place, with no place names on the map.
- Press 6's end frame is drawn by importing ANSWER's `part` read-only (beside GEOM, ORDER, Row) so the step opens on it exactly; `WIDE_BASE(i)` assumes ANSWER writes row i's baseline at GEOM.y + i·rowH + 0.55·rowH.

- The list's place, department, slot and priority are carried from press 6 (data-pace="off"); on press 7 only the header, the crews' rows, "Placed ahead" and "A citizen reported" land. `pace.mjs --steps 5.2`: pass, 6 landings, fastest gap 3,000 ms (needs 3,000).
- The time and the crew's tag are two runs side by side (no "·" to read).

Open:
- Check the opening against ANSWER's real end frame when it lands (the baseline assumption above).
- Words: none missing; every word is from loop.json beat 5 (header, priority, fix_tag, ahead, citizen, crews_label, dept_*) and round4 (short, from, fix_s). The unit "h" after fix_s is typed in the scene.

## Round 1 list, items 1 to 5 (hand-back 00:50 IST, 11 Dec)

Done (on ANSWER's final press 6, loop4 9c38b11):
- 1, the opening: press 7 draws ANSWER's part at its length until 500 ms, then its own frame, pixel-identical in the scene area (ImageMagick AE 0 at 3% fuzz, 1920x1080, press 6's end vs press 7 at 500 ms). From there, one thing at a time: 500-1500 the two questions and the two answer columns fold under the priority as it slides left over them (each row's sum and bar carried from press 6's column), the factors, "Looks real", the aside and "Called up tonight" leave, the dimmed rows light up and line 2 brightens; 1500-2400 our slip travels from Sanitation's raised hand to our row's crew column and the arm comes down (the dashed outline stays beside our place); 2400-3100 the city of lights; 3100-4600 the sort. The severity chips and the open slips carry over (they are the row labels).
- 2, length: 15.4 s at rate 1 (was 16.2). The header no longer lands (it is carried); `paceOf(CUES)` []; `pace.mjs --steps 5.2` pass, 5 landings, fastest gap 2,800 (needs 2,700).
- 3, "Placed ahead": a bracket in the chief's green along rows 1 to 3 at the list's left, closed by the line under the third row, the label at its foot.
- 4, the tag: `fix_tag` is now "to fix", drawn after the hours: "2.1 h to fix" (press 6's own question, "Hours to fix?"), bold. Line 2 (department, chip, slot) brightens to 0.95 of the cream as the table makes room. `check.mjs --words` pass.
- 5, the map: each crewed row's line runs unbroken and bright from the end of its tag to its crew standing at its place (amber for ours, the chief's green for the others); places without a crew stay plain glows; no place names.
- Frames: `$OUT4/crews/r2-b5s2-1920-end.png`, `r2-b5s2-1280-end.png`, `r2-b5s2-1280-sheet.png`, film `r2-b5s2-1920.mp4`. Overlap at the end frame: 0. Words under 18 px at 1280x720: 0.

Calls:
- The row's pieces (place, open slips, our outline, badge words, department, chip, slot) are drawn in press 7 from ANSWER's `pieceAt`, and ANSWER's `Row` draws only the band, the called edge and the agent (`land.row` at infinity). Row's words carry data-pace="row", and carried words that move in the sort would land again.
- A dimmed row's dim is in the fill, not the opacity: the probe reads opacity, and a carried word that brightens would read as a landing.
- Our slip goes to our row's crew column, where the crew's tick lands on it ("our row's tick carries the report slip"); its dashed outline stays beside our place (ANSWER's meaning: the report we follow was counted here).
- RankList's new gap slots (KIT, 00:30) not used: the row offsets already work.

## Round 2 (hand-back about 01:15 IST, 11 Dec)

Done (on ANSWER's round 2 press 6, loop4 8d4b8e5):
- 1, the opening: matched again. Press 6's end frame against press 7 at 500 ms, scene area, 1920x1080: 0 pixels differ at 3% fuzz; exactly, 47 pixels differ by at most 9 of 255 (antialiasing). Files `$OUT4/crews/r3-open-p6-end.png`, `r3-open-p7-500ms.png`. The magnifier (`Looked`) rides on our slip from Sanitation's hand to our row's crew column and stays until its crew's tick lands on it (the slip then ticked, the magnifier gone). The formula's legend (the chip round "severity", the slip after "open here") is carried in press 7's header: ANSWER's own `Head` draws it, slid left with the column (its questions at k 1e-4, invisible; wrapped in data-pace="off"). INK.soft 0.94, chip fill 0.04 and stroke 0.55 (ours 0.75), dimmed words 0.94, as ANSWER's Row.
- 2, the back row: line 2 and the chips take ANSWER's values; the header line is ANSWER's Formula (0.94). Words under 18 px at 1280x720: 0.
- 3, the hours: each crewed row's hours ("2.1 h") rise from its folding hours cell during the fold (0.5 to 1.5 s, no new time, no new words), shrinking to the tag's size, and wait at 40% in the tag's place, riding with the row through the sort, until its crew lands and "2.1 h to fix" lands round them. At mid-fold they cross the priority sliding left (about 0.2 s).
- Length 15.4 s at rate 1; `paceOf(CUES)` []; `pace.mjs --steps 5.2` pass (5 landings, fastest 2,800 needs 2,700); overlap at the end frame 0.
- Frames `$OUT4/crews/r3-b5s2-1920-end.png`, `r3-b5s2-1280-end.png`; film `r3-b5s2-1920.mp4`.

Request to ANSWER (optional): export `Formula` (and its x), so press 7 need not draw `Head` at k 1e-4 to carry it.

## Round 3 (hand-back about 01:35 IST, 11 Dec)

Done (loop4 merged, pace.mjs reading a run's pace each frame):
- 1, the dashed outline after "BCC Food Court": it fades out while our slip travels from Sanitation's hand to our row (1.5 to 2.4 s). It marked where the slip had been; the slip is now beside its crew, so the row keeps no mark. On the end frame it is gone.
- 2, our crew's mark: the same tick as the other three crews, at the same place in the column, with our slip beside it (its centre 45 units to the tick's left, in the room our short priority bar leaves), no longer one merged glyph. The magnifier stays on the slip until that tick lands. Checked on the 1920 end frame scaled to 640x360 (`r4-b5s2-640-backrow.png`): tick and slip read apart.
- 3, the back row: the ×N chips grow from PT.min to PT.body (30 to 32) during the fold, chip stroke 0.55 to 0.75; the time windows go from INK.soft (0.94) to full cream; "Placed ahead" is PT.body. Line 2's longest row (Women safety ×4 · 21:00–24:00) ends at 591 units, the priority at 612. The opening still matches press 6 (0 pixels at 3% fuzz; exactly, the same 47 antialiased pixels, at most 9 of 255).
- Length 15.4 s; `paceOf(CUES)` []; `pace.mjs --steps 5.2` pass (5 landings, fastest 2,800 needs 2,700); overlap at the end frame 0; words under 18 px at 1280x720: 0.
- Frames `$OUT4/crews/r4-b5s2-1920-end.png`, `r4-b5s2-1280-end.png`, `r4-open-p6-end.png`, `r4-open-p7-500ms.png`, `r4-b5s2-640-backrow.png`; film `r4-b5s2-1920.mp4`.

## Round 4 (hand-back about 01:50 IST, 11 Dec)

Done (loop4 merged):
- 1, line 2 at the back row: during the fold the department words and the time window go to full cream (from INK.soft 0.94), the chip outlines from 0.55 to 0.95 and 1.5 to 2 units, and the ×N chips from 30 to 34, growing downward so their top stays clear of line 1's baseline. The longest line 2 (Women safety ×4 · 21:00–24:00) ends before the priority column, which slides to 20 units further right than before (PRIO.x 625; the crews' column, the list's edge and the map moved 15 to 20 units with it).
- 2, the formula: press 7 now draws its own copy of "Priority" and the formula with its legend (`cover/formula.tsx`, ANSWER's Formula's values at k 0), so it grows one size (30 to 32) and goes to full cream as it slides left; the legend's chip outline brightens with it. The `Head` at k 1e-4 is gone.
- Opening at 500 ms against press 6's end frame: 0 pixels at 3% fuzz; exactly, 47 antialiased pixels, at most 9 of 255. Probe 5.2: pass, 5 landings, fastest 2,800 (needs 2,700). Length 15.4 s. Overlap at the end frame 0; words under 18 px at 1280x720: 0.
- Frames `$OUT4/crews/r5-b5s2-1920-end.png`, `r5-b5s2-1280-end.png`, `r5-open-p6-end.png`, `r5-open-p7-500ms.png`, `r5-b5s2-640-backrow.png`; film `r5-b5s2-1920.mp4`.

## Round 5, gate Q7 (hand-back 02:15 IST, 11 Dec)

Measured on the production dev build (vite build + preview on 5616), `capture.mjs perf --beat 5 --step 2`, machine load average 50 to 110 (Blender, Java):
- Before: work median 18.6 ms, p95 31, worst 224.4 (3,459 nodes; 2,456 of them are the eight GroundPools' cells).
- What cost: (1) fading the masked map's opacity (2,500 nodes repainted each frame, 40 to 90 ms frames for 0.7 s); (2) the map and the tree swap mounting mid-step; (3) every row re-rendered every frame.
- Done: the map's still layer (ground, 56 lights, pools, BCC) is one memoized component mounted at the step's start; it arrives by a cover of press 6's own ground (its dark and lamp, clipped to the map's region) fading off it, which over that ground is the same picture as the map at k. The rows are memoized on their own clock (t only inside their slip and crew-landing windows; held between). The opening is drawn by the scene itself from 0 ms (no swap from ANSWER's tree at 500 ms).
- After, at the commit (d72c3fc): work median 6.8 and 9.9 ms (earlier runs 7.2, 6.7, 8.0, 9.1); p95 17.7 and 26.7; worst 46.4 and 149.1. 5.1 in the same minute: median 5, worst 25.4 (earlier 97.4).
- Not inside: the worst. The heaviest window left is the 1 s fold (18 to 25 ms frames: all eight rows redraw with interpolated text sizes, moving clips and the dim lifting); the rest of the step runs at about 5 ms. Getting the fold under 12 ms would mean changing what shows (snapping sizes instead of growing them, or fading instead of folding).
- Checks: the opening at 0 and 500 ms against press 6's end frame: 0 pixels at 3% fuzz (50 exactly). The end frame against round 4's: the list identical at 3% fuzz; the map differs in 194 pixels (the crews' idle pose and the chief's glow at a different life). Probe 5.2: pass (15.4 s, 5 landings, fastest 2,800 needs 2,700). Build passes.
