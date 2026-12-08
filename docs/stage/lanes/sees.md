# SEES lane log (B12, chapter 4: the city's picture)

Built from docs/briefs/B12-stage-round-1.md, section "SEES: chapter 4, the city's picture".

## Calls

- **Branch.** The harness isolates this lane in `.claude/worktrees/agent-abc630702d9edd72a` and refuses git work in the `stage-sees` worktree or taking its branch. The lane's commits are on **`stage-sees-agent`** (cut from `stage` at 4b40515). The lead was told at 13:58.
- **His words.** `OwnReport` has no text field. The report's line is `text` when STAGE adds one (read structurally), else the pin's one-line summary, else its category and place.
- **Back to chapter 3.** The props have no back callback. `SeesPanel` takes an optional `onBack()`; without it the button scrolls to `#ch-3`.
- **Stand-ins.** "Add an example report" shows only on Sanitation, Women safety and Traffic (the three stand-ins in the brief's appendix A). The other quiet categories cannot be opened. "Add example reports" (no report at all) calls `onStandIn` once for each of the three, in that order: STAGE's handler should queue them.
- **The count.** The large count is people on the pin (`reporters`, else `count`). The neighbours stop when about ten people are on it (`SEES_TARGET = 10`, at most ROOM's `MAX_JOINS`). A category's count on its tile is the people on its reports' pins, so a two-category report shows the same count under both.
- **Honest labels.** "Simulated neighbours" by the count; "Counted in this browser" beside it when the joins fell back to the browser (fixtures or no route). "Simulated background pins" under the map only when the room has some.
- **Width.** STAGE lays chapter 4 out as a `wide` chapter; the panel takes what it is given (no layout rule of its own) and fits the screen under the title: `clamp(540px, 100svh - 290px, 760px)` tall. At 1100 px of panel and up each category sits on one line.
- **Fixtures route the stand-ins elsewhere.** On `?mock=1` the fixture turn sorts the dark lane into Streetlights only and the traffic line into Roads, so Women safety and Traffic stay quiet on fixtures. Live, the sorter gives the brief's categories. When an example comes back in another category, the panel opens that category.
- **Runner.** `runJoin` returns the same promise to every caller while a pin's join runs, so STAGE's "Do it for me" waits for each category's neighbours.
- **Smoke.** On `vite` dev the smoke fails at 1440x900 on a 403 for three's draco files under the symlinked `node_modules` (not chapter 4). On `vite preview` of the build it passes at both sizes.
- **Pace.** Each neighbour's small pin sets out 420 ms after the one before and lands in about 950 ms (overlapping), so nine neighbours take about 4.5 s. The next key while a join runs finishes it at once (`hurryJoins`). Reduced motion: the joins run with no trips and the count lands at its end.
- **The hook (lead's fix 1, 14:16).** The hook no longer sits under the open category as a band. Once every case has its neighbours, the last count holds for about 2 s, then the hook takes the report card's place, set large, while a wave runs across all eight categories. Opening a category after that shows its case again; the next key brings the hook back. Nothing is covered at 1440x900 or 1280x720; the count column's labels wrap inside it at 1280x720.
- **Debug marks.** The panel's root carries `data-cases` (pin:done for each case) and `data-hook`, for the walks.
- **Stage keys.** Next: the next lit category (its neighbours join), then the hook, then false (the page moves to chapter 5). Previous walks back, then closes the category, then false.

- **Live route (stretch).** Off fixtures the joins go through ROOM's `POST /api/story/join` (`joinNeighbour` without `?mock=1`), and "Counted in this browser" shows only when a join fell back. Not walked live from this lane: making his pin live needs a paid turn, which the lane may not spend. The lead's live walk covers it.
- **Checked after ROOM's routing fix (14:23).** On `?mock=1`, chapter 4's "Do it for me" lights Sanitation, Women safety, Traffic and Streetlights, each to 10, then the hook. The runner takes about 45 s on fixtures, mostly the page's stand-in waits.
- **Smoke.** The `/` smoke's "synthetic" label pattern no longer matches: chapter 4 plays no synthetic voice now (the old dark-lane note and the neighbours' voice notes left with `TogetherPanel`). Told the lead.

## For the lead at merge

- STAGE wires `SeesPanel` (default export or named) in place of `TogetherPanel` with `{ room, user, mine, pins, onStandIn, onNext }`, optionally `onBack`. On Start over call `resetSees()` from `sees/store.ts`.
- Chapter 4's "Do it for me" can call `openTab(a)` and `runJoin(room, r)` for each case, then `showHook()`.
