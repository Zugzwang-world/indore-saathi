# B14: the loop, round 2, the lead's log

Brief: [docs/briefs/B14-loop-round-2.md](../briefs/B14-loop-round-2.md). Branch `loop2` (worktree `.claude/worktrees/loop2`), cut from main at `b3e6853`.

**Start: 9 Dec 2026, 23:09 IST.** Hard stop **07:09 IST, 10 Dec** (T+480).

| By | IST | What must be true |
| --- | --- | --- |
| T+15 | 23:24 | Branch, preview, brief on main, Mac awake, references, anchors, first wave dispatched |
| T+45 | 23:54 | Contracts merged into `loop2`; `summit` in loop.figs.json with parity; steps in loop.json; STUDY.md |
| T+80 | 00:29 | The look chosen (trial, jury, pick, reasons) |
| T+100 | 00:49 | ART.md, art tokens, colour script; the kit's rig, camera, light on the dev page; second wave out |
| T+170 | 01:59 | Cast sheet and the three sets whole; every step's storyboard; jury's first sitting; one list each |
| T+250 | 03:19 | Every step plays in chapter 6 by the keys; critique round 1 done |
| T+320 | 04:29 | Round 2 done and fixed; the chapter pass started |
| T+390 | 05:39 | Round 3 done and fixed; earliest freeze |
| T+400 | 05:49 | Freeze, tag `loop2-rc` |
| T+440 | 06:29 | Gate M walked; jury's last sitting; timed run; frame budget; reviewer's read (max) |
| T+455 | 06:44 | Production serves the frozen build, tag `loop2` (or stays on `loop1`) |
| T+475 | 07:04 | The pack on the Desktop; NOW.md and DECISIONS pushed |
| T+480 | 07:09 | Hard stop |

## State (rewritten at each cut-off)

- Merged into loop2: the brief; gsap 3.15.1 and @gsap/react 2.1.2 (package.json and lock; copied once into the main checkout's node_modules); the `Summit` contract in `loop/data.ts`.
- Out: wave 1.
- Next cut-off: T+45, 23:54.

## Events

- 23:09 Start. `caffeinate -dimsu -t 29400` in the background. The brief and `docs/briefs/B14/` copied from `claude/project-thread-rxs2zb` to main (`b3e6853`) and pushed. Worktree `loop2` from main; `web/node_modules` linked to the main checkout's. 42 GB free.
- 23:12 gsap 3.15.1 and @gsap/react 2.1.2 checked on npm (9 Dec 2026: versions as the brief has them; gsap's licence "Standard 'no charge' license"). Added to loop2's package.json and lock with `--package-lock-only`; the two folders copied into the shared node_modules from a scratch install (nothing else in node_modules touched).
- 23:14 The lead's one contract file: `Summit` and `summit` (EMPTY_SUMMIT until FIGS writes it) appended to `loop/data.ts`. Compiles.
- 23:14 Wave 1 dispatched, every agent on Opus 5.5 at xhigh (ten at once): ENGINE, KIT, FIGS (builder), CAST-T (scene-builder), each in a harness worktree told to `git merge --no-edit loop2` first; three study agents (Fanproof, motion craft, a model in pictures; general-purpose, read only); three concept agents for directions 1, 2 and 3 (scene-builder, each in its own worktree, owning `loop/trial/dN/` and `docs/loop2/trial/dN.md`, due 00:05). `docs/loop2/LANES.md` holds the clock, the ports (lead 5400 to S4 5412, trials 5421 to 5423), the rules and `$OUT2`.
- 23:15 The anchors: round 1's six posters and its arrival copied from `~/Desktop/indore-saathi-loop-1/beats/` into `out/loop-2/anchors/` (1920x1080). Fanproof's six: the Fanproof study agent picks and films them.
- 23:16 **C41 done** (`web/content/story/facts.json`, fact `cleanest`): IMC's Our Achievements page, read on the rendered page on 9 Dec 2026 (Playwright; plain curl gets an empty shell), holds "It has been Ranked as India's Cleanest City SEVEN Years in a row." The fact now reads "Ranked India's cleanest city seven years in a row" (Hindi: "लगातार सात साल भारत का सबसे स्वच्छ शहर रहा"), source and URL that page.
- 23:17 `docs/loop2/DEMO-M.md` (gate M) written.
- 23:17 **fal is out for this run.** `scripts/fal_call.py ledger`: 13.835 USD already spent against a cap of 13.84 in the ledger; the brief allows 5 USD in all with earlier spend counted, so nothing is left. The three concept agents told by message; LANES.md says so. Everything is drawn in code.
- 23:18 **The loop2 preview answers**: fixed URL https://indore-saathi-ih6ik9htv-hrizzup.vercel.app (`232f516`, created 23:13), `/api/health` ok through `vercel curl` (protected preview). T+15 met but for Fanproof's six anchors, which the study agent is filming.
- 23:20 **The Fanproof study is back** (`out/loop-2/study/fanproof.md`) and the six Fanproof anchors are filmed at 1920x1080 from its own capture clock: `out/loop-2/anchors/fanproof-1.png` to `-3` (a person acts: the tout's price tag, the scanner's cross, the tout's used card) and `-4` to `-6` (an idea: the puppet ring, the mind's target, the rush's lanes). Anchor 5 shows Fanproof's test-split picture: for the jury only, never copied. **T+15's last item met.**
- 23:21 SETS dispatched early (scene-builder) in the Fanproof study's slot: geometry and anchors from bcc.json and figs.places first, the look after the pick.
- 23:22 **The motion study is back** (`out/loop-2/study/motion.md`): twelve moves with numbers (five eases with jobs, anticipation, arcs, late joints, squash, springs by length and bounce, a rhythm ladder, group arrivals, staging by light, parallax ratios, the colour script, one carried object). It notes round 1's one curve for everything (`engine/motion.ts`). S1 (beats 1 and 5) dispatched in its slot: timelines first, then blocking.
- 23:24 **The model study is back** (`out/loop-2/study/model.md`): one picture zoomed never swapped, beads that hold a value, staged moves, a row as a unit, a split as a gate, branches as wide as their share, the shrinking pool of "still wrong", ten evenings with the digit beside them. S4 (beat 6) dispatched in its slot. **`docs/loop2/STUDY.md` written:** twenty moves, each tied to its steps (T+45's STUDY.md item met).
- 23:28 **FIGS's floor merged** (`bc5787e`, branch `worktree-agent-aef89199468f85158` at `316212a`; diff only in its files). Parity held on the Mac: day 1, 23 of 560 and Rang Panchami 1.0 times; day 90, 222 of 560 and 55.2 against 10.8, 5.1 times. No number differs from RESULTS.md. `summit` is in loop.figs.json (with a few optional fields), 34 new fig() keys, loop.json has appendix A with 2, 2, 2, 3, 2, 3 steps (rate 1, hold true), figs.ts has stepsOf, lineOf, nameOf, rateOf(beat, step), holdOf, titleOf. check.mjs and pack.mjs by step, to be checked once ENGINE's capture lands. `rang`, `Thread` and round 1's labels stay until ENGINE's deletions merge. Build and both type-checks pass.
- 23:29 S2 (beats 2 and 3) dispatched early in FIGS's slot (FIGS idle until ENGINE's capture lands).
- 23:31 **ENGINE's floor merged** (branch `worktree-agent-adbd4cb5f14901541` at `9490338`; diff only in its files and the deletions the lead asked for). The contract types with `Step.ring` and `RING_STAGE`; the store with steps, rates, holds and the stepping rules; the `life` clock; the band (thumbnail, title, line, step marks, hairline) and the full-width clipped scene; the model's label at 19 px; Start bright, Do it for me quiet; the registry by glob with stub beats of the right steps; the dev page (`?beat=N&step=K`, `?board`, `?cast`, `?sets`, `?ring`, `?kit`, `?trial`, `?chapter`); the capture (frames, ghost, still, perf, mp4, board, pair, `--nowords`); a 300 ms hand-off fade; the phone's list and reduced motion. Round 1's scenes, `ride.tsx`, `Dial.tsx` and `future-dev.*` are deleted. The smoke passes on a local build. **T+45's stub beat plays full width and holds at each step** (`out/loop-2/engine/b1-1280.mp4`). Build and both type-checks pass.
- 23:31 Calls on ENGINE's four questions: (1) the Ring's `at` may be fractional (1.4 is 40% of the way from stop 1 to stop 2) so the thumbnail carries its light between stops: a contract change for LOOP, told in its brief; (2) LOOP puts `data-loop-ring` on its ring's root in the Arrival and the closing page; (3) at 1280x720 a safe-area unit is about 0.64 px, so ART's label minimum is 30 units, not 28; (4) the rail's semi-transparent ground over the scene stays as it is: the action keeps clear of it, and the rail is not chapter 6's.
- 23:33 **CAST-T's stubs merged** (branch `worktree-agent-a95dc577c635ea854` at `7e22157`; diff only in its files): every piece in the contract, typed, about its origin, at one world scale (an adult 220 units at s 1; `SHOT` gives the three shot sizes); the people rig (faces that look, worry and ease; head turn; shoulders; weight; two-bone phone reach with its light on the face; a walk; 22 named poses); the report card lays out its words by Nunito's widths so a scene can lift a word from its true spot, with a red highlighter; the cast sheet (8 pages) at `?cast`; round 1's cast deleted. Stand-in palette until the look. The chief and agents are small lantern figures, not icons in circles (kept).
- 23:34 **Direction 3 (ink and marigold) delivered** (`worktree-agent-a63a16d1fc7139e2a` at `00712f9`): `out/loop-2/trial/d3/` a.png, b.png, a-motion.mp4, a-sheet.png; treatment in its branch's `docs/loop2/trial/d3.md`.
- 23:34 S3 (beat 4) and LOOP (the loop, the arrival, the closing page) dispatched early in the two freed slots. LOOP's brief carries the two contract changes (fractional `at`; `data-loop-ring`).
