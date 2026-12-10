# EDGE (B16): presses 0 to 3, paced and trimmed

Built from `docs/briefs/B16-loop-round-4.md` ("Presses 0 to 3", R79, R81, C71, C78, "The word budget", "Pacing", appendix A). Owns `loop/scenes/b1/`, `b2/`, `b3/`, `loop/Arrival.tsx`, `loop/Future.tsx`, `loop/future.css`, `loop/future-art.tsx`.

## Round 4 (the frame budget on 1.1 and 1.2; the lead's list, 01:56)

Measured on a production build of the dev page (`capture.mjs perf --beat 1`, 1920x1080) with the machine at a load average of 47 to 103 on 10 cores.

- Before (loop4 at 8a9fbe8): 1.1 work median 30.8 ms (14.2 in the lead's run), worst 286; 1.2 median 22.7, worst 104. Split: React's render was about 7 ms a frame, the rest style and paint.
- The cost was the near ground's standing cast: the four vendors and Gate 2's queue of six, whose rigs were drawn again every frame for an idle (breath over 3.6 s, a slow hip sway, a blink) that moves under a pixel. `b1/bcc.tsx` now draws them in a memoized `Standing` on a life clock stepped at 125 ms (8 a second), so they are drawn on one frame in 7; the bins and their overflow are a memoized `Bins` of `heap` alone. The volunteer's guiding arm, the cars' brake lights, the auto's passenger, the man and the woman stay on the full clock. Render went from about 7 ms to 4.
- After, two runs: 1.1 work median **10.9 and 10.1 ms**; 1.2 **11.3 and 12.2 ms** (two more runs with the agents also stepped: 11.3 and 12.1, no gain, so reverted). Worst 112 to 212 (1.1) and 77 to 166 (1.2): **over 33**, and the gaps show it is the machine (366 of 453 frames over 33 ms on 1.1 in every run, before and after).
- What is left on 1.2 is paint, not React: the camera pushes in, eases out twice and drifts over the held end, so the whole picture is repainted every frame. Cutting it means a still camera or a lighter set, which changes what shows, so I stopped there (the lead's rule).
- The picture: 1.2's end frame is byte-equal before and after; 1.1's differs in 143 pixels (the queue's and a vendor's idle a 125 ms step apart); the arrival-to-1.1 sheet (12 frames) differs in 139 pixels, all edges of the same figures. Lengths 7.5 s and 9.2 s; `pace.mjs --steps 1.1,1.2` passes; `npm run build` passes. Beat 6's closes draws the same `Bcc`, so its standing cast steps the same way.

## Round 3 (the lead's list, 00:56: the strangers' reads)

Lengths unchanged (45.9 s); `pace.mjs` passes on 1.2 and 3.1; `check.mjs --words` passes; build passes.

1. 3.1: every folded rule gets faint cell ticks at the column lines (`table.tsx` `Ticks`), written with its rule, so the bands read as this table's rows squashed.
2. 3.1: tonight's event cell reads "Summit at BCC" (new key `event_tonight` in beat 3 of `loop.json`; history nights keep "Event at BCC"), wrapped to its column as "Summit" / "at BCC", BCC still marked real.
3. 1.2: "Sample reports" no longer sits alone at the top right: it stays where 1.1 left it (bottom left), then settles beside the card row, left of "Dark road: unsafe to walk", as the camera pulls back to the end frame (off).
4. 3.1: the table's quiet lines (a slot's hours, "Nothing on") at 0.7 of cream instead of the kit's quiet 0.52 (`table.tsx` `QUIET`).

New end frames, `$OUT4/edge/`: `b1s2-1920-end.png`, `b1s2-1280-end.png`, `b3s1-1920-end.png`, `b3s1-1280-end.png`; the film `b3s1-1920.mp4`.

## Round 2 (the 46 s budget; the lead's list, 00:28 and 00:35)

Presses 1 to 3: **45.9 s** at rate 1 (round 1: 81.8 s). 1.1 7.55 s + 1.2 9.17 s = 16.7 s (target 15); 2.1 11.2 s (13); 3.1 18.0 s (18). `pace.mjs --steps 1.1,1.2,2.1,3.1` passes all four (with the lead's 00:25 probe: signs not words, new text in the opening a landing); `paceOf` [] on all four sheets; `check.mjs --words` (static) passes; `npm run build` passes.

- 1.1: round 3's choreography through a warp (`b1/cues.ts` WARP1): the three reports at about 1.3x (round 3 played the step at 1.3), the evening between them faster (the pan to her and her glance at about 1.9x), the pull back to the hold at 1x. The hold's three words land at 5.55 s; 2 s of rest; 1.2's first landing comes 3.35 s after them (their read time, 3.3 s). The place and the date ("BCC, summit night 14 Dec 2026") go: the band's title says it.
- 1.2: no pause on any name (round 1's warp paused on each). The rise and each throw take 0.9 s; "The chief" lands with the rise; Sanitation and Traffic land as their cards arrive (each 1.2 s or more apart); the poster moment is round 3's again (5,300 old ms); the dark road's two names, "Eight AI agents · Four on tonight's reports" and "We follow this one." land together, the step's one last landing, then 2 s. The four that wait are labels on figures: off.
- 2.1: "Claude reads the words" goes (the band's line: "Claude reads it. The city adds context."); the chips rise to the card's top. Chips: a small table (the first its read time, then 1.4 s each). The five group names land as one; two names shortened in `loop.json` ("The city's calendar" to "Calendar", "The city right now" to "Right now"); each group's question and its signals are read on the hold (off). `why_recent` is read from `loop.json` ("Reporting here lately?"); the stand-in is gone. The legend and "18 signals for the models" land together, the last landing.
- 3.1: the header is the lead's 14 words ("Report · Where · When · Event · Weather · Last 7 days · Reports that night · Hours to fix"; `h_report`, `h_on`, `h_week` in `loop.json`). Four rows instead of six, at the row rule's floor (1.4 s); the two that fold are samples 1 and 2, the two kept are samples 5 and 6, so the end frame's rows are unchanged. The fold and the counts with the legend land as one. Tonight's row, its two "?" boxes and the two questions land together, the last landing. `q_reports` and `q_fix` untouched (Q3).

Calls (round 2):

- Press 1 stays 1.7 s over its 15 s; 2.1 comes in 1.8 s under. Getting press 1 to 15 s would need 1.1 at about 1.8x (round 3 was 1.3x) or one throw cut.
- All four agent names on 1.2's front rank stay counted (they pass without a pause); the dark road's two wait to land with the label, the last landing, so no read time is spent between.
- "We follow this one." lands with the label and the dark road's names (one last landing) rather than after them.
- Four history rows, not six: the cheapest cut of 2.8 s that keeps the end frame.

Open: the closing page stays as built (the lead's call, 00:26: under 8 s, not probed).

Paths (`$OUT4/edge/`, replaced at 00:50): `b1s1`, `b1s2`, `b2s1`, `b3s1` end frames at 1920 and 1280 (`-1920-end.png`, `-1280-end.png`), and the film of 3.1, `b3s1-1920.mp4` (20 s with its tail).

## Round 1 (hand-back 11 Dec, about 00:30 IST)

Done:

- Pace (R81). Every step at rate 1 passes `scripts/loop/pace.mjs` (the lead's probe) and KIT's `paceOf` on its cue sheet (`b1/cues.ts`, `b2/cues.ts`, `b3/cues.ts`; the scenes read their times from them).
  - 1.1: 8.0 s to 10.0 s. Only its length and two labels' times: the hold's three words (8 words) get their read time before 1.2 rises, and a 2 s rest; the place and date stay up 2.5 s (they were up half a second); the sample tag lands with them.
  - 1.2: 7.4 s to 18.8 s. Round 3's choreography untouched, played through a time warp (`b1/cues.ts` WARP, `oldOf`): the rise and the three throws take 0.9 s or more (the jam's was 0.29 s), the clock pauses while each name is read (the life clock still breathes), the first pull back ends as the dark road's halves land, the poster pull back waits for the two agents' acts.
  - 2.1: 13.0 s to 23.0 s. "Claude reads the words" and the sample tag land together; the three chips are rows (the first gets its read time); each group's name and reason fade in together as a row of the signals table, 1.7 s apart; the 18 signals write after them, read on the hold; then the legend, then the figure.
  - 3.1: 16.0 s to 30.0 s. The header is the table's first row (20 words, its full read time; row 1's sample words write meanwhile); each row's cells land together after its sample words; rows 1.4 s or more apart; the counts and the short legend land together; tonight's row; the two questions one at a time.
- Sentences off (R79). 1.2: `say('agents_label')` ("Eight AI agents · Four on tonight's reports"), landing with the four that wait. 2.1: `say('end_label')`, one line. 3.1: "Every thin line is one more row like these." and "The models learn to fill this cell." are gone; the legend is `say('legend_short')`. `check.mjs --words`: b1-s1 30, b1-s2 48, b2-s1 16, b3-s1 11 words, all within budget.
- Press 3 ends on the two questions (C71). An eighth column, "Hours to fix" (`say('h_fix')`), showing FIGS's `fix_s` on the history rows (2.8, 5.6, 9.3, 2.0, 5.4, 7.2); tonight's row is written last, bright, ending on two amber-boxed "?" cells; "Reports tonight?" (`q_reports`) and "Hours to fix?" (`q_fix`) land one at a time under them, each tied to its cell by a short amber line. Header type steps from 32 to 30 (the floor) so eight columns fit the safe width.
- Pace marks: the citizens' words on every card, the 18 signals, the moved and repeated names in 1.2, the held slips are `data-pace="off"`; table rows, chips and group names are `data-pace="row"`.

Paths (`$OUT4/edge/`): `b1s1-1920-end.png`, `b1s1-1280-end.png`, `b1s2-1920-end.png`, `b1s2-1280-end.png`, `b2s1-1920-end.png`, `b2s1-1280-end.png`, `b3s1-1920-end.png`, `b3s1-1280-end.png`, and the film of 3.1.

`paceOf`: [] on 1.1, 1.2, 2.1, 3.1. `pace.mjs --steps 1.1,1.2,2.1,3.1`: all pass (fastest gaps: 1.1 6.2 s for 3.3; 1.2 2.2 s for 1.8; 2.1 1.4 s for 1.4; 3.1 7.3 s for 6.9).

Open:

- The arrival and the closing page are unchanged. The closing page (`Future.tsx` AT) does not meet the rule: its three years land at 2.3, 3.7 and 4.8 s, the hook at 5.0 and 5.25 s, the name at 6.55 s and the tagline at 6.85 s, inside M8's 7.5 s cap on the build. Meeting R81 would take the build to roughly 20 s, so it is the lead's call (M8 against R81); it then holds, so all of it is readable on the hold.
- The rule's cost: my four steps went from 44.4 s to 81.8 s on stage. The biggest single costs: 3.1's header (6.9 s of read time) and 1.2's 13-word poster landing (4.8 s).

Calls (one line each):

- 1.1's three report lights (phone to card, 0.6 to 0.7 s) are treated as the report opening in its own shot, not a cause travel; left as they were (stretching them cascades through the woman's lamp and pans).
- 1.2 is retimed by a time warp over round 3's clock rather than redrawn, so no pose, shot or card path changed; only the pull backs' keyframes and two label times moved.
- The four that wait ("Water", "Roads", "Emergency", "Event ops") count as read words: they land with the agents label as one 13-word landing (4.8 s). Marking them off would save 1.5 s.
- 2.1's 18 signals are table cells read on the hold (`data-pace="off"`); the group names and reasons are the rows the audience reads as they land. Reading every signal as it lands would take 25 s.
- 3.1's header counts as the table's first row and gets its full read time (6.9 s); row 1's sample words write slowly during it.
- A row's cells now fade in together after its sample words (they wrote cell by cell), so each row is one landing; R65's order stands: the query is written, then its parameters fill.
- 3.1's legend lands with the counts (the table's summary) rather than during row 1.
- "Has this place been reporting lately?" is six words: a stand-in "Reporting here lately?" in `b2/index.tsx` (WORDS-TODO beat 2 why_recent) until FIGS shortens `why_recent`.

Word requests (FIGS): beat 2 `why_recent` → "Reporting here lately?" (five words at most, R79). Beat 1's `agents_line`, beat 2's `end`, beat 3's `last`, `fold` and `legend` are no longer read by my scenes (except `legend` as a fallback) and may leave at the cleanup.
