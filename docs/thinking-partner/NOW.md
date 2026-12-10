# NOW

<!-- Rewritten by the Coordinator after every merge and at the end of every session, then pushed. The thinking partner reads this first. -->

Updated: 11 Dec 2026, about 03:11 IST. **Finals mode, B16 (the loop, round 4) done: round 4 is live.**
- On 14 Dec the founder presents in person: **5 minutes of demo, then 2 minutes of questions** (DECISIONS 248).
- The site is his stage: he speaks, the site shows.
- Until 13 Dec only flow, look, words, infographics and the presentation change.

## Where it stands

- **Live:** https://indore-saathi.vercel.app serves round 4 since 11 Dec 03:02 IST (main `282b34a`, tag `loop4-live`).
  - Main `282b34a` merged `loop4` at the frozen build `loop4-rc` (`8428bf5`); the commits after the merge are docs only.
  - Fallback: tag `loop3` (round 3): `git revert -m 1 282b34a`, then push.
- **B16:** brief `docs/briefs/B16-loop-round-4.md`, log `docs/loop4/LOG.md`, DECISIONS 278 to 300.
  - One unattended run, 23:43 (10 Dec) to 03:43 IST: the lead and eight lanes (KIT, FIGS, TREE, ANSWER, CREWS, CLOSE, RESULT, EDGE), every agent on Opus 5.5 xhigh, the reviewer's last read at max.
  - It answers the founder's notes R72 to R82: gauges on the tree screen; the chief's list reorders as an animation; every number is born on screen from what made it; the 17-models table goes for "the answer"; crews by priority, then the cover; the loop closes on screen; sentences off; a bold numeric result with the cost per query and its sum, then 2036; slower and readable.
  - **The presses.** 11 presses from the arrival to the closing page: the summit's three reports, the bins report's signals, its history, one tree with gauges, the climb on the chief's list, the answer (eight rows: reports tonight and hours to fix, then a priority), the crews, the loop closed with the history curve, the result (2.6 s, 222 against 174, 4.41 h → 4.01 h, ₹1.22 per query and its month), 2036, the closing page. 163.9 s at rate 1, under the 165 s cap.
  - **The pace.** Every step meets the pacing rule as written (900 ms + 300 ms a word, rows of a table 1.4 s, travel at least 0.9 s, the last landing 2 s before the end), read by `node scripts/loop/pace.mjs`; the rule alone gave about 260 s, so each lane got a budget and met it by cutting words and landing things together (DECISIONS 279). At 140 s: pace 1.171, and 10 of the 11 steps would then show something before it can be read; fitting 140 s means cutting what shows.
  - **Numbers.** Every figure comes from `web/content/story/loop.figs.json` (`uv run scripts/loop/figs.py`); the words are in `web/content/story/loop.json`; every sum on screen multiplies out (`node scripts/loop/check.mjs --words`).
- **Gate Q** (folded into DEMO.md above gate N): passed on `loop4-rc`: 1440x900 147 of 147, 390x844 14 of 14, 1280x720 147 of 147 on a rerun, 1920x1080 146 of 147 on a rerun; every fail was a timing read under the machine's load, the same on live round 3 (DECISIONS 298). The reviewer at max: SHIP. On production, the smoke and the walk at 1440x900 (147 of 147) passed.
- **Reads** (fresh Opus agents shown only images: a stranger at 1920, the back row at 640x360, a number check with a 1 s contact sheet): the strangers pass on all seven rebuilt presses (4 to 10) on the final frames; the back row read every word; the number checks traced every sum, leaving only stated origins (DECISIONS 288, 293).
- **The pack** for the founder: ~/Desktop/indore-saathi-loop-4/, copied in out/loop-4/pack/: REPORT.md, `frames/` (end frames at 1920x1080 in press order), `before-after/` (round 3's frames beside the new ones), LINKS.txt, `safari/` (press 8 in Safari's engine and in Chrome's), and the chapter's film (`loop.mp4`, 200 s with each end frame held 2 s).
- **Spend:** no Anthropic call on the preview (every walk on fixtures), no voice, no fal.
- **The README, the deck, the video and his script still describe round 1's chapter 6.**

## Next

- The founder's look at the pack: REPORT.md lists the calls he may want to overrule.
- His script: chapter 6 is now 11 presses, about 163.9 s.
- **Press 8 in Safari** (DECISIONS 299): present chapter 6 in Chrome until the fix lands (the two SVG night rects from before `47b0cc3`, then 6.1's frame budget read again). And one quiet-machine reading of the frame budget (DECISIONS 297).
- From B13 and earlier, still open:
  - A rail jump from chapter 3 to 6 passes chapter 5, which opens the chief's brief, a paid call.
  - Chapter 3 speaks its reply after Do it for me.
  - Chapter 3's pin can show a dark photo until the photo loads.
  - After a click on the rail, its highlight can stay on chapter 6 when ← has moved to chapter 5.
- The README and the deck: refresh them for round 4's chapter 6 once the founder settles it.
- Still waiting on the founder: IMC's pages and screenshots for the landing; the real Rajwada photo; the vendor; logos; voice speed on stage; his script and the trim to 5 minutes.

## Founder asks

- Look at the pack on the Desktop: REPORT.md first.
- Before every run on stage: the mark's menu, Start over.

## Blockers

- None.
