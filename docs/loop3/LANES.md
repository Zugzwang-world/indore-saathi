# B15 lanes: how this run works

Read the brief whole first: [docs/briefs/B15-loop-round-3.md](../briefs/B15-loop-round-3.md). B14's [lane rules](../loop2/LANES.md) apply word for word, with `loop3` for `loop2`, `docs/loop3/` for `docs/loop2/` and `$OUT3` for `$OUT2`. What differs is below.

## The clock (IST, 10 Dec 2026)

Start **17:22**. T+10 **17:32** lanes dispatched. T+25 **17:47** FIGS's first hand-back (real data). T+60 **18:22** every lane's first hand-back: its step plays in chapter 6, end frames filmed at 1920x1080 and 1280x720. T+80 **18:42** second hand-back; all merged. T+85 **18:47** freeze, tag `loop3-rc`. T+105 **19:07** gate N done. T+115 **19:17** production, or not. Hard stop **19:22**. Check the time with `TZ=Asia/Kolkata date +%H:%M`. Never extend a cut-off.

## Where you work

- Your own harness worktree. **First:** `git merge --no-edit loop3`; if `web/node_modules` is missing, `ln -s /Users/hrishikesh/code/indore-saathi/web/node_modules web/node_modules`. Never `npm install`.
- The lead's worktree: `/Users/hrishikesh/code/indore-saathi/.claude/worktrees/loop3` (branch `loop3`). Never edit it or main.
- Frames and scratch: `$OUT3/<lane>/`, `OUT3=/Users/hrishikesh/code/indore-saathi/.claude/worktrees/loop3/out/loop-3`. Pass `--out $OUT3/<lane>` to `scripts/loop/capture.mjs`.
- Ports: lead 5500, FIGS 5503, EDGE 5509, SIG 5511, HIST 5512, TREE 5513. Dev page: `cd web && npx vite --config src/components/story/loop/dev/vite.config.ts --port <yours>`. Stop your server when you hand back.
- Your lane file: `docs/loop3/lanes/<LANE>.md`.

## What the lead laid down on `loop3` at T+0

- `loop/kit/plain.tsx` (C59): `Sheet`, `Cell`, `RealMark`, `Change`, `TenBar`, `Words`, the type scale `PT` (nothing under 30 units, which is 20 px at 1280x720), `TONE` (quiet, plain, bright), `write`, `est`, `colX`, `rowY`. Use it for every table and every word on beats 2 to 4. Add to your own files; do not fork it.
- `loop/data.ts`: `round3` (`names`, `chance`, `history.samples`, `history.tonight`, `path`) with appendix B's values as typed stubs (`stub: true`). FIGS replaces them with the files' values by T+25 and keeps the names and shapes.
- `web/content/story/loop.json`: the new step list (beat 2: `signals`; beat 3: `history`; beat 4: `one-tree`, `seventeen`), the holds and rates (1.1, 5.1, 6.1 at rate 3 and 6.2 play on), appendix A's new words as labels (beat 2: `reads`, `where`, `when`, `what`, `why_<bucket>`, `legend`, `end`, `sample`; beat 3: `h_report` ... `h_night`, `legend`, `last`, `words_1` ... `words_6`, `simulated`, `sample_words`; beat 4: `leaf`, `bridge`, `answer`, `trained_<kind>`, `ours`, `one_model`, `all_departments`, `footer`, `ttf`; beat 5: `ours`; beat 1: `follow`), `signals_show: "all"`. B14's old labels stay until the cleanup at T+80 so nothing throws meanwhile.
- `loop.figs.json` `keys`: four stub keys the new words need (`SUMMIT_GARBAGE_RANK_BEFORE_TH`, `SUMMIT_GARBAGE_RANK_AFTER_TH`, `SUMMIT_RANK_OF`, `SUMMIT_GARBAGE_SLOT`); FIGS writes them from figs.py.

## Rules that differ from B14's

- No metaphor objects in beats 2, 3 and 4 (C48): no orbs, beads, pearls, marbles, jars, baskets, pots, chests, lanterns, scrolls or candelabra trees. Data is words, numbers, table cells and lines. Motion shows only the thing happening.
- No GSAP needed: the plain kit and `ph`/`lin`/`keys` from `engine/kit.ts` are enough. A scene is a picture of `t`.
- No fal, no paid call, no Anthropic call. Do not dispatch agents.
- Every number on a new end frame comes from `fig()`, `summit` or `round3`; never typed.
- Leave alone (B15): B14's list, plus `loop/engine/kit.ts`, `loop/engine/motion.ts`, `loop/kit/` (except the lead's `plain.tsx`), `loop/cast/`, `loop/sets/`, `loop/art/`, `loop/ring/`. You may import from all of them.
