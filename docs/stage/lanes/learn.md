# B12 LEARN: chapter 6 as frames

Built from `docs/briefs/B12-stage-round-1.md` (LEARN). Branch `stage-learn-agent`.

## Calls made

- **Branch name.** The harness keeps this agent in its own worktree (`agent-af62bd9e27ef2b244`) and refuses git in
  `.claude/worktrees/stage-learn`, so the work is on `stage-learn-agent` (cut from `4b40515`, as `stage-room-agent` and
  `stage-sees-agent` were). The lead merges `stage-learn-agent`.
- **R19.** The StoryBar was mounted only from `LearnPanel.tsx`; it is gone from there. `learn/Story.tsx` stays on disk,
  imported by nothing (the lead may delete it at the freeze).
- **`mine`.** `StoryPage.tsx` (STAGE) does not pass it yet: lines 847 to 849, `<LearnPanel ... onApproved={onApproved} />`,
  need `mine={...}` (the story state's `mine`). Without it frame 1 and the ring's "nine fields" fall back to samples,
  labelled as samples.
- **Frame 1 with no report.** The sample is the live forecast's own numbers: `update` when the room has his report;
  on fixtures `learned` (no rank shown, since it holds none); else tonight's top slot (`base_p_any` to `p_any`, rank 1).
  Always labelled "Sample". No number is invented.
- **Frame extras.** `Frame` takes two optional props beyond the contract: `auto` (ms; the ring steps on by itself) and
  `className`. `useFrame()` also returns `build` (a counter that changes each time the frame is built again).
  `Frame.tsx` also exports `useBuild(ms, { delay, at, ease })` (a frame-driven 0-to-1 progress every chart draws from),
  `framesNext`, `framesPrev` and `stopFrames`. `CountUp` takes optional `delay` and `at`.
- **Keys.** `LearnPanel` registers `useStageKeys(6, { next: framesNext, prev: framesPrev })`. Next finishes a running
  build (every CSS or Web Animations animation in the frame, and every `useBuild`), else steps, else scrolls to the next
  frame; on the last frame it returns false and the page moves on. A key press stops a `playFrames()` run.
- **Ring's sample report.** With no report of his with params, "Each report, nine fields" shows a sample report
  (garbage, Rajwada), labelled "A sample report".
- **Smoke on a dev server fails on chapter 2's 3D**: `web/node_modules` is a symlink to the main checkout, so Vite's dev
  server refuses the draco decoder (403, outside the allow list). Not a code fault: the smoke passes on `vite preview`
  of the same build (port 5743; 5187 to 5197 were taken by other lanes).
