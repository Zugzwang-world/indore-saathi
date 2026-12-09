# B13 lane ENGINE: the stage, the dial, the keys

Branch `loop-engine-wt` (not `loop-engine`: the harness isolated this lane in its own worktree, `.claude/worktrees/agent-a042bf062dd59ada5`, and refuses git in the `loop-engine` worktree; `loop-engine-wt` was cut from `loop-engine` at e2c55f8). Dev page on port 5301.

## Calls

- 18:25 Worked on branch `loop-engine-wt` in the harness's own worktree; told the lead by message. The `loop-engine` worktree is untouched.
- 18:27 The dev page has its own Vite config (`loop/dev/vite.config.ts`, root = that folder) with its dep cache in `<worktree>/out/loop/vite-cache`, because `web/node_modules` is shared by every worktree and two lanes writing one `.vite` cache would collide.
- 18:28 The stage's state lives at module level (`engine/store.ts`), as B12's `learn/Frame.tsx` did, so the keys, StoryPage's run, the dial and the dev page step one stage.
- 18:30 Capture adds `window.__seek(ms)` (a beat's own ms, exact at any rate) besides the reference's `__start` and `__tick`, and `window.__loop` (next, prev, go, snap) so the capture can film the chapter. `__scene` also carries `rate` and `keys`.
- 18:31 A missing `{{KEY}}` in a beat's title or line leaves the figure out rather than throw (FIGS's keys were not in yet).
- 18:33 `engine/stage.tsx` keeps the contract's exports; the state is in `engine/store.ts`, the drawing in `engine/drawing.tsx`, the chrome in `LoopPanel.tsx`, so nothing imports in a circle. `LoopStage` takes an optional `head` (the chapter's number, title, line, actions, note) besides the contract's props.
- 18:34 The dial's names are HTML at a fixed px size round an SVG ring, so they stay 18 px or more at every stage size while the ring scales. Docked, the column is 28% of the stage (330 to 520 px); the ring fills what the names leave.
- 18:35 Beat 6: the dial sits large at `DIAL6` (kit.ts: centre 600, 420; 300 units across; ring radius 105) over the beat's drawing and draws only its ring, stops and names (`hollow`): everything inside the ring is S4's (the chief, the day count, reports streaming round). The names need about x 250 to 950, y 170 to 690 kept clear of other words.
- 18:36 "222 of 560" sits at the dial's centre once beat 6 has been shown and he is on another screen (it is S4's meter in beat 6 itself; the future page hides the dial). A stop passed keeps its figure when he steps back (`far`, the furthest screen shown).
- 18:36 The dial's figures and their few words are in `Dial.tsx` as `{{KEY}}` templates (`SIGNALS_N`, `MODEL_HISTORY_DAYS`, `MODELS_N`, `REPLAY_DAY90_CHIEF_TTF_H`, `MODEL_DAY90_HITS_N/M`): a contract ask for FIGS to move them into `loop.json` (`labels.dial`).
- 18:37 The arrival's head has a "Start" button (loop.json `labels.start`) beside "Do it for me": the mouse's way into beat 1.
- 18:38 Chapter 6's section is one screen (`.story .s-ch-6 { height: 100svh }`); under 700 px it grows to the posters' list.
- 18:39 "Start over" also puts the loop back on the arrival (`resetLoop()` in StoryPage's forgetProgress). "Do it all for me" ends with chapter 6 in view (the closing frame it scrolled to is gone).
- 18:41 Chapter 6's number, side and buttons are 18 px on the stage (story.css's shared `.s-num` is 16 px at 1280).
- 18:42 The hand-off (stretch, landed early): when a beat follows the one before it (1 to 5; never with reduced motion, never on ←), the last poster stays over the next beat's first frame and fades in 300 ms; if both beats export anchors (`handOut` on the last, `handIn` on the next) the poster also moves and scales so the one meets the other. Beat 5 to 6 is a plain fade: the stage's layout changes there.
- 18:43 The dial's centre is CAST's `Chief` and eight `AgentNode`s (lit), not icons of its own: one cast.
