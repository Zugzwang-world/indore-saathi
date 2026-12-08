# CITY lane (B12, round 1): chapter 5, the government's side

Built from docs/briefs/B12-stage-round-1.md, section CITY.

## Calls

- The harness keeps this agent in its own worktree (`.claude/worktrees/agent-a3d216564c20732e0`, branch
  `worktree-agent-a3d216564c20732e0`) and refuses git in `.claude/worktrees/stage-city`. The work is done there, on a
  branch reset to `4b40515` (the brief) with `stage` merged in. If moving `refs/heads/stage-city` is allowed, it is
  moved to each commit so merging `stage-city` takes it; else merge `worktree-agent-a3d216564c20732e0`.
