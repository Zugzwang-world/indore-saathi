# B13: the loop, the lead's log

Brief: [docs/briefs/B13-the-loop.md](../briefs/B13-the-loop.md). Branch `loop` (worktree `.claude/worktrees/loop`), cut from main at `6cc209d`.

**Start: 9 Dec 2026, 18:16 IST.** Hard stop **22:16 IST** (T+240).

| By | IST | What must be true |
| --- | --- | --- |
| T+12 | 18:28 | Branch, preview, brief committed, engine copied and compiling, every lane dispatched |
| T+30 | 18:46 | Contracts merged into `loop` |
| T+45 | 19:01 | Style chosen |
| T+80 | 19:36 | Cast sheet whole; every beat's storyboard; the stage in chapter 6; one list to each lane |
| T+130 | 20:26 | Every beat's floor merged and playing; the future page's floor; filmstrips; stranger test, first pass |
| T+170 | 21:06 | Lanes' last hand-back |
| T+185 | 21:21 | Freeze; tag `loop1-rc` |
| T+210 | 21:46 | Gate L walked; stranger test, second pass; timed run; reviewer's read |
| T+220 | 21:56 | Production serves the frozen build; tag `loop1` (or revert to `stage1`) |
| T+235 | 22:11 | The pack on the Desktop; NOW.md and DECISIONS pushed |
| T+240 | 22:16 | Hard stop: one short message to the founder |

## Events

- 18:16 Start. `caffeinate -dimsu` for the run. Worktree `loop` from main; the brief committed (`4408386`) and pushed.
- 18:18 No checkout of `make-it-count` on this Mac: cloned read only into `~/code/make-it-count` (HEAD `011b2de`). The kit's Stage module (`~/code/hrishikesh-kit/stage/`) is a different engine (a vanilla deck player with GL), not a newer copy of the React scenes: the Fanproof engine is taken.
- 18:19 Engine copied into `web/src/components/story/loop/engine/` (kit, motion, clock, common, types): the look's colours, safe area 1200x900, ground 720, `arc()`, the clock with a rate and a held last frame. `keys`, `zoom` and `cam` moved into kit.ts (the brief keeps them there); common.tsx re-exports them. Compiles (TypeScript 7.0.2). `58210b1`.
- 18:23 Contract stubs laid down by the lead so every lane compiles from T+0 and merges never conflict: data.ts, figs.ts (`fig`, `say(beat, key)` with `{{KEY}}` filled by `fig`), loop.json (appendix A verbatim, figures as `{{KEY}}`), an empty loop.figs.json, the cast's named stubs, the six beats as `stubBeat`, the registry `scenes/index.ts` (lead's), Future.tsx, cast/trial.tsx and cast/sheet.tsx. `4822234`.
- 18:24 Seven lane worktrees (`loop-engine`, `loop-figs`, `loop-cast`, `loop-s1` to `loop-s4`) cut from `loop`, `web/node_modules` linked to the main checkout's, each with its lane guard (`.kit/lane.json`). Shared rules in `docs/loop/LANES.md`. All seven dispatched at Opus 5.5 xhigh (ENGINE and FIGS as builder, CAST and S1 to S4 as scene-builder), each told to hand back by 19:31 IST; CAST hands back the style trial by 18:56. A scout (Opus 5.5 xhigh) reads PIB for C22.
- 18:26 The `loop` preview answers: fixed URL https://indore-saathi-cyf095fao-hrizzup.vercel.app (`e2c55f8`), `/api/health` ok through `vercel curl` (protected preview). T+12 met.
- 18:28 The scout's C22 read (9 Dec 2026): pib.gov.in answers 403 to automated fetches, so PRID 2336057 and 2335207 were read through search excerpts, DD India (12 Nov 2026, credited to PIB) and Drishti IAS (citing PRID 2335207); PIB's own 2024-25 awards list (static.pib.gov.in PDF) was read directly. Holds: in 2025-26 Indore (mentor) and Depalpur were second of the top three Swachh Shehar Jodi pairs (Ahmedabad-Sanand, Indore-Depalpur, Tirupati-Kuppam); Navi Mumbai led the Super Swachh League; GVMC Visakhapatnam, Jabalpur and Lucknow led the million-plus cities. Not found in PIB's text: "eight years in a row" or "India's cleanest city" for 2024-25; PIB's 2024-25 list puts Indore first in the Super Swachh League (over 10 lakh). **Call:** the source line follows what PIB holds: "Swachh Survekshan 2024-25: Indore in the Super Swachh League. 2025-26: a mentor city, with Depalpur (Swachh Shehar Jodi). Source: MoHUA, PIB." The hook stays as written (it claims no rank). RESEARCH.md keeps the read.
- 18:30 The harness runs each kit agent in its own worktree (`.claude/worktrees/agent-<id>`, branch `worktree-agent-<id>`, cut from `loop` at `e2c55f8`) and refuses git in the lead's `loop-<lane>` worktrees. ENGINE commits on `loop-engine-wt`; the others on their `worktree-agent-*` branches. The lead merges those; the lane guards in `loop-<lane>` do not reach them, so each merge is checked against the lane's files by hand. All lanes told by message.
- 18:30 ENGINE's stage API (`engine/stage.tsx`) and the dev page (`loop/dev/`: `?beat=N`, `?board`, `?cast`, `?trial`, `?chapter`) merged early (`4a25bc5`) so the beats can see themselves; builds. A stub beat plays on `?beat=1` at 1280x720. The lead's dev page runs on :5300.
- 18:33 **Style chosen: direction 1, lamp-lit cut paper** (T+45 met early). CAST drew the same frame (a woman in a saree under the old city's lantern, phone up, the amber chip leaving on its arc, the stall, a full bin, Rajwada behind) three ways: `out/loop-1/trial/trial-full.png` (each 1280x720) and `trial-quarter.png` (320x180 each). Why: at 1280x720 it reads first as a person reporting on a phone (cream face, amber phone, the chip's arc), with depth, Rajwada held back and amber kept special; it feels like the old city. Cream line (2) reads fastest at a quarter but every line weighs the same, so a busy beat flattens and it reads as a diagram; block print (3) turns noisy at a quarter. The quarter view is 1's weak point, so CAST gets: people one step lighter and always lighter than what stands behind them, the warm rim kept, hands and phone as one amber spot, the city's windows dimmer than the phone, no ochre layer or dotted cloth.
- 18:34 **T+30 met early: the contracts merged** (`efb5361`): ENGINE (stage API, dev page, `scripts/loop/capture.mjs`), FIGS (`scripts/loop/figs.py` writes `loop.figs.json` from the model's files: 18 signals in five buckets 6/3/3/3/3, 56 places, the simulator's 180-day calendar, 24 true rows with reports that night, the first tree of `demand:sanitation` with 29 nodes (14 questions, 15 leaves), 17 models and 1,927 trees, the curve 23/161/196/214/222 of 560 against the rule's 164/178/187/185/174, Rang Panchami on 27 Mar 2027 with day 1 at 1.0 "Guesses" and day 90 at 5.1, 55.2 against 10.8, 3 crews, 21-24; the festivals in the day-90 model's training days, 4 Aug to 1 Nov 2026, are Ganesh Chaturthi and Navratri, so beat 6's last line ships), CAST (the trial; the cast as one geometry plus a style). All match appendix B. Build and both type-checks pass.
