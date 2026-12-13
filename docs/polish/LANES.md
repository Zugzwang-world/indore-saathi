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

## What the lead laid down on `polish` (22:46 to 22:55 IST)

- **Blocks in the engine** (`loop/engine/parts.tsx`). A screen is one `Part` with `blocks: { id, end, ring? }[]`: each block's id is loop.json's step id, its `end` is ms from the SCREEN's start, the last block's end is the part's `len`. Every block is an engine Step, so loopNext/loopPrev/playLoop step blocks as they stepped round 4's steps (a press during a block lands it; ← shows the block before at rest). Your Scene gets `t` in ms from the screen's start (one timeline for the whole screen) and `step` = the block on screen, from 0. `figureAt` is gone (optional, unused). Export your screen as `export const part: Part` from the file the brief names (below).
- **Where each part is exported, and who composes it:**
  - TABLES: `b2/index.tsx` and `b3/index.tsx` are yours: `export default beatOfParts([part])` (one screen each). Blocks: signals `signals-report, signals-read, signals-recent, signals-time, signals-weather, signals-calendar, signals-now`; history `history-rows, history-more, history-length, history-tonight`.
  - TREE: `export const part` from `b4/one.tsx`, blocks `tree-q1 .. tree-q5, tree-answer`. LIST: `export const part` from `b4/climb.tsx`, blocks `list-arrive, list-severity, list-priority, list-climb`. The lead's `b4/index.tsx` composes them and draws the machine sky behind both: draw no backdrop.
  - SORT: `part` from `b5/answers/index.tsx` (blocks `answers-reports, answers-fix, answers-priority, answers-sort`) and from `b5/cover/index.tsx` (blocks `crews-room, crews-ahead, crews-citizen`).
  - CLOSE: `part` from `b6/closes/index.tsx` (blocks `loop-report, loop-signals, loop-history, loop-models, loop-forecast, loop-closed`).
  - ECON: `part` from `b6/result/index.tsx` (blocks `econ-figure, econ-hears, econ-thinks, econ-speaks`) and `b6/aim/index.tsx` (blocks `aim-1, aim-2, aim-3`).
  - Until your part has those blocks, `asScreen` cuts your round 4 part evenly into them, so the chapter steps 43 presses from now (checked: 2, 7, 4, 10, 7, 13 steps by beat).
- **`loop.json`'s step list:** one entry a block (`id`, `name`, `screen`, `title` and `line` on the screen's first block, `rate` 1, `hold` true), the switches `bcc_rows` (model_top), `severity_show` (all), `footer` (history), and a top-level `stage` words object. The band's title and line come from the screen's first block; the dots are the blocks of the screen on stage; the footer line shows only on the history screen.
- **`loop/data.ts`: `round5`** (typed, appendix B's values as stubs; `ROUND5_STUB`). FIGS fills it by 23:08 from `loop.figs.json`. Draw its strings; never format a number. The rows' names follow C114 already (`place` "Brilliant Convention Centre", `part` "food court").
- **Shared places.** TREE's `b4/cues.ts` exports `ANSWER_AT: { x, y, size }`, where 0.203 rests at the end of the tree screen (in the scene's 1600x900 units); LIST imports only that from TREE and starts its figure there. SORT's answers and crews share their table inside SORT. Nothing else is imported across lanes' folders.
- **"Do it for me"** holds each end frame 1.6 s (was 1.2 s).
- **Dev page:** `?beat=N&step=K` (K from 1, counting blocks within the beat: beat 4 step 7 is `list-arrive`), `&still`, `&capture`. `scripts/loop/capture.mjs` films and stills as before.
- **Beat 4's seam.** `b4/index.tsx` imports only `part` from `one.tsx` and from `climb.tsx` (the lead put round 4's screens there as stand-in parts). `ANSWER_AT` is in `b4/cues.ts`. TREE keeps `cues.ts`'s and `one.tsx`'s exports that `climb.tsx` imports today compiling until LIST's first merge (LIST drops them at once); LIST imports only `ANSWER_AT` from `./cues` and keeps its own times in `climb.cues.ts`.
- **The ring across blocks.** A part's `ring` applies to its first block; later blocks hold `large`, `scale`, `quiet` and `years` as they stand (the store holds a value equal to the block before's still). Give a later block its own `Block.ring` only to change something.
- **Type floor.** `PT.min` (30 units) is 20 px at 1280x720; nothing that carries meaning under 27 units (18 px).
- **Deletion is the lead's** (00:28): delete no shared file, and no round 3 or round 4 file another lane might import.
