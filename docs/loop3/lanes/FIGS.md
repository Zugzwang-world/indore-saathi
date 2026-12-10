# B15 FIGS lane

Built from [docs/briefs/B15-loop-round-3.md](../../briefs/B15-loop-round-3.md), "Data and words", appendix A and B. Owns `scripts/loop/figs.py`, `room.mjs`, `check.mjs`, `web/content/story/loop.figs.json`, `loop.json`, `loop/figs.ts`, `loop/data.ts`, `loop/words.ts`. Nothing under `model/`, `web/content/model/`, `web/server/`, `web/api/`, `web/shared/`, `contract/` changed. Nothing retrained: figs.py reads the files and the simulator's in-memory run and writes one content file.

## Done (first hand-back, 17:35 IST)

- `signals.names`: B15's plain names, from `SIGNAL_NAME` in `loop/words.ts` (the one source; figs.py reads it). The same names now fill every `summit.reports[].row[].name`, `moved[].name`, `tree.nodes[].name` and the path's `name`. B14's short names (`FEAT_WORD`) stay in words.ts but are no longer written to the file: nothing outside the old beats 2 to 4 reads `signals.names` (grep, 17:30).
- `summit.reports[i].chance`: `{ before, after, in10 }` for each report; the bins report's is 0.17 to 0.18, 2 evenings in 10.
- `history.samples` (6), `history.samples_source`, `history.tonight`: the shapes in `loop/data.ts` `HistRow`, plus `report` (the simulator's index, not for the screen).
- `tree.path`: `{ steps: [{ node, q, key, name, value, x, at, answer }], leaf: { node, value, raw } }`; `tree.nodes[].q` now on every split.
- `keys`: `SUMMIT_GARBAGE_RANK_BEFORE_TH` 69th, `SUMMIT_GARBAGE_RANK_AFTER_TH` 45th, `SUMMIT_RANK_OF` 2,352, `SUMMIT_GARBAGE_SLOT` 18:00 to 21:00 (now from figs.py, no longer the lead's stubs), and new `SUMMIT_GARBAGE_IN10` 2, `TREE_PATH_N` 5.
- `models[i].trained_for`: loop.json beat 4 `trained_<kind>`, by kind.
- `loop/data.ts` `round3` reads all of it from the file; the stubs are gone. Every export name and shape kept; optional fields added only (`HistRow.report`, `TreeStep.x/at`, `leaf.raw`, `SummitReport.chance`).
- `check.mjs`: `report`, `raw`, `node` added to the keys it never counts as on-screen numbers.

## Checks against the code (each one line)

- model/sim.py stores no sentence: a report is the columns day, t, slot, place, primary, amask, kind, smask, urgency, lang, people, photo, photo_ver, verified, false, issue, first, stream (sim.py `R`). So column one's words are loop.json's sample words, and the legend's "Sample words" is true.
- The chance is the demand model's own output: forecast.ts `p_any = pAny(c.demand)`, `pAny = 1 - exp(-expected)`, where `expected` is the sanitation demand model's prediction on the bins report's row after the room is applied. TREE may write "a garbage report here on about 2 evenings in 10". Note: it is the whole model (199 trees added), not the one tree's leaf.
- The path, computed in code (tree 0 of `demand:sanitation`, right when x > threshold, as gbm.ts walks it) on the room's row after the report: c7 1 > 9? No; c28 4 > 10? No; c7_place 2 > 10? No; c28 4 > 2? Yes; c7_place 2 > 4? No; leaf node 8. Equals appendix B's hand read.
- Names against model/features.py and web/server/model/live.ts (the words changed, never the code):
  - c1 "yesterday" -> "Reports here at this time, last day": live.ts counts a report of the last day (age 1 day or less) into c1, so tonight's bins report moves it 0 -> 1; "yesterday" would make that look wrong.
  - dow "Weekday" -> "Day of the week": its value is "Monday"; "Weekday" reads as weekday against weekend.
  - event "Event at this venue" -> "Event at or next to this place": sim.py sets it for a venue event or a festival gathering at, or within 600 m of, the place.
  - rain_7d "Rainy days this week" -> "Rainy days, last 7 days": rain days in the 7 days before.
  - verified_28d "Reports here that were verified, last 28 days" -> "Share of reports here verified, last 28 days": it is a share (value "40%").
  - The other 13 as appendix A.
- trained_for against model/export.py `train_live`, features.py and model/NOTES.md:
  - demand: as written (fit_demand on every place x slot x night count of the 180 days, per department). Kept.
  - ttf: as written (log hours from an issue's opening, its first report, to its fix, over the issues fixed inside the half year, per department). Kept.
  - doubt: corrected. It learned from `doubt_rows`: the first reports that only one person made, with no verified photo, labelled false or not; not from "the simulated reports that turned out false". Now: "Learned from the simulated reports that only one person made, with no verified photo, and which of them turned out false."

## The sample rule (written in figs.py `history_samples`)

A candidate is the first report of one night and slot at the BCC Food Court with Sanitation among its departments (the demand model's own count). Candidates in tonight's slot (18-21) first; a rule looks at other slots only when 18-21 has none. Picked in order, never the same night twice: the earliest; the latest; two BCC event nights (the earliest two); one inside a festival's dates; one in the monsoon with rain the day before. Sorted by date. The food court has 113 Sanitation reports, so no other BCC place was needed. Result, all in 18-21: Tue 9 Jun; Sat 18 Jul (medium event, monsoon, rain the day before); Sun 19 Jul (small event); Tue 21 Jul (monsoon, rain); Fri 18 Sep (Ganesh Chaturthi, monsoon, rain); Wed 18 Nov.

## Calls (one line each)

- [D] Rule order: event nights and the festival are picked before the monsoon row, so 18 Jul (both an event and rain) serves as an event night and the monsoon rule takes 21 Jul; all six rows land in tonight's slot.
- [D] Tonight's `event` is "medium": the room row's crowd at the food court is 2, and the venue's own places carry the event's size as their crowd (sim.py, live.ts).
- [D] Tonight's `week` is 1, after the report, as the brief asks; it includes the report itself (live.ts adds it to c7), while a history row's week is the 7 days before that night. The header "Reports here that week" holds loosely for both.
- [D] `real` includes 'event' as the brief asks, but only the venue is real: the event on a history night is the simulator's draw. HIST should highlight "BCC" in "Event at BCC", not the event's size.
- [D] `path.leaf.value` keeps the lead's meaning (the leaf's size against the tree's largest, as `tree.nodes[].leaf`); the model's own log value is `raw`.

## Open (second round, after the lead's reply)

- check.mjs: walk the new keys; fail on a number on a new end frame not in the files.
- figs.py --check: assert the tree's questions and path equal the bundle's and every sample row equals the simulator's.
- After the old scenes are deleted (about 18:40): remove B14's unused labels from loop.json, keep `say()` from throwing.

## Hand-back 1 (17:35 IST)

Branch `worktree-agent-a718e6eb368d52e94`, commit `165607a`. `uv run scripts/loop/figs.py` and `--check` pass; `npm run build` and `npx tsc --noEmit -p api` pass.
