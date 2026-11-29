# LEARN lane log (B9, chapter 6: the city learns)

Built from docs/briefs/B9-final-build.md (chapter 6, "The page" and "Runtime and live learning"), docs/story/MODEL-SPEC.md sections 7, 8 and 10, the contract's B9 model section and gate F6. Branch `b9-learn`, from `story` at 46c8b90.

## Decisions

1. **The evaluator** (`web/server/model/gbm.ts`) is the spec's rule as written: a leaf when `f[i] < 0`, else left when `x[f[i]] <= t[i]`; `raw = base + Σ leaves`; poisson and log_ttf `exp(raw)`, binary the sigmoid. No runtime imports, so `scripts/model/parity.mjs` runs the same file under Node's type stripping.
2. **A fixture until MODEL lands** (`web/server/model/fixture/`, made by `make.mjs`): random depth-3 trees on the contract's features and invented scores, every file marked `fixture: true` and labelled "FIXTURE, not the model". `web/server/model/files.ts` is the one place that picks fixture or real files; the API's label says "(FIXTURE numbers)" while it reads the fixture.
3. **The live update** (`web/server/model/live.ts`): the room's non-seed, non-simulated reports on live pins become parameter cards through the lead's `buildParams()`; each of the card's agents (`categories`) gets +1 on `c1` (reports up to a day old), `c7`, `c14`, `c28` of its place and slot by age; `c7_place` on all its place's slots; `neigh_c7` on its neighbours' slots; `verified_28d` recomputed per row over the place's 28-day reports (the state's `c28` summed over slots plus the room's). **Backlog counts open pins, not reports** (four merged reports are one open issue). A close takes the backlog off and enters `ttf_recent`.
4. **`ttf_recent`'s weight:** the state carries the agent's mean but not how many closes it averages. I take the agent's reports city-wide in the last 7 days (its `c7_place` summed over places) as that count, so one visitor's fix moves the mean a little less than a true close count would. Honest, small.
5. **The calendar for the actual date:** `dow`, `weekend`, `festival` (the lead's `FESTIVAL_DAYS`), `event` and `crowd` from the room's `CityEvent`s that day (3 at a venue or BCC, 2 elsewhere, one less at neighbours), `monsoon` from 20 Jun to 5 Oct, rain none (unknown at runtime; December is dry).
6. **"Tonight"** is the 18-21 and 21-24 slots: `slots` (the map's risk layer) and the decision cards rank those; `update.rank` ranks every public agent x place x slot of the day by the chief's score (demand x severity x (1 + backlog / 5)).
7. **The visitor's issue** (`update`, `learned`) is a live pin at `rajwada-stalls` first (the story's place), else the pin with the most live reports; its latest report's primary public agent, place and own slot (where the counts changed).
8. **Decisions:** the top three of the chief's ranking tonight, one per agent, plus the visitor's place (its better night slot) when it is not already in, marked `includes_your_issue`. Wording and crew counts are code templates per agent (words.ts), numbers from the predictions. B8's similar-events card went with B8's model; `decide.ts` keeps the risk-card path only.
9. **`RiskSlot.key`** is `place|agent|slot|day_type` (the agent instead of the kind), because Streetlights and Women safety are both `safety` and would collide; it is only ever used as an id.
10. **`ttf` rows** are the time-to-fix model's prediction for a new issue at each of an area's places now: `median_h` and `p80_h` over those places, `n` the places, slow when 25 percent above the agent's median area; an extra `agent` field rides along.
11. **`backtest`** (B8's card) is the learning curve's day-90 point against its best baseline (hits of the top 20 a day, the 28 test days), its growth the curve.
12. **Emergency** demand is evaluated (the chief and the state need it) but never in `slots`, `decisions` or `update`.

## Spec changes

- `RiskSlot.key` carries the agent, not the kind (decision 9).
- `TtfRow` gains an extra `agent` field in the response (decision 10); the type is unchanged.

## Outside my folders

- None edited. `web/content/model/history.json` and `backtest.json` are no longer read by anything; they are MODEL's folder, so I left them for MODEL or the lead to delete. `scripts/model/*.mjs` (B8) imported `web/server/model/core.ts`, which I removed with B8's rate code; MODEL deletes `scripts/model/` (B8's) per MODEL-SPEC, leaving my `parity.mjs`.

## Done / Not done (gate F6)

- Runtime on the fixture: `computeForecast` runs the trees, live update through real features, before and after, decisions, slots, ttf, backtest; the chief's tool, "Tonight's risk" and decide keep their signatures. Parity on the fixture passes (`node scripts/model/parity.mjs --fixture`).
- Not done yet: MODEL's real files, the chapter 6 deck, `/memory`'s model view.
