# B16 lane RESULT: press 9 (the result, today) and press 10 (2036)

Owner: the RESULT lane (scene-builder), worktree branch `worktree-agent-ac8628f7412c46f65`. Owns `loop/scenes/b6/result/` and `loop/scenes/b6/aim/`, and this round beat 6's words for presses 9 and 10 in `web/content/story/loop.json` (lead, 00:28). Built from docs/briefs/B16-loop-round-4.md (press 9, press 10), docs/loop4/LANES.md and the lead's budget (00:28) and call (00:34).

## Round 1, to the budget

- **6.2 (result): 16.8 s at rate 1** (budget 17 s), 6 landings.
  - The three tiles are rows of one table (data-pace="row"; lead, 00:34). Tile 1 gets its full read time; tiles 2 and 3 land 1.4 s apart. Each tile lands whole: the drawing first (the voice note's trip, or two bars growing in proportion), then KIT's Tile with `dur` 0 (mark, figure, label and origin together).
  - Cost line 1: 30 slips stream through a mic, Claude's spark and a speaker (unnamed) into the spend ledger, then "30 test reports", "spend ledger" and "÷ 30 = 0.0132 USD" land together. Full read time.
  - Cost line 2: "0.0132 × 92.48 = ₹1.22 per query", with ₹1.22 the largest figure on the screen. Full read time.
  - Cost line 3: "₹1.22 × 1,00,000 queries a month, assumed = about ₹1,22,000 a month". The rate's date ("₹ per USD, 26 Nov 2026"), the note under ₹1.22 ("AI cost. Measured on 30 test reports.") and the strip land with it as the last landing, so the 2 s rest follows them.
- **6.3 (aim): 6.8 s at rate 1** (budget 7 s), 4 landings. "Our aim" is the pairs table's header row. 2026 and 2036 land with the first pair, then 2036 lights amber and the ring's yearsLit rises to 3. The pairs land 1.4 s apart. The result stands behind, stepped back to 4% and marked data-pace="off".
- `cues.ts` for each: `lay()` places every cue by the rule (landing to landing, signs not words, rows 1.4 s after the first). The sheet's words are written without signs, so KIT's paceOf agrees with pace.mjs before KIT's readMs changes. `paceOf` gives `[]` for both.

## Checks (dev page on 5608, after merging loop4 at 00:40)

- `node scripts/loop/pace.mjs --port 5608 --steps 6.2,6.3`: both pass. 6.2's tightest gap is 1.4 s (a tile row); 6.3's is 1.5 s ("Our aim").
- `node scripts/loop/check.mjs --words http://localhost:5608/`: result has 42 words outside rows and one legend (pass); aim has 0 (pass).
- `node scripts/loop/check.mjs --words` (static): pass. `--sums`: all 13 multiply out.

## Words changed in loop.json (beat 6; presses 9 and 10 only read them)

- `tile_pin` "voice note to pin" (was "voice note to map pin").
- `tile_pin_origin` "median, {{BENCH_N}} tests".
- `tile_named_origin` "of {{MODEL_DAY90_HITS_M}}, held-back nights" (28 nights stays in tile 3's origin).
- `cost_ledger` "spend ledger".
- `basis` "Simulated: {{MODEL_HISTORY_DAYS}} days · {{MODEL_PLACES_N}} places · {{REPORTS_N}} reports".
- Unused now: `cost_hear`, `cost_claude` and `cost_voice` (the marks go unnamed).

## Word requests (WORDS-TODO beat 6, constants in result/cues.ts)

- `bar_model` "the model", `bar_rule` "best simple rule", `bar_fcfs` "first come, first served", `bar_chief` "the chief's plan".
- `cost_rate` "₹ per USD", followed by round4.result.cost.rate_date.

## Kit requests

- Tile lands its figure, its label and mark, and its origin at three moments (25% + 500 ms, 50% + 400 ms, 70% + 500 ms of `dur`), which the probe reads as three landings. I worked round it with `dur` 0. A `together` option would let a lane time a Tile from the sheet.

## Calls (one line each)

- The tiles are one table and the cost lines are not (lead, 00:34). The strip, the rate's date and the note under ₹1.22 land with the month line.
- Line 2 carries 0.0132 down from line 1, as a written sum does, so ₹1.22 visibly comes from the line before. USD is dropped from the carry; it stays on line 1.
- The ledger's total stays off the screen: 0.40 ÷ 30 is not 0.0132 (0.396 is derived); the ledger is drawn as the thing divided.
- Pair bars follow the order of FIGS's figure string. Ours is violet (C.model), the other grey (C.rule); zero-based, one scale per tile.
- The street is round 3's `Ready` at its end time with its words muted. Its corner clock shows faintly behind tile 3 (ready.tsx draws it; read-only).
- 2036: the ring's year row only draws when the loop is large, so the visible lit 2036 is the aim's own column head; the store's yearsLit rises at the same moment.

## Frames and films ($OUT4/result/)

- Stills: b6s2-1920-end.png, b6s2-1280-end.png, b6s3-1920-end.png, b6s3-1280-end.png.
- Films: b6s2-1920.mp4 and b6s3-1920.mp4, from the budget cut.
