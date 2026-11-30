# LEARN lane log (B11, docs/briefs/B11-final-site-and-submission.md)

Branch `final-learn`, cut from `final` at f3897c6. Built from the B11 brief, section "LEARN".

## Calls made (the smallest sensible ones)

- The harness kept this lane in its own agent worktree, so `final-learn` lives there, not in `.claude/worktrees/final-learn`. Same branch name, same base.
- R15: one "Under the hood" fold per plate (`Hood` in learn/Plate.tsx). Code names show only there and in each label's hover title. Plain feature names in one map, `FEAT_WORD` in learn/words.ts (Scorecards' old map moved there; "c1" reads "reports here last night").
- R15, fewer and larger figures: the curve plate keeps one chart (the busiest spots called right); forecast error and time-to-fix error went under the hood. The scorecards lost their deviance and fix-time columns (still in the numbers table under the hood). Your issue keeps the big chance and two pairs; "hours to fix a new one" and the changed inputs went under the hood.
- R15, words: "best baseline" stays on the scorecards (it is labelled); the curve's hero says "the best simple rule".
- Your issue's footer now says your report and fix update the model's inputs and the forecast reruns (never "retrains").
- R18: the closing is learn/Closing.tsx, rewritten. The source line is the lead's correction: "India's cleanest city eight years in a row, up to Swachh Survekshan 2024-25." (Swachh Survekshan 2025-26 is out; Navi Mumbai first.)
- Beats: c6-data (a new opening plate, learn/History.tsx: the 180 simulated days pour in as dots, then the four counts from eval.json's history), c6-models (the loop's "what each model looks at"), c6-loop (the loop plate), c6-curve, c6-chief (the replay), c6-cards, c6-question (day 1 against day 90), c6-yours (your issue), c6-close.
- R14 (stretch): learn/Story.tsx, a sequencer over the chapter's own plates. When the chapter's top passes the middle of the screen (and stays 0.7 s) it plays nine beats through `await spot({ id, ms })`: c6-data, c6-models, c6-curve, c6-chief, c6-cards, c6-question, c6-yours, c6-loop, c6-close, 66 s in all (each plate's own motion draws as spot brings it in). A strip above the plates says what it is and plays, pauses or replays it; while it plays a fixed bar shows "Simulated history", progress dots, Pause and Replay. The visitor's own wheel, touch scroll or scroll key pauses it (after its first 1.5 s), so it never fights them. "Do it all for me" lands on chapter 6 and the story plays it to the closing (checked: all nine beats fire in order at 1440x900 and 390x844 with ?capture=1).
- R14, the smallest call: the plates are the story's scenes, so they stay open (spot needs them on screen); what folds "under the hood" is inside each plate (R15's folds), not the plates themselves.
- Seen, not fixed (PACE's or the harness's): in a headless 390x844 screenshot taken during the scorecards beat the screen paints blank, though the plate is there and nothing covers it (elementFromPoint finds its rows; no opacity or visibility on the chain). Worth one look on a real phone during the walk.
- Checks at LAST (22:34 IST): `npm run build` and `npx tsc --noEmit -p api` clean; `node scripts/gate/smoke.mjs http://localhost:4305 --jobs 1` all 22 lines pass; chapter 6's visible text at 1440x900 and 390x844 has no code names (scan for c1, c7, backlog, lights_out, ttf, MAE and the rest), no sideways scroll, no page errors.
- Plate order follows the story: data, loop and models, curve, chief, cards, question; your issue stays at the top beside the headline.
