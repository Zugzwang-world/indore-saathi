# B15 FIGS lane

Built from [docs/briefs/B15-loop-round-3.md](../../briefs/B15-loop-round-3.md), "Data and words", appendix A and B. Owns `scripts/loop/figs.py`, `room.mjs`, `check.mjs`, `web/content/story/loop.figs.json`, `loop.json`, `loop/figs.ts`, `loop/data.ts`, `loop/words.ts`. Nothing under `model/`, `web/content/model/`, `web/server/`, `web/api/`, `web/shared/`, `contract/` changed. Nothing retrained: figs.py reads the files and the simulator's in-memory run and writes one content file.

## Done (first hand-back, 17:35 IST)

- `signals.names`: B15's plain names, from `SIGNAL_NAME` in `loop/words.ts` (the one source; figs.py reads it). The same names now fill every `summit.reports[].row[].name`, `moved[].name`, `tree.nodes[].name` and the path's `name`. B14's short names (`FEAT_WORD`) stay in words.ts but are no longer written to the file: nothing outside the old beats 2 to 4 reads `signals.names` (grep, 17:30).
- `summit.reports[i].chance`: `{ before, after, in10 }` for each report; the bins report's is 0.17 to 0.18, 2 evenings in 10.
- `history.samples` (6), `history.samples_source`, `history.tonight`: the shapes in `loop/data.ts` `HistRow`, plus `report` (the simulator's index, not for the screen).
- `tree.path`: `{ steps: [{ node, q, key, name, value, x, at, answer }], leaf: { node, value, raw } }`; `tree.nodes[].q` now on every split.
- `keys`: `SUMMIT_GARBAGE_RANK_BEFORE_TH` 69th, `SUMMIT_GARBAGE_RANK_AFTER_TH` 45th, `SUMMIT_RANK_OF` 2,352, `SUMMIT_GARBAGE_SLOT` 18:00 to 21:00 (now from figs.py, no longer the lead's stubs), and new `SUMMIT_GARBAGE_IN10` 2, `TREE_PATH_N` 5.
- `models[i].trained_for`: loop.json beat 4 `trained_<kind>`, by kind.
- `loop/data.ts` `round3` reads all of it from the file; the stubs are gone. Every export name and shape kept; optional fields added only (`HistRow.report`, `TreeStep.x/at`, `leaf.raw`, `SummitReport.chance`).
- `check.mjs`: `report`, `raw`, `node` added to the keys it never counts as on-screen numbers.

## Checks against the code (each one line)

- model/sim.py stores no sentence: a report is the columns day, t, slot, place, primary, amask, kind, smask, urgency, lang, people, photo, photo_ver, verified, false, issue, first, stream (sim.py `R`). So column one's words are loop.json's sample words, and the legend's "Sample words" is true.
- The chance is the demand model's own output: forecast.ts `p_any = pAny(c.demand)`, `pAny = 1 - exp(-expected)`, where `expected` is the sanitation demand model's prediction on the bins report's row after the room is applied. TREE may write "a garbage report here on about 2 evenings in 10". Note: it is the whole model (199 trees added), not the one tree's leaf.
- The path, computed in code (tree 0 of `demand:sanitation`, right when x > threshold, as gbm.ts walks it) on the room's row after the report: c7 1 > 9? No; c28 4 > 10? No; c7_place 2 > 10? No; c28 4 > 2? Yes; c7_place 2 > 4? No; leaf node 8. Equals appendix B's hand read.
- Names against model/features.py and web/server/model/live.ts (the words changed, never the code):
  - c1 "yesterday" -> "Reports here at this time, last day": live.ts counts a report of the last day (age 1 day or less) into c1, so tonight's bins report moves it 0 -> 1; "yesterday" would make that look wrong.
  - dow "Weekday" -> "Day of the week": its value is "Monday"; "Weekday" reads as weekday against weekend.
  - event "Event at this venue" -> "Event at or next to this place": sim.py sets it for a venue event or a festival gathering at, or within 600 m of, the place.
  - rain_7d "Rainy days this week" -> "Rainy days, last 7 days": rain days in the 7 days before.
  - verified_28d "Reports here that were verified, last 28 days" -> "Share of reports here verified, last 28 days": it is a share (value "40%").
  - The other 13 as appendix A.
- trained_for against model/export.py `train_live`, features.py and model/NOTES.md:
  - demand: as written (fit_demand on every place x slot x night count of the 180 days, per department). Kept.
  - ttf: as written (log hours from an issue's opening, its first report, to its fix, over the issues fixed inside the half year, per department). Kept.
  - doubt: corrected. It learned from `doubt_rows`: the first reports that only one person made, with no verified photo, labelled false or not; not from "the simulated reports that turned out false". Now: "Learned from the simulated reports that only one person made, with no verified photo, and which of them turned out false."

## The sample rule (written in figs.py `history_samples`)

A candidate is the first report of one night and slot at the BCC Food Court with Sanitation among its departments (the demand model's own count). Candidates in tonight's slot (18-21) first; a rule looks at other slots only when 18-21 has none. Picked in order, never the same night twice: the earliest; the latest; two BCC event nights (the earliest two); one inside a festival's dates; one in the monsoon with rain the day before. Sorted by date. The food court has 113 Sanitation reports, so no other BCC place was needed. Result, all in 18-21: Tue 9 Jun; Sat 18 Jul (medium event, monsoon, rain the day before); Sun 19 Jul (small event); Tue 21 Jul (monsoon, rain); Fri 18 Sep (Ganesh Chaturthi, monsoon, rain); Wed 18 Nov.

## Calls (one line each)

- [D] Rule order: event nights and the festival are picked before the monsoon row, so 18 Jul (both an event and rain) serves as an event night and the monsoon rule takes 21 Jul; all six rows land in tonight's slot.
- [D] Tonight's `event` is "medium": the room row's crowd at the food court is 2, and the venue's own places carry the event's size as their crowd (sim.py, live.ts).
- [D] Tonight's `week` is 1, after the report, as the brief asks; it includes the report itself (live.ts adds it to c7), while a history row's week is the 7 days before that night. The header "Reports here that week" holds loosely for both.
- [D] `real` includes 'event' as the brief asks, but only the venue is real: the event on a history night is the simulator's draw. HIST should highlight "BCC" in "Event at BCC", not the event's size.
- [D] `path.leaf.value` keeps the lead's meaning (the leaf's size against the tree's largest, as `tree.nodes[].leaf`); the model's own log value is `raw`.

## Hand-back 1 (17:35 IST)

Branch `worktree-agent-a718e6eb368d52e94`, commit `165607a`. `uv run scripts/loop/figs.py` and `--check` pass; `npm run build` and `npx tsc --noEmit -p api` pass. The lead merged it into `loop3` at 17:34.

## Round 2: the lead's list (17:36) and what was done

1. c1's name. [D] "Reports here at this time, since yesterday". True to both readings in the code: in the history (features.py) c1 is the count of the day before; in the live room (live.ts) it counts the room's reports with age 0 or 1 day (`daysBetween(istDay(at), date)`), so yesterday's and today's. "last day" (round 1) read as "the final day". Replaced.
2. `real` says 'venue' (not 'event') on an event night, samples and tonight alike; data.ts's comment says the venue's name is the real thing and the event's size is the simulator's. HIST highlights "BCC" when `real` includes 'venue'. Tonight's week of 1 stays.
3. Beat 6: added `garbage_lead` "Garbage: {{PLAN_DAY90_GARBAGE_TIMES}} times a usual evening"; `garbage` left as it is, because `scenes/b6/question.tsx` draws `say('garbage')` at size 30 from `ARCH_X[1] + 150` (about 1330 of 1600), where the longer line would run past the frame. EDGE switches to `garbage_lead` where the garbage line leads.
4. Step 2:
   - figs.py --check now reads the file on disk back against its sources before the whole-file comparison (`verify_round3`): the path is the bundle's own walk of tree 0 for the bins row as the file holds it (node, signal, question(), value, answer, leaf) and each step's question equals tree.nodes'; every sample's report, looked up by index in simulate(SEED), gives the same date, day, time, slot, place, event, festival, monsoon, rain, week, night and words, is a Sanitation report at BCC and the first of its night and slot; tonight's row equals the bins report's row. Tamper test (a sample's week 1 -> 5, a path answer yes -> no): both caught with their reasons; file restored.
   - check.mjs is strict on beats 2 to 4's rebuilt steps (ids `signals`, `history`, `one-tree`, `seventeen`): a number inside `.lp-scenebox` or `.lp-band` must come from that step's own data (beat 2: the bins row's 18 values and befores, a share also as a percent, its time and the evening, the group counts; beat 3: the samples and tonight's row, the three counts and the history's dates; beat 4.1: the path, the tree's questions, the bins row, the ranks, the chance; beat 4.2: the models' counts, trained_for, the agents), plus the beat's own words through fig() and the model label. Text outside the scene keeps the file-wide set. Run on the dev page (port 5503, 17:39) with the old scenes still in: every screen passes except b3-s1, where the old scene's festival card "Diwali · 8 Nov" is not in beat 3's own data, as intended (N2 removes that card).
   - `--timing`: the step count is loop.json's (11), the limit 100 s at rate 1 (C53), and it prints the presses (a holding step ends a press, plus the closing page: 8 with loop.json's holds).
5. Also: beat 1's `says` had "the right AI agents" (gate M6 bans "right" outside "right now"); nothing draws `says`, but it now reads "hands each to its AI agents". A scan of every loop.json string and the new figs words against check.mjs's banned list finds nothing else.

## Round 3: the lead's list (17:42)

1. The crowd is a level (0 to 3), not a head count: sim.py gives a venue's own places the event's size and its neighbours one less; live.ts's eventCrowd takes the TiE Summit at BCC as large (3) at BCC and gives its neighbours, the food court among them, 2. Every summit row's crowd `value` is now a word (`CROWD_WORD`: none, small, medium, large; the history's event-size words), `x` stays the number; check.mjs needs nothing for a word, and its strict set no longer turns an empty match into a 0. figs.py --check fails if a crowd cell is not its level's word.
2. Correction to round 1's call: tonight's `event` is "large" (the summit's own size at BCC, from room.mjs's new `event_size`, now `summit.evening.size` and `size_word`), not "medium": the food court's crowd of 2 is because it neighbours BCC in live.ts, not the event's size. Press 2 says "Expected crowd: medium" at the food court; press 3's tonight row says the event at BCC is large. Both true to the code.
3. "since yesterday" kept.
4. [D] (the lead, from the stranger's read of press 2: the slide never said what the 18 feed into) beat 2's `end`: "{{SIGNALS_N}} signals for the models. Every report becomes the same {{SIGNALS_N}}."

5. [D] (HIST through the lead, 17:44) beat 3's `rain`: "Rain the day before" (the cell is rain_1d; "Rain" read as rain that evening). `dry` and `monsoon_w` kept.

6. [D] (the stranger's read of press 3, through the lead, 17:45) beat 3: `h_week` "Reports here, the 7 days before" (checked: features.py c7 = cs[d] - cs[d-7], the counts of days d-7 to d-1 in that slot, so true for every history row; tonight's 1 is the bins report itself, as live.ts counts it, the lead's call of 17:36); `legend` "Highlighted: real places and real dates. The reports are simulated; their words are samples."; new `fold` "Every thin line is one more row like these."

7. (the lead, 17:46) tonight's `week` is c7 before the report (0), true to "Reports here, the 7 days before"; supersedes the 17:36 call (1, after). Press 2 still shows c7 0 -> 1; press 4's strip shows the after value under its own name. figs.py --check holds tonight's week to the bins row's c7 before.

8. [D] (the strangers' reads of presses 4 and 5, through the lead, 17:47) beat 4: the `one-tree` step line "One tree asks yes or no questions about tonight at the food court."; `answer` "On the chief's list for tonight: … up from … before this report." and beat 5's `ours` kept in step ("… up from … before this report."); new `chance` "A garbage report here on about {{SUMMIT_GARBAGE_IN10}} evenings in 10." and `row` "Tonight"; `ours` "Our bins report"; the three trained lines shortened (checked again against export.py train_live and features.py doubt_rows: still true); `footer` ends "LightGBM: decision trees added together."
9. Cleanup of beats 2 to 4 (17:48; B14's old scenes gone on loop3). Grep of scenes/b2..b4 (direct `say`, the scenes' wrappers, `sayIn`/`sayBeat`, `maybe(3|4, …)`, the header KEYS, the counts list, `words_${n}`, `trained_${k}`, `why_${id}`, the bucket ids) plus words.ts `bucketWord`, figs.py and check.mjs. Removed: beat 2 `from_report`, `from_city`, `signals`; beat 3 `places_real`, `festivals`, `monsoon`, `events`, `behaves` ("How a city behaves"), `people`, `col`, `label`, `unit_place`, `unit_slot`, `unit_night`, `axis_down`, `axis_across`, `axis_line`, `stack`, `test_band`, `history_span`, `tonight_day`, `simulated`, `sample_words` (the legend now says both); beat 4 `corrects`, `wrong` ("Still wrong"), `total`, `lgbm`, `once`, `wrong_guess`, `unit_trees` ("199 trees"), `errors_left`, `models_sum`, `errors_unit`, `errors_first`, `errors_last`. Kept beat 3 `tonight` (TREE's fallback for `row`) and `fold` (HIST's, new). Beats 1, 5, 6, the arrival and the closing page untouched until EDGE lands.
10. check.mjs's strict beat 2 set now includes the signals' names (their windows, "last 7 days"). Run on the dev page (5503, 17:50) with the new scenes: every screen passes, beats 2 to 4 strict, no banned word, no page error (no `say()` throws).

11. (the lead, 17:53) 6.2 `day1-day90` holds (9 presses, the brief's fallback); rates 1.3 on 1.1, 1.2, 5.1, 5.2.
12. Cleanup after EDGE's merge (17:58; grep of the loop folder, scripts/loop and docs/verify/loop3-*, dynamic keys included: `agent_${id}`, `next${i}_place/_in10`, `${bins|light|traffic|safety}_name/_x`, ready.tsx's `say(k)` for crowd, question.tsx's `sayFirst(['garbage_lead', 'garbage'])`, `years.${i}`, `say(7, key)`). Removed: beat 5 `crews`; beat 6 `guesses`, `crowd1`, `crowd90`, `traffic`, `safety`, `history_nights`; the chapter's `sample` and `simulated` (only `start` is read; the model label is MODEL_LABEL); the closing page's empty `source`, `built`, `links`. Kept `garbage` (question.tsx's fallback), every beat 1 label, the `*_name/_x` pairs (ready.tsx reads them by the plan's order), `stops` and each beat's `stop` (structure). figs.ts's header lists the labels as they now stand.
13. Run on the dev page (5503, 17:57): check.mjs passes every screen, beats 2 to 4 strict, no banned word, no page error. `--timing`: 11 steps, 9 presses, 111.3 s at rate 1, 100.0 s on stage at loop.json's rates; FAIL on the literal 100 s at rate 1 (N8). The lead decides whether N8's limit is the on-stage time.
14. Not done (no ask): figs.py still writes B14 data nothing reads (`tree.still_wrong`, node `share`, `TREE_WRONG_*`, `TREES_TOTAL`, `TREE_SANITATION_N`, `history.rows`, `history.calendar`). They widen check.mjs's file-wide set (199, 1,927, 57), not the strict one. Removable in ten minutes on the lead's word.
15. (the lead, 18:00) Done. figs.py no longer writes the B14 data nothing reads (grep of web/src, scripts/loop, docs/verify/loop3-* and loop.json's `{{KEY}}`s, dynamic keys included): the still-wrong curve and its function, node `share`, `TREE_WRONG_*`, `TREES_TOTAL`, `TREE_SANITATION_N`, `TREE_QUESTIONS_N`, `TREE_LEAVES_N`, `TEST_FROM/TO`, `ROWS_PER_AGENT`, `SLOTS_N`, the bucket counts `SIGNALS_<BUCKET>_N`, the models' tree counts, `trees_total`, `curve`, and history's `rows`, `calendar`, `festivals`, `monsoon`, `test`, `slots`, `rows_per_agent`. B14 summit keys nothing reads are computed (their parity checks stay) but not written (figs.py `UNREAD_KEYS`: the summit's times and counts, `ROAD_*`, `BCC_EVENT_DAYS`, `PLAN_DAY90_LARGE_NIGHTS`, `PLAN_DAY90_CROWD_USUAL`, `PLAN_DAY1_*_TIMES`, `SUMMIT_AGENTS_N_WORD`; `SUMMIT_AGENTS_N_WORD_CAP` stays, loop.json's `agents_line` reads it). The simulator's rows are still drawn as the parity check against the exported files (the samples rest on it), just not written. The file is 36.7 KB. check.mjs's file-wide set no longer allows 199, 1,927 or 60,480; 57 is still allowed, only through a real sample's time on beat 3 ("18:57", Sat 18 Jul), which the walker splits as the screen does.
16. (the lead, 18:00) [D] check.mjs `--timing` judges the on-stage total at loop.json's rates against 100 s (C53's reason: the founder's 5 minutes on stage), compared as printed, to the tenth, so a printed 100.0 s passes; the total at rate 1 is printed and not judged (N8). It prints "111.3 s at rate 1; 100.0 s on stage at the steps' rates". The header comment says so.
17. Run on the dev page (5503, 18:10): check.mjs exit 0, every screen, beats 2 to 4 strict, no banned word. `--timing`: 11 steps, 9 presses, 111.3 s at rate 1, 100.0 s on stage, closing page 7.5 s; pass. figs.py and `--check` pass; build and tsc api pass.

## Open

- Word asks from other lanes through the lead.

## Hand-back 2 (17:41 IST)

Commits `589a770` (names, real, garbage_lead, figs.py --check) and `c0b6855` (check.mjs), then this file and the `says` fix. figs.py and --check pass; build and tsc api pass.
