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
