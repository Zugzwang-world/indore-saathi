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

## Open
- The fold between 47 and 67 draws as a dense striped band (KIT's RankList fold at foldH 4): heavy; round 2 may lighten it if the lead agrees.
- The screen keeps to the safe area (x 64 to 1570); at 1920x1080 the stage's view is wider, so there is margin left and right as on every screen.

## Calls
- [D] C114's second, smaller line does not fit the list: nine rows and the fold need rows of about 42 units, two lines need about 64. A centre row reads "Brilliant Convention Centre · food court" on one line, the part quiet (ours: amber). The rows come from `round4.bins.climb.moves` ("BCC Food Court"); the centre name and part come from loop.json `place_names` by the place's own words. (advisor: confirmed the budget)
- [D] `sev_head` ("Severity, by department") is not drawn: the branch from the word "severity" names the list, and block 2 already lands more than 14 words, which the [F] content forces (eight departments with weights). Logged, not trimmed.
- [D] The note in two lines: "(0.36 before the report" stays where block 3 put it; its ")" turns to ":" and "up 24 places, rank 69 → 45)" writes in under it (one line would run into the severity list). Filled from `round5.note`, falling back to `round5.bins`. (advisor)
- [D] Weight pips (filled to the weight, out of the highest) beside each department's weight: the order of severity as a picture. No new figure: they draw `weight_n`.
- [D] 1.2 is amber like 0.203 (the two figures the report changed); 2 is cream.
- [D] Block 1: the equation's frame writes in as 0.203 lands (0.8 to 1.3 s), so the flying figure never crosses the outlines.
- [D] The branch leaves the top of the severity place and runs above the equation to the list, so it cannot be read as belonging to 1.2 or 0.49. (advisor)
- [D] Not the kit's `Sum`: the equation is drawn here (its places wait as outlines and fill in three blocks). (advisor)
- 23:05 merged polish (FIGS's round5 and words, 6e62f0b) before the lead's message; the lead's message then asked for the same.
- The advisor was consulted once (the cue sheet).
