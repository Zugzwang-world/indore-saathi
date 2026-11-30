# Model notes (B9, MODEL lane)

Everything here is simulated. The model is real (LightGBM, trained and validated for real); the data is a simulated half year of
Indore. **It proves the method, not the city's numbers.** Never "trained on citizens' data".

Run: `uv run model/run.py all` (about 40 s, no spend, byte-identical files), `uv run model/run.py decisions` (Opus 5.5, own ledger),
`uv run model/run.py check` (number check against the real `check.ts`, tree parity, monotone check),
`uv run model/run.py seeds` (the same validation on six other simulated worlds). Dependencies sit in the header of `run.py`
(PEP 723), pinned: lightgbm 4.7.0, numpy 2.5.5, scikit-learn 1.9.1, anthropic 2.14.0. Intermediates go to `out/model/` (gitignored).

## Read this first: what was decided after seeing results (the B9 lead, after the reviewer's pass, 30 Nov 2026)

Stated plainly, so nobody has to find it:
- **The simulated world was reshaped after the first run.** The first run's model only matched a running average (day 90: 196 top-20 hits against the best baseline's 182, +8 percent). The lane then added local episodes (a chronic defect keeping one agent's reports at one place about 4x higher for 5 to 25 days), a weekly rhythm, crew shifts, and moved the women-safety effect to day resolution so a feature could see it. Day 90 now reads 222 against 174 (+28 percent). That makes the world richer in learnable structure; it does not touch how the model is trained or scored. The seed was never changed (2036 since the first commit). **Across seven simulated worlds the day-90 model gets +8 to +28 percent more top-20 hits than the best baseline; the released seed is the highest of the seven.** Quote the range, not only the 28.
- **The L2 penalty on the demand leaves (`lambda_l2` 5) was prompted by the rolling-origin backtest,** whose last two origins score 26 Oct to 22 Nov, overlapping 21 of the 28 test days. The value 5 was then chosen on an inner split (train days 62 to 137, validate 138 to 151), but the decision to add a penalty at all came after looking at a window that overlaps the test days. The curve's models never train on the test window.
- **Most of the replay's gain is the policy, not the model.** Placing crews in advance on the chief's ranking already cuts the average time to fix from 4.41 h (first come, first served) to 4.17 h with the day-1 model (23 of 560 hits); the day-90 model takes it to 4.01 h. So about 0.24 h comes from placing crews in advance and about 0.16 h from what the model learned. Hotspots missed fall from 25 to 19 of 157 on this world, but in only 3 of the 6 other worlds: treat the time to fix as the replay's result.
- **The cards' training window** (3 Jun to 29 Nov) is the live model's, which includes November. The learning curve's models never saw anything from 2 Nov on.
- **Effort:** the chief's two Rang Panchami answers and the Sanitation day-90 playbook were written at `max`; the other 31 playbooks at `xhigh`, because `max` for all 32 would have cost about 30 USD against the 8 USD cap. The first chief answer's ledger line has no effort field; the code at that commit sent `max` and its 27,077 output tokens fit it.
- **Use the deviance skill and the hit rate, not MAE,** in any headline: on counts this sparse a forecast of zero scores as well on MAE as the day-1 model. `MODEL_BACKTEST_SKILL_PCT` is the MAE skill (−1.3); never show it next to the backtest's 746 against 560 hits.

| file | what |
| --- | --- |
| `sim.py` | the simulated history (seed 2036): calendar, weather, festivals, events, places, per-slot incidents, merging, a crew dispatcher |
| `features.py` | the 17 spec features plus `lights_out`, time-to-fix and doubt features, with the launch mask |
| `train.py` | LightGBM per agent (demand, time to fix) and the doubt model; the tree export to flat arrays |
| `evaluate.py` | the learning curve (day 1, 7, 30, 60, 90), baselines, rolling-origin backtest, time-to-fix error, doubt AUC |
| `replay.py` | the chief's replay against first come, first served |
| `export.py`, `numkeys.py` | `web/content/model/*.json` and the `MODEL_*` / `REPLAY_*` numbers |
| `write_decisions.py`, `numcheck.py` | Opus 5.5 writes the playbooks and the Rang Panchami answers; the number check (a port of `check.ts`) |

## The festival dates (checked on the web, read 30 Nov 2026)

Read from search-result page summaries on 30 Nov 2026; the data stays labelled simulated either way.

| date used | what | source and note |
| --- | --- | --- |
| Mon 14 Sep 2026 | Ganesh Chaturthi | outlookindia.com (Ganesh Chaturthi 2026 date), drikpanchang.com (festivals/ganesh-chaturthi, year 2026), smartpuja.com; several say the tithi spans 13 to 14 Sep and observe 14 Sep |
| Fri 25 Sep 2026 | Anant Chaturdashi, the immersion procession | sundayguardianlive.com (Ganesh Visarjan 2026: when is Anant Chaturdashi); one Outlook piece gave 23 Sep, every other source gave 25 Sep |
| Sun 11 to Mon 19 Oct 2026 | Sharad Navratri (garba nights) | businesstoday.in (Navratri 2026 full calendar), boldsky.com (October 2026 festival calendar), navbharatlive.com; poojn.in gives 8 Oct and one older blog 20 Oct, both outliers |
| Tue 20 Oct 2026 | Dussehra (Vijayadashami) | the same calendars |
| Sun 8 Nov 2026 | Diwali, Lakshmi Puja | happyfares.in, hindutone.com, goodreturns.in and others |
| Fri 6, Mon 9, Tue 10 Nov 2026 | Dhanteras, Govardhan Puja, Bhai Dooj | goodreturns.in, hindutone.com (majority); astrotalk.com and anytimeastro.com put the last two one day later (regional panchang differences). The shopping nights are modelled from 2 Nov, peaking 6 and 7 Nov |
| Sat 27 Mar 2027 | Rang Panchami (the Indore Ger passes Rajwada) | thedivineindia.com/rang-panchami (27 Mar 2027; the panchami tithi runs 26 Mar 11:13 to 27 Mar 12:03), Incredible India's listing of the Rangpanchami Ger Mahotsav at Rajwada. **No official 2027 Ger schedule or route exists yet**: the date is the calendar's, the crowd is the model's assumption |
| 8 Mar 2026 | Rang Panchami 2026 | before the history starts (3 Jun), so it is not in the data; it is the chief's question, answered from what the model learned at Ganesh Chaturthi, Navratri and Diwali |

The processions' routes and crowd sizes in the simulation (Rajwada, Rajwada's stalls, MG Road, Bada Ganpati, Kanch Mandir, Regal Square for
Anant Chaturdashi; BCC and Holkar Stadium for the garba nights; Nehru Park for Dussehra; Rajwada, Sarafa, MG Road for Diwali) are plausible
simplifications, not claims about the real routes.

## The simulated history

180 days, **3 Jun to 29 Nov 2026** (day 1 is a Wednesday), seed 2036, 56 places (`web/content/places.json`), the 8 department agents.
**20,155 reports** (112 a day), **7,369 issues**. Shares of the primary agent: sanitation 28 percent, streetlights 20, roads 17, water
10, traffic 8, women safety 6, event operations 5, emergency 3 (the spec: 27, 22, 20, 11, 8, 5, 4, 3). An agent's demand counts every
report it is in the categories of (routing is a port of `web/server/ops/route.ts` over the `handles` rows of `agents.json`, so a
dark-lane report is a Women safety report with Streetlights second).

Per slot of the day (00-06, 06-10, 10-14, 14-18, 18-21, 21-24):
1. **New incidents** per agent and place: a Poisson draw whose rate carries the hidden effects below. Each incident is a burst of one or
   more reports from different people (more people in a crowd), with a photo, a language, an urgency; a **false** report is drawn only for a
   single, unverified report (about 9 percent of them; likelier with no photo, at night, in a cell that had no report in 28 days).
2. **Repeat reports** from issues still open (persistence through backlog).
3. **Merging** by the contract's rules (`merge.ts`: same kind, within the kind's distance and window) into issues; reports that join an open
   issue are its repeat complaints.
4. **A crew dispatcher**, first come, first served: 3 crews per agent (2 on short-staffed days, more often on weekends and festival days),
   the third crew works 06:00 to 22:00. The issue waits for a crew, the crew travels 1.2 h, works for a service time (night, the old city's
   lanes, a verified photo, urgency, rain, crowds, the crews' drifting efficiency, a rejected first photo adding 2 to 4 hours), and the
   time to fix is the sum. Backlog over capacity therefore shapes the time to fix by queueing, not by a formula. The replay's first-come
   baseline is this same dispatcher and the run asserts that it reproduces the history exactly.

### The hidden cause and effect (the model sees only the features)

| agent | planted effect (on incidents; reports amplify it through bursts of people and repeats) |
| --- | --- |
| sanitation | food-stall nights after 21:00 at Sarafa, 56 Dukan and Rajwada's stalls (their own night profiles and a 4 to 8 times weight); weekends x1.6 at the stalls at night, x1.1 elsewhere; festival crowd on the route x(1 + 0.5 crowd), a venue or festival event x1.3; a rain day before x1.3; festival days x1.1; an unfixed pile brings repeat complaints (persistence through backlog) |
| streetlights | monsoon x1.8 (faults), 18:00 to 06:00 only; outages cluster in neighbouring places (x up to 2.5) and persist until fixed (a fix takes about 18 h) |
| roads | potholes after rain: x(1 + 0.3 per rain day in the last 7); slow fixes (about 16 h) and many repeat reports |
| water | rain-day logging in 11 low-lying places x3, x1.3 elsewhere; an early-June shortage that fades by 25 Jun |
| traffic | event and festival nights x(1 + crowd + 1.2 event) in the evening, 18:00 to 21:00 rush, junctions (square, road, transport) weigh most |
| women safety | dark lanes (10 places) with an open streetlight outage at the start of the day x1.9 (here) or x1.4 (within 600 m), 21:00 to 24:00; festival crowds; Friday and Saturday nights |
| event operations | venue events (BCC about 4 to 5 a month, Holkar Stadium about 2) and festivals by crowd size |
| emergency | rare; festivals x1.5, rain x1.3 |
| all | a weekly rhythm (Mondays heavy for garbage, roads on weekdays, water Monday and Tuesday); a city-wide daily level (AR 0.5); **local episodes**: a chronic defect keeps one agent's reports at one place about 4 times higher for 5 to 25 days, then goes away (this is what the recent-count features exist to find); the false-report and time-to-fix rules above |

Monsoon onset 20 Jun, withdrawal 5 Oct; rain days from a two-state chain with monthly base rates (heavier July and August).

## What the model found and missed

Observed = the plain ratio of average report counts in the simulated data where the flag is on against where it is off (same place
set and slots); model = the ratio of the live models' own predictions on those same rows (`demand` models trained on all 180 days).

| effect | observed in the data | the model | verdict |
| --- | --- | --- | --- |
| sanitation, weekend at the food stalls at night | x1.7 | x1.5 | found |
| sanitation, a large crowd (3) on the old-city route in the evening | x12.9 (16 rows) | x14.2 | found; the model's top feature groups for sanitation are the recent counts and `event` |
| sanitation, an open issue at the place at the start of the day (persistence) | x3.1 | x3.8 | found (`backlog`) |
| sanitation, rain the day before | x1.2 | x1.1 | weak, found |
| streetlights, monsoon | x2.5 | x2.4 | found |
| roads, 4 or more rain days in the last 7 | x3.6 | x3.5 | found (`rain_7d`, `backlog`) |
| water, rain the day before in low-lying places | x3.1 | x2.8 | found (`rain_1d`) |
| women safety, an open streetlight outage at the start of the day | x1.5 | x1.7 | found only because `lights_out` was appended: it lives in another agent's backlog |
| event operations, crowd and venue events | x9.9 | x8.8 | found (`event` is its top feature, 29 percent of gain) |
| emergency, festivals | x1.6 | x1.4 | partly (rare: 2 to 3 reports a day) |
| traffic, event and festival evenings at junctions | not separable (40 rows, different places) | x0.5 on the same rows | **missed or not testable**: the flagged junction rows are few and sit at different places than the unflagged ones |
| the early-June water shortage | one-off | | missed: with no month feature it looks like "no monsoon" |
| rejected first crew photo (+2 to 4 h) | | | invisible by design: it is not in the time-to-fix features, so it is noise |
| time to fix: backlog and capacity | | | found: `backlog_agent` is the top time-to-fix feature for sanitation, roads, water, streetlights, event operations (39 to 87 percent of gain); `ttf_recent` for traffic and emergency |

Two honest remarks. (1) The spec has no place id, so place identity enters through the counts; `verified_28d` (a continuous number
per place) also acts as a place fingerprint for the quieter agents (women safety, emergency, event operations), which is a proxy, not a
cause. (2) Gradient boosting adds the same learned boost once per correlated flag (festival, crowd, event). On rare combinations that
overshoots; this is why the demand models carry L2 on the leaves (see Spec changes) and why a decision text quotes its numbers from
named reference nights.

## Validation (no look-ahead; the test window is 2 to 29 Nov 2026, Diwali is in it)

- **Learning curve**: Saathi launched d days before the test window (d = 1, 7, 30, 60, 90); the model of d days and its baselines see only
  reports since launch, in training and in testing (the features keep filling from the test days' own reports; the model is not retrained).
  The top-20 hit rate counts, each night, how many of the 20 highest-ranked agent x place x slot cells had a report (N = 20 x 28 = 560).
- **Headline** (every number is in `eval.json` and `numbers.json`): hits 23, 161, 196, 214, 222 of 560 at day 1, 7, 30, 60, 90; the best baseline
  (the average since launch) 164, 178, 187, 185, 174. Poisson deviance (the proper score for counts this sparse) 0.265, 0.216, 0.183, 0.179, 0.179
  against the best baseline's 0.221, 0.206, 0.194, 0.195, 0.196. A model of 1 or 7 days is worse than a running average; it crosses between
  7 and 30 days; at day 90 it is 28 percent ahead on hits and 9 percent on deviance. Rolling-origin backtest (6 origins x 14 days, 1,680
  hits possible): 746 against the average's 560.
- **Other worlds** (`run.py seeds`, seeds 1 to 6, only to ask "is this luck?"; the released data is seed 2036 and nothing here picks a
  seed): at day 90 the model out-hits the best baseline in 6 of 6 worlds and beats its deviance by 4.6 to 13.2 percent in all six; at day
  30 it out-hits in 5 of 6; at day 1 in 0 of 6 (deviance 15 to 59 percent worse). Time-to-fix error beats the training mean at day 90 in 6 of
  6. The chief is faster than first come, first served in 6 of 6 worlds (4 to 8 percent), but **hotspots missed is not robust**: lower in
  3 of 6 worlds, higher or equal in the other 3. Treat the time to fix as the replay's result and the missed count as a weaker one.
- **MAE is nearly useless on counts this sparse.** Three cells in 100 have a report, so a forecast of zero everywhere scores MAE 0.0325
  (`MODEL_ZERO_MAE`). The spec's MAE is reported (`mae`, `skill_pct`) with each rate forecast (the model and `average`) scored as its
  median count, the MAE-optimal count; `yesterday` and `last_week` are counts already. By that scale the day-1 model "has skill" +14.8
  percent because it forecasts zero. Read the hit rate and the deviance (`notes.skill_dev`) as the headline.
- **Time to fix** (hours, MAE over the 963 issues opened in the test window, against the agent's training mean): 1.68 against 1.84 at day 1,
  1.32 against 3.38 at day 90 (the baseline gets worse with more history because the monsoon's long fixes inflate the mean).
- **Doubt score**: AUC 0.71 on 428 single, unverified reports of the test window (9.3 percent of such reports are false).
- **The chief's replay** (28 days, 963 simulated issues, 24 crews, 157 hotspots of 3 or more reports): first come, first served 4.41 h
  to fix and 25 hotspots missed; the chief 4.17, 4.09, 4.02, 4.01, 4.01 h and 23, 19, 18, 19, 19 missed with the day 1, 7, 30, 60, 90
  models. By agent at day 90: emergency 1.62 h to 1.20, event operations 2.87 to 2.17, women safety 2.10 to 1.69, traffic 2.29 to 1.85,
  sanitation 4.91 to 4.47, roads and streetlights 2 to 4 percent: a crew placed in advance saves the 0.9 h of travel, which matters where the work
  itself is short. The chief also re-places a crew that finishes while nobody waits (an operationalisation of "free crews go to the top
  place-slots"). A hotspot counts as covered when a crew was placed at its place when its first issue opened.

## The decisions (`uv run model/run.py decisions`, `web/content/model/decisions.json`)

Written once by Opus 5.5 (`claude-opus-5-5`, adaptive thinking), then checked, then stored; the live site never calls it. 32 playbooks (each agent at day 1, 30, 60,
90: what to prepare, where, when, how many crews, for an ordinary weekend night and a festival night with a large crowd at Rajwada, from that
checkpoint's model card and its predictions) and the chief's two answers to "What should we prepare for Rang Panchami at Rajwada?" (27 Mar
2027, from the day-1 and the day-90 models, with that checkpoint's replay result). The reference nights are the checkpoint's state on 1 Nov with the
calendar overwritten; the Rang Panchami scenario sets `festival 1`, `crowd 3`, `event 1` at Rajwada and its 7 neighbours within 1.5 km.
Every number in a text is in the numbers it was handed (`numcheck.py`, a port of `web/server/memory/check.ts`, agrees with the real file on five cases;
number words fail); the numbers travel with the text in `numbers`. Effort: the chief's two answers `max`, 31 playbooks `xhigh`, one playbook `max`
(max costs 0.95 USD for an 85-word text, 16 times xhigh; see the lane log). The day-1 answers say how little one day tells; the day-90 answer
leads with Sanitation (about 55 reports around Rajwada in 21-24 against a usual 11).

## The numbers keys (`uv run model/run.py numbers`)

All strings. Old `MODEL_*` keys are deleted first; no other key changes. Patterns (159 keys in all):
`MODEL_DATE`, `MODEL_SEED`, `MODEL_HISTORY_DAYS`, `MODEL_REPORTS_N`, `MODEL_PLACES_N`, `MODEL_AGENTS_N`, `MODEL_TEST_DAYS`, `MODEL_TOP_K`,
per checkpoint `MODEL_DAY{1,7,30,60,90}_` + `SKILL_PCT` `MAE` `HITS_N` `HITS_M` `HITS_PCT` `DEVIANCE` `SKILL_DEV_PCT`
`BEST_BASELINE_DEVIANCE` `TTF_MAE_H` `TTF_BASELINE_MAE_H` `BEST_BASELINE` `BEST_BASELINE_MAE` `BASELINE_HITS_N` `BASELINE_HITS_M`
`BASELINE_HITS_NAME` and `{YESTERDAY,LAST_WEEK,AVERAGE}_{MAE,HITS_N}`; day-90 shortcuts `MODEL_BEST_BASELINE`, `MODEL_BEST_BASELINE_MAE`,
`MODEL_BASELINE_HITS_N`, `MODEL_BASELINE_HITS_M`, `MODEL_BASELINE_HITS_NAME`, `MODEL_ZERO_MAE`, `MODEL_TTF_MAE_H`,
`MODEL_TTF_BASELINE_MAE_H`, `MODEL_TTF_TEST_N`; `REPLAY_DAY{c}_{CHIEF_TTF_H,FCFS_TTF_H,MISSED_CHIEF,MISSED_FCFS}`, `REPLAY_HOTSPOTS_N`,
`REPLAY_CREWS_N`, `REPLAY_TEST_DAYS`; `MODEL_BACKTEST_{ORIGINS,DAYS_EACH,SKILL_PCT,SKILL_DEV_PCT,MAE,BEST_BASELINE,BEST_BASELINE_MAE,HITS_N,
HITS_M,BASELINE_HITS_N}`; `MODEL_DOUBT_AUC`, `MODEL_DOUBT_N`, `MODEL_FALSE_SHARE_PCT`, `MODEL_LABEL`.
`MODEL_BASELINE_HITS_N` is the best-hitting baseline's hits (the toughest comparison), `MODEL_BEST_BASELINE` the one with the lowest MAE.

## Spec changes

See `docs/story/lanes/model.md` (the lead folds it into LOG.md).
