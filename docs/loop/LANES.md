# B13 lanes: how this run works

Read the brief whole first: [docs/briefs/B13-the-loop.md](../briefs/B13-the-loop.md). Then your lane's section, "The contracts", "The six beats", "The look, and what makes a scene good", "Looking" and "Leave alone".

## The clock (IST, 9 Dec 2026)

Start 18:16. T+30 **18:46** contracts merged. T+45 **19:01** style picked. T+80 **19:36** storyboards, cast sheet and stage reviewed. T+130 **20:26** floors merged. T+170 **21:06** last hand-back. T+185 **21:21** freeze. Hard stop 22:16. Check the time with `TZ=Asia/Kolkata date +%H:%M`. Never extend a cut-off: at a cut-off, what is committed and builds is what exists.

## Where you work

- Your worktree: `/Users/hrishikesh/code/indore-saathi/.claude/worktrees/loop-<lane>` on branch `loop-<lane>`, cut from `loop`. Work only there: `cd` into it in every command, or use absolute paths. The main checkout (`/Users/hrishikesh/code/indore-saathi`) is on main: never edit it.
- `web/node_modules` is a symlink to the main checkout's: never `npm install`, never `npm ci`.
- Your dev-server port: lead 5300, ENGINE 5301, FIGS 5302, CAST 5303, S1 5304, S2 5305, S3 5306, S4 5307. Stop your servers when you hand back.
- Generated output (frames, contact sheets, scratch) goes under your worktree's `out/loop/<lane>/` (gitignored).

## Rules

- Edit only the files your lane owns (the brief's lanes table). The lane guard (`.kit/lane.json`) blocks the rest. If you need a contract change, keep coding against the contract, note it in your lane file and say so in your hand-back: the lead changes contracts on `loop`.
- Commit small logical steps on your branch. **Push nothing.** Never commit to `loop` or `main`. The lead merges your branch into `loop` at the cut-offs and at each hand-back. Take everyone else's merged work with `git merge --no-edit loop` in your worktree: your files never conflict with theirs.
- Every commit builds: `cd web && npm run build && npx tsc --noEmit -p api`. A thing that does not work yet is hidden, never left broken.
- Log every call you make in `docs/loop/lanes/<lane>.md` (create it), one line each: the smallest sensible call. Ask the founder nothing; he is away.
- No paid call. (CAST alone may make one fal still prop, through `scripts/fal_call.py` only, under `KIT_FAL_CAP_USD=3`.) Fixtures (`?mock=1`) unless a live turn is the point.
- Leave alone: `web/server/`, `web/api/`, `web/shared/`, `contract/`, `model/`, `web/content/model/`, `web/content/numbers.json`, `web/content/agents.json`, chapters 1 to 5, the 3D, every other page.
- Do not dispatch agents. Never Fable or Mythos; never set `CLAUDE_CODE_EFFORT_LEVEL`.

## The engine

Fanproof's scene engine, copied by the lead into `web/src/components/story/loop/engine/`: `kit.ts` (C, SAFE_W 1200, SAFE_H 900, GROUND 720, View, viewFor, ph, lin, smooth, shown, stride, tf, keys, cam, arc), `motion.ts`, `clock.ts` (useSceneTime with a rate; capture mode), `common.tsx` (nameSize, Big), `types.ts` (SceneArgs, SceneModule, Anchor).

The reference, **read only**: `~/code/make-it-count`. In `web/src/site/scenes/`: `STYLE.md`, `kit.ts`, `clock.ts`, `common.tsx`, `types.ts`, `Player.tsx`, `player.css`, `cast.tsx`, `dev/`; the bar: `register.tsx` (the smallest), `mind.tsx`, `rush.tsx`, `home.tsx`. Also `web/src/site/pictures/motion.ts`, `contract/walk.md` section 5, `docs/briefs/MIC-05-refinements.md` section 6. Never edit, commit or push there. This run does not use the kit's Stage module (`~/code/hrishikesh-kit/stage/`); ignore `stage/README.md` and `stage/scenes/`.

## Stubs the lead laid down (so every lane compiles from T+0)

`loop/data.ts` (Thread, threadOf), `loop/figs.ts` (fig, say, words, figs), `web/content/story/loop.json` (appendix A, figures as `{{KEY}}`; its label keys are the contract for `say`), `web/content/story/loop.figs.json` (empty until FIGS's script writes it), `loop/cast/index.tsx` (every cast piece as a named plain shape), `loop/cast/trial.tsx` (`Trial({dir})`), `loop/cast/sheet.tsx` (`CastSheet({page})`, `SHEET_PAGES`), `loop/scenes/b1-reports.tsx` to `b6-ninety.tsx` (`stubBeat`), `loop/scenes/index.ts` (the registry, the lead's), `loop/Future.tsx` (`Future({arrived, still})`). Replace your own stubs; keep their exports and props.

- A beat file's default export is its `SceneModule`. Inside a beat, `say(key)` and `fig(key)` come from `SceneArgs`: `say` is bound to the beat (keys: loop.json `beats[n].labels`), `fig` reads numbers.json or loop.figs.json's `keys`. Everything in loop.figs.json is also importable: `import { figs } from '../figs'`.
- Paths: `loop/` is `web/src/components/story/loop/`.

## Seeing your work

ENGINE lands the dev page by about 18:45: `cd web && npx vite --config src/components/story/loop/dev/vite.config.ts --port <your port>`, then `?beat=N` (scrub bar, key moments, `&still`, `&capture`), `?board`, `?cast`, `?trial`. ENGINE's `scripts/loop/capture.mjs` films it (frames to a 12-frame contact sheet at any size, perf, still, mp4); its usage is at the top of the file. The browser launcher is `scripts/reel/paths.mjs`'s `launch()` (Playwright). Until the dev page lands, code against the stubs and the type-check.

## Hand-back (each round)

Commit. Append a hand-back note to `docs/loop/lanes/<lane>.md`: what landed, what is hidden, the contact sheet's path (12 frames at 1280x720, under `out/loop/<lane>/`), the perf line (frames over 50 ms at 1920x1080). Then end your turn with a short report to the lead: what landed, the sheet's path, what the lead must decide. The lead answers with one list (at most five items, worst first) and you go on.
