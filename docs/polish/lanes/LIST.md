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
- Round 3 (the lead's list of 23:44, from the round 1 reads):
  1. [D, the lead] Block 3 lands the same sum before the report, quieter, under the equation: "before the report: 0.180 × 2 × 1.0 = 0.36" (every figure round5.bins's: before, severity, open_before, p_before; "before the report" is note_before's own words without its figure). 0.180 and 1.0, the parts the report changed, are amber; the 2 is plain. This undoes the brief's [D] "the separate before-sum line goes" at the lead's call: both number readers multiplied 0.180 × 2 × 1.2.
  2. The margin's faint 69 is gone (readers took it for Rajwada's label); the trail line stays, with no number. Block 4's note is `note_rank` whole: "(up 24 places, rank 69 → 45)", the screen's one legend.
  3. `check.mjs --words`: 4.7 lands 7, 4.8 0 (15 in rows), 4.9 9, 4.10 9 (85 in rows), one legend; `pace.mjs` passes 4.7 to 4.10; `check.mjs` no strays. The before line is two SVG texts on one baseline (the words, then the sum), so the sum's figures are not read as a second legend.
  4. Block 1's seam with TREE's round 2 (ANSWER_AT 1019.5, 726, 132), checked in the browser at 1920x1080: the tree's last frame and the list's first draw 0.203 at the same box (x 1009.8, y 729.8, 349.5 x 179 px, 132 px, #FFB547).
- End frames, round 3: `$OUT5/list/r3/b4s{7,8,9,10}-{1920,1280}-end.png`.

- Round 4 (the press read of 23:59, 1280 frame sheets):
  1. b4s9 → b4s10: the chief's list (its header, its rows, the fold) comes in over 400 ms, eased in and out, with a 16-unit rise, from 5.6 s; the climb starts at 6.1 s. (The kit's write() eases out hard, which read as a pop.)
  2. b4s6 → b4s7: the tree screen's last frame is drawn under the list's first 300 ms and fades out as 0.203 leaves its panel: the seam is one motion. It is TREE's own Scene (`part` from `./one`, at its len and last block, with its own uid), read only, nothing of TREE's edited.
  3. No flight crosses text. Block 1: 0.203 lands at 1.1 s, and only then the frame (outlines, × × =, the four names) writes in, 1.1 to 1.4 s. Block 2: Sanitation's 2 travels back along the branch's own path (up the spine, along the top, down into the severity place), growing to the equation's size. Block 3: the slip now sits above the open-here place, under the branch line, and 1.2 drops straight down into its place; the before line moved up 40 units.
  4. Blocks now end at 1.5, 3.8, 5.6 and 8.3 s. `pace.mjs`: 4.7 1.50 s (tail 100), 4.8 2.30 s (tail 200), 4.9 1.80 s (tail 200), 4.10 2.70 s (tail 200), all pass. `check.mjs --words`: 4.7 lands 7, 4.8 0 (15 in rows), 4.9 9, 4.10 9 (85 in rows), one legend. `check.mjs`: no strays, errors [].
- End frames, round 4: `$OUT5/list/r4/b4s{7,8,9,10}-{1920,1280}-end.png`; dense sheets `$OUT5/list/r4/b4s{7,8,9,10}-1280-sheet-dense.png`, every frame looked at.

## Open
- Nothing asked of FIGS now (`note_up` is no longer needed: block 4 uses `note_rank` whole).
- For the lead: the seam's fade imports TREE's `part` from `./one` (read only). If the composer should own cross-fades instead, drop the echo (one `<g>` in Scene) and fade the tree in `b4/index.tsx`.

## Calls
- [D] C114's second, smaller line does not fit the list: nine rows and the fold need rows of about 42 units, two lines need about 64. A centre row reads "Brilliant Convention Centre · food court" on one line, the part quiet (ours: amber). The rows come from `round4.bins.climb.moves` ("BCC Food Court"); the centre name and part come from loop.json `place_names` by the place's own words. (advisor: confirmed the budget)
- [D] `sev_head` ("Severity, by department") is not drawn: the branch from the word "severity" names the list, and block 2 already lands more than 14 words, which the [F] content forces (eight departments with weights). Logged, not trimmed.
- [C→D] The note, round 3: the before sum in block 3 and "(up 24 places, rank 69 → 45)" in block 4 (the lead, 23:44). Round 2 had cut it to "(0.36 before the report: up 24 places)" (the lead, 23:40). Round 1: [D] the note in two lines: "(0.36 before the report" stays where block 3 put it; its ")" turns to ":" and "up 24 places, rank 69 → 45)" writes in under it (one line would run into the severity list). Filled from `round5.note`, falling back to `round5.bins`. (advisor)
- [D] Weight bars (filled to the weight, out of the highest; 28 units tall since round 2) beside each department's weight: the order of severity as a picture. No new figure: they draw `weight_n`.
- [D] 1.2 is amber like 0.203 (the two figures the report changed); 2 is cream.
- [D] Block 1: the equation's frame writes in after 0.203 lands (1.1 to 1.4 s since round 4), so the flying figure crosses no outline or name.
- [D] Round 4: the tree's fade is drawn here from TREE's own exported part, not a copy of its drawing, so the two screens cannot drift apart.
- [D] Round 4: the 2 travels along the branch line rather than on an arc: the branch is the picture of where the 2 comes from, and the path crosses no words.
- [D] The branch leaves the top of the severity place and runs above the equation to the list, so it cannot be read as belonging to 1.2 or 0.49. (advisor)
- [D] Not the kit's `Sum`: the equation is drawn here (its places wait as outlines and fill in three blocks). (advisor)
- 23:05 merged polish (FIGS's round5 and words, 6e62f0b) before the lead's message; the lead's message then asked for the same.
- The advisor was consulted once (the cue sheet).
