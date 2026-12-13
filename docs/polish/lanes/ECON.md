# B18 lane ECON: "The economics of the model" and "By 2036"

Owner: the ECON lane (scene-builder), port 5709, frames under `$OUT5/econ/`. Owns `loop/scenes/b6/result/`, `b6/aim/` and round 3's shared files in `b6/` (`ready.tsx`, `memory.tsx`, `question.tsx`, `props.tsx`, `cast.tsx`, `ease.ts`, `time.ts`; none deleted). Built from `docs/briefs/B18-final-polish.md` ("The economics of the model", "By 2036", the six rules, the reads, gate U2, U3, U5, appendices A to C) and `docs/polish/LANES.md`.

## Cue sheet (written before drawing)

Times in ms from the screen's start (one timeline a screen; `step` = the block on screen).

### The economics of the model (`b6/result/`), len 8450

| Block | id | end | Landings inside it |
| --- | --- | --- | --- |
| 1 | `econ-figure` | 1700 | 0: the calm dark ground, one warm pool under the centre (no street; the ring leaves for its corner, engine 0 to 900). 400 to 1100: "₹X" rises 14 units and fades in, centre, the largest thing on any screen. 800 to 1250: "per query" writes in under it. 1100 to 1550: "AI cost. Measured on N test reports." and the sum "U USD × R ₹ per USD (13 Dec)" write in together. |
| 2 | `econ-hears` | 3950 | +0 to +450: the Hears card comes on large at the centre (scale 1.5 to 1.6, fades in), the figure dims to 0.2. +450 to +1400: held. +1400 to +2050: it shrinks and travels to its slot on the LEFT of the figure; the figure comes back. +1850 to +2150: a thin line draws from the card to the figure. Card: mic, "Hears", "Scribe v2", "₹a", "voice note to pin: T s". |
| 3 | `econ-thinks` | 6200 | The same, to the slot ABOVE the figure. Card: a speech bubble, "Understands and replies", "Claude Sonnet 5.5", "₹b". |
| 4 | `econ-speaks` | 8450 | The same, to the slot on the RIGHT. Card: a speaker, "Speaks", "Eleven v4 Turbo", "₹c". |

Fallback (C106: `round5.cost.ok` false or a part's `rupees` null): the same motion; each card without its rupees row; the figure as `round5.cost.figure` (₹1.22).

### By 2036 (`b6/aim/`), len 2900

| Block | id | end | Landings inside it |
| --- | --- | --- | --- |
| 1 | `aim-1` | 1500 | 0 to 500: the economics end frame fades out, the street comes up behind (as round 4), the panel fades in. 300 to 750: "Our aim". 550 to 1000: "2026" and "2036". 800 to 1250: pair 1's arrow draws and both sides write in. Ring: 2036 lights on the year row, 700 to 1300. |
| 2 | `aim-2` | 2200 | +0 to +550: pair 2's arrow and both sides. |
| 3 | `aim-3` | 2900 | +0 to +550: pair 3's arrow and both sides. |

### Changed while drawing (round 1)

- [D] The lead's note (23:00): the parts are very unequal (0.90 is two thirds), so the break-up shows each part's share. A thin bar under the figure is the whole figure; it draws as the first part goes back, and each part's share fills as that part goes back. The cards sit round it: Hears on the left, Understands and replies BELOW (not above, so its line runs straight down from its share and crosses nothing), Speaks on the right. Each card's line leaves its own share. Unmeasured: the bar is an outline, whole, and the lines leave its two ends and its middle.
- [D] Block 1 lands no bar; the bar comes with the first part.
- Final times: econ-figure 1700, econ-hears 3950, econ-thinks 6200, econ-speaks 8450; aim-1 1500, aim-2 2200, aim-3 2900. `pace.mjs` passes all seven (tails 0 to 200 ms).

## Done (round 1, 23:30)

- `b6/result/` (cues.ts, index.tsx; marks.tsx gains `Bubble`): four blocks as above, from `round5.cost` (figure, usd, rate, rate_date, n, parts, to_pin) and loop.json (`per_query`, `cost_under`, `rate_date`, `part_*`, `to_pin`, `cost_usd`, `cost_rate`), each read through a try/catch with the old key as a stand-in (`cost_per_query`, `tile_pin`, the block's own name).
- Both states drawn. Measured: `round5.cost.ok` and every part's rupees. Otherwise (C106) no amount anywhere and the bar whole. In development `?econ=fallback` draws the fallback, so both can be looked at.
- `b6/aim/` (cues.ts, index.tsx, street.tsx): three blocks; its first frame is the economics end frame, which lets go as the street comes up (round 4's street, moved here from `result/`, at round 4's dim) and the panel comes in. The loop's year row lights 2036 in aim-1.
- `check.mjs` on 5709: my seven blocks have every number from their own data and no banned word.
- `check.mjs --words`: one fail left, econ-figure lands 17 words (below). The sum is drawn as its terms and "voice note to pin:" apart from its "3.3 s", so the screen has one legend.

## Calls

- [D] "By 2036": round 4's strip under the card ("Simulated: 180 days · 56 places · 20,155 reports") and the "180 days" that lifted out of it are gone. The economics screen's strip is gone [D], and its key `basis` leaves loop.json at 00:28. Otherwise the words and layout are as round 4.
- [D] The economics ground is dark (no street), with one faint warm pool under the figure. The figure is the only amber at rest, together with the bar's shares (they are the figure's own money). The cards' rupees are cream.
- [D] The time to pin is drawn as `round5.cost.to_pin` + " s" (the figure has no unit). This is the one unit letter I write in a scene; FIGS could carry "3.3 s" instead.
- [D] Each part comes on large (1.6 times its size at rest) at the centre and is held about 1 s. Everything else steps back to 22% meanwhile.

## Open

- econ-figure lands 17 words, against the limit of 14. They are the brief's own words for block 1: "₹1.32" and "per query" (3), "AI cost. Measured on 30 test reports." (7), and "0.01427 USD × 92.70 ₹ per USD (13 Dec)" (7). For the lead: accept it, or have FIGS shorten `cost_under` to "Measured on {{BENCH_N}} test reports." That gives exactly 14 and keeps U5's "Measured on 30 test reports", but drops "AI cost."

## Frames (round 1)

`$OUT5/econ/r1/` (`OUT5=/Users/hrishikesh/code/indore-saathi/.claude/worktrees/polish/out/polish`): `b6s7` to `b6s13`, each `-1920-end.png` and `-1280-end.png` (the measured state, round5 at polish 6e62f0b); `fallback-b6s7` to `fallback-b6s10` (C106's state, from `?econ=fallback`). Before: `$OUT5/econ/before/`.

## Round 2 (the lead's list, 23:24), committed a27b921

1. The cards stand on one row: one top, one height, equal 60-unit gaps, spanning the full width (0 to 1600). Understands and replies' line drops straight down from its share. The side cards' lines turn: down, across, then down to the card's centre.
2. Each line leaves its own share's centre, marked with a small dot. While a part is large, it sits just above the bar, not over it. Its share fills, stands 8 units taller and lights at full strength under it while everything else is at 22%. The share settles as the card goes back. The outline draws as the first part comes on.
3. "voice note to pin:" is now drawn apart from its "3.3 s", inside the Hears card, at 32 units (about 21 px at 1280x720). [ask] FIGS could carry "3.3 s" with its unit, so the scene writes no " s".
4. The seam between the two screens: the economics end frame and By 2036's first frame were captured at the same beat ms (26750) at 1920x1080 and compared. The scene is identical. 0.11% of pixels differ, all in the band (the lead's): the ring's dots, the block dots and the band's rule. One frame later, 4.9% differ as the economics frame begins to let go. Files are in `$OUT5/econ/r2/seam/`: `econ-end-1920.png`, `aim-first-1920.png`, `aim-first+1f-1920.png`, `diff-first.png`, `diff-1f.png`.
- `pace.mjs` passes all seven blocks: 6.7 1.70 s; 6.8 to 6.10 2.25 s each; 6.11 1.50 s; 6.12 and 6.13 0.70 s each. Each By 2036 block now ends 200 ms after its last motion: the next pair drew an empty group at its block's very first ms, which the probe read as motion.
- `check.mjs`: every number on 6.7 to 6.13 comes from its own data, and none shows a banned word.
- `check.mjs --words`: only 6.7 fails, at 17 words. The lead accepted that at 23:24 [D].
- Frames in `$OUT5/econ/r2/`:
  - `b6s7` to `b6s13`, each at 1920 and 1280;
  - `fallback-b6s7` to `fallback-b6s10`;
  - the contact sheets for 6.8 to 6.10.

## Round 3 (the lead's press read, 00:01), committed de5fff0

The two phases are kept, [F]: each part comes on large, then goes back to its place.

1. **No false sentence.** While a part is large, the figure group leaves completely: "₹X", "per query", the small print and the sum go to 0 over the block's first 200 ms, before the card shows. They return only from halfway along the card's way home, when the card is well below "per query". No frame puts a part's rupees on the figure's line.
2. **The large card.** It fades in from 150 to 450 ms, opaque, on the cleared ground, so nothing of ₹1.32 or the sum shows through it or past its edges. Its share of the bar stays lit under it.
3. **The way home.**
   - The side cards move across before they move down: across over 0 to 60% of the 650 ms, down over 30 to 100%, shrinking over 0 to 80%.
   - The middle card shrinks first (0 to 60%), then moves down (20 to 100%).
   - Simulated every 10 ms, the closest a moving card comes to a card at rest is 30 units (Speaks to Understands and replies) and 43 units (Understands and replies to Hears). Both clear the 24 required.
4. **By 2036.** The economics end frame is gone by 250 ms. The street and the panel come up from 150 to 500 ms, and the panel's first word ("Our aim") starts at 300 ms. At 0.06 s only the economics frame shows, letting go.

- `pace.mjs`: all seven blocks pass, with the same lengths as round 2.
- `check.mjs`: every number on 6.7 to 6.13 comes from its own data, and none shows a banned word.
- `check.mjs --words`: all seven are within budget. 6.7's 17 words now pass the check.
- Seam check repeated on de5fff0 (the economics end frame against 2036's first frame, 1920x1080): the scene is identical, and 0.1% of pixels differ, all in the band. Files are in `$OUT5/econ/r3/seam/`.
- Frames, in `$OUT5/econ/r3/`:
  - the films' sheets: `b6s8` to `b6s11`, `-1280-sheet.png`;
  - end frames: `b6s7` to `b6s13` at 1920 and 1280;
  - the fallback state: `fallback-b6s7` and `fallback-b6s10`.
