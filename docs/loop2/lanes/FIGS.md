# B14 FIGS: every figure and every word in chapter 6

Lane file (docs/loop2/LANES.md). Owns: `scripts/loop/figs.py`, `scripts/loop/room.mjs`, `scripts/loop/hook.mjs`, `scripts/loop/check.mjs`, `scripts/loop/pack.mjs`, `web/content/story/loop.figs.json`, `web/content/story/loop.json`, `loop/figs.ts`, `loop/data.ts`, `loop/words.ts`. Built from docs/briefs/B14-loop-round-2.md (FIGS, the contracts, appendices A to C) and docs/briefs/B14/.

## Done (floor)

- `scripts/loop/room.mjs` (from `docs/briefs/B14/summit_room.mjs`; `hook.mjs` copied beside it): the site's own `computeForecast` for Monday 14 Dec 2026 at 22:30, offline. Each report alone in the room (what it moved, its climb, its row of 18), no summit / the summit / the summit with all three (tonight's five), the chief's decisions, the parking road's slots. Writes `out/loop-2/figs/room.json` when run by figs.py. `node --experimental-strip-types --no-warnings scripts/loop/room.mjs` prints the read.
- `scripts/loop/figs.py` gains the checkpoint read (from `summit_models.py`, reusing round 1's in-memory simulator run) and folds room.mjs in. One command, `uv run scripts/loop/figs.py` (about 30 s), writes `loop.figs.json` and prints what it wrote; `--check` fails when the file differs. Its deps now include lightgbm 4.7.0 and scikit-learn 1.9.1 (the model's pins).
- Parity held on the Mac, as printed:
  - `day 1: parity: hits 23 of 560; Rang Panchami, Sanitation, 21-24: 1.3 against a usual 1.3, 1.0 times`
  - `day 90: parity: hits 222 of 560; Rang Panchami, Sanitation, 21-24: 55.2 against a usual 10.8, 5.1 times`
  - The script compares these with decisions.json and numbers.json itself; on a mismatch it leaves `summit.plan` out and says FAILED.
- Every figure equals RESULTS.md to the printed decimal: no difference on the Mac.
- `loop.figs.json` gains `summit` in the contract's shape, with added fields: `reports[].kind`; `row[].x` (the number the model reads); `tonight.decisions[].place`, `.crew`; `tonight.road.in10_before`, `.in10_after`; `plan.train`; `plan.read` (the raw checkpoint figures, for the lead's eye); `history.events` (BCC's 27 event days with their size).
- `loop.json`: appendix A verbatim, six beats with 2, 2, 2, 3, 2, 3 steps, each `{ id, name, line, rate: 1, hold: true }`; `arrival` (hook, years); `future` (the closing page); `stops`; chapter `labels`.
- `figs.ts`: `fig`, `fill`, `say`, `figs`, `words` kept; added `stepsOf(beat)`, `lineOf(beat, step)`, `nameOf(beat, step)`, `rateOf(beat, step)` (was `rateOf(beat)`; nothing imported it), `holdOf(beat, step)`, `titleOf(beat)` (step from 0, as `LoopSnap.step`); `LoopFigs.summit`. `say(0, 'years.2')` and `say(0, 'hook')` read the arrival; `say(7, 'steps.0.year')` the closing page.
- `data.ts`: `summit` is now `{ ...EMPTY_SUMMIT, ...file }` so a missing plan never breaks a scene; `reportOf(id)` added.
- `words.ts`: `bucketWord`, `SIDE_OF`, `KIND_WORD`, `PLAN_WORD`, `agentName`, `agentColor` (from agents.json).

## The labels (say keys) and fig keys

- 0 (chapter): `sample`, `start`, `simulated`; arrival: `hook`, `years.0`, `years.1`, `years.2`
- 1 summit: `place` ("BCC, summit night"), `date`, `chief`, `sample`. Reports' words and times: `summit.reports[].text`, `.at`. Agent names: `agentName(id)`.
- 2 signals: `reads`, `recent`, `time`, `calendar`, `weather`, `now`, `from_report`, `from_city`, `signals`, `sample`
- 3 history: `places_real`, `festivals`, `monsoon`, `events`, `behaves`, `people`, `days`, `places`, `reports`, `col`, `tonight`, `label`
- 4 trees: `corrects`, `wrong`, `demand`, `ttf`, `doubt`, `total`, `lgbm`, `once`, `yes`, `no`
- 5 forecast: `legend`, `summit_tonight`, `crews`, `fixed`, `label`. Decisions' words: `summit.tonight.decisions[].what`, `.from`.
- 6 next: `question`, `day1`, `guesses`, `day90`, `seen1`, `seen90`, `crowd1`, `garbage1`, `light1`, `crowd90`, `crowd`, `garbage`, `light`, `traffic`, `safety`, `prepare`, `next_summit`, `honest`, `proof`
- 7 (closing): `title`, `steps.N.year`, `steps.N.head`, `steps.N.line`, `hook.0`, `hook.1`, `name`, `tagline`
- New fig keys: SUMMIT_DATE (14 Dec 2026), SUMMIT_DAY, SUMMIT_WEEKDAY, SUMMIT_NOW (22:30), SUMMIT_GARBAGE_AT, SUMMIT_TRAFFIC_AT, SUMMIT_DARK_AT, SUMMIT_REPORTS_N (3), SUMMIT_AGENTS_N (4), YEAR_NOW (2026), YEAR_NEXT (2027), YEAR_HORIZON (2036), EVENINGS_N (10), TONIGHT_TOP_IN10 (9), TONIGHT_TOP_IN10_WORD (nine), ROAD_BEFORE_IN10 (1), ROAD_AFTER_IN10 (3), BCC_EVENT_DAYS (27), PLAN_DAY1 (1), PLAN_DAY90 (90), PLAN_DAY1_NIGHTS (1), PLAN_DAY90_NIGHTS (13), PLAN_DAY90_LARGE_NIGHTS (3), PLAN_DAY1_CROWD (1), PLAN_DAY90_CROWD (19), PLAN_DAY90_CROWD_USUAL (1.6), PLAN_DAY90_CROWD_TIMES (12.6), PLAN_DAY90_CROWD_FROM (18:00), PLAN_DAY90_GARBAGE_TIMES (1.9), PLAN_DAY90_LIGHT_TIMES (1.9), PLAN_DAY90_TRAFFIC_TIMES (1.5), PLAN_DAY90_SAFETY_TIMES (1.4), PLAN_DAY1_GARBAGE_TIMES (1.0), PLAN_DAY1_LIGHT_TIMES (1.0). Round 1's stay (SIGNALS_N 18, MODELS_N 17, TREES_TOTAL 1,927, REPORTS_N 20,155, ...); numbers.json holds MODEL_HISTORY_DAYS 180, MODEL_PLACES_N 56, MODEL_TEST_DAYS 28, MODEL_LABEL.

## Round 1's pieces (removed at 23:33, after ENGINE's floor merged)

- Gone: `rang` and the RANG_* keys (figs.py and loop.figs.json; decisions.json's stored Rang Panchami numbers stay as the parity check's reference), `Thread`, `threadOf`, `cut` and their imports (data.ts), the `R1` labels block and the `rang` type (figs.ts). Nothing on loop2 imported them; the only say() call left on loop2 is LoopPanel's `say(0, 'start')`.
- Kept: `future.source`, `future.built`, `future.links` in loop.json, as empty strings, only because LOOP's Future.tsx (still round 1's) reads them and casts `words.future` to a type that has them. They go when LOOP redraws the closing page.

## Check and pack (against ENGINE's dev page and capture, 23:34 to 23:36)

- `scripts/loop/check.mjs`: `node scripts/loop/check.mjs http://localhost:5403/ [--size 1440x900] [--shots DIR]` opens the arrival (`?chapter`, `__loop.go(0, 0, false)`), every step's held end frame (`?beat=N&step=K&still`, K from 1 as ENGINE's page counts) and the closing page (`go(7, 0, false)`, 9 s of its build), and fails on a number not in numbers.json or loop.figs.json. Summit's strings count as held; tonight's chances may show as percents. On the site (`https://…vercel.app`, `localhost:5173`, `?chapter=6`) it reaches every screen through `__loop.go(at, step from 0, false)`. The dev page's controls (`.dv-bar`, `.dv-note`, `.dv-steps`, `.dv-links`, `.dv-t`, `[data-dev]`) are not read. Clean on the stub beats at 23:34: 16 screens, every number from the files.
- `scripts/loop/pack.mjs`: `node scripts/loop/pack.mjs --url http://localhost:5403/ --capture [--film] --out $OUT2/pack [--report F] [--pairs DIR] [--live U --fixed U --fallback U] [--desktop]`. `--capture` runs ENGINE's capture at 1920x1080 into `<out>/../pack-capture/`: `still` (all 16 screens) and `frames --beat N` (every step's 12-frame sheet); `--film` adds `mp4 --chapter --hold 2000`. It reads the capture's own names (`screen-1920-NN-bNsK.png` or `bNsK-1920-end.png`, `bNsK-1920-sheet.png`, `screen-1920-00-arrival.png`, `screen-1920-15-closing.png`, `loop-1920.mp4`), films the phone's list itself (`?chapter` at 390 wide, the whole page, the dev controls hidden), and makes compare/beatN.png (round 1's poster left, round 2's last step right). On the stub beats at 23:35, in 39 s: all 14 end frames, 14 sheets, the arrival, the closing page, the phone's list and six compare sheets; missing only the lead's parts (REPORT.md, a stub in place; the film, without --film; the jury's pairs; LINKS.txt).
- `scripts/loop/check.mjs --timing URL [--json]` (gate M8, 01:21 list, done by 01:40): the dev page is ENGINE's own (`cd web && npx vite --config src/components/story/loop/dev/vite.config.ts --port 5403`), not the site's root. For each beat it opens `?beat=N` and reads `window.__scene.steps` (the registry the store plays: each step's length is its `end` less the step before's), with rate and hold from loop.json, as the store reads them. Then the arrival (`?chapter`) and the closing page (`__loop.go(7, 0, true)`, so it arrives and builds): every finite CSS animation from `document.getAnimations()`, outside the dev controls, gives the build's end (delay plus duration), and a poll gives when none still runs. The gate takes the larger of the two. Exit 1 when there are not 14 steps, when they run past 115 s at rate 1, or when the closing page runs past 8 s. On loop2 at 01:38, all six beats their lanes' own: 107.0 s of motion in 14 steps (8, 7; 8, 6; 8, 8; 8, 7, 7; 8, 8; 7, 9, 8), every step at rate 1 with a hold. The arrival: 0.4 s, two animations, settled before the page had loaded. The closing page: its last animation ends at 7.65 s, out of 19; seen to settle at 7.77 s. Pass.

## List 2 (23:52, done by 23:56)

- Each report now carries its own row of 18 (for S2): `summit.reports[i].row` (cells as `summit.row`, with `x` after and `before`), `.values` ({ before, after } arrays in the order of `figs.signals.names`), `.row_agent` (sanitation, traffic, women_safety: the update's agent; the slot is the report's). From room.mjs: after = that report alone in the room with the summit on the calendar; before = the same room with no report (`row_before`). figs.py fails if a row and its update's `moved` disagree; they agree. Garbage: c1 0>1, c7 0>1, c14 2>3, c28 3>4, c7_place 1>2, backlog 0>1, verified 0.44>0.4; traffic: the five counts 0>1, backlog 0>1; dark: the same, and lights out 0>1. The rest hold (neigh_c7 3, 1, 3; hour 18, 21, 21; event 1 and crowd 2 at all three, the food court and Gate 2 being BCC's neighbours in the code).
- Day 1's crews (for S4): `summit.plan.crews_day1` (every shown agent; event_ops 1) and fig keys PLAN_DAY1_CROWD_CREWS (1) and PLAN_DAY90_CROWD_CREWS (3). The rule is `crews_for` read from model/write_decisions.py itself (its function alone, parsed and compiled; the module is not imported, since its top level reaches for git and the spend ledger), applied to the evening's expected reports at BCC's four places (the larger of the event evening and the light-out evening), for both days. `plan.crews_rule` says so in words. Parity unchanged.
- check.mjs now also fails on a banned word (B10's smoke list; M6's: retrain, accurate, correct, right (not "right now", a bucket's name), trained on citizens, MAE, the chief's answer, TiE 2027, cleanest city since or today; M4's: Rang Panchami, "N of 560", nights kept for the test, hidden from the models, time to fix, Built for) and on any unfilled {{KEY}}. On loop2 at 23:53 to 23:55 (S1, S2, S4 in; the rest stubs), at 1920x1080, 1280x720 and 1440x900: 16 screens, every number from the files, no banned word, no unfilled key. Statically: loop.json's 26 {{KEY}}s and the code's 4 fig() keys all resolve; every say() key beats 1 to 6 call is in loop.json.

## Open

- The film (`--film`) is untried: ENGINE's `mp4 --chapter` at 1920 takes minutes.
- When the beats are real, run check.mjs at 1920x1080 and 1280x720 as well.

## Calls

- `tonight.with` is the summit with the three reports (the evening at 22:30, after beats 1 to 4); figs.py checks it equals the summit-alone five (it does) and notes it if not. `tonight.without` is no summit and no report, as RESULTS.md reads it.
- `in10` is JavaScript's Math.round(chance * 10), not Python's banker's round (0.75 gives 8 either way today).
- `plan.shown`: a thing clears 1.5 times when its figure, rounded to one decimal as the screen writes it, is at least 1.5; ordered by the unrounded figure (garbage 1.91 before the light 1.89). Today: crowd, garbage, light, traffic.
- `plan.crews`: crews_for's rule on the larger of the event evening and the light-out evening (the same answer today: 3, 1, 1, 1, 1).
- `row[].value` for `verified_28d` is a percent ("0%"); yes/no for the flags; the weekday's name for `dow`.
- `row` is the dark road's row with that report alone in the room (as `moved`), for women's safety (the update's agent), 21-24.
- The day 1 words "Garbage as on any evening" and "A light out changes nothing" are words, not figures: they hold while PLAN_DAY1_GARBAGE_TIMES and PLAN_DAY1_LIGHT_TIMES are 1.0.
- "Guesses" is written plainly (round 1 read it from decisions.json's day-1 Rang Panchami answer, which leaves with Rang Panchami).
- Women's safety (1.4) has a label "Women's safety: a little more", with no figure (the brief's rule under beat 6).
- YEAR_HORIZON 2036 is a constant in figs.py (the hackathon's own horizon), not a model figure.
- Beat 6's `stop` is -1, as round 1's (the whole loop).
- Each step has a `name` (appendix A's step column) beside its line: the band or the pack may use it.
