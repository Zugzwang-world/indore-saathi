# B16 lane RESULT: press 9 (the result, today) and press 10 (2036)

Owner: the RESULT lane (scene-builder), worktree branch `worktree-agent-ac8628f7412c46f65`. Owns `loop/scenes/b6/result/` and `loop/scenes/b6/aim/`. Built from docs/briefs/B16-loop-round-4.md (press 9, press 10) and docs/loop4/LANES.md.

## Done (round 1)

- `result/cues.ts`, `aim/cues.ts`: the cue sheets, written first. `lay()` places each cue by the pacing rule as KIT's paceOf reads it (landing to landing, one thing at a time, rows of one table 1.4 s after the first row's read time, travel carries); the scenes read every time from `AT`/`DUR`. `paceOf` returns `[]` for both.
- `result/index.tsx` (press 9): round 3's calm street (b6/ready.tsx `Ready` at its end, alive on `life`, its words off) under a 55% scrim; three KIT `Tile`s along the top (2.6 s with a phone, a line and a pin; 222 against 174 and 4.41 h → 4.01 h, each with two `Bar`s in proportion, ours in the models' violet, the other in the simple rule's grey); the cost sum: 30 report slips (KIT `Slip`) stream through speech to text, Claude and voice into the app's spend ledger; ÷ 30 = 0.0132 USD; 0.0132 USD × 92.48 = ₹1.22 per query (150 units, the largest figure) with "AI cost. Measured on 30 test reports."; ₹1.22 × 1,00,000 queries a month, assumed = about ₹1,22,000 a month; the basis strip along the bottom.
- `result/marks.tsx`: the small marks (phone, pin, mic, spark, speaker, ledger), line drawings, no circle for a count.
- `aim/index.tsx` (press 10): the result steps back (scale 0.94, 14%); a panel with "Our aim", the two years (fig YEAR_NOW, YEAR_HORIZON) with 2036 lit amber, and the three pairs as rows of one table, an arrow between. `ring: { large: false, yearsLit: { at, to: 3 } }`.

## Lengths at rate 1

- result: 41.6 s (round 1). The rule decides: about 100 words land on press 9 (three tiles with origins and marks, the cost sum's four lines, the strip).
- aim: 9.8 s.

## Calls (one line each)

- The ledger's total stays off the screen: 0.40 ÷ 30 is not 0.0132 (0.396 is derived); the ledger is drawn as the thing divided.
- The sum carries each result down as the next line's first figure (0.0132 USD, then ₹1.22), as a written sum does, so each number visibly comes from the line before.
- Pair bars follow the order of FIGS's figure string (222 then 174; 4.41 h then 4.01 h); ours violet (C.model), the other grey (C.rule), zero-based, one scale per tile.
- The street is `Ready` at round 3's end time with a `fig` that answers only PLAN_DAY90_CROWD_TIMES and a `say` that answers '' (no round-3 caption survives); its corner clock still shows faintly behind tile 3 (ready.tsx draws it; read-only).
- 2036: the ring's year row draws only when the loop is large, so on press 10 the visible lit 2036 is the aim's own column head; the store's yearsLit rises to 3 at the same moment.
- Layout uses the whole safe area (the band sits above y 0 at 16:9): tiles y 16 to 346, the cost panel y 362 to 854, the strip at 888.

## Word requests (WORDS-TODO beat 6, constants in result/cues.ts)

- `bar_model` "the model", `bar_rule` "best simple rule", `bar_fcfs` "first come, first served", `bar_chief` "the chief's plan", `cost_rate` "rupees to the dollar" (followed by round4.result.cost.rate_date).

## Kit requests

- Tile lands its figure, its label and mark, and its origin at three moments (25% + 500 ms, 50% + 400 ms, 70% + 500 ms of `dur`): the probe reads three landings 300 to 400 ms apart, so any Tile fails pace.mjs's read time. Round 1 works round it with `dur` 0 (all parts land within 100 ms). A `together` option, or landing all parts at `at + dur`, would let a lane time it from the sheet.

## Open

- The pacing probe (pace.mjs) on round 1's first cut: pieces of one landing wrote in up to 450 ms apart. Being fixed: every text of a cue reaches full opacity at the cue's `at + dur`.

## Frames and films ($OUT4/result/)

- b6s2-1920-end.png, b6s2-1280-end.png, b6s3-1920-end.png, b6s3-1280-end.png; films b6s3 and b6s2 mp4.
