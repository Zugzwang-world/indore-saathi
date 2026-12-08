# NOW

<!-- Rewritten by the Coordinator after every merge and at the end of every session, then pushed. The thinking partner reads this first. -->

Updated: 8 Dec 2026, about 15:05 IST. **Finals mode, B12 round 1 done.** On 14 Dec the founder presents in person: **5 minutes of demo, then 2 minutes of questions** (DECISIONS 248; it replaces 7 + 3 + 2). The site is his stage: he speaks, the site shows. Until 13 Dec only flow, look, words, infographics and the presentation change.

## Where it stands

- **Live:** https://indore-saathi.vercel.app serves B12's stage cut, round 1 (main 95134f0, tag `stage1`). The new build's fixed URL: https://indore-saathi-7f6gwcxff-hrizzup.vercel.app. Fallback: tag `finals-baseline` (e744bb5), https://indore-saathi-3d70w4qq5-hrizzup.vercel.app, behind Vercel's login; to go back, `git revert -m 1` the B12 merge on main and push, or roll production back to it.
- **B12** (brief `docs/briefs/B12-stage-round-1.md`, log `docs/stage/LOG.md`, DECISIONS 247 to 249): one unattended 90-minute run, eight lanes on Opus 5.5 xhigh, from 13:55 to 15:25 IST. R19 to R38 landed (R38 as monogram slots; the logos wait for round 2):
  - The landing is the problem in four muted parts.
  - Chapter 2's infographics step by hand.
  - Chapter 3 raises his three pins with amber tags and each report's own captions.
  - Chapter 4 is the city's picture by category: the neighbours join on the server through the one new route, `POST /api/story/join`, and the count climbs to 10.
  - Chapter 5 has one chief above a team of agents, the column of cases beside a taller phone, and the chief's chat as the intelligence layer.
  - Chapter 6 is nine stepped frames, and only frame 8 names the models (read from `/api/health`).
  - "Do it all for me" and "Start over" are in the mark's menu.
  - The stage keys (→ ←, PageDown PageUp) step everything.
- **Gate S** (`docs/stage/DEMO-S.md`, now in DEMO.md) passed live at 1440x900 and 1920x1080 on the frozen build, and S3 to S5 again on production. The reviewer's max read said ship with notes; its two fixes went in after the freeze (the clicker after a click on the map; chapter 4's "Sample photo" label).
- **The pack** for the founder: ~/Desktop/indore-saathi-stage-1/ (REPORT.md, screens at 1920x1080 in story order, LINKS.txt), copied in out/stage-1/.
- **Spend:** this run spent about 0.4 USD of Anthropic and 0.17 USD of voice (limits 3 and 1). Production's ledger is separate (Anthropic about 10.3 of 30, voice about 3.4 of 10). The preview's voice ledger has about 0.5 USD left of its 4.91 cap.
- **Voice** runs through fal (DECISIONS 246): first audio at about 7 to 8 s.

## Next: round 2

- The founder's look at the pack, and his changes to the words (the brief's appendix A drafts).
- Known gaps:
  - A hand approve in an agent's chat does not run its flow to the close; the case's tile does (CITY).
  - `web/server/ops/flowReport.ts` has no traffic case in `ownPin`, so the Traffic flow says "(sample report)", and a traffic report the AI sorts as crowd is not joined (frozen file).
  - The chief's open-cases answer runs its last sentence on.
  - Chapter 3's "Do it for me" sends no voice note.
  - `scripts/seed/check_b9.py` expects five landing captions.
  - On a phone, a frame taller than about 2.2 screens never builds.
  - At 1920x1080 the chief's chat sits scrolled on arrival in chapter 5, with empty space under the phone.
- Waiting on the founder: IMC's pages and screenshots for the landing's parts 1 and 2; the real Rajwada photo; the vendor (his okay, photos, shop name and menu, contact by email); logos (his files or his okay to fetch them); voice speed on stage (top up ElevenLabs, or stay on fal); his script and the trim to 5 minutes.

## Founder asks

- Look at the pack on the Desktop: REPORT.md names the three things to look at first.
- Before every run on stage: the mark's menu, Start over.

## Blockers

- None.
