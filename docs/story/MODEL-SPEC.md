# B9 model specification: the city learns

Written by the B9 lead (Opus 5.5) on 30 Nov 2026, before MODEL starts, from docs/briefs/B9-final-build.md (chapter 6). MODEL builds it, LEARN shows it. A lane that finds a rule here does not fit reality makes the smallest sensible change, writes it in its log under "Spec changes", and the lead reconciles at merge.

**The one-line truth, shown wherever the model is:** "Simulated history, a real model: trained and validated for real on 180 simulated days of Indore. It proves the method, not the city's numbers." Never "trained on citizens' data".

**One model only.** This pipeline replaces B8's JavaScript simulation, Gamma-Poisson forecast and backtest (`scripts/model/*.mjs`, `web/content/model/history.json`, `backtest.json`, `web/server/model/core.ts`'s rate maths). MODEL deletes `scripts/model/` once `model/` writes the new files; LEARN deletes the old rate code once the runtime reads the new bundle. B8's old `MODEL_*` keys leave numbers.json.

## 1. The simulated history (`model/sim.py`)

Python with uv (`model/pyproject.toml`; LightGBM 4.7.0, numpy, pandas, scikit-learn for AUC). One fixed seed, **2036**. Deterministic: the same seed writes byte-identical outputs.

**Calendar:** 180 days, **3 Jun 2026 to 29 Nov 2026** (IST), real weekdays. Day 1 is 3 Jun.
- **Festivals** at their real 2026 dates; MODEL checks each date on the web and records the source and date read in `model/NOTES.md` (if a date cannot be confirmed, it uses the best-known date and marks it unverified there; the data stays labelled simulated either way):
  - Ganesh Chaturthi (about 14 Sep) through Anant Chaturdashi (about 25 Sep), whose immersion procession passes Rajwada
  - Navratri (about 11 to 19 Oct, garba nights) and Dussehra (about 20 Oct)
  - Diwali (about 8 Nov), with the shopping nights before it (Rajwada, Sarafa, MG Road)
  - **Rang Panchami** (8 Mar 2026) falls before the window, so it is not in the data. It is the chief's question (section 6): the model answers it from the festival, procession-crowd and Rajwada features it learned from Ganesh Chaturthi and Navratri. The lead's call, logged in docs/story/LOG.md.
- **Monsoon:** onset about 20 Jun, withdrawal about 5 Oct. Rain days drawn per day (heavier Jul to Aug).
- **Events:** venue events at BCC and Holkar Stadium (a few a month, sizes small, medium, large), plus the food-stall nights: Sarafa every night after 21:00, Chhappan Dukan (`56-dukan`) evenings, Rajwada stalls (`rajwada-stalls`) nights; busier on weekends.

**Places:** every place in `web/content/places.json` (56), with its `type` and `area`. Neighbours: places within 1.5 km (haversine).

**Agents:** the 8 department agents (`AGENT_IDS`). Each simulated report has a primary agent and optional secondary agents, using the routing rows in `web/content/agents.json` (`handles`), so a dark-lane report is a `safety` report with `dark_spot` and `women_safety` signals, routed to Streetlights and Women safety in the order `route()` gives. An agent's demand counts every report it is in `categories` for.

**The category mix,** shaped like a real Indian city's (streetlights, garbage and roads lead): sanitation about 27 percent, streetlights 22, roads 20, water 11, traffic 8, women safety 5, event operations 4, emergency 3. About 100 to 140 reports a day overall (about 20,000 in all), rising on festivals.

**Time slots:** the six `HOUR_BANDS` ('06-10', '10-14', '14-18', '18-21', '21-24', '00-06'). Each report gets an hour inside its slot.

**Per report:** id, day, date, hour, slot, place, agent(s), kind, signals, urgency, lang (hi, en, hinglish), people (distinct reporters on its issue), photo attached, photo verified, false (a report that turned out not real), the issue it merged into.

**Per issue** (reports merged by the contract's merge rules: same kind, within the kind's distance and window): opened at, the crew that took it, a rejected first crew photo (about 15 percent for sanitation, 8 for the others; each adds 2 to 4 hours), closed at, time to fix (hours), repeat complaints (reports that arrived while it was open).

**Per agent per day:** crew capacity (crews on shift; 3 crews per agent, sometimes 2), backlog (open issues at the start of the day).

**Hidden, plausible cause and effect** (the model never sees these rules, only the features; write them in `model/NOTES.md` so a reviewer can check the model found them):
- Sanitation: food-stall nights after 21:00 (Sarafa, 56 Dukan, Rajwada stalls), weekends × 1.6, festival nights on the route × 2.5, rain × 1.3; an unfixed overflow brings repeat complaints the next day (persistence through backlog).
- Streetlights: monsoon × 1.8 (faults), outages cluster in neighbouring places and persist until fixed; only 18:00 to 06:00.
- Roads: potholes a week after rain (rain in the last 7 days × 2), slow fixes, repeats.
- Water: rain-day logging in low-lying places × 3; early-June shortage.
- Traffic: event and festival nights, 18:00 to 21:00 rush, at junctions (`type` square or road).
- Women safety: dark lanes near open streetlight outages × 2, 21:00 to 24:00, festival crowds.
- Event operations: venue events and festivals by crowd size.
- Emergency: rare; festivals × 1.5, rain × 1.3.
- Time to fix grows with backlog over capacity, at night, in the old city's lanes; a verified photo speeds it; a rejected first photo slows it.
- False reports: about 6 percent of single, unverified reports; likelier with no photo, at odd hours, at places with a low recent rate.

## 2. Features (`model/features.py`; the chapter 4 parameter card's fields feed these)

The chapter 4 card (`ReportParams`) is what a report becomes: kind and categories, place, hour, day type, urgency, language, the count of people, photo verified, and later the time to fix. The model's features are counted from those fields. **No look-ahead:** a feature for day t uses only reports from before day t (counts) or the calendar of day t itself.

**Demand features, in this order** (names are the contract; MODEL may append place-type flags at the end and records them in the model card):

| # | name | meaning |
| --- | --- | --- |
| 0 | `c1` | this agent's reports at this place and slot, the day before |
| 1 | `c7` | the same, last 7 days |
| 2 | `c14` | the same, last 14 days |
| 3 | `c28` | the same, last 28 days |
| 4 | `c7_place` | this agent's reports at this place, all slots, last 7 days |
| 5 | `neigh_c7` | this agent's reports at neighbouring places, all slots, last 7 days |
| 6 | `hour` | the slot's start hour (6, 10, 14, 18, 21, 0) |
| 7 | `dow` | day of week, 0 Monday to 6 Sunday |
| 8 | `weekend` | 0 or 1 |
| 9 | `festival` | 0 or 1 |
| 10 | `event` | 0 or 1 (a venue event or a festival gathering at or next to the place) |
| 11 | `crowd` | 0 none, 1 small, 2 medium, 3 large (a procession) |
| 12 | `monsoon` | 0 or 1 |
| 13 | `rain_1d` | rain the day before, 0 or 1 |
| 14 | `rain_7d` | rain days in the last 7 |
| 15 | `backlog` | this agent's open issues at this place at the start of the day |
| 16 | `verified_28d` | share of this agent's reports at this place in the last 28 days that were verified (0 when none) |

**Time-to-fix features** (one row per closed issue, at the moment it opened): `hour`, `weekend`, `festival`, `crowd`, `rain_1d`, `backlog_agent` (the agent's open issues city-wide), `capacity` (crews on shift), `people`, `photo_verified`, `urgency` (0 low, 1 normal, 2 high), `old_city` (area Old City or its lanes), `ttf_recent` (the agent's mean time to fix over closes in the last 7 days, else the training mean).

**Doubt features** (single unverified reports): agent as 8 one-hot columns, `hour`, `c28`, `neigh_c7`, `photo_attached`, `festival`, `rain_1d`.

All features numeric, no missing values, so every split is `x <= threshold`.

## 3. The models (`model/train.py`)

- **Demand, one per agent:** LightGBM, `objective=poisson`, one row per place × slot × day, target the agent's report count there. Defaults: `num_leaves 15`, `learning_rate 0.05`, `min_data_in_leaf 20` (5 when training on 7 days or fewer), `feature_fraction 0.9`, up to 400 rounds with early stopping on the training window's last 14 days when it has 30 or more days, else a fixed 60 rounds. No categorical features.
- **Time to fix, one per agent:** LightGBM regression on log hours (`objective=regression`, target `ln(ttf_h)`), exported as `log_ttf` (prediction `exp(raw)`).
- **Doubt score, one model:** LightGBM `objective=binary` on single unverified reports, label `false`, scored by AUC; the share of false reports in the data is shown beside it.
- **The live bundle:** the same models trained on all 180 days. That is what the API evaluates.

## 4. Validation (`model/evaluate.py`)

**The test window:** the last 28 days, **2 Nov to 29 Nov 2026** (Diwali is in it). Never trained on by the curve's models.

**The learning curve:** for each checkpoint d in 1, 7, 30, 60, 90: "Saathi launched d days before the test window." Reports before the launch day do not exist for that model (mask them), so its features count only reports since launch, in training and in testing; during the test days its features keep filling from the test days' own reports (the model is not retrained). Train on the d days ending 1 Nov, score on the test window. The same masking applies to its baselines.

**Baselines** (same masking), per agent, place and slot: `yesterday` (the same slot yesterday), `last_week` (the same slot 7 days before; 0 when not yet available), `average` (the mean of that slot since launch). The best baseline is the one with the lowest MAE on the test days.

**Metrics** (`MetricSet`): MAE per place × slot × day; mean Poisson deviance; the **hit rate on the top hotspots**: each test day, rank every agent × place × slot cell by its prediction, take the top 20 (`top_k`), and count how many had at least one report (`hits` of `of` = 20 × days); the baselines rank the same way (ties broken by `average`). **Time to fix:** MAE in hours on issues opened in the test window, against the agent's training mean. `skill_pct` = 100 × (1 − model MAE / best baseline MAE).

**The rolling-origin backtest** of the live configuration (full history, no masking): origins at day 90, 104, 118, 132, 146 and 160; each trains on everything before the origin and scores the next 14 days. Reported pooled (`ModelEval.backtest`).

**Pooled and per agent:** `ModelEval.curve` pools all agents' cells; each `ModelCard.curve` is that agent's own.

## 5. The chief's replay (`model/replay.py`)

Over the test window, for each checkpoint's models, replay the test days' real simulated issues twice with the same crews (3 per agent per slot of work, the sim's capacity):
- **The chief:** at the start of each slot, each agent's free crews go to the top place-slots by **score = predicted demand × severity × (1 + backlog / 5)** (severity: emergency 5, women_safety 4, water 3, traffic 3, roads 2, streetlights 2, sanitation 2, event_ops 2). A crew placed at a place (or a neighbour) reaches its issues in 0.3 h; otherwise it takes the oldest open issue of its agent, 1.2 h away.
- **First come, first served:** crews wait at the depot and always take the oldest open issue, 1.2 h away.
- Service time is the sim's own for each issue (rejected first photos included).
- **Measured:** the average time to fix, and the hotspots missed: a hotspot is an agent × place × slot × day with 3 or more reports; it is missed when no crew was placed there and its first issue waited more than 4 hours.

So the chief visibly improves as its agents do: the day-1 chief, ranking on almost nothing, is close to first come, first served; the day-90 chief is faster and misses fewer.

## 6. The decisions, written once by Opus 5.5 (`model/write_decisions.py`)

- **Model:** `claude-opus-5-5`, `output_config.effort: "max"` (the highest the API offers), adaptive thinking on (it cannot be disabled on Opus 5.5). Verified on platform.claude.com/docs (models overview, pricing, effort), 30 Nov 2026: 4 USD per million input tokens, 20 per million output. Plain text out.
- **Its own ledger:** `out/spend/anthropic-model.jsonl` in the main checkout (`$KIT_REPO`, else the main checkout of the git repo), one line per call (`ts`, `model`, `est_usd`, `actual_usd` from the response's usage, `ok`, `note`), a hard stop at **8 USD**: a call whose estimate would pass the cap is refused before it is sent. Key from `.env` (`ANTHROPIC_API_KEY`), never printed.
- **What it writes:**
  - **Each agent's playbook** at day 1, 30, 60 and 90: from that checkpoint's model card (top features by gain, its curve point, its time-to-fix error) and its predictions for two reference nights (an ordinary weekend night, and a festival night with a large crowd at Rajwada): what to prepare, where, when, and how many crews. At most 90 words.
  - **The chief's answer** to "What should we prepare for Rang Panchami at Rajwada?" from the day-1 models and from the day-90 models: the inputs are each agent's predicted demand and time to fix at Rajwada and its neighbours for 27 Mar 2027 (MODEL checks the date of Rang Panchami 2027 and records it) as a festival day with a procession-sized crowd (`festival 1`, `crowd 3`, `event 1`), by slot, plus that checkpoint's replay result. At most 120 words each. The day-1 answer honestly says how little one day of reports can tell.
- **The numbers rule:** every number in the text must appear in the `numbers` it was handed (the contract's check: every digit run must match a given number's string form; Devanagari digits normalised; number words in English one to twenty and Hindi एक to बीस fail; percentages and times are given pre-formatted). The existing check is `web/server/memory/check.ts`; MODEL runs it from Node (type stripping) or ports it to Python faithfully, and the tests show both agree on five cases. On a fail, retry once with the failed numbers named; on a second fail, store a plain template from the numbers with `check.ok: true` and `model: "template"`.
- **About 34 calls, under 3 USD** expected. Written once and stored in `web/content/model/decisions.json`; the live site never calls Opus.

## 7. The export the API reads (`model/export.py`)

**The lead's choice: the trees as JSON with a small TypeScript evaluator**, not precomputed forecasts. Why: the visitor's report and fix must change the forecast through real features (the counts, backlog and recent time to fix), and evaluating the real trees on the changed feature vector is the model itself, not an approximation of it. Forecasts precomputed in Python could only be nudged by a hand-made update rule, which would be a second model.

Files in `web/content/model/` (shapes in `web/shared/types.ts`, the B9 model block):
- `bundle.json` (`ModelBundle`): the live demand, time-to-fix and doubt models as flat arrays (`GbmModel`: `f`, `t`, `l`, `r`, `v` per tree; `base` holds the init score so `raw = base + Σ leaves`). Leaf values and thresholds rounded to 7 significant digits. Target under 3 MB.
- `state.json` (`ModelState`): tonight's demand rows for every agent × place × slot, the features as of the end of 29 Nov (counts, backlog, verified share, recent time to fix); the runtime overwrites the calendar features (`dow`, `weekend`, `festival`, `event`, `crowd`, `monsoon`, `rain_1d`, `rain_7d`) for the actual date (no festival on the demo nights; events from the room's `CityEvent`s; monsoon 0 in December), plus `neighbours` and `severity`.
- `eval.json` (`ModelEval`), `cards.json` (`ModelCard[]`), `decisions.json` (`DecisionsFile`).
- `parity.json`: 200 feature rows per model with Python's predictions, for the evaluator's parity check.
- `curve.json` is not separate: the curve is in `eval.json` and each card.

`history.json` and `backtest.json` (B8) are deleted when LEARN's runtime stops reading them.

## 8. Runtime and live learning (LEARN: `web/server/model/`)

- `gbm.ts`: the evaluator, about 40 lines, no dependencies. `scripts/model/parity.mjs` (LEARN) checks it against `parity.json`: relative error under 1e-6 on every row, or the lane is not done.
- **Live update through real features:** the room's own (non-seed) reports, read as `ReportParams`, add to `c1`, `c7`, `c14`, `c28`, `c7_place` of their agents, place and slot (a report today counts in every window, since tonight's forecast is made after it), to `neigh_c7` of the neighbours, and to `backlog` while its pin is open; `verified_28d` is recomputed with them. A close lowers `backlog` and enters `ttf_recent` with its real time to fix. Then the trees run again. **Before** is the state alone; **after** is the state plus the room. `ForecastResponse.update` (`LiveUpdate`) lists the features that changed, the demand, the chance of at least one report (`1 − exp(−demand)`), the time to fix, and the chief's rank, before and after.
- **Kept working** (same exports and signatures, so OPS and the pages need no change): `computeForecast(room, d, now)`, `riskLines`, `forecastSummary`, `forecastView`, `ForecastResponse`'s B8 fields (`slots` from the demand models with an 80 percent Poisson interval for `lo` and `hi`; `decisions` from the top-scored slots by the chief's score; `learned` mapped from `update`; `ttf` from the time-to-fix models by area; `backtest` filled from `eval.json`). The chief's `forecast` tool, City Ops' "Tonight's risk" and `/memory`'s model view read the new model through these.
- **Emergency** demand is officials-only: never on a public map's risk layer.

## 9. Numbers (`uv run model/run.py numbers`)

One command reads `eval.json` and `cards.json` and writes the `MODEL_*` and `REPLAY_*` keys into `web/content/numbers.json` (read, delete the old `MODEL_*` keys, merge, write back; no other key changes). Each headline carries its N and M and its baseline, for example `MODEL_DAY90_SKILL_PCT`, `MODEL_DAY90_MAE`, `MODEL_BEST_BASELINE_MAE`, `MODEL_DAY90_HITS_N` / `_M`, `MODEL_BASELINE_HITS_N` / `_M`, `MODEL_DAY1_SKILL_PCT`, `MODEL_TTF_MAE_H`, `MODEL_TTF_BASELINE_MAE_H`, `MODEL_TTF_TEST_N`, `REPLAY_DAY90_CHIEF_TTF_H`, `REPLAY_DAY90_FCFS_TTF_H`, `REPLAY_DAY90_MISSED_CHIEF`, `REPLAY_DAY90_MISSED_FCFS`, `REPLAY_HOTSPOTS_N`, `MODEL_DOUBT_AUC`, `MODEL_BACKTEST_SKILL_PCT`, `MODEL_HISTORY_DAYS`, `MODEL_REPORTS_N`, `MODEL_SEED`, `MODEL_DATE`, `MODEL_LABEL`. MODEL writes the final list in `model/NOTES.md`.

`uv run model/run.py all` runs sim → features → train → evaluate → replay → export → numbers (the decisions are a separate step, `uv run model/run.py decisions`, because they spend). Long runs go from a frozen worktree (CLAUDE.md, Habits for long work).

## 10. What chapter 6 shows (LEARN)

A technical infographic deck, very few words, every number read from these files:
1. **The configuration as a loop:** simulated data → the chapter 4 parameters → the per-agent models (the real feature list and objectives) → the chief (its score) → decisions → outcomes → retrain.
2. **The learning curve,** day 1 to day 90, the model against the three baselines (MAE and the top-20 hit rate), on the same 28 test days.
3. **Day 1 against day 90:** the chief's two stored answers, side by side.
4. **Each agent's scorecard,** improving across the checkpoints (skill, hit rate, time-to-fix error, top features).
5. **The chief's replay:** faster fixes, fewer missed hotspots, at each checkpoint, against first come, first served.
6. **"Updated from your issue":** live, from `ForecastResponse.update`.
7. **The architecture:** channels, the assistant core, AI steps and code steps, the store, the agents, the model.
8. **The closing:** designed for any Indian city, mapped to the national municipal grievance taxonomy, IS 18006 (Part 5/Sec 1):2025 (BIS, Aug 2025; the same nine grievance functions as NIUA and MoHUA's Municipal Grievance Redressal standard, version 2), whose functions include civic services, abatement of nuisance, and public convenience and utility services. The standard says the functions are the official's mapping, not the citizen's menu, which is exactly what Saathi's routing does. Phrased as "designed for", never "deployed". Ties to The Rise of New India.
