# B14 lanes: how this run works

Read the brief whole first: [docs/briefs/B14-loop-round-2.md](../briefs/B14-loop-round-2.md). Then your lane's section, "The page", "The steps", "The look, and the bar", "Motion", "Infographics", "The contracts", "Looking" and "Leave alone". Round 1's brief ([B13](../briefs/B13-the-loop.md)) still stands where B14 does not change it.

## The clock (IST, 9 to 10 Dec 2026)

Start 23:09. T+45 **23:54** contracts merged. T+80 **00:29** look chosen. T+100 **00:49** art bible; second wave. T+170 **01:59** cast sheet, sets, every step's storyboard. T+250 **03:19** every step plays in chapter 6; critique round 1 done. T+320 **04:29** round 2 done. T+390 **05:39** round 3 done (earliest freeze). T+400 **05:49** freeze. Hard stop **07:09**. Check the time with `TZ=Asia/Kolkata date +%H:%M`. Never extend a cut-off: at a cut-off, what is committed and builds is what exists.

## Where you work

- The harness gives you your own worktree on a branch it names. **First thing, in your worktree:** `git merge --no-edit loop2` (your worktree may have been cut from main), and if `web/node_modules` is missing, `ln -s /Users/hrishikesh/code/indore-saathi/web/node_modules web/node_modules`. Never `npm install` or `npm ci`: a package you need, ask the lead in your hand-back.
- The lead's worktree is `/Users/hrishikesh/code/indore-saathi/.claude/worktrees/loop2` on branch `loop2`. The main checkout (`/Users/hrishikesh/code/indore-saathi`) is on main. Never edit either.
- **Frames, sheets, films and scratch** go to `$OUT2/<lane>/`, where `OUT2=/Users/hrishikesh/code/indore-saathi/.claude/worktrees/loop2/out/loop-2` (gitignored; the lead reads them there). Pass `--out $OUT2/<lane>` to the capture. Delete your old rounds as new ones land.
- Your dev-server port: lead 5400, ENGINE 5401, KIT 5402, FIGS 5403, ART 5404, CAST-P 5405, CAST-T 5406, SETS 5407, LOOP 5408, S1 5409, S2 5410, S3 5411, S4 5412, trial directions 5421, 5422, 5423. Stop your servers when you hand back.
- The dev page: `cd web && npx vite --config src/components/story/loop/dev/vite.config.ts --port <yours>` (ENGINE reshapes it for steps by T+45: `?beat=N&step=K`, `?board`, `?cast`, `?sets`, `?ring`, `?trial`, `?chapter`, `&still`, `&bare`, `&capture`; its README lists them). The capture: `node scripts/loop/capture.mjs` (usage at the top of the file). The browser launcher is `scripts/reel/paths.mjs`'s `launch()` (Playwright).

## Rules

- Edit only the files your lane owns (the brief's lanes table). If you need a contract change, keep coding against the contract, note it in your lane file and say so in your hand-back: the lead changes contracts on `loop2`.
- Commit small logical steps on your branch. **Push nothing.** Never commit to `loop2` or `main`. The lead merges your branch into `loop2`. Take everyone else's merged work with `git merge --no-edit loop2`.
- Every commit builds: `cd web && npm run build && npx tsc --noEmit -p api`. A thing that does not work yet is hidden, never left broken.
- Your lane file is `docs/loop2/lanes/<lane>.md` (create it): what is done, what is open, your current list, and every call you made, one line each. A fresh agent must be able to take your lane from it, the brief and `docs/loop2/ART.md`.
- Ask the founder nothing; he is asleep. Make the smallest sensible call and log it.
- No paid call. No Anthropic call (chapters 1 to 5 are checked on fixtures, `?mock=1`), no voice. fal only for ART and the three trial directions, through `uv run scripts/fal_call.py` only (`verify` and `price` first; the caller's own cap; at most 1 USD per lane), never a person, text, number or logo in a picture.
- Do not dispatch agents. Do not run `/kit:verify` or any skill that starts its own agents. Never Fable or Mythos; never set `CLAUDE_CODE_EFFORT_LEVEL`.
- Leave alone: `web/server/`, `web/api/`, `web/shared/`, `contract/`, `model/`, `web/content/model/`, `web/content/numbers.json`, `web/content/agents.json`, `design/`, chapters 1 to 5, the 3D, every other page. The reference repos (`~/code/make-it-count`, `~/code/gsap-skills`, the kit) are read only.
- GSAP only through KIT's `useTimeline` (`loop/kit/timeline.ts`), and only once KIT's log says its proof passed. Before writing GSAP, read `~/code/gsap-skills/skills/` gsap-core, gsap-timeline, gsap-plugins, gsap-react and gsap-performance.
- A scene is a picture of `t` (and of `life` for idle motion that says nothing new). No `Date.now()`, no `Math.random()`, no CSS animation inside a scene: anything random comes from a seed.

## Paths

`loop/` is `web/src/components/story/loop/`. The contracts are in the brief's "The contracts". Stubs the lead laid down on `loop2` so every lane compiles from T+0: `loop/data.ts` (`Summit`, `summit`, `EMPTY_SUMMIT`), `loop/ring/index.tsx` (`Ring`), `loop/Arrival.tsx` (`Arrival`), `loop/sets/index.tsx` (`BccSet`, `CitySet`, `MachineSet`, `BCC_ANCHORS`, `CITY_ANCHORS`, `MACHINE_ANCHORS`). Replace your own stubs; keep their exports and props.

References: Fanproof `~/code/make-it-count` (scenes in `web/src/site/scenes/`, live at https://make-it-count-tau.vercel.app/tour/mind); `~/code/gsap-skills/skills/`; the anchors (Fanproof's frames and round 1's posters) in `$OUT2/anchors/`; round 1's pack at `~/Desktop/indore-saathi-loop-1/`.

## Hand-back (each round)

Commit. Append a hand-back note to your lane file: what landed, what is hidden, the paths of your contact sheets (12 frames at 1280x720) and end frames (1920x1080) under `$OUT2/<lane>/`, the perf line. Then end your turn with a short report to the lead: what landed, the paths, your branch name and last commit, what the lead must decide. The lead answers with one list (at most seven items, worst first) and you go on.
