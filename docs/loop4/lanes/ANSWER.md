# ANSWER (B16): press 6, "The answer"

Lane: scene-builder, branch `worktree-agent-adf2d284d5660dd40`, port 5605. Owns `web/src/components/story/loop/scenes/b5/answers/`. Built from `docs/briefs/B16-loop-round-4.md` (press 6) and `docs/loop4/LANES.md`.

## Round 1 (hand-back 00:12 IST)

Done:
- `cues.ts` first: the cue sheet `SHEET` (21 cues, 37.1 s at rate 1). Times are not typed: a small scheduler lands each cue as soon as KIT's rule allows (landing to landing; read time; the table's first row read, later rows 1.4 s; a travel carries; one thing at a time) plus a 200 ms margin. `paceOf(SHEET)` = []. `scripts/loop/pace.mjs --steps 5.1`: pass, 15 landings, fastest gap 2,600 ms (needs 2,400).
- `table.tsx` (the contract with CREWS): `GEOM`, `ORDER`, `Row` kept; plus `rowTop`, `SCALE`, `rowTexts`, `slotWords`, `cellAt`, `handAt`, `agentScale`, `Slip` (KIT's, placed by its centre), `Head`, `Aside`, `CalledLabel`, `Q`, `QCOLS`, `X_PRIO`, `EM_Y`.
- `index.tsx`: `part` (id `answers`, len from the sheet). The sequence: the two questions land large as the columns, each with a tree mark; tonight's row rises into its slot with two "?" (the table's first row); 0.20 flies from the first tree mark (its path lights), 7.2 h from the second; "Looks real" beside our place and a small tick on our slip (doubt is not null); the third column "Priority" with "expected × severity × open here"; our 0.20 travels in an arc over the hours into the priority and the sum resolves (0.20 × 2 × 1.2 = 0.5); the seven departments, data order, each agent lights and its row writes in whole (place, department · slot, two answers with bars on one scale per column, the sum with its bar); Emergency aside, dim, "Officials only"; the three called rows step forward (band, cream edge, agent lit and larger), the rest step back; "Called up tonight"; Sanitation's agent raises its arm and our slip travels up into its hand.
- End frames: `$OUT4/answer/b5s1-1920-end.png`, `$OUT4/answer/b5s1-1280-end.png`; film `$OUT4/answer/b5s1-1920.mp4` (39.2 s with the hold); sheet `$OUT4/answer/b5s1-1280-sheet.png`; mid frames `at-6700.png`, `at-15200.png`, `at-34200.png`.

Calls (one line each):
- 37.1 s, not 20 s: the pacing rule decides (7 department rows at 1.4 s, our two answers, the priority taught once, called up, the lift). The lead's `pace` or a cut decides if the chapter is over 165 s.
- The priority is taught on our row (the first answer flies into the column), then each department row lands whole with its two answers and its sum; a separate second pass of eight priority rows would add about 12 s.
- Our row has no agent figure: its figure cell holds our report slip (one slip is one report); the seven agents are the seven departments, Emergency the eighth, aside.
- Tree marks sit beside each question (the model that answers it); the priority column has none: it is the chief's arithmetic, not a model's answer.
- Colours: the models' answers in violet bars, the priority bars in cream, ours in amber throughout; called rows get a cream edge and band (amber stays ours).
- Time slots written "18:00–21:00" (one cell), from fig `SUMMIT_GARBAGE_SLOT` with the hours swapped.
- "expected × severity × open here" (beat 5's `header`) also names the priority on press 6.
- The badge's tick rides on our slip (not KIT's `ticked`, which means fixed on presses 7 and 8).

Open:
- No word requests. No kit requests.
