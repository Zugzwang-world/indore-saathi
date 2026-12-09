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
- `figs.ts`: `fig`, `fill`, `say`, `figs`, `words` kept; added `stepsOf(beat)`, `lineOf(beat, step)`, `nameOf(beat, step)`, `rateOf(beat, step)` (was `rateOf(beat)`; nothing imported it), `holdOf(beat, step)`, `titleOf(beat)`; `LoopFigs.summit`. `say(0, 'years.2')` and `say(0, 'hook')` read the arrival; `say(7, 'steps.0.year')` the closing page.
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

## Kept for round 1, to remove

- `rang` and RANG_* keys in loop.figs.json: round 1's `scenes/b6-ninety.tsx` still reads `figs.rang` and `fig('RANG_DAY90_TIMES')`.
- `Thread`, `threadOf` in data.ts: LearnPanel.tsx, LoopPanel.tsx, Posters.tsx, engine/types.ts, stage.tsx, drawing.tsx, dev/main.tsx, b2-parts, b2-signals import them.
- Round 1's labels live in figs.ts's `R1` block, a fallback for round 1's scenes and Dial.tsx only (say() in dev throws on a missing key, so without it the dev page breaks before ENGINE deletes them).
- `future.source`, `future.built`, `future.links` in loop.json are empty strings, kept only so round 1's Future.tsx still compiles (its cast needs them); they leave when LOOP redraws the closing page.

- `scripts/loop/check.mjs`, by step: `node scripts/loop/check.mjs http://localhost:5403/` opens the arrival (`?chapter`, go(0)), every step's held end frame (`?beat=N&step=K&still`, K from 0) and the closing page (go(7), 9 s), and fails on a number not in numbers.json or loop.figs.json; summit's strings count as held, tonight's chances may show as percents. On the site (`https://…vercel.app`, `localhost:5173`) it reaches every screen through `window.__loop.go(at, step, false)` (round 1's `go(at, play)` too). The dev page's controls (`.dv-bar`, `.dv-note`, `[data-dev]`) are not read. Ran clean on round 1's dev page at 23:26 (16 screens; round 1's page ignores `step`).
- `scripts/loop/pack.mjs`: `node scripts/loop/pack.mjs --url http://localhost:5403/ --from $OUT2/engine --out $OUT2/pack [--report F] [--pairs DIR] [--live U --fixed U --fallback U] [--desktop]`. Films each step's end frame, the arrival, the closing page (1920x1080) and the phone's list (390x844) from the dev page with its controls hidden; copies the film (`*chapter*1920*.mp4`) and the sheets (`b{N}-s{K}-1920*sheet.png`, K from 1) from the capture's folders; compare/beatN.png is round 1's poster beside round 2's last step (ffmpeg hstack); a REPORT.md stub when the lead gives none. Tried at 23:27 on round 1's dev page: every end frame and compare sheet made.

## Open

- pack.mjs takes the sheets and the film from ENGINE's capture by file name; once ENGINE's capture by step lands, match its names (or have pack call it).
- check.mjs and pack.mjs assume ENGINE's `?beat=N&step=K&still` (K from 0) and `__loop.go(at, step, play)`; check both once ENGINE's floor is merged.
- Remove `rang`, RANG_*, `Thread`, `threadOf`, figs.ts's `R1` block and future.source/built/links once `git merge loop2` shows no importer.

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
