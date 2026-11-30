# PACE lane log (B11)

Built from docs/briefs/B11-final-site-and-submission.md ("The contract: spot()", "PACE"). Branch `final-pace`, cut from `final` at f3897c6.

- Worktree: the harness keeps this agent in its own worktree, so `final-pace` was cut there instead of in `.claude/worktrees/final-pace`. Same branch name, same base.
- spot() overlay is a few plain DOM nodes the module owns (no provider, no portal): a dim layer clipped to the element's chapter (`.s-ch`) with a lit hole, and one caption (`.spot-cap`). The caption moves to the top when the element sits low on the screen. A new spot() ends the one before it.
- Several matches for one data-beat: the last visible one wins (the newest chat bubble). While the phone's chat sheet is open, only elements inside it are lit; others are caption only.
- Phone (<= 760 px): ring and caption only, no dim, no lift. Reduced motion: no smooth scroll, no lift.
- beats.json: every id in the brief, lines <= 70 chars, no numbers. c3-understood is the founder's line word for word.
- FLOOR: StoryPage's runs call beats through one helper that prefers `[data-beat=id]` and falls back to a selector that exists today (`#ch-3 .cz-phone`, `.cz-map-chip`, `.cz-mapbox`, `.cz-status`; `#ch-4 .cz-notes`, `.cz-feed`, `.cz-conv`; `#ch-5 .cg`). Chapter 5's beats follow the flow's ticks (route, propose, approve, ack, reject, verify, fixed) one at a time; the flow may run ahead, the run waits for the last beat. Chapter 6: `c6-yours` after the forecast, and "Do it all for me" ends on `c6-close`.
- LAST (on `final` at 65e1e4d, with every lane's data-beats merged): a hook's clear() now ends only its own spot (the journey's loop can no longer wipe a run's caption); a spot preempted while scrolling still resolves after its ms; a card hidden inside its own scrolling box (a chat card under the phone's header) scrolls that box only, not the page; a part taller than 80 percent of the screen (the closing) gets the caption alone, no ring or dim, so the closing statement stays bright.
- Checked on fixtures (`?mock=1&capture=1`): "Do it all for me" reaches the end of chapter 6 with every chapter done at 1440x900 and 390x844, 21 beats, every beat on its own element, no page errors, no sideways scroll; by hand, chapter 3 (typed report) and chapter 5 (Sanitation flow tapped) get their beats. Full pace takes about 85 s for chapters 3 to 6.
- Not done: chapter 4 by hand covers only opening the conversation (the merge and the dark lane have no by-hand control StoryPage sees); chapter 6's own beats are LEARN's and BUILT's.
