# B16 lane RESULT: press 9 (the result, today) and press 10 (2036)

Owner: the RESULT lane (scene-builder), worktree branch `worktree-agent-ac8628f7412c46f65`. Owns `loop/scenes/b6/result/` and `loop/scenes/b6/aim/`, beat 6's words for presses 9 and 10 in `web/content/story/loop.json` (lead, 00:28 and 00:53), and the corner clock's prop in `scenes/b6/ready.tsx` (lead, 00:53). Built from docs/briefs/B16-loop-round-4.md (press 9, press 10), docs/loop4/LANES.md, the lead's budget (00:28), call (00:34) and round 2 list (00:53).

## Round 4 (the lead, 01:46 and 01:47), on loop4 b01bd0f

- **Gate Q7, the frame budget.** Measured with `node scripts/loop/capture.mjs perf --beat 6 --step K --port 5618` on a production build of the dev page (`npx vite build --config src/components/story/loop/dev/vite.config.ts --outDir …` and `vite preview`) at 1920x1080:
  - 6.2: work median 6.1 ms (rerun 4.8), worst 29.2 (rerun 25). Inside the budget.
  - 6.3: work median 5.3 ms, worst 19.3. Inside the budget.
  - 6.1 (press 8, not this lane's): OVER on both runs (worst 39.8, then 153.2). It doesn't import the street or Ready.
- **How:**
  - The street is drawn once: `StreetArt` is memoized on uid, crowd, summit and view, and its life is held at 0. It sits at 45% under 94% panels.
  - Press 10 draws press 9's board only while it shows (`back < 1`).
  - Ready's four labels the cleanup removed (next_summit, prepare, honest, proof) are deleted.
- **"spend ledger"** is captioned under the book, on the line of "30 test reports". `ROW1.y - 70` still crossed the board's top edge (362).
- **Back row:** "Our aim" is at PT.head and keeps the accent. "₹ per USD, 26 Nov 2026" is at PT.head, plain and head weight.
- **"Measured on 30 test reports"** is as the lead left it (C78, gate Q5); whether a query is a report is the founder's call.
- **Checks:** pace.mjs passes 6.2 (16.8 s) and 6.3 (6.8 s) with the same landings. check.mjs --words gives 42 and 7. `capture.mjs overlap` finds 0 at 1280 and 1920. The build passes.

## Round 3 (the lead's list, 01:24), on loop4 merged at 01:23

1. Rule 4: the three marks (mic, spark, speaker) are gone. They meant nothing unnamed, and names would push 6.2 past 17 s (+0.9 s). The 30 queries now run straight along the line into the spend ledger.
2. The tile and cost panels are at 94%: the street shows only outside them.
3. The back row, one size up (PT.body) and plain:
   - the three tiles' origins and their "Measured"/"Simulated" tags (drawn here over KIT's panel, since KIT's mark is PT.min and quiet)
   - "₹ per USD, 26 Nov 2026", "AI cost. Measured on 30 test queries." and "spend ledger"
   - the strip, which press 10 carries in the same size and place.
   The four bar labels are plain but stay at PT.min: tile 3's bars have no room for a larger "first come, first served".
   Press 10: 2026 is plain, 2036 stays the accent, and the card is 20 units shorter, so the larger strip has air below it.
4. One report is one query: loop.json beat 6 `cost_reports` is "test queries" and `cost_under` "AI cost. Measured on {{BENCH_N}} test queries."; "per query" stays.
- Lengths unchanged: 6.2 is 16.8 s and 6.3 is 6.8 s. pace.mjs passes both, and check.mjs --words gives 42 and 7.
- KIT's Tile stays `together={false}` with `dur={0}`; the probe reads it.

## Round 2 (the lead's list, 00:53), on loop4 merged at 00:57 (KIT's Tile change included)

1. Rule 4: tile 3's "the chief's plan" bar is in the chief's green (art `CHIEF`, press 7's "placed ahead"). Violet means only the model; grey the simple rules.
2. Rule 5: no "÷ 30" of a total never shown. The ledger reads "average 0.0132 USD" once the 30 slips are in; the slips are its origin. The word count is the same, so the timing is the same.
3. Press 10:
   - Press 9 goes to 0 outside the card, except its strip, which stays whole and unmoved below the card (carried, so free in the opening).
   - "180 days" lifts out of the strip into the second pair in a 900 ms travel, as the pair lands (R74). The rest of the row writes in beside it.
   - The card does not cover the strip.
4. Words, in loop.json beat 6:
   - `tile_named_origin` is now "of 560, nights it never saw", `pair2_then` "10 years of history" and `pair3_now` "Indore".
   - `bar_model`, `bar_rule`, `bar_fcfs`, `bar_chief`, `cost_rate` and the new `cost_average` ("average") moved in from the WORDS-TODO constants; none are left.
5. Press 9's ground:
   - The tile and cost panels are at 82% (from 45% and 55%), so the street stays at about 45% outside them.
   - `Ready` gets `clock={false}`, so no corner clock shows behind tile 3.
   - "₹ per USD, 26 Nov 2026", "spend ledger", "AI cost. Measured on 30 test reports.", the strip, "queries a month, assumed" and "= about" are now plain instead of quiet.

6. (Lead, 01:06.) Press 10 now names its six pair keys literally (`pair1_now` to `pair3_then`). `check.mjs --unread` lists no beat 6 key. It had read them from loop.json all along, but through built names the check cannot see.
7. (Lead, 01:09.) The 6.2 fail at 5.3 s and 6.9 s on loop4 b365a0b came before 4876f43 (`together={false}`). With loop4 merged at 01:09, each tile's bar labels land with the tile in one row group ("first come, first served the chief's plan 4.41 h → 4.01 h …"), and 6.2 passes.

## Lengths and checks (dev page on 5608)

- `node scripts/loop/pace.mjs --port 5608 --steps 6.2,6.3`: both pass.
  - 6.2 is 16.8 s at rate 1 (budget 17), 6 landings, tightest gap 1.4 s (a tile row).
  - 6.3 is 6.8 s (budget 7), 4 landings, tightest gap 1.5 s ("Our aim").
- `paceOf` gives `[]` for both sheets.
- `node scripts/loop/check.mjs --words http://localhost:5608/`: result has 42 words outside rows and one legend; aim has 7. Both pass. The static `--words` check passes, and `--sums` shows all 13 multiply out.

## Kit and probe note

- The probe (pace.mjs) takes a run's data-pace from the first frame it sees it. KIT's `together` Tile writes its words data-pace="off" while it rises and nothing after, so a rising Tile's words are skipped for the rest of the step: the probe never reads the tiles at all.
- I use `together={false}` with `dur={0}`, which lands every part within 100 ms at `at + 500` and is read.
- Fix: either the probe takes the pace of the frame where a run lands, or Tile keeps its words off only on frames where they are not yet whole.

## Round 1 (to the budget), still holding

- The three tiles are rows of one table (lead, 00:34). Tile 1 gets its full read time; tiles 2 and 3 land 1.4 s apart. Each tile lands whole after its drawing: the voice note's trip, or two bars growing.
- Each line of the cost sum gets its full read time. The rate's date, the note under ₹1.22 and the strip land with the month line (the last landing).
- The mic, Claude and speaker marks are unnamed. Line 2 carries 0.0132 down from line 1, and ₹1.22 is the largest figure.
- Press 10: "Our aim" is the header row. 2026 and 2036 land with the first pair; then 2036 lights and the ring's yearsLit rises to 3. The pairs are 1.4 s apart.
- The ledger's total stays off the screen, as FIGS holds none.

## Frames and films ($OUT4/result/)

- Stills: b6s2-1920-end.png, b6s2-1280-end.png, b6s3-1920-end.png, b6s3-1280-end.png.
- Films: b6s2-1920.mp4 and b6s3-1920.mp4, from round 2.
