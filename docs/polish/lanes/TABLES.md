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

## Done

## Open
