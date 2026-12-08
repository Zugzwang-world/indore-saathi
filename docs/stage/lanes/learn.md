# B12 LEARN: chapter 6 as frames

Built from `docs/briefs/B12-stage-round-1.md` (LEARN). Branch `stage-learn-agent`.

## What is on the branch

- `learn/Frame.tsx`: `Frame`, `useFrame`, `CountUp`, `playFrames` (the contract), plus `useBuild`, `framesNext`,
  `framesPrev`, `stopFrames`. `learn/frames.css` holds every frame's look.
- Frames 1 to 7 (`F1Yours` to `F7Question`), drawn in SVG and CSS from the model's files and the live forecast; BUILT's
  `BuiltFrame` and `ClosingFrame` last; one "Under the hood" fold at the chapter's end (the old plates whole: features,
  error measures, the numbers tables, the scorecards' playbooks, the two full answers).
- R19: the StoryBar is gone (it was mounted only from `LearnPanel.tsx`). `learn/Story.tsx` is imported by nothing now;
  the lead may delete it at the freeze.

## Calls made

- **Branch name.** The harness keeps this agent in its own worktree (`agent-af62bd9e27ef2b244`) and refuses git in
  `.claude/worktrees/stage-learn`, so the work is on `stage-learn-agent` (cut from `4b40515`, as the other lanes' agent
  branches were).
- **Frame 1 with no report.** The sample is the live forecast's own numbers: `update` when the room has his report; on
  fixtures `learned` (no rank shown, since it holds none); else tonight's top slot (`base_p_any` to `p_any`, rank 1).
  Always labelled "Sample". No number is invented. The sample's decision is the first risk card away from BCC and Vijay
  Nagar (R22), never the event plan.
- **The ring's "chief ranks" bars** are the live forecast's slots in his area (else the Old City), never event nights,
  BCC or Vijay Nagar (R22). With fewer than two, the eight agents' day-90 hit shares stand in.
- **The ring's "nine fields"** show his first report with params; with none, a sample report labelled "A sample report".
- **Frame extras.** `Frame` takes two optional props beyond the contract: `auto` (ms; the ring steps on by itself, about
  20 s round) and `className`; `useFrame()` also returns `build`. `CountUp` takes optional `delay` and `at` (the step it
  runs on). Every frame carries `data-beat="c6-<id>"`, so the story runner's `c6-yours` beat lands on frame 1.
- **Keys.** `LearnPanel` registers `useStageKeys(6, ...)`: next finishes a running build (every CSS or Web Animations
  animation in the frame and every `useBuild`), else steps, else scrolls to the next frame; the last frame returns false.
  A key press stops a `playFrames()` run. An interim listener of the lane's own was removed once STAGE's root landed.
- **One press, one visible action (the lead's walk, 14:30).** A press finishes the running build only when more than
  450 ms of it is left (so the jump shows); in its last 450 ms the build ends at once and the same press steps on. A
  press while the page is still scrolling to a frame lands on that frame at once with its build at the end, instead of
  being spent on the frame before. Checked at a 260 ms and a 900 ms cadence through frames 1 to 4 on fixtures.
- **Frame 6's split line** is worded from eval.json's replay: placing crews ahead gives most of the gain from day 1 (a
  dashed mark on the chief's bar at day 1's hours), the learning adds the rest; the amber box marks the chief's lead
  (first come's hours minus the chief's, day 90).
- **Frame 6's large number** is the chief's own hours (violet), with first come's hours as its comparison under it
  (the lead, 14:27); both read from eval.json's replay.
- **No model names in frames 1 to 7 or the fold.** The stored answers' writer line now says "AI, once, from the model's
  numbers" instead of the model's name.
- **Frame 5** draws each agent to its own scale (said on the frame), so the small agents read.

## For the lead

- **Smoke on a dev server fails on chapter 2's 3D** in a lane worktree: `web/node_modules` is a symlink to the main
  checkout, so Vite's dev server refuses the draco decoder (403). Not a code fault: the smoke passes on `vite preview`.
- **BUILT's frame 8** shows text at 13.8 to 15 px at 1440x900 (its details list: "Speech to text", "scribe_v2", the
  "Measured on" line). That is BUILT's to raise or fold.
