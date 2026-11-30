# PACE lane log (B11)

Built from docs/briefs/B11-final-site-and-submission.md ("The contract: spot()", "PACE"). Branch `final-pace`, cut from `final` at f3897c6.

- Worktree: the harness keeps this agent in its own worktree, so `final-pace` was cut there instead of in `.claude/worktrees/final-pace`. Same branch name, same base.
- spot() overlay is a few plain DOM nodes the module owns (no provider, no portal): a dim layer clipped to the element's chapter (`.s-ch`) with a lit hole, and one caption (`.spot-cap`). The caption moves to the top when the element sits low on the screen. A new spot() ends the one before it.
- Several matches for one data-beat: the last visible one wins (the newest chat bubble). While the phone's chat sheet is open, only elements inside it are lit; others are caption only.
- Phone (<= 760 px): ring and caption only, no dim, no lift. Reduced motion: no smooth scroll, no lift.
- beats.json: every id in the brief, lines <= 70 chars, no numbers. c3-understood is the founder's line word for word.
- FLOOR: StoryPage's runs call beats through one helper that prefers `[data-beat=id]` and falls back to a selector that exists today (`#ch-3 .cz-phone`, `.cz-map-chip`, `.cz-mapbox`, `.cz-status`; `#ch-4 .cz-notes`, `.cz-feed`, `.cz-conv`; `#ch-5 .cg`). Chapter 5's beats follow the flow's ticks (route, propose, approve, ack, reject, verify, fixed) one at a time; the flow may run ahead, the run waits for the last beat. Chapter 6: `c6-yours` after the forecast, and "Do it all for me" ends on `c6-close`.
