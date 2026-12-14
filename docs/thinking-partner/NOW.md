# NOW

<!-- Rewritten by the Coordinator after every merge and at the end of every session, then pushed. The thinking partner reads this first. -->

Updated: 14 Dec 2026, about 10:25 IST. **Demo Day. Chapter 6's round 5 is live on production (since 09:26), with B18's live path.**
- Today the founder presents in person: **5 minutes of demo, then 2 minutes of questions** (DECISIONS 248).

## Where it stands

- **Live:** https://indore-saathi.vercel.app serves main `fa0a2159` (docs on top of `a85c5872`, tag `polish-live`; the same web tree) since 14 Dec 09:26 IST: chapter 6's round 5, ten screens in 43 presses, one block a press (every block's motion under 4 s, `pace.mjs`), one written form per figure, ₹1.32 a voice query measured again on 13 Dec with its three parts (C106), the red rows keyed "Red: Brilliant Convention Centre", the list's "before the report" line; plus the live path since 00:18: Reset on the left rail and Shift+R, the recorded run on Shift+F, the stall line after 12 s, the presenter's live check, 300 tour turns a day (C108).
- **Checked before and after the push** (DECISIONS 309): frozen as `polish-rc`, gate U, the reviewer at max (SHIP WITH FIX: the crews map at 16:10), the fix, frozen again as `polish-rc2`, gate U 560 of 560 at 1440x900 and WebKit; on production gate U 1,236 of 1,236 at 1440x900, 1920x1080, 1280x720 and WebKit, the smoke, the presenter's live check four green (pin at 3.9 s, spoken at 8.1 s). `/api/health` at 10:20: ok, Anthropic 10.77 of 30 USD, voice 3.61 of 10.
- **After the push** (DECISIONS 310): the final reads on the shipped screens (his questions: five of eight answered from the screen alone, the tree's 0.180, the answers table's ten rows and the crews' cut at three answered on the stage card; the press read: 29 of 43 presses one thing, 14 one block in parts, kept); Reset after a live report and chapter 5's own case, live on `polish-rc2`: pass. Chapter 5's Sanitation case closes his own report only for the story's Rajwada bins (a report elsewhere runs the sample, marked simulated; server, left alone).
- **Fallback:** `git revert -m 1 a85c5872` and push: round 4's chapter 6 with the live path (tag `polish-stage`); dry-run at 10:30 on main: no conflict, `web/` byte for byte `polish-stage`.
- **B18:** brief `docs/briefs/B18-final-polish.md`, log `docs/polish/LOG.md`, DECISIONS 302 to 310, gate U in `docs/polish/DEMO-U.md` and DEMO.md. The pack: ~/Desktop/indore-saathi-polish/ (also `out/polish/pack/`): REPORT.md, STAGE-CARD.md (for production as it is now), round 5's end frames from the shipped code, before-after, the reads.
- **The README, the deck, the video and his script still describe round 1's chapter 6** (C116) and quote 27 Nov's ₹1.22; the site shows ₹1.32.

## Next

- **Before the stage:** the stage card: `/presenter`'s live check (warms the server; the first note on a cold server takes about 19 s), Start over once in the story, in chapter 3 say the Rajwada line (so chapter 5's crew closes his own report), Reset only after Saathi has answered, and in chapter 6 let each block settle before the next press.

## Founder asks

- Look at the two balances: https://platform.claude.com/settings/billing and https://fal.ai/dashboard/billing.

## Blockers

- None on production.
