# TABLES (B18): "Each report becomes signals" (beat 2) and "Six months of Indore, simulated" (beat 3)

Built from `docs/briefs/B18-final-polish.md` (R91, R92; the two screens' sections, the six rules, appendices A to C) and `docs/polish/LANES.md` ("What the lead laid down"). Owns `loop/scenes/b2/` and `loop/scenes/b3/`. Port 5704. Frames: `$OUT5/tables/` (`OUT5=/Users/hrishikesh/code/indore-saathi/.claude/worktrees/polish/out/polish`).

## Cue sheet (written 23:00, before drawing)

Times are ms from the screen's start, rate 1. A block ends within 300 ms of its last motion. Nothing moves between presses (no ambient life on these two screens).

### Signals (beat 2), 7 blocks, about 9.4 s

| # | Block id | Starts | Ends | What lands (in order) |
| --- | --- | --- | --- | --- |
| 1 | `signals-report` | 0 | 1500 | 0: the card rises in (400) with "Sample report" under it; 250: the bins photo (left 55%, rounded frame) fades in (450) with "Sample photo"; 500: the centre's plan fades in (450) with "Brilliant Convention Centre" under it; 950: the pin drops at the food court (300), "food court" beside it (300). |
| 2 | `signals-read` | 1500 | 3100 | 1600: the reading sweep under the card's lines (700); 2250, 2450, 2650: Where, When, What write in at the row's right end, each label over its value (300 each); the sweep fades by 2950. |
| 3 | `signals-recent` | 3100 | 4400 | 3150: the slips icon, "Recent reports", its question (300) and the rule (400); 3450: six signals, 90 ms apart, each name plain and its value yellow (300): last lands 4200. |
| 4 | `signals-time` | 4400 | 5500 | the clock icon (hands at the report's 19:10), "Time", its question, rule; three signals (last lands 5300). |
| 5 | `signals-weather` | 5500 | 6600 | the cloud with rain, "Weather", question, rule; three signals. |
| 6 | `signals-calendar` | 6600 | 7700 | the calendar page (the day from `SUMMIT_DAY`), "Calendar", question, rule; three signals. |
| 7 | `signals-now` | 7700 | 9100 | the pin with its pulse rings (drawn, still), "Right now", question, rule; three signals; 8600: "18 signals for the models" (300). |

Layout (1600 x 900 units): top row y 16 to 236: card (s 1.16, 464 wide) | photo 230 x 220 | plan 420 x 220 | Where/When/What (label quiet over value). Captions on one line under the row. Groups from y 300 in three columns: Recent reports (col 1); Time over Calendar (col 2); Weather over Right now (col 3), so his order reads left to right, then the lower row. Every name plain (cream, regular weight); every value yellow (`C.accent`), bold; nothing marked as changed; no arrows.

Words a block: 1: Sample report, Sample photo, Brilliant Convention Centre, food court, 19:10 (9; the card's own sentence is the sample, not counted). 2: Where, When, What with their values (12, from `round5.recap.signals`). 3 to 7: the name and its question (at most 6); the signals are table cells. 7 adds "18 signals for the models" (5).

### History (beat 3), 4 blocks, about 4.6 s

| # | Block id | Starts | Ends | What lands |
| --- | --- | --- | --- | --- |
| 1 | `history-rows` | 0 | 1500 | 0: the header (400) and its heavy rule (500); 150: the column lines draw down through the header and the first two rows (600); 600: example row 1 (its cells fade in together, 400); 900: row 2 (400); brass marks grow with their lines. |
| 2 | `history-more` | 1500 | 2100 | 1550: row 3 (400) and the column lines extend under it (400). |
| 3 | `history-length` | 2100 | 3300 | 2150: thin rules write top to bottom under row 3 (600), the column lines extend through them; 2700: the three counts (180 days, 56 places, 20,155 reports) and the legend land together (350). |
| 4 | `history-tonight` | 3300 | 4500 | 3350: "Tonight" and the row's amber band (300); 3500: tonight's cells (400), the report's own sentence in column one; 3850: the two red "?" boxes (300) and, under each, its red question ("Reports tonight?", "Hours to fix?", two lines each) (300). |

Layout: eight columns across the full 1600; a vertical line at every column edge (2.5 units, cream 0.42) and a heavy rule under the header (3.5 units, cream 0.6); every cell padded 16 each side; row height 112 (2.4 x 30 is 72); three example rows (one with an event at BCC, one with a festival, one with nothing on, picked by that rule from the samples until FIGS sends three short ones). Red is `AGENT.emergency` (#FF5A47), on the two boxes, their "?" and the two questions only.

## Calls

- [D] The cue sheet as written above was checked with the advisor (23:02). What it changed: no text inside the icons (the calendar page shows a grid of dots, not the day; the clock has hands only, set from the report's own "19:10"); the history's column lines stop at the counts' band; every scene draws from `t` only, never from the block; `Shift`, `Legend`, `SHOW`/`signals_show` and `say('legend')` are gone from `b2/`; the photo is bottom-aligned so the bins' feet and the spill stay.
- [D] The centre's "plan" is drawn top-down, north up, from the set's own ground plan `loop/sets/bcc.data.json` (OSM's roads, buildings, the hall's outline, the food court's point; read only). `loop/sets/bcc.tsx` exports no plan: beat 1 draws a perspective street view, and R91 asks for "the map". Nothing in `sets/` is edited.
- [D] Where, When, What take their values from `round5.recap.signals` ("BCC Food Court", "18:00 to 21:00, Monday", "Bins overflowing"), the same strings the loop's Signals card quotes, so the two screens agree. Round 4's chip typed ", to" and the date in the scene; those are gone.
- [D] Where, When, What sit as a small list (the label quiet over its value) at the top row's right end; no boxes (the row had no room for boxed chips beside the photo and the plan).
- [D] The groups keep round 3's three columns (Recent reports; Time over Calendar; Weather over Right now), so his order reads left to right, then the lower row, with no column moving between presses.
- [D] Icons: cream line drawings with a faint fill; one amber dot on the calendar page marks tonight (the citizen's amber). No circle round an icon (ART).
- [F] Names plain (cream, weight 600), values yellow (`C.accent`, weight 800); no "Bright: changed by this report.", no arrow, no before value.
- [D] History: the three example rows are the ones FIGS named (`ex_1`, `ex_2`, `ex_5`: Tue 9 Jun, nothing on; Sat 18 Jul, an event at BCC; Fri 18 Sep, Ganesh Chaturthi), with those short words. Without the keys, a rule picks an event night, a festival night and a quiet night.
- [D] History: columns 350, 190, 240, 200, 185, 130, 175, 130 (Nunito's widths plus 16 each side); rows 120 high (three lines of 30, for "Monsoon / Rain the / day before"); column lines 2.5 units at cream 0.42, the header rule 3.5 at 0.62, row rules 2 at 0.3; tonight's row between two heavy rules.
- [F] The two "?" boxes, their "?" and "Reports tonight?" / "Hours to fix?" in the one red, `AGENT.emergency` #FF5A47 (C112: nothing else red). Each question sits in two lines straight under its own box (no leader lines).
- [D] Round 4's fold (six rows collapsing into rules) is gone: block 3 writes the thin rules fresh under row 3, the column lines through them, and the three counts in a band in their middle.
- [D] Table cells (the signals, where/when/what, the history's header and cells) carry `data-pace="row"`, so `check.mjs --words` counts them apart from the screen's words.

## Round 1 (hand-back 23:22 IST)

Landed: both screens are one `Part` each with loop.json's block ids (`b2/index.tsx`, `b3/index.tsx`: `export default beatOfParts([part])`), every block stepping on its own press. Files: `b2/cues.ts`, `lay.ts`, `parts.tsx`, `icons.tsx` (new), `plan.tsx` (new), `index.tsx`; `b3/cues.ts`, `table.tsx`, `index.tsx`. Nothing outside these folders imports them (checked); `HIST_OUT` stays exported.

Checks (dev page on 5704):
- `node scripts/loop/pace.mjs --port 5704 --steps 2.1,...,2.7,3.1,...,3.4`: all eleven pass (motion 0.5 to 1.5 s a block, tails 100 to 250 ms). Signals 7 presses, 9.1 s; history 4 presses, 4.5 s.
- `node scripts/loop/check.mjs http://localhost:5704/`: b2-s1 to b3-s4, every number from its own data, no banned word.
- `node scripts/loop/check.mjs --words http://localhost:5704/`: every block within budget (the most: signals-now lands 12; history-tonight 6 plus its cells).
- `npx tsc --noEmit` and `npm run build` pass.

End frames, every block at 1920x1080 and 1280x720: `$OUT5/tables/r1/b2s1..7-{1920,1280}-end.png`, `$OUT5/tables/r1/b3s1..4-{1920,1280}-end.png`.

## Round 2 (hand-back 23:40 IST): the lead's list of 23:24

1. History block 3 reads as rows: five squeezed rows under row 3 (36, 27, 20, 15, 10 units high), each fainter than the one above (0.78 down to 0.22), the column lines running through them and a faint bar where each cell's words would be; the three counts on their own clear band under them, nothing through it. No new words needed. [D]
2. Signals' top row shares one top and one bottom edge: the row is the card's own height (195); the photo and the plan frames match it; Where, When, What are a fourth column, a small table of three rows between rules on the row's top and bottom edges (label quiet, value beside it, the label column sized from the widest label). The plan is 372 wide to give that table room; "Brilliant Convention Centre" still fits under it. [D]
3. Recent reports is 668 wide (gaps 44), so "Reports at neighbouring places, last 7 days" keeps one line at 1920 and 1280, at 30 units. A group's question now starts at the column's left edge under its icon, so the longest ("What is the weather doing?") stays inside its 422-wide column. [D]
4. History at 1280x720: "Tonight", the red questions and the legend sit inside the frame, clear of the footer line. To make room: example rows 100 high (two lines; the weather column is 300 wide so "Rain the day before" keeps one line), tonight's row 120 (the report's own sentence in three lines), the pad 14 each side, 64 units between the counts and tonight's row. [D]

Checks: `pace.mjs` on 2.1 to 2.7 and 3.1 to 3.4: all pass (signals 9.1 s, history 4.5 s of motion). `check.mjs`: every number on b2-s1 to b3-s4 from its own data, no banned word. `check.mjs --words`: every block of mine within budget (the failures it prints are on beats 1, 4 and 6). `npm run build` passes.

Frames: `$OUT5/tables/r2/b2s1..7-{1920,1280}-end.png`, `$OUT5/tables/r2/b3s1..4-{1920,1280}-end.png`.

## Round 3 (hand-back 00:05 IST): the lead's list of 23:43 and 23:49, after the round 1 reads

1. History's reports column: FIGS's header "Reports, last 7 days" (merged from polish at 23:50) takes two lines ("Reports," / "last 7 days") in a column sized from its own header (176 wide); tonight's cell now shows FIGS's 1, the same count as the tree's question and the signals screen's "last 7 days". [F]
2. Two weather facts read as a list: "Monsoon," on one line, "rain the day before" on the next. [D]
3. "Event at BCC" stays two lines ("Event" / "at BCC"). Every column is now its longest line plus a pad of 10 each side; with the weather's second fact on one line (264) and the reports header (154) that fills the 1600 exactly, and "Event at BCC" on one line needs 30 more. The weather read was the reader's finding, so it wins; the solver gives Event the room first if any is ever left. [D]
4. The counts sit in a quiet box (fill 5 %, a 24 % rule, corner 16), 16 below the squeezed rows, no column line through it, so it reads as a summary, not a row. [D]
5. The back row: the three figure columns (reports last 7 days, reports that night, hours to fix) are drawn at 36 and bold, all three alike, so 2.8, 5.6 and 5.4 read at half scale. The two red questions under tonight's boxes are kept 36 apart and inside the table's right edge (the fix column's label is wider than its column). [D]
6. Signals: a key line for the yellow ("Yellow: what the models get" or FIGS's words) is drawn in the Recent reports column under its last signal, landing with the first values, from `beats[1].labels.yellow_key` (beside FIGS's `red_key`, same shape: the words before the colon drawn yellow, the rest plain); it draws nothing until FIGS adds that word. Tried with a local copy of the word (not committed): within budget (signals-recent 10 words landing), captured at 1920 and 1280, clear of "18 signals for the models". [D]

Checks (23:55): `pace.mjs` on 2.1 to 3.4: all pass (signals 7 presses, 9.1 s; history 4 presses, 4.5 s). `check.mjs`: every number on b2-s1 to b3-s4 from its own data, no banned word. `check.mjs --words`: all eleven blocks within budget. `npm run build` passes.

Frames: `$OUT5/tables/r3/b2s1..7-{1920,1280}-end.png`, `$OUT5/tables/r3/b3s1..4-{1920,1280}-end.png`.

## Open

- History: if a reader still takes the squeezed rows for decoration, a short label there would need a word from FIGS (none asked yet).
- History: "Event at BCC" wraps as "Event" / "at BCC" (round 3, item 3).
- Signals: the yellow key waits on FIGS's `beats[1].labels.yellow_key` (3 to 5 words, "Yellow: ..." like `red_key`).
- History: for "Event at BCC" on one line, the weather cell would have to break after "rain" ("Monsoon, rain" / "the day before"), which frees the 30 units; the lead decides.
- Signals: the plan's "food court" label sits on a halo over the roads; the plan has no north mark or scale (not needed for the read, left out).
