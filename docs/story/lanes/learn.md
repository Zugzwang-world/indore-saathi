# LEARN lane log (B9, chapter 6: the city learns)

Built from docs/briefs/B9-final-build.md (chapter 6, "The page" and "Runtime and live learning"), docs/story/MODEL-SPEC.md sections 7, 8 and 10, the contract's B9 model section and gate F6. Branch `b9-learn`, from `story` at 46c8b90. Runs on MODEL's first real export (`b9-model` 1a7b912, `b9-model-1`), pulled with `git checkout origin/b9-model -- web/content/model/`, never hand-edited.

## Decisions

1. **The evaluator** (`web/server/model/gbm.ts`) is the spec's rule as written: a leaf when `f[i] < 0`, else left when `x[f[i]] <= t[i]`; `raw = base + Σ leaves`; poisson and log_ttf `exp(raw)`, binary the sigmoid. No runtime imports, so `scripts/model/parity.mjs` runs the same file under Node's type stripping. **Parity on MODEL's files: 3400 rows, 17 models, worst relative error 5.96e-7** (`node scripts/model/parity.mjs`).
2. **A fixture until MODEL landed**, in my own folder, every file marked `fixture: true` and labelled "FIXTURE, not the model", with a red banner on the page while it was read. Removed once MODEL's files were in; nothing ships it.
3. **One place picks the files:** `web/server/model/files.ts` (bundle, state, eval) and `web/src/components/model/files.ts` (eval, cards, decisions, in chapter 6's own lazy chunk). B8's `history.json` and `backtest.json` are read by nothing.
4. **The live update** (`web/server/model/live.ts`): the room's non-seed, non-simulated reports on live pins become parameter cards through the lead's `buildParams()`; each of the card's agents gets +1 on `c1` (reports up to a day old), `c7`, `c14`, `c28` of its place and own slot by age; `c7_place` on all its place's slots; `neigh_c7` on its 1.5 km neighbours' slots; `verified_28d` recomputed per row over the place's 28-day reports (the state's `c28` summed over slots, plus the room's). **Backlog counts open pins, not reports** (four merged reports are one open issue). A close takes the backlog off and enters `ttf_recent`. MODEL's appended `lights_out` (open streetlight outages at or within 600 m) rises for every agent there while a Streetlights pin is open, so the dark-lane report moves Women safety's demand (Sarafa: rank 313 to 84 in a local test).
5. **`ttf_recent`'s weight:** the state carries the agent's mean but not how many closes it averages. I take the agent's reports city-wide in the last 7 days (its `c7_place` summed over places) as that count, so one visitor's fix moves the mean a little less than a true close count would (7.98 to 7.94 h for Sanitation). Honest, small.
6. **The calendar for the actual date:** `dow`, `weekend`, `festival` (the lead's `FESTIVAL_DAYS`), `event` and `crowd` from the room's `CityEvent`s that day (3 at a venue or BCC, 2 elsewhere, one less at 1.5 km neighbours), `monsoon` from 20 Jun to 5 Oct, rain none (unknown at runtime; December is dry).
7. **"Tonight"** is the 18-21 and 21-24 slots: `slots` (the public risk layer) and the decision cards rank those; `update.rank` ranks every public agent x place x slot of the day by the chief's score, demand x severity x (1 + backlog / 5).
8. **The visitor's issue** (`update`, `learned`): a live pin at `rajwada-stalls` first (the story's place), else the pin with the most live reports; its latest report's primary public agent, place and own slot (where the counts changed). The forecast takes no pin parameter, so `lib/api.ts` stays untouched.
9. **Decisions:** the top three of the chief's ranking tonight, one per agent, plus the visitor's place (its better night slot) when it is not already in, marked `includes_your_issue`. Wording and crew counts are code templates per agent (`words.ts`), every number from the predictions. B8's similar-events card went with B8's model; `decide.ts` keeps the risk-card path only.
10. **`RiskSlot.key`** is `place|agent|slot|day_type` (the agent instead of the kind), because Streetlights and Women safety are both `safety` and would collide; it is only ever used as an id.
11. **`ttf` rows** are the time-to-fix model's prediction for a new issue at each of an area's places now: `median_h` and `p80_h` over those places, `n` the places, slow when 25 percent above the agent's median area. Women safety and Traffic are left out because they share their kind with Streetlights and Roads (one row per area and kind); an extra `agent` field rides along.
12. **`backtest`** (B8's card, the chief's tool) is the learning curve's day-90 point: hits of the top 20 a day against the best baseline, the 28 test days, its growth the curve.
13. **Emergency** demand is evaluated (the state needs it) but never in `slots`, `decisions` or `update`.
14. **The page leads with hits, not MAE.** MODEL's notes say a zero forecast scores the same MAE as the day-1 model on these sparse counts, so the curve's hero is the top-20 hits (34 of 560 at day 1, 196 at day 90, best baseline 182), with the MAE and the time-to-fix error as the other two small multiples; the scorecards' bars are each agent's hits by checkpoint; day 1 against day 90 shows hits and the chief's fix time, not MAE skill (which is higher at day 1 on this metric).
15. **The deck's form:** the live "Updated from your issue" sits beside the headline (the visitor's moment, where Do it for me shows its result), then seven frameless plates: the loop, the curve, day 1 against day 90, the scorecards (tap one for its playbooks at day 1, 30, 60, 90), the chief's replay, the architecture, the closing. Each plays its motion once in view; the loop's pulse runs on; reduced motion stops all of it. Every chart has a "Numbers" table twin and a crosshair or per-mark readout.
16. **Colours:** the model is the story's violet (`--s-model`, #B89CFF), the baselines three greys (#67626F, #94909D, #DCD9E1), you are amber. The dataviz validator passes CVD (13.9) and normal-vision (15.5) separation and contrast for that set on the page's ground; its lightness-band and chroma checks fail by design for the de-emphasised greys (the emphasis form, each also labelled at its line's end).
17. **Chapter 6's Do it for me** now runs chapter 5's run first (`ensureCityActs`, which reports when needed), then approves the card the chief proposes for your place, so the live plate shows both the report and the fix. The forecast also reloads as your pin gains reports (`ourPin?.count`).
18. **The closing's mapping is ours,** to IS 18006 (Part 5/Sec 1):2025's nine top-level functions (the lead's scout, LOG decision 6): Sanitation, Roads, Water to civic services; Streetlights to public convenience and utility services; Event operations to abatement of nuisance; Women safety, Traffic and Emergency handed on to the police and 112. Said as "designed for any Indian city, not yet deployed".

## Spec changes

- `RiskSlot.key` carries the agent, not the kind (decision 10).
- `TtfRow` gains an extra `agent` field in the response, and Women safety and Traffic have no rows (decision 11); the type is unchanged.
- `parity.mjs` reads MODEL's shape (`models[].rows` and `expected`) as well as flat rows.

## Outside my folders

- `web/content/model/*.json`: MODEL's files, checked out from `origin/b9-model` unchanged (identical files merge cleanly).
- `web/server/model/core.ts` (B8's rate maths) is removed; `scripts/model/*.mjs` (B8's sim and backtest) imported it and are MODEL's to delete per MODEL-SPEC. `web/content/model/history.json` and `backtest.json` are no longer read by anything.
- `web/src/pages/StoryPage.tsx`: only chapter 6's block, `ensureLearn` and chapter 6's forecast effect. The now-unused `LearnFlow`, `LearnedBars`, `HoodLoop` imports and `learnStates`/`decidedN` are left for the lead to remove at merge (they sit in shared lines).

## Done / Not done (gate F6)

(updated as the walk runs)
