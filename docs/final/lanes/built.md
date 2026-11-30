# BUILT lane log (B11, R16: how it is built, as one report's journey)

Built from docs/briefs/B11-final-site-and-submission.md (BUILT, R16). Branch `final-built`, cut from `final` at f3897c6.

## What is built

- `web/src/components/story/learn/journey/` (new): `steps.ts` (the 12 steps, their lines, models and efforts),
  `Journey.tsx` (the player), `journey.css`.
- `web/src/components/story/learn/Stack.tsx`: the "How it is built" plate now renders the journey, plus one foot line
  (AI reads and words, code checks; the model trained offline on the simulated days; who wrote the playbooks, read
  from decisions.json as before). The "Messaging channels (next)" box is gone; no WhatsApp or "channels" in the plate.
- Each step's box carries `data-beat="c6-j-<step>"` for heard, understood, photo, scrub, placed, merged, routed, card,
  store, chief, model, forecast. Playing, each step calls `await spot({ id, el, ms: 2200 })` when the box is on screen;
  when it is off screen it lights itself for the same time, so the loop never scrolls the page on its own. 12 x 2.2 s
  = 26.4 s (scaled by `?pace=`). Plays once when the plate is 30% in view, pauses when it leaves, resumes where it
  stopped; Pause, Play and Replay buttons. Reduced motion: all boxes lit, every line shown, no playback.
- The forecast step lights the "back to the chief" strip and rings the chief's box in the model's violet.
- Desktop: two rows of six, the second row running right to left (a loop). Under 1000 px three columns, under 640 px
  two columns with the current line above the grid.

## After the floor (LAST)

- Stretch, "your own report's real step times": skipped. The turn's `done` event carries the trace, but only the chat
  (ReportPanel, ChatPage: CITIZEN's files) sees it, and nothing keeps it where chapter 6 can read it; the issue route
  returns only `understood_by` (model and effort), no step times. Wiring it needs CITIZEN (or story.ts) to keep the
  last turn's trace; no route change. Logged for Demo Day.
- In its place, the measured times from the one source: "Measured on 30 synthetic-voice notes (27 Nov 2026): a median
  2.6 s from voice note to pin, 4.1 s to Saathi's spoken reply.", read from web/content/numbers.json (BENCH_N,
  BENCH_DATE, TIME_TO_PIN_MEDIAN_S, TIME_TO_FIRST_AUDIO_MEDIAN_S), never typed; hidden if a number is missing.
- The journey never takes the spotlight from another part of the page: when an `.is-spot` element outside the journey
  is lit (a chapter's own beat, "Do it all for me"), the step lights itself instead of calling spot(). This assumes
  PACE's final spot() keeps the stub's `.is-spot` class; if PACE renames it, update `spotHeldElsewhere` in Journey.tsx.
- Checked with `?mock=1&capture=1&pace=0.2`: all twelve c6-j-* beats land in `window.__beats` in order, with rects;
  Pause holds the lit step; Replay starts again from step 1.

## Where the models and efforts come from (read-only, today's code)

- Heard: `scribe_v3` (web/server/eleven.ts STT_MODEL).
- Understood and sorted: `claude-sonnet-5-5`, medium (web/server/claude.ts, output_config effort medium).
- Photo checked: `claude-sonnet-5-5`, medium (web/server/crew/check.ts, CHECK_EFFORT). The report's own photo is not
  read by Claude in today's turn (web/server/assistant/turn.ts stores it as a pending/sample photo); the AI photo check
  runs on the crew's "done" photo. The box says exactly that: "Your photo stays with the report; AI checks the crew's
  fix photo."
- The spoken reply (hover on Placed): Claude Sonnet 5.5 low words it (claude.ts), Eleven v4 Turbo speaks it
  (voice.json model_live).
- The chief: `claude-sonnet-5-5`, medium, high when the turn edits the plan (web/server/ops/chief.ts); the department
  agents' lines are templates, code (same file's header).
- The model and the forecast: code, gradient-boosted trees (LightGBM trained offline on EVAL.history.days simulated
  days, run live in TypeScript).
- Scrub, place, merge, route, card, store: code.

## Checks (local preview, fixtures)

- `cd web && npm run build && npx tsc --noEmit -p api`: pass.
- `node scripts/gate/smoke.mjs http://localhost:4306 --jobs 1`: all 22 lines pass.
- Journey at 1440x900 and 390x844, motion and reduced motion: 12 beats present, no sideways scroll (scrollWidth equals
  innerWidth), no WhatsApp or "channels" in the plate, no page errors; the loop finishes inside 30 s.

## Decisions (one line each)

- The harness isolates this lane in its own worktree (`.claude/worktrees/agent-aac7666cbee58294c`), so `final-built`
  lives there, not at `.claude/worktrees/final-built`; same branch name, same base.
- The journey plays once per visit to the plate (then all boxes stay marked), not forever: an endless loop would keep
  calling spot() and dim chapter 6 for as long as the plate is on screen. Replay plays it again.
- spot() is called only when the step's box is on screen; off screen the box lights itself, so the journey never
  scrolls the page under the visitor.
- `web/content/story/beats.json` is PACE's: the twelve c6-j-* lines live in journey/steps.ts and show in the plate's
  own caption; the lead can copy them into beats.json for spot()'s big caption (lines below).

## Lines for beats.json (c6-j-*, for the lead or PACE)

- c6-j-heard: Your voice note becomes text: Hindi, Hinglish or English.
- c6-j-understood: It reads what you mean: full bins, garbage, near Rajwada.
- c6-j-photo: Your photo stays with the report; AI checks the crew's fix photo.
- c6-j-scrub: Names and phone numbers come out before anything is kept.
- c6-j-placed: The place is found and pinned on the map, by the food stalls.
- c6-j-merged: Same kind, close by, same day: neighbours' reports join one pin.
- c6-j-routed: The pin goes to the agent that owns it: Sanitation.
- c6-j-card: One card sums it up: what, where, how many reports.
- c6-j-store: Kept anonymously in one shared table; every map updates.
- c6-j-chief: The chief plans the work; the Sanitation agent proposes a crew.
- c6-j-model: Your report becomes one more input to Sanitation's model.
- c6-j-forecast: Tonight's forecast updates and goes back to the chief.
