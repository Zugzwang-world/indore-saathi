# B16: the loop, round 4: the answer, the crews, the loop closed, the result

From the thinking partner, 10 Dec 2026, about 21:00 IST, written against main at `59bf1e4`. Production serves B15's chapter 6 (merge `38bd31a`, tag `loop3`; round 2 is tag `loop2`). Between 20:32 and 20:43 IST the founder walked chapter 6 on production and sent three notes with five screenshots. His verdict: the screens from the decision tree onward are too wordy, their figures do not explain themselves, some animations run too fast to read while he speaks, and the chapter needs a real ending. He asked for one unattended run of exactly 4 hours on Opus 5.5 at xhigh that does all of it and spends what time is left improving every screen he showed. Build from this brief and say so in the hand-back.

**Size:** L. One lead, seven lanes in parallel worktrees, and short-lived agents that read and walk.

**Unattended.** Ask the founder nothing, open no key box, start nothing that needs a login from him. Where this brief does not fit what you find, make the smallest sensible call, log it in `docs/loop4/LOG.md` and keep moving.

**Read with it:** `docs/briefs/B15-loop-round-3.md` and `docs/loop3/LOG.md` (what is live now, and why), `docs/briefs/B14-loop-round-2.md` (the engine, the contracts and "Leave alone" still stand where this brief does not change them), `docs/loop2/LANES.md` and `docs/loop3/LANES.md` (how a lane works on this Mac), `docs/loop2/ART.md` (the lamp-light world: its palette and type stay).

## Whose words these are

Every requirement and every screen word carries one of three marks. The lead keeps the marks in the log and in DECISIONS and never logs a **[D]** or a **[C]** as the founder's.

- **[F]** The founder's own, from his messages of 10 Dec 2026 (20:34, 20:37, 20:42 and 20:43 IST). Not cut, softened or traded away by any critic, stranger or lane.
- **[C]** The project coordinator's restatement or call, told to him at the time. He has not contradicted it. Built as a default; he can overrule it.
- **[D]** The thinking partner's draft or design call. The lead and the lanes may change a **[D]** when a stranger does not understand the screen or the files say otherwise, and log the change. Screen words live in `loop.json`, so the founder changes any of them in one file.

## What the founder said (R72 to R82, all [F])

- **R72. The tree screen's right side becomes an infographic.** "This decision tree slide is way too verbose, and this right side is way too verbose. I am also not even understanding what exactly is happening in each decision tree. So make the right side a very amazingly articulated infographic so that it matches well with what is happening in the decision tree... very concise, crisp text to show exactly what's happening when every decision tree is activated."
- **R73. The chief's list is an animation, not a sentence.** "The final part where the listing of the chief, that it is showing the priority order: it should not be textual. It should look like an animation of a priority order rejig based on a decision tree."
- **R74. Every number shows how and why it was made.** "Every statistics you make, it should be shown that how and why it is exactly made... everyone watching it should understand exactly what is happening."
- **R75. The 17 models table is removed.** "Completely remove this slide as it gives no logical addition to the entire product... we are just repeating one model in a table, which is very visually displeasing, and not a lot of information is conveyed."
- **R76. In its place, the answer.** "What we needed to highlight is what are the two aspects on which the model is giving the answer... AI is going to forecast these two questions. Make an infographic of how each of these agents is answering this question for its cell... what is its prediction, how should we rank, how should each of the agents be activated to answer these two major questions. That is how we can schedule and manage our crews... This slide has to be a logical bridge between first the question which AI had to answer, then what we did to make it happen, which was decision trees, and here is the conclusion of what exactly is the answer for these two questions, so that in the next slide I can show that the crews are going out."
- **R77. The crews screen is places sorted by severity, then covered.** "I don't like this 8 out of 10 dot animations and this block. I can't really understand what they even mean... it is actually the rank of severity. This screen should be an animation of these places and then sorted according to the severity and the AI model's decision, how these are sorted, and then how all these places are covered. You're just repeating that it's 45th of so many. People won't understand what is 45. You have to exactly show that it is the severity."
- **R78. The loop closes on screen.** "'It becomes history and one more dot on the 8 of 10 is added': this is a very meaningless animation. Rather show all the queries which got resolved go back to the chief, and then this model improves. Here you can bring back the loop and conclude that we have completed the loop, after showing this animation of BCC being conducted properly as per our predictions."
- **R79. The sentences come off, everywhere.** "I don't want all these verbose statements like I have screenshotted ['It has not seen this summit. It learned from 13 simulated event nights at BCC.' and 'On 28 hidden nights it named more trouble spots than the best simple rule.']. Remove these from all the screens, as they are just not required in the presentation."
- **R80. The last scene is the result, bold and numeric.** "Use this screen where everything is working amazing in the background to show important pointers of what we achieved in an infographic way... I want you to include the cost per query which we have derived, and a little animation about its calculation... we are concluding everything: we have completed the loop and we are showing people in an infographic and numeric and bold symbolic way, not verbose way, what exactly have we achieved with our simulation and our model. Not only right now, but also how better can we make it in future in 2036. This will be my opening for the last slide."
- **R81. Slower, so it can be read.** "Certain animations were too fast, so slow them down so that people can see the animations happen and actually read what was there in the animations while I talk. This is very important, to pace it a little."
- **R82. Use the four hours.** "Create a brief which runs for 4 hours exactly and completes whatever we have said, and also improves, as 4 hours is a lot of time, whatever screen which I have shown."

The Hindi song lines inside his 20:42 message were accidental (coordinator, told to him). They are not a requirement and appear nowhere.

## Calls (C60 to C78)

- **C60 [C]. "Is this report real?" is a small badge, not a column.** It does not feed the crew plan. One small mark on our bins report on the answer screen; nothing more.
- **C61 [C]. The cost figure comes from the repo, never from memory.** It is there: `COST_PER_REPORT_USD` = 0.0132 in `web/content/numbers.json`, measured by `scripts/bench/run.py` on 27 Nov 2026 (the app's own spend ledger before and after 30 test reports, divided by 30; transcription, Claude and voice). "Cost per query" on screen is this cost per report.
- **C62 [D]. Severity is the chief's own score, and the screen shows its sum.** `web/server/model/forecast.ts` ranks every cell by: expected reports × the department's weight × (1 + open issues here / 5). That product is what "45th" means. Wherever a rank shows, the product that made it shows with it (R74, R77). The weights are in `web/content/model/state.json` (`severity`).
- **C63 [D]. A cell is one place, one department, one time slot.** The chief's list has 2,352 of them: 56 places × 7 departments × 6 time slots (Emergency is ranked for officials only and is not on this list). The screen says so once, as that product, where the list first appears (R74).
- **C64 [D]. Three reorders, three sizes, so nothing repeats (R70 stands).** Press 4: only our row climbs, from 69th to 45th, among its real neighbours. Press 5: no sorting; the answers arrive. Press 6: the whole list sorts, once, and crews go down it.
- **C65 [D]. The two questions are asked on press 3 and answered on press 5.** Press 3 already ends on tonight's row with an empty cell. It now ends with the two questions as two empty cells: reports tonight, hours to fix. Press 5 fills exactly those two cells. That is the bridge he asked for: the question, the trees, the answer, the crews (R76).
- **C66 [D]. The fix-time answer comes back, as a forecast for a cell.** In round 2 he removed the time-to-fix panel and its replay figures (R58). R76 now names fix time as one of the two questions, so the cell's predicted hours show (ours: 7.2 h). The panel does not return.
- **C67 [D]. The ten-part bars leave chapter 6.** No "N of 10", no "evenings in 10", no `TenBar` anywhere in the chapter (R77). A chance shows only if a lane can draw where it came from in one glance; the default is the expected count and the priority.
- **C68 [D]. Beats 5 and 6 are re-cut.** Beat 5 is one step: the list sorts and the crews cover it. Beat 6 is the ending: the loop closes (one step), then the result (two steps). The street scene that was 5.2, the day 1 against day 90 comparison that was 6.2 and the "in place" scene that was 6.3 are reused as material; "Ask it about the next summit" as a separate screen is gone.
- **C69 [D]. "The model improves" is shown with the files' own learning curve.** The same model, trained on 1, 7, 30, 60 and 90 days of the simulated history, named 23, 161, 196, 214 and 222 of 560 trouble spots on the 28 hidden nights (`numbers.json`, `MODEL_DAY*_HITS_N`). Drawn as five rising marks with their counts, labelled "Day 1" to "Day 90". The site trains once and does not retrain live, so nothing on screen says "retrains" (B14's ban stands); the claim on screen is only this: more history, better forecasts.
- **C70 [D]. The result screen's numbers.** Five tiles and one sum, all from `numbers.json`, each with its origin drawn (R74, R80). See "Press 8". He removed "222 of 560" and the fix-time replay as bars in round 2; they return here as bold figures with their origin, because R80 asks for what the simulation and the model achieved, in numbers. This is the call he is most likely to change; the tiles are a list in `loop.json`.
- **C71 [D]. 2036 carries no invented number.** No file holds a forecast for 2036. The 2036 step shows pairs, today → 2036, where today's side is a figure from the files and 2036's side is an aim in words or plain arithmetic (10 years of real nights). Labelled "Our aim". If he gives numbers, they go in `loop.json`.
- **C72 [D]. The honest labels shrink to labels.** R79 takes the sentences off. What stays, because it is short and is the reason the sentences can go: the site's own footer line (the model's label, on every screen as now), "Sample report" on the bins card, "Simulated" on the history table, "Crews simulated" on the crews and street scenes, "Measured on 30 test reports" and "assumed" in the cost sum, "Our aim" on 2036. "It has not seen this summit…", "On 28 hidden nights…" and "Trained once…" leave the screen.
- **C73 [D]. Pacing is a rule that a script checks,** not a feeling: see "Pacing". No step plays faster than rate 1.
- **C74 [D]. About 10 presses, at most 165 seconds of motion** (9 presses and 99.6 s now). He speaks over the motion, so motion time is speaking time, not time added to it. One number in `loop.json` (`"pace"`) scales the whole chapter if he wants it faster or slower after seeing it.
- **C75 [D]. One infographic kit for all five rebuilt screens** (`loop/kit/info.tsx`), so they read as one system and every number's origin looks the same everywhere.
- **C76 [D]. Clarity is judged by strangers and by a back-row read,** as in B15 (C57), now on presses 4 to 9.
- **C77 [D]. No fal, no voice, no paid call.** Everything is drawn in code. B15 could not read the fal balance, and the live voice on stage runs through fal.
- **C78 [C]. Production ships if gate P passes;** tag `loop3` is the fallback.

## Not in this run

- Chapters 1 to 5, the landing, the 3D, every other page. NOW.md's open gaps outside chapter 6.
- Anything new that is technical: no feature, endpoint, model or prompt; nothing retrained; `numbers.json` is read, not rewritten.
- The README, the deck, the video, his script. They still describe round 1's chapter 6: say so in `REPORT.md`.
- Sound, logos, Hindi for the chapter's words.
- A new art direction. The lamp-light world stays.

## Leave alone

B14's list stands: everything under `web/server/`, `web/api/`, `web/shared/`, `contract/`, `model/`, `web/content/model/`, `web/content/numbers.json`, `web/content/agents.json`, `design/`; chapters 1 to 5; numbers only from the files; a size that stands for a number is in proportion to it. Also: `loop/engine/kit.ts`, `loop/engine/motion.ts`, `loop/cast/`, `loop/sets/`, `loop/art/`, and `loop/kit/` except `plain.tsx` and the new `info.tsx`. `loop/ring/` changes only as "Press 7" says.

## The chapter, press by press

Ten presses after the arrival. "Press" is the presenter's key. Lengths are targets at rate 1 **[D]**; the pacing rule decides, not the target.

| Press | Step | What plays | Built by | Length |
| --- | --- | --- | --- | --- |
| 0 | The arrival | As now | EDGE | as now |
| 1 | 1.1 + 1.2 | Three sample reports, the chief, the agents; we follow the bins | EDGE | 16 s |
| 2 | 2.1 | The bins report becomes 18 named signals | EDGE | 15 s |
| 3 | 3.1 | The history table fills; tonight's row ends on the two questions | EDGE | 18 s |
| 4 | 4.1 | One tree, read as gauges; our row climbs the chief's list | TREE | 24 s |
| 5 | 4.2 | **The answer:** every department answers the two questions for tonight | ANSWER | 20 s |
| 6 | 5.1 | **The crews:** the list sorts by priority; crews go down it | CREWS | 20 s |
| 7 | 6.1 | **The loop closes:** BCC as forecast, fixes return to the chief, the model improves | CLOSE | 22 s |
| 8 | 6.2 | **The result, today:** five figures and the cost sum, over the living street | RESULT | 20 s |
| 9 | 6.3 | **The result, 2036:** today → 2036 | RESULT | 10 s |
| 10 | The closing page | As now: his last slide | EDGE | as now |

If press 8 and press 9 read better as one, set `"hold": false` on 6.2 and say so in `REPORT.md`.

### Presses 0 to 3 (EDGE: trimmed and paced, not rebuilt)

He did not fault these screens. Three changes only.

1. **Pace.** Rates 1.3 on 1.1 and 1.2 go back to 1. Every step passes the pacing rule.
2. **Sentences off (R79).** Every caption that is a full sentence explaining the picture goes: on press 2 the end line; on press 3 the fold line and the last line; anything else the word budget (below) flags. Labels, headers, the legend and the honest labels stay.
3. **Press 3 ends on the two questions (C65).** Tonight's row is written last, in the bright colour, and ends with two empty cells under two headers that are the two questions, word for word as press 5 uses them: **"Reports tonight?"** and **"Hours to fix?"** **[D]**. Both show "?". If the simulator's rows hold each report's hours to fix (FIGS reads `model/sim.py`), the six history rows get that column too, filled; if not, only tonight's row has the second cell, set apart. Nothing else on the table changes.

### Press 4. One tree, read as gauges (beat 4 step 1; TREE)

A stranger must be able to say: "The model checks tonight's numbers for this place against thresholds, one at a time, and the result moves this place up the city's priority list."

What is wrong now (screenshot 1): five full-sentence questions, each with a second sentence under it and two pills; then four more lines of text; a rank given as words; a ten-part bar.

1. **The strip stays,** shorter: "Tonight · BCC Food Court · garbage · 18:00 to 21:00" and the three counts the tree asks about, each a number with a three-word name.
2. **The tree stays** as drawn: whole and faint, the true path lighting box by box.
3. **The right side is five gauges, one per question, level with its box (R72).** A gauge is one short scale: the threshold as a tick with its number, tonight's value as a bright marker with its number, and the side it falls on lit: **No** or **Yes**. Above the scale, the signal in at most five words ("Here, this time, last 7 days"). No sentence. As a box lights on the tree, the value travels from the strip to that gauge's marker (so the number's origin is seen, R74), the marker lands on its side of the tick, the answer lights, and the branch lights. One gauge at a time; the earlier gauges stay, quieter.
4. **Each question gets at least 3.2 s** (2.2 s now), and the pacing rule on top.
5. **The leaf becomes a number with its origin:** the path ends, and "many trees like this one, added" **[D]** resolves into the model's answer for this cell: **0.20 reports expected** (up from 0.18 before the report). No tree count (B15 C51 stands).
6. **The priority sum (C62, R74):** three factors slide together and multiply, each with a two-word name under it: 0.20 expected × 2 Sanitation × 1.2 one open report = **0.48 priority**. The before sum shows faint beside it: 0.18 × 2 × 1.0 = 0.36.
7. **The climb (R73):** a slice of the chief's list appears: real rows around 69th and around 45th (place, issue, a bar as long as its priority, its number). Our row, bright, grows its bar from 0.36 to 0.48 and climbs past the rows between, which slide down one each. Rank numbers tick at the row's left edge: 69 → 45. No sentence says "45th of 2,352".
8. **Gone:** "One small answer.", "A model adds up many small trees like this one.", the "On the chief's list…" sentence, "A garbage report here on about 2 evenings in 10" and its bar.

The end frame holds: the tree with its path, five gauges, the answer, the sum, the list slice with our row at 45.

### Press 5. The answer (beat 4 step 2; ANSWER; replaces the 17 models table)

A stranger must be able to say: "For tonight, each city department's model answers two questions about its places: how many reports to expect and how long a fix will take. Those two answers decide where crews are needed."

1. **The call-back (C65).** Tonight's row from press 3 arrives with its two "?" cells. The two questions stand large as the screen's two columns: **"Reports tonight?"** and **"Hours to fix?"**
2. **Our cell answers first.** The two "?" turn into **0.20** and **7.2 h**, each arriving from a small tree mark (the same faint tree shape as press 4, so the audience sees where an answer comes from). The badge (C60): a small tick and "Looks real" **[D]** on the bins card, from the doubt model's read of this report if FIGS can compute it; if not, no badge.
3. **Every department answers (R76).** The department agents from the cast light one after another, about 1.4 s each. As each lights, its busiest cell tonight writes in as one row: the agent's figure, the place, the time slot, and its two answers, each as a number with a bar in proportion (reports: one scale for the column; hours: one scale for the column). Sanitation's row is ours. The rows are in department order, not sorted: sorting is press 6.
4. **Last, the third column grows from the first two:** "Priority", by the same sum as press 4, one row at a time, fast but readable (the sum was taught on press 4; here each row shows its three factors small and its product bold).
5. **End frame:** the two questions, about eight rows with two answers and a priority each, ours bright. One origin line, small: "56 places × 7 departments × 6 time slots = 2,352 cells, answered every night" **[D]**.

Truth: the answers are the site's own forecast for the evening of 14 Dec with the summit on the calendar and the three sample reports in the room (`scripts/loop/room.mjs`, extended by FIGS). A row is a department's highest-priority cell tonight. If a department's fix-time answer is only held by area, FIGS says which and the row uses it. Emergency has models but is not on the public list: show its row only if FIGS can read it the same way, and without a priority.

### Press 6. The crews (beat 5, one step; CREWS)

A stranger must be able to say: "The city's places are sorted by how much they need attention tonight, and crews are sent down the list, most urgent first, before anyone complains."

What is wrong now (screenshot 3): a card that says "45th of 2,352", four places with "8 of 10" and ten-part bars, a legend sentence.

1. **Start where press 5 ended:** the same rows, in department order.
2. **The sort (R77).** The rows fly into priority order, largest first, each keeping its bar; the bars make the order visible without reading. The list then shows its length: the top rows whole, the rest folding into thin lines to the bottom, and our row held in view at its place, 45, with its bar. The sum that orders them stays in the header in three words and two signs: "expected × weight × open" **[D]**.
3. **The map.** Beside the list, the city of lights from the current 5.1 (kept: it is the right picture), with each top row's place lit in step with its row.
4. **The cover.** Crews go out from the chief down the list: a crew figure travels from the chief to each placed row's spot on the map, the row gets a tick and the crew's three-word task ("Marshals, 18:00"). These are the forecast's own decisions (`summit.tonight.decisions`), in their order. Then our row: its Sanitation crew goes to the food court because the report is open, not because of its rank; its tick lands last.
5. **End frame:** the sorted list with ticks, the map with crews at their places, "Crews simulated".
6. **Gone:** the "45th of 2,352" card, every "N of 10" and ten-part bar, the "9 of 10: on nine evenings…" legend, "Summit tonight".

### Press 7. The loop closes (beat 6 step 1; CLOSE)

A stranger must be able to say: "The evening went as forecast, the fixed reports went back into the city's record, the model got better with more history, and that completes the loop."

What is wrong now (screenshot 4): "What gets fixed becomes history." and a ten-part bar that gains one part.

1. **BCC, as forecast (R78).** The street scene from the current 5.2 (the gate, the crowd, the crews at work), about 5 s: the three fixes land one by one as ticks where they happen: the bins emptied, the jam moving, the light back on. No caption.
2. **The fixes return to the chief.** Each tick lifts off as a small report card with its tick and travels to the chief, who stands at the loop's centre. Three cards, one after another.
3. **The record grows.** The cards land as new rows on a small history table (press 3's table, small), and tonight's row gets its two "?" cells filled with what happened. One count ticks up by the three: reports in the record.
4. **The model improves (C69).** Beside the table, five marks rise left to right: Day 1, Day 7, Day 30, Day 60, Day 90, each with its count of trouble spots named (23, 161, 196, 214, 222), in proportion. The header in at most five words: "More history, better forecasts" **[D]**. Under it, small: "of 560, on 28 hidden nights".
5. **The loop comes back.** The ring grows from the thumbnail to the large loop at the stage's centre (`Step.ring`, as 6.1 does now), the travelling light makes one full, slow lap through Report, Signals, History, Models, Forecast, each stop lighting as the light reaches it, and the ring closes with one settle. 2027 lights on the year row as now. One label, the only words on the end frame beside the stops' names: **"The loop, closed."** **[D]**
6. **Gone:** "What gets fixed becomes history.", the BCC bar, "Tonight becomes one more night…", the Day 1 against Day 90 question screen as a separate step.

### Press 8. The result, today (beat 6 step 2; RESULT)

A stranger must be able to say: "These are the measured results: how fast, how cheap, and how much better than without the model."

1. **The background (R80):** the calm street from the current 6.3 (crews in place, the summit running), alive on the `life` clock, dimmed to about 45% so figures read over it.
2. **Five tiles arrive one at a time,** each a large figure, a label of at most four words, and its origin drawn small beside it (R74). **[D]**, all from `numbers.json`; FIGS confirms each and drops any it cannot source:

| Tile | Figure | Label | Origin, drawn |
| --- | --- | --- | --- |
| 1 | 2.6 s | voice note to map pin | a phone, a line, a pin; "median of 30 test reports" |
| 2 | 20,155 | reports simulated | 180 days × 56 places, as a strip of nights |
| 3 | 222 against 174 | trouble spots named | two bars in proportion: the model, the best simple rule; "of 560, 28 hidden nights" |
| 4 | 4.41 h → 4.01 h | report to fix | two clocks or two bars in proportion: first come first served, the chief's plan; "28 simulated nights, 24 crews" |
| 5 | 1.32 h against 3.38 h | fix-time forecast error | two bars in proportion: the model, a simple average |

3. **The cost sum, last and largest (R80, C61).** An animated calculation, one line at a time, each number arriving from the one before:
   - 30 test reports, voice to map to spoken reply (three small marks: transcription, Claude, voice)
   - what they cost on the app's own ledger ÷ 30 = **0.0132 USD a report**
   - × 92.48 = **about ₹1.22 a report** (the RBI reference rate of 26 Nov 2026, as `numbers.json` holds it)
   - × 1,00,000 reports a month, marked "assumed" = **about ₹1,22,100 a month**
   The ₹1.22 is the figure that stays largest. Rupees first, because the room is in Indore. FIGS writes the rupee figure by code from the two keys; nothing is typed.
4. **No bans broken:** no percentage gain, no "accurate", "correct" or "right" (B14 M6 stands). Pairs are shown as two figures and two bars.

### Press 9. The result, 2036 (beat 6 step 3; RESULT)

A stranger must be able to say: "This is where it goes by 2036: from one city on simulated data to India's cities on their own data."

The tiles step back; three pairs arrive, today on the left, 2036 on the right, an arrow between **[D]**, under a small "Our aim":

- 1 city → India's cities
- 180 simulated days → 10 years of real nights
- Simulated history → each city's own reports

2036 lights on the year row. No map of India (B15 C55 stands). This frame is what he speaks over as he opens his last slide; the next press is the closing page, unchanged except for pacing.

## The word budget (R79)

For every end frame in chapter 6 **[D]**:

- No full sentence over a scene, except the beat's one line in the band (at most 8 words) and the site's footer.
- A label is at most 5 words. A legend is at most 8 words, one per screen.
- Table cells and the citizen's own sample words do not count.
- Rebuilt screens (presses 4 to 9): at most 45 words on the end frame outside table cells.

FIGS's `check.mjs` gets a `--words` mode that walks every end frame and fails on any text run that breaks these, with a short allow-list in the file for the honest labels and the sample reports.

## Pacing (R81)

The rule **[D]**, checked by a new script, `scripts/loop/pace.mjs` (the lead's), on every step:

- **Read time.** After a piece of text lands, nothing else new lands for at least 0.9 s + 0.3 s a word (a 5-word label: 2.4 s). Numbers count as words.
- **Travel time.** Anything that moves to show a cause (a value flying to a gauge, a row climbing, a card returning to the chief) takes at least 0.9 s, and its start and end are both on screen.
- **One thing at a time.** At most one meaningful thing arrives or moves at once; ambient life does not count.
- **A rest before the hold.** The last arrival lands at least 2 s before the step's end.
- **No step above rate 1.** 6.1's old rate 3 and the 1.3s go.

How `pace.mjs` works: it opens each step under the capture clock, steps `t` by 100 ms, records when each text run first reaches full opacity, and fails any gap shorter than the read time of the run before it. It prints each step's slowest and fastest gap. Travel time and one-at-a-time are checked by eye on the film by the lead and one fresh agent, per rebuilt step.

`"pace"` in `loop.json` **[D]**: one number, default 1, read by the store as a multiplier on every step's rate (0.85 plays everything 15% slower). The lead adds it in `engine/store.ts`. `check.mjs --timing` reads the new limit: at most 165 s on stage at pace 1.

## The infographic kit (C75 [D])

Before dispatch the lead lays down `loop/kit/info.tsx`, about 250 lines, SVG, pictures of `t`, built on `plain.tsx`'s type and tones:

- `Gauge`: a scale with a threshold tick and a value marker; lights Yes or No.
- `Bar`: a bar whose length is a number on a named scale; grows from `at` over `dur`.
- `Sum`: factors that slide together with × between them and resolve to a product; each factor has a name under it.
- `Fly`: a number that travels from one point to another and lands (the origin of a figure, R74).
- `RankList`: rows with a key each; given two orders and a progress, draws every row between its old and new place; folds a long tail into thin lines; can hold one row in view.
- `Tile`: a large figure, a label, a slot for its origin drawing.
- `Tick`: the done mark, the same everywhere.
- `readMs(text)`: the pacing rule's read time, so lanes schedule with the same number `pace.mjs` checks.

Lanes add to their own files and do not fork these. `TenBar` leaves `plain.tsx` once nothing imports it.

## Data and words (FIGS, first hand-back by T+35)

FIGS extends `scripts/loop/figs.py` and `scripts/loop/room.mjs`; nothing under "Leave alone" changes. The lead puts typed stubs with appendix B's values in `loop/data.ts` at T+0. Shapes **[D]**:

- `summit.cell`: our cell's two answers and its sum: `{ expected: {before, after}, fix_h: {before, after}, weight, open: {before, after}, priority: {before, after}, rank: {before, after, of} }`, computed from the unrounded forecast, rounded once for the screen so the sum shown multiplies out to the product shown. If rounding breaks the product, show one more decimal.
- `summit.list_of`: `{ places, departments, slots, cells }` for the 2,352.
- `summit.climb`: the real rows at ranks 43 to 47 and 67 to 71 before and after our report (place, department, slot, priority).
- `summit.answers`: per department, its highest-priority evening cell tonight: `{ agent, place, slot, expected, fix_h, fix_from: 'place' | 'area', weight, open, priority, rank }`.
- `summit.sorted`: the top 12 of the list after all three reports, and our row.
- `summit.tonight.decisions`: as now, with each decision's rank added.
- `summit.doubt`: the doubt model's read of the bins report, if it can be computed offline; else `null`.
- `history.samples[i].fix_h` and `history.tonight.fix_h: null`, if the simulator holds it.
- `learn.curve`: `[{ day, hits, of }]` for days 1, 7, 30, 60, 90, and `baseline: { hits, name }`, from `numbers.json`.
- `result.tiles`: the five tiles' figures and origins, each with its `numbers.json` key.
- `result.cost`: `{ per_report_usd, n_reports, rate, rate_date, per_report_inr, volume, monthly_inr, includes: [...] }`; `per_report_inr` = per_report_usd × rate, to the paisa, by code.
- `loop.json`: the new step list (4: `one-tree`, `answers`; 5: `crews`; 6: `closes`, `result`, `aim`), each step's optional `title` (the lead makes the band read a step's title over the beat's), rates all 1, holds, `pace`, the words in appendix A; the removed words leave the file.
- `check.mjs`: walks the new keys; `--words`; `--timing` at 165 s; fails on any number on an end frame that is not in the files.

## Sessions, lanes, clock

**The B16 lead:** a new Claude Code session on Opus 5.5 at xhigh, its own worktree, branch `loop4` cut from main. Every Agent call passes `model: "opus"` and `effort: "xhigh"`; the one reviewer's read before production runs at `max`. Never Fable or Mythos. Never set `CLAUDE_CODE_EFFORT_LEVEL`. No skill that starts its own agents. At most ten agents at once. Lanes push nothing; the lead merges. `docs/loop2/LANES.md`'s rules apply with `loop4` for `loop2`; the lead writes `docs/loop4/LANES.md` with the clock in IST. The freeze tag is `loop4-rc` and the production tag is `loop4-live`: B15 found that a tag and a branch both named `loop3` collide.

| Lane | Agent | Owns |
| --- | --- | --- |
| Lead | main session | `loop/engine/` except `kit.ts` and `motion.ts`, `loop/LoopPanel.tsx`, `loop/loop.css`, `loop/Posters.tsx`, `loop/scenes/index.ts`, `loop/scenes/b4/index.tsx`, `loop/scenes/b6/index.tsx`, `loop/kit/plain.tsx`, `loop/kit/info.tsx`, `loop/dev/`, `scripts/loop/capture.mjs`, `pack.mjs`, `pace.mjs`, `docs/loop4/`, `docs/verify/loop4-*` |
| FIGS | builder | `scripts/loop/figs.py`, `room.mjs`, `check.mjs`, `web/content/story/loop.figs.json`, `loop.json`, `loop/figs.ts`, `loop/data.ts`, `loop/words.ts` |
| TREE | scene-builder | `loop/scenes/b4/tree*.tsx` |
| ANSWER | scene-builder | `loop/scenes/b4/answers*.tsx` (`models.tsx` is deleted) |
| CREWS | scene-builder | `loop/scenes/b5/` |
| CLOSE | scene-builder | `loop/scenes/b6/close*.tsx`, `loop/ring/` (only what the closing lap needs) |
| RESULT | scene-builder | `loop/scenes/b6/result*.tsx`, `loop/scenes/b6/aim*.tsx` |
| EDGE | builder | `loop/scenes/b1/`, `b2/`, `b3/`, `loop/Arrival.tsx`, `loop/Future.tsx`, `loop/future.css`, `loop/future-art.tsx` |

CLOSE and RESULT may import the old `b5/` and `b6/` scene pieces (the street, the crews, the calm summit) read-only; the lead deletes what nothing imports at the cleanup.

**The clock.** Check it with `TZ=Asia/Kolkata date +%H:%M`. Never extend a cut-off: at a cut-off, what is committed and builds is what exists. **Never freeze early (R82):** B15 froze 39 minutes ahead and stopped improving. Here the freeze is at T+180 and not before; a lane that is done keeps taking improve rounds until then.

- **T+0 to T+15.** `caffeinate -dimsu` for 260 minutes. Branch `loop4`; its preview answers. `docs/loop4/LANES.md`, `docs/loop4/DEMO-P.md`. `kit/info.tsx`, `pace.mjs`, the `pace` multiplier and the step `title`, the typed stubs, `loop.json`'s new step list. Film production's end frames at 1920x1080 into `out/loop-4/before/`. One line to the founder: started, and the hard stop's time in IST.
- **T+15.** Dispatch all seven lanes at once.
- **T+35.** FIGS's first hand-back: real data in the shapes above. Merge; tell the lanes.
- **T+75.** Round 1: every lane's step plays in chapter 6, with its end frame at 1920x1080 and 1280x720 and its film. The lead runs the three reads (below) on every rebuilt step and gives each lane one list, at most five items, worst first.
- **T+120.** Round 2 in. Merge all. Delete what nothing imports (`models.tsx`, the old b5 and b6 steps, `TenBar`, the unused labels). The same three reads again; lists out.
- **T+120 to T+170. The improve rounds (R82).** Two more rounds of about 25 minutes each, on the screens he showed, in this order: press 5, press 6, press 8, press 7, press 4. Each round: the three reads, one list of at most three items a lane, the lane's fix, a new film. What "better" means here, in his words: fewer words; every number's origin visible; the animation matching what is happening; readable at his speaking pace. A round never adds a new element that is not in this brief.
- **T+170.** Last hand-backs. Final strangers' reads on presses 4 to 9. `pace.mjs`, `check.mjs`, `check.mjs --words`, `--timing`, `figs.py --check`.
- **T+180.** Freeze. Tag `loop4-rc`. Nothing merges after except a gate fix.
- **T+180 to T+210.** Gate P on the frozen build's fixed URL, and the reviewer's max read alongside.
- **T+210 to T+222.** Production, or not.
- **T+222 to T+240.** The pack, the hand-back, the paperwork.
- **T+240.** Hard stop. Paperwork may run a few minutes past; code may not.

**The three reads,** each by a fresh agent with no context, per rebuilt step:

1. **The stranger (C76).** The end frame at 1920x1080 and one question: "A presenter shows you this slide for ten seconds. What is happening on it? Two sentences. Then name anything you could not make sense of." Passes when the answer matches the step's "must be able to say" line in substance.
2. **The back row.** The end frame at 1280x720 scaled to half. "Read out every word and number you can read. Which could you not read?" Passes when nothing that carries meaning is unreadable.
3. **The number check (R74).** The end frame and the film's frames at 1 s steps. "For each number on screen, say where it came from, using only what the screen showed." Passes when every number has an origin the reader can name.

## Spend

No Anthropic call on the preview beyond 0.5 USD; chapters 1 to 5 are walked on fixtures (`?mock=1`). No voice. No fal. No other paid call.

## Gate P, and production

(The gates so far are L, M and N; O is skipped because it reads as a zero.) Walked on the frozen build's fixed URL, never the branch alias, chapter 6 with the keys, at 1440x900, 1920x1080 and 1280x720, the phone at 390x844, chapters 1 to 5 on fixtures. `docs/loop4/DEMO-P.md` holds it; the walk is `docs/verify/loop4-gateP.mjs`, adapted from gate N's. P1 to P7 decide production.

- **P1 Stepping.** Ten presses (or nine, logged) from the arrival to the closing page; ← shows the previous end frame; a press during a step lands on its end frame; "Do it for me" reaches the closing page; the phone shows the list.
- **P2 What he removed is gone** (R75, R77, R78, R79). No models table, "1 model", "8 + 8 + 1" or LightGBM footer. No "N of 10", "evenings in 10" or ten-part bar anywhere in chapter 6. No "45th of 2,352" as a sentence or a card: a rank shows only as a row's place on a drawn list. None of: "It has not seen this summit", "On 28 hidden nights", "What gets fixed becomes history", "One small answer", "A model adds up many small trees", "9 of 10: on nine evenings". (Words: the walk. Drawings: by eye on every end frame.)
- **P3 The bridge** (R76). Press 3 ends on the two questions; press 5 answers the same two, in the same words; press 6 opens on press 5's rows.
- **P4 True.** `check.mjs` and `figs.py --check` pass. Every sum on screen multiplies out as shown. The tree's path, the ranks, the answers, the decisions, the curve, the tiles and the cost equal the files'. Nothing is sized by a number the files do not hold.
- **P5 Honest** (C72). The footer's model label on every screen; "Sample report"; "Simulated"; "Crews simulated"; "Measured on 30 test reports" and "assumed" in the cost sum; "Our aim" on 2036. Nowhere: B14's banned words (gate M6), "retrains" among them.
- **P6 Words and pace** (R79, R81). `check.mjs --words` and `pace.mjs` pass; no step above rate 1; at most 165 s on stage.
- **P7 Everything else.** The smoke passes; no sideways scroll at the four sizes; no word under 18 px; every end frame inside the frame; reduced motion shows end frames; the rebuilt steps inside the frame budget at 1920x1080 on a production build; `git diff main --stat` shows nothing under "Leave alone".
- **P8 Clear** (reported, worst first): the three reads on presses 4 to 9, final frames. **If the stranger's read fails on two or more of the six, production stays on `loop3`** and the founder gets the fixed preview URL.

A failing line gets one fix of at most 10 minutes. Then the reviewer's read at max: does it run, does it break the presenter's path, did anything under "Leave alone" change, is every digit from a file, does any sum not multiply out. `gitleaks` on `loop4`; merge into main as a merge commit; push; the smoke on production and one live walk of P1 to P3 at 1440x900. Passes: tag `loop4-live`. Fails: `git revert -m 1`, push, confirm production serves round 3 again.

## Priority order

Cut from the bottom. Never cut 1.

1. The production rule: round 3 keeps serving unless gate P passes.
2. What he removed is gone (P2), with true figures and the short honest labels.
3. Press 5, the answer (R75, R76), and press 6, the crews (R77).
4. Press 4, the gauges and the climb (R72, R73).
5. Pacing on every step (R81) and the word budget (R79).
6. Press 7, the loop closes (R78).
7. Press 8, the result and the cost sum (R80).
8. Press 9, 2036 (R80).
9. The improve rounds (R82); the pack's film.

A rebuilt step that is not ready at the freeze shows its last good end frame as a still, and `REPORT.md` says so first. Round 3's version of a rebuilt step never ships beside the new ones, with one exception: if press 7 or later is not ready, the chapter may end on press 6 and go straight to the closing page.

## Hand-back (at the hard stop)

Tell the founder in a few plain lines: whether the new chapter 6 is live or where it is; how many presses and how many seconds; what each stranger said about presses 4 to 9, in the stranger's words; which **[D]** and **[C]** calls he may want to overrule, the result screen's tiles (C70) first, then the 2036 pairs (C71), then the pace; and that the README and the deck still describe round 1.

The pack, `~/Desktop/indore-saathi-loop-4/` (and `out/loop-4/pack/`): `REPORT.md`; the end frames at 1920x1080 in press order; `before-after/` with production's frames beside the new ones; `LINKS.txt`; the chapter's film.

Then the paperwork, docs only: `docs/loop4/LOG.md` with a summary on top; DECISIONS from 278, each marked [F], [C] or [D] as here; NOW.md; CLAUDE.md's lanes (B16's rows) and its line on chapter 6; gate P folded into DEMO.md above gate N, which it retires where they differ; RESEARCH.md for anything checked on the web.

## Appendix A: the words

Marks as above. Numbers in braces are written by `fig()`, never typed. Everything here is **[D]** unless marked; the two question headers are used word for word on presses 3 and 5.

**Presses 0 to 3.** As live, less the sentences the word budget removes. Press 3's two new headers: "Reports tonight?", "Hours to fix?".

**Press 4.** Title (kept): "Decision trees learn the patterns". Line: "One tree checks tonight's numbers." Gauge names, from the files' signal names, cut to five words: "Here, this time, last 7 days"; "Here, this time, last 28 days"; "Here, any hour, last 7 days". "Yes", "No". Answer: "{{expected}} reports expected". Under it: "many trees, added". Sum names: "expected", "Sanitation", "open report", "priority". List header: "The chief's list, tonight".

**Press 5.** Step title: "Two answers for every place tonight". Line: "Each department answers for its places." Columns: "Reports tonight?", "Hours to fix?", "Priority". Badge: "Looks real". Origin: "{{places}} places × {{departments}} departments × {{slots}} time slots = {{cells}} cells, answered every night".

**Press 6.** Title (kept): "Crews go out before the complaints". Line: "Most urgent first." Header: "expected × weight × open". Task words from the decisions, cut to three words and a time. Label: "Crews simulated".

**Press 7.** Step title: "The loop closes". Line: none. Curve header: "More history, better forecasts". Under it: "of {{of}}, on {{days}} hidden nights". Marks: "Day 1", "Day 7", "Day 30", "Day 60", "Day 90". End: "The loop, closed."

**Press 8.** Step title: "What it achieved". Line: none. Tile labels as in the table under "Press 8". Cost: "{{n}} test reports", "{{usd}} USD a report", "about ₹{{inr}} a report", "{{volume}} reports a month, assumed", "about ₹{{monthly}} a month". Label: "Measured on {{n}} test reports".

**Press 9.** Step title: "By 2036". Label: "Our aim". Pairs as under "Press 9".

**The closing page.** Unchanged.

## Appendix B: the figures, as the files hold them today

Read by the thinking partner on 10 Dec from main at `59bf1e4`: `loop.figs.json`, `numbers.json`, `state.json`, and a scratch run of the site's own forecast (`computeForecast`, the evening of 14 Dec, the summit on the calendar). FIGS computes all of it again; if the code disagrees, the code wins and the log says so.

- **Our cell** (Sanitation, BCC Food Court, 18:00 to 21:00), before → after the bins report: expected reports 0.18 → 0.20; hours to fix 5.8 → 7.2; open issues here 0 → 1; place on the list 69 → 45 of 2,352.
- **The chief's score** (`forecast.ts`): expected × weight × (1 + open / 5). Weights: Emergency 5, Women safety 4, Water 3, Traffic 3, Roads 2, Streetlights 2, Sanitation 2, Event ops 2. Ours, from the rounded figures: 0.18 × 2 × 1.0 = 0.36 before; 0.20 × 2 × 1.2 = 0.48 after.
- **The list:** 56 places × 7 departments × 6 time slots = 2,352. `state.json` holds 2,688 rows with Emergency (8 departments).
- **Tonight's largest expected counts** (all three reports in the room): BCC, crowd, 18:00 to 21:00, 2.33; BCC, crowd, 21:00 to 24:00, 2.24; Rajwada food stalls, garbage, 21:00 to 24:00, 1.85; Rajendra Nagar, road, 18:00 to 21:00, 1.58; Sarafa Bazaar, garbage, 21:00 to 24:00, 1.39; Bengali Square, safety, 21:00 to 24:00, 1.29. The forecast's own text puts Rajendra Nagar's traffic cell first on the chief's list.
- **The decisions:** marshals at Rajendra Nagar from 18:00 (1 crew); volunteers at BCC for the crowd from 18:00 (2); an extra bin and a sweep at Rajwada food stalls from 21:00 (1); a patrol at BCC Parking Road with the lights checked from 21:00 (1; this one answers a report). The food court's bins get no forecast decision: their crew follows the open report.
- **The other two reports' cells:** traffic at Gate 2, 21:00 to 24:00: expected 0.01 → 0.04, 2.1 h, 1,258 → 208. The parking road: 0.03 → 0.06, 2.1 → 2.6 h, 330 → 102.
- **The learning curve** (trouble spots named in the nightly top 20 over 28 hidden nights, of 560): day 1: 23; day 7: 161; day 30: 196; day 60: 214; day 90: 222. The best simple rule at day 90 (the average): 174.
- **Fix time:** forecast error 1.32 h against 3.38 h for the simple average (963 test fixes). Replay over 28 simulated nights with 24 crews: report to fix 4.41 h first come first served, 4.01 h with the chief's plan; hotspots missed 25 against 19 of 157.
- **Measured on the live site, 27 Nov 2026, 30 test reports:** 2.6 s median from voice note to pin; 0.0132 USD a report (ledger delta ÷ 30; transcription, Claude, voice; hosting and people left out).
- **The cost sum:** 0.0132 × 92.4799 (RBI reference rate, 26 Nov 2026) = 1.2207, so about ₹1.22 a report. At an assumed 1,00,000 reports a month: 1,320 USD, about ₹1,22,100.
- **The simulated history:** 180 days, 56 places, 20,155 reports; 18 signals; 17 models (8 + 8 + 1).
