# Gate L: the loop (B13)

Walked by hand as the presenter would, live, in a fresh room, on the frozen build's **fixed deployment URL** (never the branch alias; protected previews run under `vercel env run` from the main checkout). Sizes: 1440x900, 1920x1080, 1280x720. Path: the bins by "Do it for me" in chapter 3, then chapter 6 with the keys.

**L1, L2, L4, L5, L8 and L9 decide production.** L3, L6 and L7 are reported in `REPORT.md`, the worst first. A failing line gets one fix of at most 10 minutes; else that beat shows its still, and `REPORT.md` says so first.

| Line | Pass when |
| --- | --- |
| **L1 The arrival** | Chapter 6 opens on the loop, large. Nothing moves but the ring's light. No frame of B12's chapter 6 is left anywhere in the story. The rail shows six chapters. |
| **L2 Stepping** | Each press plays one beat and holds its poster. A press during a beat lands on its poster. ← shows the last poster. PageDown and PageUp do the same. The keys leave the chapter at both ends as before. |
| L3 Each beat | At 1440x900, 1920x1080 and 1280x720: everything inside the frame; nothing under 18 px; the figure lands at least 2 seconds before the end; the poster reads alone. |
| **L4 True** | Every number on the six posters and the future page equals the files (`scripts/loop/check.mjs`, or by hand against the brief's appendix B). The tree's questions equal the bundle's first tree. With his own report, the amber tokens and the chance equal the live forecast's update. |
| **L5 Honest** | "Simulated" shows on the dial and from beat 3 on; "Simulated replay" by the time to fix; "Sample report" when the thread is a sample; "Trained once" in beat 4; Rang Panchami's date in beat 6. Nowhere: "retrains", "accurate", "trained on citizens' data", MAE, a percentage gain, or that Indore is the cleanest city today. |
| L6 The stranger test | Second pass: six of six. |
| L7 The timed run | The six beats, with a press at each poster, take at most 95 seconds. The future page has built within 8 seconds. No frame over 50 ms at 1920x1080. |
| **L8 Everything else** | Chapters 1 to 5 are as they were: the smoke passes, and gate S's S1 to S5 and S7 still pass on fixtures. `/how` and `/memory?view=model` open. "Do it all for me" reaches the future page. No sideways scroll at 1920x1080, 1440x900, 1280x720 and 390x844. The phone shows the posters' list. Reduced motion shows posters. Nothing makes a sound. |
| **L9 Left alone** | `git diff main --stat` shows nothing under `web/server/`, `web/api/`, `web/shared/`, `contract/`, `model/`, `web/content/model/`, `web/content/numbers.json`, `web/content/agents.json`. |

Then: tag `loop1-rc`; nothing merges after. One reviewer's read of the whole diff at max effort alongside the walks. Production: `gitleaks` on `loop`; merge into main as a merge commit; push; the smoke on production and one live walk of L1, L2 and L5 at 1440x900. Passes: tag `loop1`. Fails: `git revert -m 1`, push, confirm production serves `stage1` again; the founder gets the fixed preview URL.
