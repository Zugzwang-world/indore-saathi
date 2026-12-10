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

## Open

- The stage's beat 4 still registers `seventeen` as step 2 (loop.json says `climb`): TREE's module.
- Round 3's labels leave loop.json at the cleanup (the lead's word).
