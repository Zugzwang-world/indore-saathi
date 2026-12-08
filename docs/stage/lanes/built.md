# B12 BUILT lane: frames 8 and 9 of chapter 6

Built from brief B12 (`docs/briefs/B12-stage-round-1.md`, "BUILT: how it is built, and the closing"). Opus 5.5 xhigh.

## Where

- Branch `worktree-agent-ac2a74210cc93ef69` (the harness's own worktree, `.claude/worktrees/agent-ac2a74210cc93ef69`), cut from `stage`. The lead's `stage-built` worktree was refused to this agent by the harness (worktree isolation), so it stays unused.
- Files: `web/src/components/story/learn/tech/` (index.tsx, Path.tsx, models.ts, chips.json, tech.css), `learn/Stack.tsx` (exports `WRITER`), `learn/journey/steps.ts` (names fixed).

## Contract

- 14:04 `contract:` commit: `learn/tech/index.tsx` exports `BuiltFrame()` and `ClosingFrame({ room? })`. `room` is optional (only the live map's link uses it; default `demo`), so `<ClosingFrame />` works as the contract says.

## Calls

- Frame 8 uses the Frame's steps as the stops (`steps={12}`): the frame's step is the stop the dot is on. Left alone it moves on by itself through `framesNext()` (about 1.7 s a stop, about 20 s in all); any step it did not ask for (his key, his back key, "Do it for me") hands it to him and it stops moving by itself. The last stop waits for his key.
- The path is two rows joined by a turn on the right (a single path, read left to right, then back), so twelve stops fit 1280 to 1920 wide with their names at 20 px. Positions are computed in CSS pixels from the measured box, so type keeps its size.
- A phone (width under 700 px or a box under 300 px tall) gets the stops as a list with every line shown (C12: loads, no sideways scroll; polish waits).
- Chips sit at the AI stops and at "Placed" for Saathi's spoken voice (Eleven v4 Turbo), which runs there alongside the code step. The chip shows the short name ("Sonnet 5.5"); the stop's line names it in full with its effort and "through fal" where it applies.
- Model names: `/api/health` `models` first; when it does not answer, `chips.json` `fallback` (production on 8 Dec 2026: Scribe v2 and Eleven v4 Turbo through fal, Sonnet 5.5). "Through fal" is inferred from `stt === scribe_v2` (one switch in `web/server/eleven.ts` sets both); health has no `via` field.
- C7: the measured times are only under the hood, with "27 Nov 2026, ElevenLabs direct", and only while numbers.json's `BENCH_DATE` is 27 Nov 2026. The legacy `journey/steps.ts` `MEASURED` got the same rule and label.
- The sorter's result (27 of 28, 27 Nov 2026) counts up at the "Understood" stop.
- Logo slots: a monogram in a 34 px square at 18 px (so nothing reads under 18 px); `data-logo` carries the file name for round 2.
- "Under the hood" is a fold inside frame 8 whose body opens as an overlay above the foot, so the frame never scrolls.
- Frame 9: Frame needs a title; the closing's statement is the picture, so the Frame's own heading is visually hidden for `#lf-closing` only (still read by screen readers). The statement builds line by line on each arrival (CSS animations, which the Frame counts as its build). `data-beat="c6-close"` and `id="ln-close"` kept for StoryPage's runner.
- `StackPlate` and `ClosingPlate` stay as they were for any caller left; LEARN renders `BuiltFrame` and `ClosingFrame` instead.
- Local smoke: `vite` dev on a symlinked `node_modules` 403s the 3D's draco files (`/@fs` outside the worktree); the smoke runs on `vite preview` of the build instead, and passes.
