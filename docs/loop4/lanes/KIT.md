# KIT (B16): the infographic kit

Owns `web/src/components/story/loop/kit/info.tsx` and `info.dev.tsx`. Built from `docs/briefs/B16-loop-round-4.md` ("The infographic kit", "Pacing", the five rules) and `docs/loop4/LANES.md`.

## Done

- 00:04 IST: every body filled; names and props as the lead laid them down, optional props added only. Builds.
- `Slip` (new export): one report slip, the bins card's shape small: warm paper, folded corner, the department's band down the left edge, two lines of words as strokes; `bright` (tonight's) or an earlier one (outline, quiet); `ticked` draws the done mark on it.
- `Slips`: faint slips first, a breath, tonight's bright ones last; the number is born once the last slip lands. Added `numberSize`, `color`, `back`, `numberText`; `slipsLayout()` gives the number's place (to fly it away).
- `Gauge`: a track with faint whole-number ticks, the threshold tick between n and n + 1 with its words above, the value's notch drops onto the scale with a small settle and its number under, the side it fell on fills, the answer word at the right end. Added `back` (step back smoothly), `ends` (0 and max under the ends), `units`; `gaugeX()` gives a value's x (to fly a number to the notch).
- `Bar`: added `label` (its figs string past the end once grown), `labelSize`, `labelTone`, `back`.
- `Sum`: each factor slides in from slightly right (or from `from`, its origin on screen, on a small arc) and settles; its × lands with it; then = and the product on an amber plate. Names under (PT.min, quiet); slot widths take the name's width so names never collide. Added `slide`, `back`, `SumFactor.from`; `sumLayout()` gives each part's centre.
- `Fly`: in-out on a gentle arc (lift from the distance unless `arc` is given), a faint dotted trail, at least 900 ms; writes `data-pace="off"`. Added `size1`, `trail`.
- `RankList`: folds slide by key; a row in one order only slides into, or out of, the fold beside it; the held row rides on a plate, drawn on top, lifted a little, and the rows it passes make way one at a time as it reaches them; moving rows draw over still ones, on a dark plate. Added `first` (fills `pos.rank`, which ticks as the held row passes, folds included), `makeWay`, `plate`; `RankPos` gained `k`, `ordFrom`, `ordTo`, `rank`, `held`, `o`.
- `Tile`: the mark as a small eyebrow on top, the figure (shrinks to fit), the label, the origin in its slot. Added `tone` ('bright' gets an amber edge), `dur`; `tileSlot()`.
- `TreeMark`: the press-4 tree in small: root box, two boxes, four leaves, elbow lines. Added `t`/`at` (draws itself in), `lit` (one path amber), `leaf`.
- `Tick`: exact dash length; added `o`.
- `readMs`, `paceOf`, `PACE` (the rule's numbers). paceOf sorts, ignores `off`, rejects bad times, groups landings within 150 ms (as the probe does), measures landing to landing.
- `info.dev.tsx`: `InfoSheet({ t })` (default export, 1600x900 viewBox, 0 to about 13.5 s then holds), `PACE_SAMPLES` (9 sheets with expected counts), `paceSelfTest()`. Self-test: 9 of 9 pass.
- Frames: `$OUT4/kit/info-1920x1080-t*.png` and `info-1280x720-t*.png`, rendered by `out/loop-4/kit/render-info.mjs` in this worktree (Vite SSR to static SVG, then the kit's Playwright), since the dev page has no `?info` yet. `node out/loop-4/kit/render-info.mjs WORKTREE OUTDIR [t,...] [--small] [--test]`; `--test` runs only the self-test.

## Round 1 requests (lead, 00:27 IST), done 00:30

1. `12399d1` readMs counts only tokens with a letter or a digit (signs × = · → ÷ + − are not words), as `pace.mjs` does; `wordCount()` exported; a sample for it in PACE_SAMPLES (self-test 10 of 10).
2. `8f2fe08` Sum: each part is one landing (value, sign, name, origin whole together, `slide` ms after the part starts; the value is `data-pace="off"` while it slides); `SumFactor.at`, `productAt`; `sumTimes()` gives every part's start and landing for a cue sheet.
3. `d4cc0c3` Gauge `valueAt`: 'under' (default), 'above' (y - 34), 'left' (x - 24, anchored at its end, on the centre line); `gaugeValueAt()` for a Fly's target.
4. `6076381` Gauge: the notch eases to rest without passing its spot; the kit's overshooting ease is gone (Sum's product plate no longer overshoots either).
5. `a5f50c2` RankList: a slot `{ fold: 0, key, gap: 30 }` is empty space with no line (opens or closes as the rows move); `lines: false` keeps a fold's height and draws no line.
- Checks: `node out/loop-4/kit/kit-check.mjs WORKTREE` (Vite SSR, no browser): 11 of 11 pass.

## Request (lead, 00:48 IST, from RESULT)

- Tile `together` (now the default): the tile rises and fades in over `slide` (default 500), and its mark, figure, label and origin are whole together at `at + slide`, one landing; while rising its words are data-pace="off". `together: false` keeps the old stagger over `dur`. `tileLand()` gives the landing for a cue sheet. RESULT's call with `dur={0}` lands at the same time as before (at + 500); it may now drop `dur` and set `slide`.
- info.dev.tsx: the sheet's tiles land together, the second after the first's read time; PACE_SAMPLES gained a together tile (0 problems) and the old stagger (5 problems); paceSelfTest also checks tileLand and readMs's sign rule: 16 of 16 pass. kit-check: 14 of 14.

## Request (lead, 01:25 IST, from TREE)

- Sum `nameSize` (default PT.min) and `nameTone` (default 'quiet'), used where the names are drawn and in sumLayout's widths (sumLayout takes `nameSize` too: pass the same one). A larger name moves the origin slot down by 0.3 of the extra size. With the defaults press 5's end frame at 1920x1080 is byte-identical to the one before the change (`capture.mjs still --beat 4 --step 2`, cmp). Build, `check.mjs --words` and kit-check pass.

## Open

- The lead wires `InfoSheet` into the dev page at `?info`.

## Calls (one line each)

- Slips: the default size went from 40 to 44 and is held at 42 or more, so a slip is never narrower than PT.min (30 units).
- Gauge: "more than n" sits between n and n + 1 on the scale, so a whole value never sits on the tick.
- Gauge: one answer word at the right end, not both "Yes" and "No" on the scale (fewer words); the lit side shows which side.
- Sum and Tile: `origin` is drawn in its slot (translated), not at absolute coordinates: callers cannot know where a factor lands. The stand-in drew it as given.
- Tile: the mark ("Measured", "Simulated") moved to an eyebrow above the figure, so a long figure or a wide origin never meets it.
- RankList: `k` is linear progress; the kit eases it (in-out). An eased k is eased twice and looks finished early.
- paceOf, rows: a row of a table whose first row has landed needs 1.4 s before whatever lands next; the first row needs its words' read time.
- paceOf, travel: a travel's words are carried, not new, so it owes no read time; it still waits for the landing before it, and the landing after it may start as it ends.
- paceOf: gaps are landing to landing (`at + dur`), as the brief says the probe measures; a cue that starts before the one before it has landed is "one thing at a time".
- Fly: `dur` is held at 900 or more.
- No glow or circle anywhere in the kit: slips, notches, plates and ticks are rects and strokes (R63).
- Sum: all of a part reaches full opacity at one moment (its landing); while sliding, the value shows at 95% at most and is data-pace="off", so the probe reads it once, where it lands.
- RankList: a row next to a gap does not slide into it (only into a real fold); it fades where it stands.
- Tile: `together` made the default, since only RESULT uses Tile and it had set `dur={0}` to defeat the stagger; slide defaults to 500 so its landing time does not move.
