# MODEL lane log (B9)

Branch `b9-model`. Everything is SIMULATED: a real model, trained and validated for real, on 180 simulated days of Indore. It proves the method, not the city's numbers. Never "trained on citizens' data".

Run: `uv run model/run.py all` (about 40 s, no spend; two runs write byte-identical files, checked with sha256 of bundle, state, eval, cards, parity and numbers), `uv run model/run.py decisions` (Opus 5.5, own ledger), `uv run model/run.py check`, `uv run model/run.py seeds`.
The simulation, the planted effects, what the model found and missed, the festival sources and the numbers keys: `model/NOTES.md`.

## Headline numbers (seed 2036; every one is in `web/content/model/eval.json` and `web/content/numbers.json`)

The test window is the last 28 days, 2 to 29 Nov 2026 (Diwali is in it), never trained on by the curve's models. N = 20 x 28 = 560 top-20 nights.

| | day 1 | day 7 | day 30 | day 60 | day 90 |
| --- | --- | --- | --- | --- | --- |
| model: top-20 hotspots that had a report (of 560) | 23 | 161 | 196 | 214 | **222** |
| best baseline (average since launch) | 164 | 178 | 187 | 185 | **174** |
| yesterday / last week | 123 / 136 | 122 / 129 | 124 / 130 | 126 / 131 | 123 / 130 |
| Poisson deviance: model / best baseline | 0.265 / 0.221 | 0.216 / 0.206 | 0.183 / 0.194 | 0.179 / 0.195 | **0.179 / 0.196** |
| deviance skill | -19.6% | -4.6% | +5.3% | +8.0% | **+9.0%** |
| MAE (median-count scoring): model / best baseline | 0.0325 / 0.0381 | 0.0334 / 0.0353 | 0.0303 / 0.0332 | 0.0309 / 0.0344 | **0.0308 / 0.0337** |
| MAE skill (the spec's `skill_pct`) | +14.8% | +5.4% | +8.7% | +10.1% | **+8.6%** |
| time to fix, MAE h over 963 issues: model / the agent's training mean | 1.68 / 1.84 | 1.52 / 1.87 | 1.56 / 2.01 | 1.36 / 2.79 | **1.32 / 3.38** |
| chief replay, average hours to fix, 963 issues, 24 crews (first come, first served 4.41) | 4.17 | 4.09 | 4.02 | 4.01 | **4.01** |
| hotspots missed, of 157 (first come, first served 25) | 23 | 19 | 18 | 19 | **19** |

- A forecast of zero everywhere scores MAE 0.0325 (`MODEL_ZERO_MAE`): three cells in 100 have a report, so MAE barely separates anything, and the day-1 "skill" of +14.8% is a model that forecasts zero. **Show the hit rate and the deviance as the headline**, MAE as a footnote.
- Rolling-origin backtest of the live configuration (6 origins x 14 days, 1,680 nights): 746 hits against the average's 560; deviance 0.213 against 0.222 (skill +3.9%); MAE skill -1.3%.
- Doubt score: AUC 0.71 on 428 single, unverified reports of the test window; 9.3 percent of such reports are false.
- Replay by agent at day 90 (hours, first come, first served to the chief): emergency 1.62 to 1.20, event operations 2.87 to 2.17, women safety 2.10 to 1.69, traffic 2.29 to 1.85, sanitation 4.91 to 4.47, water 3.93 to 3.63, roads 8.10 to 7.80, streetlights 8.99 to 8.78 (`eval.json` notes, `replay_by_agent`).
- Other worlds (seeds 1 to 6): day 90 out-hits the best baseline in 6 of 6, deviance +4.6 to +13.2%; day 30 in 5 of 6; day 1 in 0 of 6; the chief is faster in 6 of 6; **hotspots missed is mixed (lower in 3 of 6)**: the time to fix is the robust result of the replay.
- The learning-curve story, honestly: a model of 1 or 7 days is worse than a running average; it crosses between 7 and 30 days; the day-90 model is 28 percent ahead on hits.
- Monotone check (the lead's rule): 0 violations in 21,504 checks.

## Opus 5.5 spend and the effort used

`out/spend/anthropic-model.jsonl` in the main checkout: **47 calls, 5.381 USD of the 8 USD cap** (4 USD per million input tokens, 20 per million output; the estimate is made before each call and a call that would pass the cap is refused).
`decisions.json` holds 34 texts, all written by `claude-opus-5-5` (0 templates), every one through the number check (every digit run is in the numbers it was handed; no number words; at most 90 words for a playbook, 120 for a chief answer):

- **The chief's two Rang Panchami answers (day 1 and day 90): `effort: "max"`** (27,077 and 24,757 output tokens, 0.55 and 0.50 USD).
- **The playbook of Sanitation at day 90: `max`** (47,146 output tokens, 0.95 USD, about 8 minutes) - written while measuring the cost.
- **The other 31 playbooks: `effort: "xhigh"`**, the highest effort that fits the cap. Why not max for all: measured on the same 85-word playbook, high spends about 1,100 output tokens (0.03 USD), xhigh 2,800 (0.06 USD), **max 47,100 (0.95 USD)**; 32 playbooks at max would cost about 30 USD against the 8 USD cap, which nobody raises. max did not error: it is just 16 times the price of xhigh for a 85-word text. Each WrittenDecision records its own `effort`.
- Wasted on the way (1.19 USD): a first call with `max_tokens` 12,000 returned no text (0.24 USD; adaptive thinking at max used all of it), a batch of all 8 agents at max stopped at 40,000 tokens without a word (0.82 USD), and a batch at high had every text rejected by the check (0.12 USD; each agent was then written alone). The final run writes one call per text.
- The live site never calls Opus. Re-running `uv run model/run.py decisions` reuses what is stored (`out/model/decisions_cache.json`, per text, keyed on the numbers handed over and the effort); change the model and it rewrites only what changed (about 2 USD for all the xhigh playbooks, 1 USD for the two chief answers).

## Decisions

- Python with uv, deps pinned in the header of `run.py` (PEP 723) instead of `model/pyproject.toml`: `uv run model/run.py all` works from the repo root and from anywhere, with one file declaring the environment.
- No place id feature (the spec has none): place identity enters through the counts. `verified_28d` acts partly as a place fingerprint for the quiet agents; written in NOTES as a proxy, not a cause.
- The crew dispatcher is part of the simulation (3 crews per agent, the third 06:00 to 22:00, first come, first served, 1.2 h travel), so backlog and capacity shape time to fix by queueing; the replay's first-come baseline is that same code and the run asserts it reproduces the history exactly.
- Local episodes (a chronic defect keeps one agent's reports at one place about 4x higher for 5 to 25 days) and a weekly rhythm are in the simulation: real complaints are not stationary, and the recent-count features (c7, c14) exist to find exactly this. They were added after the first run showed the model only matched a running average.
- Early stopping on the training window's last 14 days when it has 30 or more days; then refit on the whole window with the best iteration (the spec says "early stopping" without saying whether to refit).
- Time-to-fix training rows are issues opened since launch that had closed by the cutoff (no look-ahead); the test rows are all issues opened in the test window, scored against their simulated outcome.
- Ties in a ranking break on a random order that is fixed per day (a model that knows nothing ranks at random, the same way every run); `yesterday` and `last_week` break ties on `average` first (the spec).
- The replay re-places a crew that finishes while nobody waits, as well as at the start of each slot (an operationalisation of "free crews go to the top place-slots"); a hotspot counts as covered when a crew was placed at its place when its first issue opened.
- Per-agent hit rate uses the top 5 of the agent's own 336 place-slots a night (140 nights-places possible); the pooled one uses the top 20 of 2,688.
- Rain, festival and venue-event days are calendar features known in advance; the planted dark-lane effect uses the outage state at the start of the day, the resolution the day-level feature can see (an effect at slot resolution was invisible to the model, which is not a finding).
- The doubt score is trained on days before the test window and scored on the 28 test days; the live doubt model uses all 180.

## Spec changes

- **Monotone constraints (the lead's change, 30 Nov 2026)**: every demand model, at every checkpoint, in the backtest and in the live bundle, has `monotone_constraints` +1 on c1, c7, c14, c28, c7_place, neigh_c7, backlog and lights_out (0 elsewhere), method `advanced`. The export asserts it: for every agent and state row the live bundle's prediction does not fall when c1, c7, c14, c28 or c7_place each rise by 1, nor when all five rise together by 1, 2 and 4 (what "Updated from your issue" does): **0 violations in 21,504 checks** (printed by `run.py all` and `run.py check`). LEARN's case, `demand:sanitation` at rajwada-stalls: 18-21 expected 1.17, 1.22, 1.22 after +0, +2, +4 reports; 21-24 1.85, 2.74, 2.84; 00-06 1.05, 1.15, 1.15.
- **L2 on the leaves (my addition, `lambda_l2` 5)**: with the monotone constraints alone one event_ops cell was forecast at 719 reports (a festival, crowd and event row; actual 4) in the rolling backtest and the backtest deviance went from 0.213 to 0.247. L2 5 was chosen on the inner validation of the day-90 window (train days 62 to 137, validate 138 to 151; 0, 1 and 5 compared, plus path_smooth, min_sum_hessian), never on the 28 test days. The backtest then recovered (0.213). Demand models only.
- **Feature `lights_out` appended** as the 18th demand feature (open streetlight outages at the place or within 600 m at the start of the day): the dark-lane cause lives in another agent's backlog and no spec feature carries it. The runtime does not need to update it (hold the state value).
- **MAE scoring**: a rate forecast (the model, the `average` baseline) is scored as its median count, `floor(rate + 1/3 - 0.02/rate)`; `yesterday` and `last_week` are counts. Without this a forecast of zero beats every Poisson mean (the spec's MAE punishes the mean on 97 percent empty cells). `eval.json` has an extra `notes` block: `zero_mae`, `skill_dev` (the deviance skill per checkpoint), `backtest_skill_dev`, `replay_by_agent`, and the definitions. `skill_pct` stays the spec's MAE skill.
- **Leaf values and base are rounded to 9 significant digits** (thresholds 7): with 7 digits the parity error was 6e-7, too close to LEARN's 1e-6 (the first tree holds the initial score). Now 9e-9. `bundle.json` is 1.2 MB.
- **`backtest.test_days` is 14**, the days each origin scores (6 origins, 84 days in all); the pooled metrics have N = 225,792 cells and 1,680 nights.
- **Per-agent hit rate** (cards): top 5 of the agent's own place-slots, a stated choice.
- **Decisions: 34 single calls** (32 playbooks, 2 chief answers), the playbooks at `xhigh` and the chief answers at `max` (the lead's spec says max for all; the cost of max made that 30 USD, see "Opus 5.5 spend"). The decisions step is `max_tokens` 64,000 and streamed.
- `web/content/model/history.json` and `backtest.json` (B8) are left in place for LEARN's runtime to stop reading; `scripts/model/sim.mjs`, `generate.mjs`, `backtest.mjs`, `run.sh` are deleted; `scripts/model/check_numbers.mjs` is mine (runs the real `check.ts`); `parity.mjs` is left free for LEARN.
- The number check was ported to Python (`model/numcheck.py`) and agrees with the real `check.ts` (run with Node's type stripping) on five cases: ok with an allowed time; a number not in the data; the English number word "one"; Devanagari digits against leading zeros; "no one" with a decimal.

## Outside my folders

None.

## Done / Not done

Done: the simulated history, features, per-agent demand and time-to-fix models, the doubt model, the learning curve at day 1, 7, 30, 60, 90 against three baselines, the rolling-origin backtest, the chief's replay, the six files in `web/content/model/`, the numbers command, the monotone check, the other-worlds check, `model/NOTES.md`.
Also done: `uv run model/run.py decisions` (34 Opus 5.5 texts, all through the number check, 5.381 USD).
Not done or weak: the replay's missed-hotspot count is not robust across worlds; the traffic cause (event and festival evenings at junctions) and the early-June water shortage are not found; MAE is degenerate on counts this sparse (see above); 31 of the 34 decision texts are at `xhigh`, not `max` (cost, above).
