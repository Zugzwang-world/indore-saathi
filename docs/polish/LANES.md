# B18 lanes: how this run works

Read the brief whole first: [docs/briefs/B18-final-polish.md](../briefs/B18-final-polish.md). B14's [lane rules](../loop2/LANES.md) and B16's [lanes](../loop4/LANES.md) apply with `polish` for `loop4`/`loop2`, `docs/polish/` for `docs/loop4/`, and `$OUT5` for `$OUT4`, except where this file or the brief says otherwise.

## The clock (IST, 13 to 14 Dec 2026)

Start **22:33**. T+15 **22:48** scene lanes dispatched. T+35 **23:08** FIGS's first hand-back (`round5`, words, bans, parity). T+55 **23:28** COST's hand-back (`cost_split.json` or the reason). T+75 **23:48** round 1: every screen steps block by block, end frames at 1920x1080 and 1280x720. T+95 to T+110 **00:08 to 00:23** the live path ships. T+115 **00:28** round 2 in; the per-screen decision; cleanup. T+115 to T+170 **00:28 to 01:23** two improve rounds. T+170 **01:23** last hand-backs. T+175 **01:28** freeze, tag `polish-rc`. T+205 **01:58** gate U done. T+218 **02:11** production, or not. Hard stop **02:33**. Check with `TZ=Asia/Kolkata date +%H:%M`. Never extend a cut-off; never freeze early: a lane that is done takes the next improve list.

## Where you work

- Your own harness worktree. **First:** `git merge --no-edit polish`; if `web/node_modules` is missing, `ln -s /Users/hrishikesh/code/indore-saathi/web/node_modules web/node_modules`. Never `npm install`.
- The lead's worktree: `/Users/hrishikesh/code/indore-saathi/.claude/worktrees/polish` (branch `polish`). Never edit it or main. Take merged work with `git merge --no-edit polish` when the lead says so.
- Frames and scratch: `$OUT5/<lane>/`, `OUT5=/Users/hrishikesh/code/indore-saathi/.claude/worktrees/polish/out/polish`. Pass `--out $OUT5/<lane>` to `scripts/loop/capture.mjs`.
- Ports: lead 5700, COST 5701, STAGE 5702, FIGS 5703, TABLES 5704, TREE 5705, LIST 5706, SORT 5707, CLOSE 5708, ECON 5709. Dev page: `cd web && npx vite --config src/components/story/loop/dev/vite.config.ts --port <yours>`, then `?beat=N&step=K`, `&still`, `&capture`. Stop your server when you hand back.
- Your lane file: `docs/polish/lanes/<LANE>.md` (create it): done, open, your list, every call you made, one line each, each marked [F], [C] or [D] as the brief marks it.

## Rules that differ from B16's

- **Models.** You run on Opus 5.5 at xhigh. Dispatch no agents. Run no skill that starts its own agents. Never Fable or Mythos as a model; never set `CLAUDE_CODE_EFFORT_LEVEL`. You may consult the advisor tool at most twice (your cue sheet before you draw; the same read failing twice); log what it changed.
- **Rule 1's block pacing replaces the read-time rule.** One block, one press. A block's motion is at most 4,000 ms at rate 1, most under 2,500 ms, and the block ends within 300 ms of its last motion. A block's things land together or in quick order. Nothing moves between presses except the ambient life already there.
- **The cue sheet lists blocks.** Each scene lane's cue sheet names its blocks in order, each with its id and its end in ms from the screen's start (the last one is the screen's `len`), and every landing inside each block.
- **FIGS owns `loop.json` and `loop.figs.json`:** a word or a figure a lane needs goes in its hand-back. A lane draws figure strings from `loop/data.ts` (`round5`) or `fig()` and words from `say()`; it never formats a number and never types a digit or a sentence.
- **Nothing under 18 px at 1280x720. No `foreignObject`.** The bins picture is an SVG `image`.
- **Spend.** Only COST and the lead make paid calls (the brief's "Spend"). Everyone else: no paid call, chapters 1 to 5 on `?mock=1`.
- **Leave alone:** the brief's list, plus `loop/engine/kit.ts`, `loop/engine/motion.ts`, `loop/cast/`, `loop/sets/`, `loop/art/`, `loop/kit/` (the lead's). Import from them freely.

## Hand-back (each round)

Commit on your branch (every commit builds: `cd web && npm run build`). Append to your lane file: what landed, what is hidden, the paths of your end frames (1920x1080 and 1280x720) under `$OUT5/<lane>/`. Then end your turn with a short report to the lead: what landed, the paths, your branch and last commit, what the lead must decide. The lead answers with one list (at most five items in round 1, three in the improve rounds, worst first) and you go on.
