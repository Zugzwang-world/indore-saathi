# FIGS (B16): data and words

Built from `docs/briefs/B16-loop-round-4.md` ("Data and words", appendix A and B, rule 5) and `docs/loop4/LANES.md`.

## Done (first hand-back, 11 Dec 2026, about 00:05 IST)

- `scripts/loop/room.mjs` folds in `docs/briefs/B16/list_read.mjs`: the one room (C64: evening of 14 Dec 2026, the summit on the calendar, the bins report alone) writes `bins`: the 2,352-row list before and after, our cell, the parity figures, the rows 66 to 70 and 43 to 47, every row whose place lies between 43 and 70 before or after (`moves`), each public department's most urgent evening cell, `computeForecast().decisions` with each decision's own row, the tree's three counts, and the doubt model's read.
- `scripts/loop/figs.py` writes `round4` (`bins`, `curve`, `curve_baseline`, `result`), `tree.path.steps[i].before / more_than / scale_max` (scale 0 to 12), `history.samples[i].fix_h / fix_s` and `history.tonight.fix_h: null`, and the keys the words need. `figs.py --check` adds the two parity checks and rule 5 on every sum the file writes.
- `loop/data.ts`: `round4` now reads the file (the stub stays only as the fallback); `gauges` reads the steps' own fields (GAUGE_STUB gone). Optional fields only: `ClimbMove` and `climb.moves`, `precision`, `parity`, `doubt.p_false / features`, `CrewRow.slot`, `cell.s.factor / open / severity`, `AnswerRow.s.open`, `ResultCost.total_derived / keys`, `HistRow.fix_h / fix_s`, `TreeStep.before / more_than / scale_max`.
- `loop.json`: the numbers typed in labels became keys (`cost_under` → `{{BENCH_N}}`, `pair2_then` → `{{AIM_HISTORY_YEARS}}`, `pair3_now` → `{{CITIES_NOW_N}}`); the tile words added to beat 6 (`tile_pin`, `tile_named`, `tile_fix` and their `_origin`s, with keys). Round 3's labels untouched until the cleanup.
- `scripts/loop/check.mjs`: `--sums` (rule 5 from the file, exact decimals), `--words` (static: band lines and titles at most 8 words, B16 labels 5, legends and origins 8; with a URL, every end frame), `--timing` at 165 s on stage with `pace` and no step above rate 1, strict number sets for climb, answers, crews, closes, result, aim.

## Results

- `uv run scripts/loop/figs.py --check`: parity 1 (our cell 69 → 45 on the list = `computeForecast().update.rank`) pass; parity 2 (the fourth crew is "An extra bin and a sweep at BCC Food Court" from 18:00, `includes_your_issue`) pass; rule 5: 10 priority sums and the cost's three steps pass; the file is current.
- `node scripts/loop/check.mjs --sums`: 13 of 13 multiply out. `--words` (static): pass (26 round 3 labels over budget, counted until the cleanup). `--timing http://localhost:5603/`: 152.0 s on stage at pace 1, 11 presses, pass.

## Where the code differs from appendix B (the code wins)

- Traffic, Rajendra Nagar: hours to fix 2.1 (appendix 2.2; the code 2.147). Its crew tag reads "2.1".
- Streetlights, Bengali Square: hours to fix 8.2 (appendix 8.3; the code 8.248).
- Rajwada food stalls' place id is `rajwada-stalls` (the stub had `rajwada-food-stalls`); keys change with it.
- Sanitation at Rajwada: priority shown 4.4 (1.85 × 2 × 1.2 = 4.44).
- The monthly cost shows ₹1,22,000, not numbers.json's 1,22,100 (see the calls).
- The ledger's total shows 0.396 USD, not "about 0.40" (see the calls).

## Calls (one line each)

- [D] The cast's department order is agents.json's (= `AGENT_IDS`, the cast sheet and the ring's council): Sanitation, Women safety, Traffic, Roads, Water, Streetlights, Event ops; ours right after Sanitation's own row. Press 1 draws the front four left to right as Women safety, Sanitation, Traffic, Streetlights; that is a staging, not an order.
- [D] Precisions are chosen by code (`pick_precision`): press 5 needs three decimals on the expected count (0.20 × 2 × 1.2 = 0.48, not 0.49); press 6 works at two on the expected count and one on the priority for all eight rows.
- [D] Rounding is half up on the number's shortest repr, in figs.py (Decimal) and check.mjs (BigInt) alike.
- [D] Cost per month: "₹1.22 × 1,00,000 = about ₹1,22,000" (computed from the shown ₹1.22) so the sum multiplies out; numbers.json's COST_MONTHLY_INR 1,22,100 used the unrounded rupee figure. `cost.s.monthly_inr` = "1,22,000".
- [D] The ledger's total is written to three decimals, "0.396" (derived: 0.0132 × 30, `total_derived: true`): at two decimals, 0.40 ÷ 30 = 0.0133, which would not give 0.0132 back.
- [D] The rate shows "92.48" (0.0132 × 92.48 = 1.2207 → ₹1.22, the same as the stored 92.4799).
- [D] The doubt badge: the bundle's `doubt` model (binary, the chance a single report is false), read with the site's own `predict` on the features model/features.py's `doubt_rows` gives a first report (Sanitation one-hot, slot start 18, c28 3 and neigh_c7 3 before the report, no photo, no festival, no rain): 0.075, so `real: true` at the classifier's own 0.5 cut. No site code calls this model live; the lead may drop the badge.
- [D] The crew's `short` is cut from the decision's own words (every word in it must be in `what_en`; figs.py refuses otherwise): "marshals", "volunteers for crowd", "extra bin, sweep".
- [D] `climb.moves` holds every row whose place is 43 to 70 before or after: the 24 rows between 45th and 68th slide exactly one place down, ours 69 → 45, 43, 44 and 70 stay.
- [D] `history.samples[i].fix_h` is the simulator's own time to fix (its issue's finish − open, model/features.py's ttf): 2.8, 5.6, 9.3, 2.0, 5.4, 7.2 h.
- [D] `CITIES_NOW_N` "1" and `AIM_HISTORY_YEARS` "10" are constants in figs.py (C77: 2036 is an aim, not a figure); every digit in a label is now a key.
- [D] check.mjs `--words`: a run joined by " · " is labels side by side, each judged alone (beat 1's agents label, appendix A's own, is 3 + 4 words); keys named `*_origin` are judged as legends (8 words): the brief's "of 560, on 28 held-back nights" is six.

- [D] The doubt badge stays (the lead, 00:04, C61 [C]): it can be computed with the site's own code on the bundled model. **The founder may overrule:** no live site code calls the doubt model; FIGS reads it offline with `predict` from web/server/model/gbm.ts on the features model/features.py's `doubt_rows` defines, and the 0.5 cut is the classifier's own, not the product's.

## Round 1 list (the lead, 00:04; done by 00:12 IST)

1. `check.mjs --words`: the arrival and the closing page are reported "not judged" (the brief keeps them as they are); text under `data-pace="off"` is exempt; a table row's cells (`data-pace="row"`) are exempt; on presses 4 to 10 (`B16_STEPS`) the 45-word end-frame budget is enforced with the label and legend limits. A sentence set over several SVG `<text>` lines is read as one run when the lines share a parent `<g>`, an anchor and a font size and sit on consecutive baselines (checked: beat 4's old "Expects how many reports ..." now reads as one 21-word run). Limit, written in the file: a sentence split across different parents, or anchors, is still read as pieces.
2. `check.mjs` numbers on presses 4 to 10 are strict (`strictB16`): a number must be a figure the files write: a token of a string in numbers.json, loop.figs.json `keys`, `round4` (every `s`, `fix_s`, figure, pair, origin), tree.path or the history rows, or the step's own loop.json words after fig(); or a whole number the files hold exactly (a rank, a count, a threshold; the climb's ranks 43 to 70 among them). A raw decimal is never allowed by rounding it in the check. Not judged: times of day, dates ("14 Dec"), slot names ("18-21"), the years 2026, 2027, 2036. Strays are reported, not guessed. On the dev page at 00:07: every screen passes (the new steps are still stubs).
3. The doubt badge: kept; the note above.
4. The cleanup, prepared, not applied (below).
5. Stage time: the lead's (`pace.mjs`).

## The cleanup, prepared (apply on the lead's word, about 01:48)

The tool: `node scripts/loop/check.mjs --unread [--gone scenes/b4/models.tsx,...] [--json]` lists every loop.json label and loop.figs.json key nothing reads. A label is read when a `say('key')` or `say(N, 'key')` call names it, when it is quoted in its own beat's scenes (`scenes/bN/`), when figs.py reads it by name (`b6["tile_pin"]`, `b4[f"count_{...}"]`), or when a `say()` template prefix names it. Run at 00:09 with the old step files left out (`scenes/b4/models.tsx`, `b4/tree.tsx`, `b5/crews.tsx`, `forecast.tsx`, `home.tsx`, `b6/memory.tsx`, `question.tsx`, `ready.tsx`, `props.tsx`, `cast.tsx`), B16's own labels set aside:

- Beat 4: `demand`, `ttf`, `bridge`, `one_model`, `all_departments`, `footer`; by hand once TREE's new tree lands: `doubt`, `leaf`, `answer`, `chance`, `ours`, `row`, `trained_demand`, `trained_ttf`, `trained_doubt` (figs.py reads the three `trained_*` into `models[].trained_for`; that block goes with them).
- Beat 5: `legend`, `summit_tonight`, `fixed`, `label`, `ours`, `next1_place` to `next4_in10`.
- Beat 6: `question`, `seen1`, `seen90`, `garbage1`, `light1`, `crowd`, `garbage`, `garbage_lead`, `light`, `prepare`, `next_summit`, `day1`, `day90`, `day1_answer`, `day90_answer`, `bins_name`, `bins_x`, `light_name`, `light_x`, `traffic_name`, `traffic_x`, `safety_name`, `safety_x`, `honest`, `proof`, `nights`.
- Beats 1 to 3 (EDGE's, only if EDGE's new scenes no longer read them): `agents_line`, `follow`; `end`, `why_*`, `reads`, `legend`; `legend`, `last`, `fold`, `h_week`.
- Keys to UNREAD_KEYS (round 3's): `MODELS_N`, `MODELS_DEMAND_N`, `MODELS_TTF_N`, `MODELS_DOUBT_N`, `HISTORY_FROM`, `HISTORY_TO`, `HISTORY_FROM_SHORT`, `HISTORY_TO_SHORT`, `HISTORY_NIGHTS_WITH_TONIGHT`, `EVENINGS_N`, `TONIGHT_TOP_IN10`, `TONIGHT_TOP_IN10_WORD`, `TONIGHT_2_PLACE` to `TONIGHT_5_IN10`, every `PLAN_*`, `TREE_PATH_N`, and once beat 4's and 5's old sentences go: `SUMMIT_GARBAGE_RANK_BEFORE_TH`, `SUMMIT_GARBAGE_RANK_AFTER_TH`, `SUMMIT_RANK_OF`, `SUMMIT_GARBAGE_IN10`, `SUMMIT_GARBAGE_SLOT`, `SUMMIT_AGENTS_N_WORD_CAP` (if beat 1's label stops naming it: it does not today).
- B16's own keys that no label reads at apply time (`LIST_*`, `COST_*_SHOWN`, `COST_INR_PER_QUERY`, `COST_TOTAL_USD_ABOUT`, `BINS_EXPECTED_*`) leave figs.py's new keys rather than going to UNREAD_KEYS; `AIM_HISTORY_YEARS` and `CITIES_NOW_N` stay (press 10's pairs).

At apply: re-run `--unread` on the merged loop4 with the files the lead deleted (the list above is provisional); remove those labels from loop.json; add the keys to UNREAD_KEYS and filter figs.py's main `keys` by it too (today UNREAD_KEYS filters only the summit block's); drop `models[].trained_for` if the seventeen table is gone; empty `OLD3` in check.mjs so every label is judged; then `uv run scripts/loop/figs.py`, `--check`, `npm run build`, `check.mjs --words`, `--sums`, and the number check on the dev page.

## Round 1 requests (the lead, 00:27; done 00:29 IST, on loop4 at 1e778df with every lane's round 1)

1. Lanes edit their own beat's words in loop.json this round; FIGS runs the checks after each merge.
2. `why_recent`: "Reporting here lately?" (EDGE's stand-in, the same question in three words). EDGE can read `say('why_recent')` again and drop WORDS-TODO.
3. `round4.bins.list_of.s`: `{ places: "56", departments: "7", slots: "6", rows: "2,352" }`; figs.py refuses a list that is not the product, `figs.py --check` and `check.mjs --sums` check it (rule 5).
4. Words are counted as pace.mjs's readMs counts them (whitespace tokens with a letter or a digit; signs are not words; a {{KEY}} is one word). `--timing` counts no words (it reads the stage's step lengths).
5. `--unread` now also reads say() template prefixes and suffixes (`next${i}_place`, `${word(k)}_name`); ready for the file list at 01:48.

Runs on the merged loop4 (dev page, 1920x1080), 00:28:
- `figs.py --check`: pass (both parity checks; rule 5 on 10 priority sums, the list's size, the cost).
- `check.mjs --sums`: 14 of 14. `--words` (static): pass.
- `check.mjs URL` (numbers): every screen passes, presses 4 to 10 strict.
- `check.mjs --words URL`: one fail, TREE's press 5: "56 places × 7 departments × 6 time slots = 2,352 rows" is nine words (numbers count), over a legend's eight. Fix options: `list_slots` "slots" (eight words, the one legend on the screen), or the lead rules that a sum's figures do not count against the word budget.
- `check.mjs --timing URL`: 259.1 s on stage at pace 1, over 165 (1.2 18.8 s, 2.1 23.0, 3.1 30.0, 4.1 40.9, 4.2 32.4, 5.1 37.1, 5.2 16.2, 6.1 24.7, 6.2 and 6.3 stubs 18.0 and 8.0).

## Open

- The stage's beat 4 still registers `seventeen` as step 2 (loop.json says `climb`): TREE's module.
- On the dev page today, `--words` fails beats 1 to 3 on round 3's sentences ("Eight AI agents. Four take tonight's reports.", "Every thin line is one more row like these.", the long history legend) and on beat 3's date cells ("Fri 18 Sep 18:00 to 21:00", which want `data-pace="row"`): EDGE's.
