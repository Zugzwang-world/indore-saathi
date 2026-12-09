# CAST (B13): the lane's log

Lane CAST of B13, "the loop" (brief: docs/briefs/B13-the-loop.md). Owns `web/src/components/story/loop/cast/` and this file.

## Calls

- 18:24 The harness runs this lane in its own worktree (`.claude/worktrees/agent-a7512feb1a8d19188`, branch `worktree-agent-a7512feb1a8d19188`), not in `loop-cast`: the branch was moved to `loop-cast`'s tip (no commits of its own were lost), the lane guard copied in, `web/node_modules` linked. The lead confirmed this at 18:30.
- 18:26 One geometry, several paints: every piece is drawn once with roles (cloth, skin, stone, wood, ...) in `cast/draw.tsx`, and a Paint (`cast/paint.tsx`) turns roles into fills and strokes. The trial's three directions are the same drawing with three paints, so the comparison is fair, and the chosen style is one object.
- 18:27 The trial's chip carries the sample report's own words (`web/content/story/cases.json`, first line, Hinglish), cut to three lines, with the Sanitation agent's icon from `agents.json` as its tag.
- 18:28 Block print's ochre is `C.accent` at 42 percent over the dusk ground (a dull ochre), so no new colour enters.
- 18:29 The cast reads `agents.json` for the agents' icons (import, read only): one source for the icons.
- 18:30 Filming before the dev page: `out/loop/cast/film.mjs` (not committed) renders the components to static SVG through Vite's SSR loader and screenshots them with `scripts/reel/paths.mjs`'s `launch()`. React comes through node's require (Vite's SSR loader cannot evaluate React's CommonJS entry as a module).
- 18:31 Cut paper's pallu and drape lifted to `C.haze` (the saree's fall reads against the violet body); the citizen enlarged to 1.45.
- 18:32 The dev page's `?trial` shows each direction at 4:3 (viewBox 0 0 1200 900): the block print's scalloped frame is drawn for 16:9, so its sides fall outside there. The 16:9 images under `out/loop/cast/` are the ones to judge.

## Hand-backs

### 1. The style trial (18:33)

- `out/loop/cast/trial-full.png` (each direction at 1280x720, side by side), `out/loop/cast/trial-quarter.png` (each at 320x180), and each alone: `trial-1.png`, `trial-2.png`, `trial-3.png`.
- On the dev page: `?trial`.
