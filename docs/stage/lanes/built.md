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
- Chips sit at the AI stops; Saathi's spoken voice (Eleven v4 Turbo) hangs under "Heard" (the lead's fix below). The chip shows the short name ("Sonnet 5.5"); the stop's line names it in full with its effort and "through fal" where it applies.
- Model names: `/api/health` `models` first; when it does not answer, `chips.json` `fallback` (production on 8 Dec 2026: Scribe v2 and Eleven v4 Turbo through fal, Sonnet 5.5). "Through fal" is inferred from `stt === scribe_v2` (one switch in `web/server/eleven.ts` sets both); health has no `via` field.
- C7: the measured times are only under the hood, with "27 Nov 2026, ElevenLabs direct", and only while numbers.json's `BENCH_DATE` is 27 Nov 2026. The legacy `journey/steps.ts` `MEASURED` got the same rule and label.
- The sorter's result (27 of 28, 27 Nov 2026) counts up at the "Understood" stop.
- Logo slots: a monogram in a 34 px square at 18 px (so nothing reads under 18 px); `data-logo` carries the file name for round 2.
- "Under the hood" is a fold inside frame 8 whose body opens as an overlay above the foot, so the frame never scrolls.
- Frame 9: Frame needs a title; the closing's statement is the picture, so the Frame's own heading is visually hidden for `#lf-closing` only (still read by screen readers). The statement builds line by line on each arrival (CSS animations, which the Frame counts as its build). `data-beat="c6-close"` and `id="ln-close"` kept for StoryPage's runner.
- `StackPlate` and `ClosingPlate` stay as they were for any caller left; LEARN renders `BuiltFrame` and `ClosingFrame` instead.
- Local smoke: `vite` dev on a symlinked `node_modules` 403s the 3D's draco files (`/@fs` outside the worktree); the smoke runs on `vite preview` of the build instead, and passes.

## Checked (local, fixtures, with LearnPanel wired to the two frames in the working tree only, never committed)

- 1920x1080, 1440x900, 1280x720: frame 8 and the closing fit the screen, no scroll inside either, no sideways scroll; no text under 18 px outside "Under the hood" (the phone's list aside).
- Auto-run: twelve stops in about 21 s; the last stop draws the violet return to the chief.
- `framesNext()` by hand: a press during a hop finishes it, a press after steps one stop, and after his first press the frame no longer moves by itself.
- `playFrames()`: frame 8's step only goes forward (0 to 11 in about 21 s), then the closing; done in 31 s.
- Reduced motion: no motion, no auto-run; the frame steps by key.
- `/api/health` is not served by plain Vite, so the fixtures show chips.json's fallback names and the hood says so.

## The lead's fixes (docs/stage/fixes/built.md, 14:20)

1. Done: "Eleven v4 Turbo" is off "Placed". None of the twelve stops is the spoken reply, so Saathi's voice hangs under "Heard" on a short dashed stem (the voice that answers), and "Heard"'s line reads "ElevenLabs Scribe v2 hears you, Eleven v4 Turbo speaks Saathi's answer, both through fal." "Placed" is plain code with no model line. The stop lines that would sit over the voice chip (Heard, The forecast) start right of it; the return line to the chief is one line.
2. Done: the closing is one screen at 1280x720, 1440x900 and 1920x1080, centred in its frame (its body keeps the frame's full-height row now that the heading is out of the flow); the three links stay the smallest type on it.
3. Done (14:32, d07fb62): everything in frame 8 is 18 px or more at 1440x900, the hood's body and its model ids included (they counted even while the fold was closed). The "Eleven v4 Turbo" chip left "Placed" in 16749c0; a walk on a build before that commit still shows it there.

## For the lead at merge

- LearnPanel (LEARN's) must render `<BuiltFrame />` and `<ClosingFrame room={room} />` from `./learn/tech` in place of `StackPlate` and `ClosingPlate`. Rendering both would show the old plate too and duplicate `id="ln-close"`.
- Once nothing imports them, `learn/Stack.tsx`'s `StackPlate`, `learn/Closing.tsx`'s `ClosingPlate` and `learn/journey/Journey.tsx` with `journey.css` can go (frame 8 still uses `journey/steps.ts`, `Stack.tsx`'s `WRITER` and `Closing.tsx`'s `CLEAN_SOURCE`).
