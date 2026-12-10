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
