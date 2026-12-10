# SIG (B15): beat 2, "Each report becomes signals"

Built from [docs/briefs/B15-loop-round-3.md](../../briefs/B15-loop-round-3.md), press 2, under [LANES.md](../LANES.md). Owns `web/src/components/story/loop/scenes/b2/` only. Branch: the harness worktree `agent-ae6fafd28b4907a00`. Port 5511. Frames: `$OUT3/SIG/` (`OUT3=/Users/hrishikesh/code/indore-saathi/.claude/worktrees/loop3/out/loop-3`).

## What is there

One step (`signals`, 13 s at rate 1, figureAt 11 s), in three new files:

- `b2/lay.ts`: the layout and the clock. Widths come from cast's `measure` (Nunito's own advance widths), so names wrap where they must. `SHOW` reads loop.json's `signals_show`.
- `b2/parts.tsx`: `Chip`, `GroupView`, `Shift` (before → after) and `Legend`, all built from the plain kit's `Cell`, `Words`, `write`, `TONE` and `RULE`.
- `b2/index.tsx`: the SceneModule.

The picture:

- **The card.** The cast's `ReportCard` (the bins report, its words and "19:10") sits at the top left at s 1.16, so its time is 30 units. "Sample report" sits under it.
- **What Claude read.** "Claude reads the words" writes in, and a soft amber band passes once under the card's lines. Then three chips slide out from under the card:
  - Where: BCC Food Court (`summit.reports[0].place`)
  - When: Monday 14 Dec, 18:00 to 21:00 (`SUMMIT_WEEKDAY`, `SUMMIT_DAY`, `SUMMIT_GARBAGE_SLOT`)
  - What: garbage, to Sanitation (`.kind`, `say(1, 'agent_sanitation')`)
- **The signals.** Five groups appear left to right, 1.5 s apart. Each writes its name (36 units), then its reason (`why_<bucket>`, 30 units), then a rule, then its signals one by one.
  - The columns are Recent reports (650 wide); Time over The city's calendar (380); Weather over The city right now (470).
  - Every signal shows its name (`round3.names`) and its value, at 30 units.
  - The 7 the report changed (`moved`, or `before` differing from `x`) are bright, with before → after: "0 → 1", and "44% → 40%" written the way the value is.
  - The other 11 are quiet.
  - The legend ("Bright:" in amber, then the rest) lands with the first bright signal.
- **The end line.** "18 signals." (46 units) and "Every report becomes the same 18." (36 units) sit at the bottom left.
- **The backdrop.** A plain dark ground in `TIME.machine`'s sky and one faint warm pool behind the card. Nothing in it stands for data.
- **`signals_show: "moved"`.** Shows only the 7 signals: Recent reports, then The city right now.

## Open

- B14's `b2/model.ts`, `props.tsx`, `rows.tsx`, `room.tsx`, `same18.tsx`, `beads.tsx` and `card.tsx` stay. B14's b3 and b4 import them, on this branch and on `loop3` (17:38). Nothing in the new beat 2 imports them. Delete them once HIST's and TREE's rebuilds land (the lead's T+80 cleanup). `apart.tsx` is gone.

## Calls (one line each)

- [D] The card and chips form a top strip and the groups fill the width under it. Side by side with the card, the Recent reports' names (up to 603 units) cannot sit on one line beside their values. Wrapping them doubles the height.
- [D] Signals at 30 units (PT.min), headings at 36. At 32, the three columns need 1,599 of the 1,600 units, with no gutters.
- [D] `Shift` draws before → after with measured widths, not the kit's `Change`. `Change` places the arrow by `est()`, which runs short on "%". Its " → " tail also starts with a space, which SVG drops. Same tones, weight and timing.
- [D] `mw()` counts "→" as about 1 em; the width table has it at 0.6. Measured off the 1920 frame: before this, the arrows ran 10 units past the column.
- [D] A name too long for its line breaks at its comma when both halves fit, else at the most even word break that leaves room for the value.
- [D] The reason under each group is in the site's muted lilac (`C.muted`), the name in cream, quiet signals at the kit's quiet, quiet values at 0.72 cream.
- [D] "Claude reads the words" is cream, not the models' violet (ART: violet is only the models).
- [D] The reading band on the card is amber at 0.42 with `mix-blend-mode: multiply`, fading as the chips land. It is the only motion on the card.

## Hand-back 1 (17:40 IST)

The step plays at `?beat=2&step=1`. It also plays in `?chapter`, reached by the presenter's keys from the arrival, with no console errors.

- End frames: `$OUT3/SIG/b2s1-1920-end.png`, `$OUT3/SIG/b2s1-1280-end.png`.
- Sheet (12 frames, 1280x720): `$OUT3/SIG/b2s1-1280-sheet.png`.
- The moved version: `$OUT3/SIG/moved-b2s1-1920-end.png`.
- Film: `$OUT3/SIG/b2s1-1920.mp4`.
- In `?chapter` at 1920: `$OUT3/SIG/chapter-b2.png`.
- Perf: 2.1 at 1920x1080, 172 SVG nodes. Work median 3 ms, p95 7.4, worst 12.5. Gaps median 16.7, worst 16.8, 0 over 33 ms of 781: inside the budget.
- Words: 0 under 18 px at 1280x720, 1440x900 and 1920x1080. The scene's smallest is 19.1 px at 1280x720.
- Overlap: 0 findings at 1280x720 and 1920x1080, 0 at the end frame.

For the lead:

1. "Expected crowd 2" may read as two people. The row's value for `crowd` is the size code. FIGS could write it as a word (2 is "medium", as in `summit.history`).
2. In "moved" mode the end line still says "18 signals. Every report becomes the same 18." over 7 shown. A moved-mode line would need a new label in loop.json (FIGS).
3. The kit's `Change` has the two width issues above, if HIST or TREE use it.

## The lead's list 1 (17:42) and what was done

1. The legend came too late: a stranger puzzled over the arrows before finding it under the rows. It now sits under the chips, on the line above the three columns, left-aligned with the chips, and still lands with the first amber signal. The groups moved down 24 units (GY 324) to make room; the tallest column now ends at y 860 of 900.
2. FIGS's longer end line ("18 signals for the models. …") and "Expected crowd" as a word: the first line is about 565 units at 46, inside the first column's 650. If a later line outgrows the column, it steps down to 36. "Expected crowd" with "medium" is 358 of the column's 380.
3. The kit's `Change` is fixed on `loop3`; beat 2 keeps its own `Shift`, as the lead said.
4. After merging `loop3` (FIGS's end line, "medium", and "Reports here at this time, since yesterday"), the first name wrapped. Recent reports is now 695 wide, the third column 435, gutters 45. Changed names are measured at their bold weight, so every Recent name is back on one line.
5. B14's `b2/beads`, `card`, `rows`, `room` and `same18` are deleted: since HIST's b3 landed, nothing imports them. `b2/model.ts` and `b2/props.tsx` stay. They are still reached through b3's leftover `geom.ts`, `row.ts` and `ledger.tsx` (imported by `loop/ring/`) and through B14's b4 (`cellsOf`). They go when those stop importing them.

## Hand-back 2

- Re-filmed under the same names in `$OUT3/SIG/`: `b2s1-1920-end.png`, `b2s1-1280-end.png`, `b2s1-1280-sheet.png`.
- Words: 0 under 18 px at 1280x720, 1440x900 and 1920x1080.
- Overlap: 0 findings, 0 at the end frame.
- Perf: 2.1 at 1920x1080, 172 SVG nodes. Work median 3.4 ms, p95 10, worst 14.1. Gaps worst 16.8, 0 over 33 ms of 781: inside the budget.
