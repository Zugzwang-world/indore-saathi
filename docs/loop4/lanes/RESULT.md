# B16 lane RESULT: press 9 (the result, today) and press 10 (2036)

Owner: the RESULT lane (scene-builder), worktree branch `worktree-agent-ac8628f7412c46f65`. Owns `loop/scenes/b6/result/` and `loop/scenes/b6/aim/`. Built from docs/briefs/B16-loop-round-4.md (press 9, press 10) and docs/loop4/LANES.md.

## Done (round 1)

- `result/cues.ts`, `aim/cues.ts`: the cue sheets, written first. `lay()` places each cue by the pacing rule as KIT's paceOf reads it (landing to landing, one thing at a time, rows of one table 1.4 s after the first row's read time, travel carries its words), plus 200 ms a gap for pace.mjs's 100 ms frames. The scenes read every time from `AT`/`DUR`, and every text of a cue is whole at the cue's `at + dur`. `paceOf` returns `[]` for both.
- `result/index.tsx` (press 9): round 3's calm street (b6/ready.tsx `Ready` at its end, alive on `life`, its words off) under a 55% scrim; three KIT `Tile`s along the top. Tile 1: 2.6 s, a voice note travels phone to pin. Tile 2: 222 against 174, two `Bar`s in proportion. Tile 3: 4.41 h → 4.01 h, two `Bar`s. In each, the drawing comes first, then the Tile lands whole. The cost sum, one line at a time: 30 report slips (KIT `Slip`) stream through speech to text, Claude and voice into the app's spend ledger; ÷ 30 = 0.0132 USD; 0.0132 USD × 92.48 = ₹1.22 per query (150 units, the largest figure) with "AI cost. Measured on 30 test reports."; ₹1.22 × 1,00,000 queries a month, assumed = about ₹1,22,000 a month; the basis strip along the bottom.
- `result/marks.tsx`: the small marks (phone, pin, mic, spark, speaker, ledger), line drawings, no circle for a count.
- `aim/index.tsx` (press 10): the result steps back (scale 0.94, faded under reading); a panel with "Our aim", the two years (fig YEAR_NOW, YEAR_HORIZON) written together, then 2036 lit amber; the three pairs as rows of one table (data-pace="row"), an arrow between. `ring: { large: false, yearsLit: { at: head's landing, to: 3 } }`.

## Checks (dev page on 5608)

- `node scripts/loop/pace.mjs --port 5608 --steps 6.2,6.3`: both pass. 6.2 is 42.9 s at rate 1 (9 landings, tightest gap 4.9 s against 4.8 s needed); 6.3 is 10.4 s (4 landings).
- `node scripts/loop/check.mjs --words http://localhost:5608/`: aim has 4 words outside its rows (pass). Result has 99 words and 2 legends (fail; see the lead's decisions below).

## Calls (one line each)

- The ledger's total stays off the screen: 0.40 ÷ 30 is not 0.0132 (0.396 is derived); the ledger is drawn as the thing divided.
- The sum carries each result down as the next line's first figure (0.0132 USD, then ₹1.22), as a written sum does, so each number visibly comes from the line before.
- Pair bars follow the order of FIGS's figure string (222 then 174; 4.41 h then 4.01 h). Ours is violet (C.model), the other grey (C.rule); zero-based, one scale per tile.
- KIT's Tile is drawn with `dur` 0 after the tile's own drawing (900 ms), so the figure, label, mark and origin are one landing for the probe.
- The street is `Ready` at round 3's end time, with a `fig` that answers only PLAN_DAY90_CROWD_TIMES and a `say` that answers '' (no round-3 caption survives). Its corner clock still shows faintly behind tile 3 (ready.tsx draws it; read-only).
- 2036: the ring's year row draws only when the loop is large, so on press 10 the visible lit 2036 is the aim's own column head; the store's yearsLit rises to 3 at the same moment.
- The carried result on press 10 fades to 4% (under check.mjs's 5% reading line) and is data-pace="off": it is context, not read again.
- The layout uses the whole safe area (at 16:9 the band sits above y 0): tiles at y 16 to 346, the cost panel at y 362 to 854, the strip at 888.

## Word requests (WORDS-TODO beat 6, constants in result/cues.ts)

- `bar_model` "the model", `bar_rule` "best simple rule", `bar_fcfs` "first come, first served", `bar_chief` "the chief's plan", and `cost_rate` "₹ per USD" (followed by round4.result.cost.rate_date).
- `tile_named_origin` is six words ("of 560, on 28 held-back nights"), so it counts as a second legend beside `cost_under`. Five words would clear it, for example "of 560, 28 held-back nights".

## Kit requests

- Tile lands its figure, its label and mark, and its origin at three moments (25% + 500 ms, 50% + 400 ms, 70% + 500 ms of `dur`). The probe reads these as three landings 300 to 400 ms apart, so any Tile with a real `dur` fails pace.mjs. Worked round with `dur` 0. A `together` option, or landing every part at `at + dur`, would let a lane time it from the sheet.

## For the lead

- Press 9 runs 42.9 s at rate 1, against a target of about 18 s; the pacing rule sets this length. About 100 words land: three tiles (figure, label, origin, mark and two bar names each), the cost's four lines and the strip. There are three ways to shorten it: split it into two presses (tiles, then the cost; this needs loop.json and b6/index.tsx); cut the bar names and the carried operands; or accept it.
- The word budget (R79) and the brief's press 9 list cannot both hold. The listed content comes to about 99 words outside rows, against 45. If the three tiles count as one table (three columns: mark, figure, label and origin), marking their runs data-pace="row" brings it to about 50. Counting the sum's lines as rows of a worked sum brings it under 45. The row rule only loosens pacing, so the probe still passes. Not done without your say.

## Frames and films ($OUT4/result/)

- Stills: b6s2-1920-end.png, b6s2-1280-end.png, b6s3-1920-end.png, b6s3-1280-end.png.
- Films: b6s2-1920.mp4, b6s3-1920.mp4.
