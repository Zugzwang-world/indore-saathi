# NOW

<!-- Rewritten by the Coordinator after every merge and at the end of every session, then pushed. The thinking partner reads this first. -->

Updated: 14 Dec 2026, about 08:40 IST. **Demo Day. B18 (the final polish) ended early: the live path is on production; chapter 6's round 5 is not.**
- Today the founder presents in person: **5 minutes of demo, then 2 minutes of questions** (DECISIONS 248).

## Where it stands

- **Live:** https://indore-saathi.vercel.app serves main `4c1f6b47` (tag `polish-stage`) since 14 Dec 00:18 IST: round 4's chapter 6 (11 presses) plus B18's live path: Reset on the left rail and Shift+R (clears his reports and the chat, keeps the chapter), the recorded run on Shift+F and in the mark's menu, a stall line after 12 s, the presenter's live check on `/presenter` (four lights), 300 tour turns a day (C108). Reviewed at max before the push; one fix (6445ee59) checked on stubbed routes; on production the smoke passed and one live voice note pinned BCC Food Court in 4.0 s. `/api/health` at 08:31: ok, Anthropic 10.63 of 30 USD, ElevenLabs 3.55 of 10. Fallback: `git revert -m 1 4c1f6b47` (round 4 alone, tag `loop4-live`).
- **Round 5 of chapter 6, not live:** branch `polish` (tip `7f7c3a0d`): ten screens in 43 presses, one block a press (every block's motion under 4 s, `pace.mjs`), one written form per figure, ₹1.32 a voice query measured again on 13 Dec with its three parts (C106), the red rows keyed "Red: Brilliant Convention Centre", the list's "before the report" line. Checked up to 00:34 (figs, check, words, build, 18 px, overlaps); gate U never ran.
- **Why:** at about 00:35 the network went down (every agent stopped on "can't reach the API server") and the machine came back only after the 02:33 hard stop; by the brief's rule nothing ships without gate U (DECISIONS 308).
- **B18:** brief `docs/briefs/B18-final-polish.md`, log `docs/polish/LOG.md`, DECISIONS 302 to 308, gate U in `docs/polish/DEMO-U.md`. The pack: ~/Desktop/indore-saathi-polish/ (also `out/polish/pack/`): REPORT.md, STAGE-CARD.md (for production as it is), round 5's end frames, before-after, the reads.
- **The README, the deck, the video and his script still describe round 1's chapter 6** (C116) and quote 27 Nov's ₹1.22.

## Next

- **Before the stage:** the stage card: `/presenter`'s live check (warms the server; the first note on a cold server takes about 19 s), Start over once in the story, Reset only after Saathi has answered.
- **Round 5, only if there is an hour before the stage** (a fresh session): merge SORT's round 5 (`worktree-agent-a0b3570875f744234`: the centre's second line at 19 px, the crews map's "sweeper" inside its edge), freeze, gate U on the frozen build (`docs/verify/polish-gateU.mjs`, about 30 min, about six live turns), the reviewer at max, a merge commit into main, the smoke, one live turn. Otherwise present round 4.

## Founder asks

- Decide whether round 5 ships before the stage (an hour of a session) or round 4 stays.
- Look at the two balances: https://platform.claude.com/settings/billing and https://fal.ai/dashboard/billing.

## Blockers

- None on production.
