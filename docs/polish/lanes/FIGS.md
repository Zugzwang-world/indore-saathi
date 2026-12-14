# FIGS (B18): data, words, checks, beat 1

Built from `docs/briefs/B18-final-polish.md` ("The one thing in his notes the model does not say", C98 to C114, "Six rules", "Data and words", "The cost measurement", appendices A and B) and `docs/polish/LANES.md`. Port 5703; scratch `$OUT5/figs/`.

## First hand-back (13 Dec 2026, 23:05 IST)

### Done

- `scripts/loop/room.mjs` folds in `docs/briefs/B18/rows_read.mjs`: `bins.bcc_top` (each public department's most urgent evening cell at the centre's four places), `bins.bcc_places`, `bins.trees_n` (199).
- `scripts/loop/figs.py` writes `round5` in the lead's `Round5` shape (`loop/data.ts`): `bins`, `rows` (ten, C100 `model_top`), `sorted`, `severity` (eight, icon and colour read from agents.json, names from loop.json's `dept_*`), `crews` (computeForecast's four), `tree` (five questions, path, leaf), `recap` (the five cards), `cost` (tonight's measurement). Optional fields added: rows' `place_id`, `place_name`, `slot_id`, `at`; crews' `what_en`, `rank`, `crew`, `unit`; `bins.of`, `sum_before`, `sum_after`; `note`; `history.examples`; `bcc_rows`, `severity_show`, `forms`, `parity`.
- C101: one written form (reports 3 decimals, open-here 1, priority 2, hours 1, rupees 2). `pick_precision` is gone; round 4's block uses the same forms, so `BINS_EXPECTED_AFTER` is "0.203" and `BINS_EXPECTED_BEFORE` is "0.180" everywhere.
- The rate (C107): MSEI's archive of RBI reference rates, read 13 Dec 2026, shows 11 Dec 2026: 92.7024 (10 Dec 92.7148; none on 12 or 13 Dec). `docs/deck/cost_inputs.json` has `COST_USD_INR_RATE_STAGE` "92.7024", `_DATE` "13 Dec 2026" and the source line. `scripts/deck/cost.py` passes the rate and its date through to numbers.json (not the source). numbers.json before and after: only the two stage keys were added.
- The cost (COST's `cost_split.json`, ok, 30 notes): 0.014267 USD × 92.7024 = ₹1.32. On screen: "0.01427 USD × 92.70 ₹ per USD (13 Dec)". At four decimals, 0.0143 × 92.70 gives ₹1.33, so the USD has five decimals. Parts: hears 0.07, understands and replies 0.90, speaks 0.35, by largest remainder; none moved. Voice note to pin: 3.3 s. Tech names come from cost_split's `models` through loop.json's `tech_names`. If `cost_split.json` says ok but lacks a field, figs.py stops (it never falls back quietly). With no file, or `"ok": false`, the screen gets ₹1.22, 2.6 s and the parts named without amounts.
- `loop.json`:
  - Beat 1: `word_garbage`, `word_traffic`, `word_dark` (were typed in the scene).
  - Beat 2: `photo`.
  - Beat 3: `ex_1`, `ex_2`, `ex_5` (the three examples' Report cells, six words at most).
  - Beat 4: `tonight`, `meaning`, `sev_head`, `note_before`, `note_rank`.
  - Beat 6: `per_query`, `rate_date`, `cost_sum`, `cost_under_stage`, `part_hear`, `part_think`, `part_speak`, `to_pin`, `to_pin_s`.
  - Top level: `place_names` (C114) and `tech_names`.
  - `signals_show` is retired.
  - Round 4's words are kept until the lead says delete.
- `figs.ts`: `sayWith(beat, key, vars)` fills `{name}` from round5's strings (`note_before`, `note_rank`, `meaning`). `sayTop(map, key)` reads `place_names`, `tech_names` and `stage`.
- `check.mjs`:
  - With no URL, it checks every sum (round 4 and round 5, and that the economics' parts add up to the figure).
  - It applies rule 2's ban list to round5's strings and the B18 words, as whole tokens ("0.20", "0.18", "0.5", "4.7", "4.4"; never inside 0.203 or 4.73).
  - Every screen's first block must have a title, and every block a name and a screen.
  - Gate U2's removed words are checked in the labels. Round 4's kept words are listed, not failed; `--cleanup` fails them.
  - With a URL, the strict number sets are keyed by `screen`, with round5 in them. On screen it also checks rule 2, gate U2, an unfilled `{name}`, "BCC" on the answers and crews screens, "→" on the signals screen, ">" beside a number, and the time to pin outside the economics screen.
  - `--words URL` adds each block's own words (at most 14, 16 on the tree).
  - `--timing URL` fails a block over 4,000 ms and reports presses and seconds by screen. The 165 s limit is gone.
- `figs.py --check` adds a check that round5 has the lead's shape, both parity checks, every sum, and the cost.
- Beat 1 (rule 1, the lead 22:59): 1.1's warp is round 4's at 0.66 of its length. 1.2's gaps between throws close up. `pace.mjs --port 5703 --steps 1.1,1.2` gives 1.1 motion 3.70 s with a 260 ms tail, and 1.2 motion 3.60 s with a 300 ms tail. Both pass. The end frame each block holds is the same as round 4's. 1.1 holds, at rest.

### Results (23:05)

- `uv run scripts/loop/figs.py --check`: pass. Parity 1 is 69 → 45, equal to computeForecast. Parity 2: the citizen's crew is the product's fourth. Twelve round5 sums and the cost (₹1.32 = 0.07 + 0.90 + 0.35) pass.
- `node scripts/loop/check.mjs`: 28 of 28 sums. The B18 static checks pass on 43 blocks over 10 screens; 9 of round 4's words are kept until the cleanup.
- `node scripts/loop/check.mjs --words`: pass.
- `rows_read.mjs`: parity passes; every row multiplies out.
- The number check on the dev page (5703), on the lanes' stubs: it fails, as it should, on round 4's strip, ">" and "many trees, added" (tree stubs), and on "changed by this report" (signals stub).
- `--timing`: beat 1 passes. The stubs' blocks are over 4 s on history, answers, crews and economics (the lanes' to fix).
- Switches tried and reverted: `bcc_rows` `three_queries` gives nine rows and three crews; `severity_show` `public` gives seven.
- Build and `tsc -p api`: pass.
- End frames: `$OUT5/figs/b1-1920x1080-b1s1-1920-end.png`, `b1-1920x1080-b1s2-1920-end.png`, `b1-1280x720-b1s1-1280-end.png`, `b1-1280x720-b1s2-1280-end.png`; 1.2's sheet `b1s2-1280-sheet.png`.

### Calls

- [D] Before the sort the rows stand in agents.json's department order (the cast's): Sanitation (Rajwada, then ours), Women safety (Yashwant Niwas Road, then the centre's), Traffic (Rajendra Nagar, then the centre's parking road), Roads, Water, Streetlights, Event ops (the centre). The stub listed them by each department's top priority, which would leave the sort little to move. Lanes must use `sorted`, `crews[].row` and `recap.forecast`, never a fixed index.
- [D] A row's `key` is the model's own (`sanitation|bcc-food-court|18-21`), not the stub's `agent:place:slot`.
- [D] Crew `what` is computeForecast's own words with " at <place>" taken out ("volunteers for the crowd", "an extra bin and a sweep", "marshals").
- [D] The history's three examples are, by rule: the first BCC event night (Sat 18 Jul), the first festival (Fri 18 Sep, Ganesh Chaturthi) and the earliest (Tue 9 Jun). Their short Report cells are `ex_1` "Bins overflowing at the food court.", `ex_2` "Dustbin bhar gaye, kachra bahar." and `ex_5` "Garbage piling up behind the stalls.". They are still sample reports.
- [D] `recap.signals.when` is "18:00 to 21:00, Monday" (the slot, then the weekday); `what` is beat 1's `word_garbage`.
- [D] The stage keys `COST_STAGE_INR`, `COST_STAGE_USD`, `COST_STAGE_RATE`, `COST_STAGE_RATE_DATE`, `COST_STAGE_N` and `COST_STAGE_TO_PIN_S` are in loop.figs.json `keys`, so loop.json's economics words fill by fig().
- [D] `rate_date` in loop.json is "({{COST_STAGE_RATE_DATE}})", which draws "(13 Dec)" without typing a date.
- [D] numbers.json gets the stage rate and its date only. The source line stays in cost_inputs.json.
- Advisor consulted once (22:50), before check.mjs. It changed six things: strict sets keyed by screen, ban tokens matched whole, round 4's words listed rather than failed, titles judged per screen, a `{name}` check on screen, and a cost_split contract that stops figs.py instead of falling back. It also had me test the measured branch and both switches, and add a shape check.

### Open

- The founder's own: `bcc_rows` (C100) and `severity_show` (C103) are switches in loop.json; figs.py rebuilds round5 from them.
- The cleanup at 00:28: run `node scripts/loop/check.mjs --cleanup` and `--unread`, then delete round 4's words.

## Round 2 (23:14 to 23:25)

### Done

- 23:22, commit 89ebd632: `round5.climb` for LIST (the lead, 23:15). `before` holds ranks 66 to 70, `after` holds 43 to 47, and `moves` holds the 28 rows whose place falls in that window before or after, each with both ranks and both priorities. Every row has rank, rank_s, agent, dept, place and part per C114 ("Brilliant Convention Centre" plus "food court" or "parking road"), slot, priority (2 decimals), p (the bar's length, not drawn), ours and key. The data comes from room.mjs's list read, the same source as `rows`. Parity: our row reads 69 → 45 at 0.36 → 0.49, and figs.py exits if the climb disagrees with our cell. The type in data.ts is `Round5.climb?` (R5ClimbRow, R5ClimbMove).
- 23:22: check.mjs `--words` on the tree screen. The walk's questions (round5.tree.questions, matched as text, even when split over two lines) are lines of the walk, not legends. They have no legend limit and count toward the block's own total, which is 16 for every tree block [D, the lead, 23:14]. TREE's Yes/No on each branch stays data-pace="off" and skipped. Dev page: tree-q1 to q5 land 16 each, tree-answer lands 15.
- 23:22: gate U2 bans "7 evenings" and "28 evenings" (as before), plus a standalone "7 days". My reading: a "7 days" preceded by "last" or followed by "?" is not the old strip's label, so the walk's "last 7 days?" and the history's "Last 7 days" pass. Only the strip's `count_c7_place` "7 days" fails [D, FIGS's reading of the lead's 23:14].
- 23:25: check.mjs counts a halo once. Art's Label draws each word three times (two stroke-only halos under the filled text), so the probe had read beat 1's words three times over. A `<text>` with fill none is now skipped [D].
- 23:25: beat 1.2. The four waiting agents' small name labels are data-pace="off" [D]. They name figures that wait, and the list names them again. The block now lands 14 words: the four lit names, "Eight AI agents · Four on tonight's report" and "We follow this one.". Beat 1.1 lands 10.
- 23:25: the crews screen's line is now "Highest priority first." (was "Most severe first.") [D, the lead, 23:24].
- 23:25: check.mjs `--words` allows econ-figure 17 words, because those are the brief's own words: "₹X per query", "AI cost. Measured on N test reports." and the sum [D, the lead, 23:24].

### Results (23:25)

- build 0. `figs.py --check`: current. `check.mjs`: sums pass; b18 static pass. `check.mjs --words`: static pass.
- `check.mjs --words` on the dev page (5703): one fail, econ-speaks (29 words). That is the old round 4 cost stub (₹1.22, × 1,00,000), which ECON is replacing.

## Round 3 (23:42 to 23:47)

### Done

- History's tonight row now agrees with the tree. Its "Reports, last 7 days" cell shows 1 (it showed 0). The tree's question 1 shows "Tonight: 1". Both read c7 with the report (the cell's x; live.ts counts the report itself). figs.py writes `week` from `cell["c7"]["x"]` and its own check expects the same. The sample rows are unchanged [D, the lead, 23:42].
- `h_week` is "Reports, last 7 days" [D, the lead].
- Beat 1.2's line is "We follow one: the bins." [D, the lead].
- Beat 4 (trees) has the new key `note_up` "up {places_up} places", for LIST. Fill it with sayWith(4, 'note_up', { places_up }) [D, the lead for LIST].
- Beat 5 (forecast/answers) has the new key `red_key` "Red: Brilliant Convention Centre" (C114's name), for SORT to land with the red in block 4. The answers line is unchanged, per the lead's 23:43 correction [D, the lead].

### Results (23:47)

- build 0, tsc -p api 0. `figs.py --check`: pass and current. `check.mjs`: sums 28/28, b18 static pass. `check.mjs --words`: static pass.
- On the dev page (5703), `check.mjs URL` passes with exit 0, and `check.mjs --words URL` passes with exit 0 (one-chief 14, history-tonight 6).

## Round 4 (00:03 to 00:04)

- `beats[1].labels.yellow_key` is "Yellow: what the models get" (5 words, the same "Colour: words" shape as red_key), for TABLES. The b2 scene reads it at GROUP_AT.recent and it lands with the first values [D, the lead, 00:03].
- `check.mjs --words` on the dev page (5703) passes with exit 0. signals-recent lands 10 words, which includes the key. The b2 blocks land 7, 0, 10, 3, 6, 5 and 12. build 0, tsc -p api 0, `figs.py --check` current, static `check.mjs` and `--words` pass.

## Round 5 (00:22 to 00:30)

### 1. The summit, 1.2 (commit 6e694638)

- "The chief" now shows once at a time. The label left of his head fades out over the 400 ms before FOLLOW_AT, then the one right of his head fades in (B15's place, so "We follow this one." sits over the bins card). The third label, under him during the hold, is gone. The 1280 dense sheet shows the left label fading at 3.03 s, no label at 3.09 s, and the right label coming in at 3.20 s [D, the r2 press read].
- "Sample reports" stays where 1.1 left it: bottom left, on the agents line's row, 30 units, at 0.85, clear of the rail (railEdgeOnStage() + 30), to the end. It no longer crosses to beside the card row, where it sat on Women safety. On the 1440x900 end frame it touches no figure, card or line [D; my reading of the lead's "e.g.": the tag's own place from 1.1, on the agents line's row, rather than a new line over the cards, which would sit on Women safety's head].
- pace.mjs: 1.1 has 3.70 s of motion with a 260 ms tail; 1.2 has 3.60 s with a 300 ms tail. Both pass.

### 2. The T+115 cleanup (commit 3ab2b795)

- Deleted from loop.json, appendix A's list: signals' `legend` (beat 2; history's `legend` stays, b3 reads it after `legend_short`), `strip`, `count_c7`, `count_c28`, `count_c7_place`, `more_than`, `trees`, `s_before`, `list_places`, `list_departments`, `list_slots`, `list_rows`, `called`, `curve_head`, `curve_of`, `days_axis`, `cost_month`, `cost_about`, `cost_a_month`, `cost_ledger`, `cost_average`, `measured`, `basis`, `tile_*` (6) and `bar_*` (4). The step title "What it achieved" was already gone.
- Also deleted: round 4's `cost_reports` and `simulated` (beat 6), which nothing reads.
- figs.py's round4 block reads `count_*` and `tile_*` with .get, so it runs without them. The round4 figure stays: data.ts exports it, climb.tsx keeps it as a fallback, and info.dev.tsx reads it.
- No figure is left that only the deleted words read. Their {{keys}} (BENCH_N, MODEL_DAY90_HITS_M, REPLAY_*) are numbers.json's and are read elsewhere.
- Kept, because they are read even where check.mjs --unread says they are not: `ex_*`, `dept_*` and `meaning` (figs.py .get), `crews_label` (b5/cover w5), `bins_name`/`*_x` (b6/ready.tsx by suffix), `agent_*`, `why_*`, `words_*` (by prefix).
- B18 words that no scene reads yet, kept for the lanes: `sev_head`, `note_up` (LIST), `cost_sum`, `cost_under_stage`, `to_pin_s`.
- Keys nothing on screen reads (check.mjs --unread): 43. Eight (TONIGHT_2..5_PLACE/IN10) are read by nothing at all; the rest only by check.mjs's and figs.py's own round 4 checks. I left them alone, because removing them means removing round 4's checks too.
- Checks: figs.py --check current; check.mjs and --cleanup pass (round 4's words kept: 0); --words static pass; build 0, tsc -p api 0. On the dev page (5703), check.mjs URL exits 0 and --words URL exits 0.
