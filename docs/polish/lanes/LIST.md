# LIST (B18): "The forecast moves the chief's list"

Beat 4's second screen, blocks `list-arrive, list-severity, list-priority, list-climb` (dev page `?beat=4&step=7..10`). Files: `web/src/components/story/loop/scenes/b4/climb.tsx`, `b4/climb.cues.ts` (the cue sheet, written before the drawing; every time comes from it). Branch `worktree-agent-a3028ab955fb0303f`.

## Done
- 22:55 First commit `22897eb`: `climb.tsx` imports nothing from `./one` and only `ANSWER_AT` from `./cues`; times in `climb.cues.ts`. The lead merged it (36ddcb8).
- Round 1 (`49aac28` and after): the screen as four blocks.
  - Block 1, list-arrive (0 to 1.4 s): 0.203 travels from `ANSWER_AT` (TREE's panel; read, never copied) into the equation's first place, unrounded; then the equation's frame writes in around it: three empty dashed outlines, × × =, the four names.
  - Block 2, list-severity (to 3.7 s): a branch line draws from the severity place, up and right, to a spine beside the list; the departments of `round5.severity` write in, most severe first, each with its own icon and colour (the agents.json paths, through cast/system's `Icon`), its name, its weight and weight pips; Emergency's "Officials only" (beat 5's `aside`). Sanitation's row lights and its 2 travels into the equation.
  - Block 3, list-priority (to 5.6 s): our report's slip rises under "open here"; 1.2 slides up from it; "= 0.49" lands in its box; the note "(0.36 before the report)" writes in under the equation.
  - Block 4, list-climb (to 8.3 s): "The chief's list" with round 4's rows (43 to 46, the fold, 66 to 70); our row climbs to 45 among 43 to 47 as before, its bar growing 0.36 to 0.49, its rank ticking, the trail in the margin; the note completes on a second line: "(0.36 before the report: / up 24 places, rank 69 → 45)".
  - `pace.mjs --steps 4.7,4.8,4.9,4.10`: all four pass (1.4, 2.3, 1.9, 2.7 s; tails 100 to 200 ms). `check.mjs http://localhost:5706/`: b4-s7 to s10 no strays, no banned words.
- Gone, by word and drawing: "2,352 rows" and its product, the footer line, the tree thumbnail, the separate before-sum line, "0.18 without tonight's report".
- End frames, round 1: `$OUT5/list/r1/b4s{7,8,9,10}-{1920,1280}-end.png`.

- Round 2 (the lead's list of 23:15):
  1. The list's columns are sized from their longest entry (est() plus 8%, measured short on Nunito) with one equal gap (30 units); the bar takes what is left; priorities right-aligned. "Women safety" no longer touches its place.
  2. The fold is a quiet 40-unit gap (RankList's `gap` slot, no stripes) with a small vertical ellipsis under the ranks that slides with the rows; loop/kit/ untouched.
  3. The climb reads `round5.climb.moves` (FIGS, on polish at 6dc082e): C114 names and parts from the file; round 4's moves with place_names stay only as the fallback. A centre row's place and part are one SVG text (tspans), so the part sits right after the name.
  4. Pending: TREE's measured ANSWER_AT (1019.5, 726, 132) is read by import; block 1's start is checked once TREE's round 2 is on polish.
  5. Two bands, equal outer margins: the top band (eight rows of 40) starts 24 units under the safe area's top, the list ends 24 units above its bottom, 86 units between the bands; at 1920x1080 the margins to the band above and the stage's bottom are about 70 units each. Weight bars are 28 units tall (they were 13-unit dots), "Officials only" 30.
  - The lead's 23:40 additions: (a) every list row is a table row (`data-pace="row"`); (c) every department row of the severity branch too; (b) the note is cut to seven words: "(0.36 before the report: / up 24 places)"; the rank (69 → 45) is the list's own (the faint 69 it left, the row at 45). The second part reads `note_up` ("up {places_up} places") when FIGS adds it, else `note_rank`'s first clause.
  - `pace.mjs --steps 4.7,4.8,4.9,4.10` passes (1.4, 2.3, 1.9, 2.7 s); `check.mjs` b4-s7 to s10 no strays, no banned words; `check.mjs --words`: 4.7 lands 7, 4.8 lands 0 (15 in table rows), 4.9 lands 6, 4.10 lands 11 (85 in table rows), one legend; all within budget.
- End frames, round 2: `$OUT5/list/r2/b4s{7,8,9,10}-{1920,1280}-end.png`.

## Open
- FIGS: please add beat 4 `note_up` = "up {places_up} places" (appendix A's `note_rank` [C] is cut to its first clause for the eight-word legend; until then the scene takes that clause from `note_rank`).
- TREE's measured ANSWER_AT: check block 1's start once TREE's round 2 is on polish.

## Calls
- [D] C114's second, smaller line does not fit the list: nine rows and the fold need rows of about 42 units, two lines need about 64. A centre row reads "Brilliant Convention Centre · food court" on one line, the part quiet (ours: amber). The rows come from `round4.bins.climb.moves` ("BCC Food Court"); the centre name and part come from loop.json `place_names` by the place's own words. (advisor: confirmed the budget)
- [D] `sev_head` ("Severity, by department") is not drawn: the branch from the word "severity" names the list, and block 2 already lands more than 14 words, which the [F] content forces (eight departments with weights). Logged, not trimmed.
- [C→D] The note, cut by the lead (23:40) to at most eight words: "(0.36 before the report: up 24 places)"; "rank 69 → 45" is left to the list. Earlier: [D] the note in two lines: "(0.36 before the report" stays where block 3 put it; its ")" turns to ":" and "up 24 places, rank 69 → 45)" writes in under it (one line would run into the severity list). Filled from `round5.note`, falling back to `round5.bins`. (advisor)
- [D] Weight bars (filled to the weight, out of the highest; 28 units tall since round 2) beside each department's weight: the order of severity as a picture. No new figure: they draw `weight_n`.
- [D] 1.2 is amber like 0.203 (the two figures the report changed); 2 is cream.
- [D] Block 1: the equation's frame writes in as 0.203 lands (0.8 to 1.3 s), so the flying figure never crosses the outlines.
- [D] The branch leaves the top of the severity place and runs above the equation to the list, so it cannot be read as belonging to 1.2 or 0.49. (advisor)
- [D] Not the kit's `Sum`: the equation is drawn here (its places wait as outlines and fill in three blocks). (advisor)
- 23:05 merged polish (FIGS's round5 and words, 6e62f0b) before the lead's message; the lead's message then asked for the same.
- The advisor was consulted once (the cue sheet).
