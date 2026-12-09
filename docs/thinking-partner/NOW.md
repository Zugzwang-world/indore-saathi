# NOW

<!-- Rewritten by the Coordinator after every merge and at the end of every session, then pushed. The thinking partner reads this first. -->

Updated: 9 Dec 2026, about 20:21 IST. **Finals mode, B13 round 1 done.** On 14 Dec the founder presents in person: **5 minutes of demo, then 2 minutes of questions** (DECISIONS 248). The site is his stage: he speaks, the site shows. Until 13 Dec only flow, look, words, infographics and the presentation change.

## Where it stands

- **Live:** https://indore-saathi.vercel.app serves B13's loop, round 1 (main 85eca7e merges `loop` f20460c; tag `loop1`). The new build's fixed URL: https://indore-saathi-nbov0afmp-hrizzup.vercel.app (behind Vercel's login). Fallback: tag `stage1` (95134f0), https://indore-saathi-btxt1ar1z-hrizzup.vercel.app, behind Vercel's login; to go back, `git revert -m 1 85eca7e` on main and push, or roll production back to it.
- **B13** (brief `docs/briefs/B13-the-loop.md`, log `docs/loop/LOG.md`, DECISIONS 250 to 257): one unattended run from 18:16 IST (hard stop 22:16), done at about 20:23, seven lanes on Opus 5.5 xhigh (ENGINE, FIGS, CAST, S1 to S4), the reviewer's last read at max. R39 to R50 landed: chapter 6 is now one loop of six hand-stepped beats and a future page, drawn in code on Fanproof's React-SVG engine in lamp-lit cut paper ("Dusk over Indore"):
  - The arrival: the loop, large (Report, Signals, History, Models, Forecast round a ring, the chief and his eight agents at its centre); only the ring's light moves.
  - Each press plays one beat (12 to 20 s) and holds its poster; a press during a beat lands on its poster; ← goes back one poster; the dial docks at the left during beats 1 to 5 and lights its stop.
  - The beats: reports come in to the chief and his agents; one report becomes 18 signals in five buckets; six months of simulated Indore as one sheet; decision trees become 17 models; crews go out before the complaints (tonight's live forecast, each place once) and the fixed pin's light rides back round the dial to Report; ninety days later, the same Rang Panchami question.
  - The future page: "We built it for Indore.", three next steps, the hook, and the source line from MoHUA and PIB (C22, RESEARCH §14).
  - Every figure comes from the model's files through `uv run scripts/loop/figs.py` (`web/content/story/loop.figs.json`); the words live in `web/content/story/loop.json`, so a change of words is one file. `node scripts/loop/check.mjs URL` fails on any number on screen that is not from the files.
  - B12's chapter 6 (`web/src/components/story/learn/`) is deleted.
- **Gate L** (`docs/loop/DEMO-L.md`, now in DEMO.md above gate S; it retires S6 and "the closing" in S7): passed live on the frozen build `loop1-rc` (2a96ffe) at 1920x1080, 1440x900 and 1280x720 (docs/verify/gateL-*.md); the stranger's second pass read six of six; the reviewer's max read said ship with notes. Four small fixes after the tag were checked live on the final preview (gm7byfn7s, e80fcfb): beat 5's list shows each place once; chapter 6's own Do it for me comes back to the loop; beat 5's chance shows before and after only when it moved; beat 2's column names each signal whole. On production the smoke, L4's number check and a live walk of L1, L2 and L5 at 1440x900 pass. One slip: a gate walker started the kit's `/kit:verify`, which ran as its own subagent on Sonnet 5.5 (DECISIONS 256); next time a dispatched verifier is told not to start it.
- **The pack** for the founder: ~/Desktop/indore-saathi-loop-1/ (REPORT.md, loop.mp4 at 1920x1080 silent, beats/ with each beat's poster and contact sheet, the arrival, the future page and the phone's list, LINKS.txt), copied in out/loop-1/.
- **Spend:** this run spent about 0.16 USD of Anthropic on live walks (0.14 on the preview, 0.02 on production; limit 1) and about 0.09 USD of voice, all the site's own spoken reply in chapter 3 during those walks; fal 0 (limit 3). Production's ledger: Anthropic about 10.5 of 30, voice about 3.5 of 10. The preview's: Anthropic about 12.0 of 14.13, voice about 4.46 of its 4.91 cap (about 0.45 left).
- **Tools for the next round:** `scripts/loop/capture.mjs` (frames, still, perf, handoff, mp4 of a beat or the whole chapter; `--nowords` for the stranger's sheet), `scripts/loop/pack.mjs`, the loop's dev page (`cd web && npx vite --config src/components/story/loop/dev/vite.config.ts`, `?beat=N`, `?chapter`, `?board`, `?cast`).

## Next: round 2

- The founder's look at the pack: loop.mp4, beat 6's words, the future page's source line.
- His changes to the words (appendix A's drafts, in `loop.json`).
- Known gaps: 
  - In the hand-offs from beat 1 to 2 and 4 to 5, the old poster zooms across the new title for about 250 ms (the scene box does not clip).
  - A rail jump from chapter 3 to 6 passes chapter 5, which opens the chief's brief, a paid call (B12's behaviour).
  - Chapter 3 speaks its reply after Do it for me (the chat's speaker starts on).
  - Chapter 3's pin can show a dark photo until the photo loads (a 404 at first; frozen API code).
  - On the phone, poster 1's frame cuts the bottom of "8 AI agents".
  - The arrival's grey Start can read as disabled next to the amber Do it for me.
  - After a click on the rail, its highlight can stay on chapter 6 when ← has moved to chapter 5.
  - From B12, still open: a hand approve in an agent's chat does not run its flow to the close; `flowReport.ts` has no traffic case in `ownPin`; the chief's open-cases answer runs its last sentence on; chapter 3's Do it for me sends no voice note; `scripts/seed/check_b9.py` expects five landing captions; at 1920x1080 the chief's chat sits scrolled on arrival in chapter 5.
- The Explore guide's fact "Ranked India's cleanest city since 2016" (`web/content/story/facts.json`) is stale since 11 Nov 2026 (C22): a one-line fix.
- Still waiting on the founder from B12: IMC's pages and screenshots for the landing; the real Rajwada photo; the vendor; logos; voice speed on stage; his script and the trim to 5 minutes.

## Founder asks

- Look at the pack on the Desktop: REPORT.md names the three things to look at first.
- Before every run on stage: the mark's menu, Start over.

## Blockers

- None.
