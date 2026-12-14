# CLAUDE.md: Indore Saathi

## Purpose

Indore Saathi: Indore's AI companion for visitors, citizens and the city. It turns what people say, by voice or text with a live photo, into a live, shared city map; department agents and simulated crews act on it; and a real learning model, trained and validated on simulated history, helps the city decide better. WhatsApp is the next channel: the adapter is built and a real message has reached the map; replies go live once Meta verifies the business. For the Build 2036 hackathon (Hack2skill, 11th TiE Global Summit 2026, Indore), The Rise of New India challenge.

Repo Zugzwang-world/indore-saathi, started 26 Nov 2026, tempo **marathon**. Judging lens: no criteria are published; the portal shows an AI Evaluation Score, so the problem, the fit with the challenge, the architecture and the working proof must each be stated in explicit words in the brief, the deck and the README; the top 10 then demo in person on 14 Dec.

Read first: [docs/thinking-partner/BRIEF.md](docs/thinking-partner/BRIEF.md) (the agreed concept and the Decided table), then NOW.md (where we are), OPEN.md, DECISIONS.md and DEMO.md in the same folder. A marathon also keeps PLAN.md, CHECKLIST.md and RESEARCH.md. A sprint uses only problem, BRIEF, NOW, OPEN, DECISIONS and DEMO, plus RESEARCH.md when kickoff came with a carry-in from an earlier chat.

## Working style

- A prototype, not production. No security, compliance, licensing or production hardening, and no tests, reviews or gates beyond what the demo or the judging needs. Whatever the judges score or the demo shows is product, not overhead.
- Key handling is the one exception: keys never pass through chat or git, and no script prints a key value. Keys live in `~/.config/kit/keys.env`; `machine/key-pull NAME...` in the kit puts the ones this repo needs into `.env` (gitignored). For a missing key, run `machine/key-ask NAME` from the kit: it opens a hidden macOS input box on the founder's screen and pipes what he pastes into `machine/key-add`. Tell him in one line that the box is open; never ask for a key in chat, never send him to Terminal.
- When an instruction does not fit reality, pick the sensible option, log it in DECISIONS.md and keep moving.
- Never use Fable or Mythos models (one exception by the founder's word for B18, C115: Claude Code's advisor tool may be set to Fable 5.2; no session or agent runs on it). Never set `CLAUDE_CODE_EFFORT_LEVEL`: it overrides the `effort` in every agent file (`machine/check.sh` fails while it is set).

## Roster

The kit plugin supplies the agents; the idea's own expert lives in `.claude/agents/expert.md`.

| Role | Model | Job |
| --- | --- | --- |
| Coordinator | Opus 5.5 xhigh (main session) | Plans, dispatches, merges, keeps the thinking-partner files current |
| builder | Opus 5.5 xhigh, own worktree | M and L lane work |
| builder-fast | Sonnet 5.5 xhigh, own worktree | Well-specified lanes, data, text, batch work |
| reviewer | Opus 5.5 xhigh, read-only | Quick pass before merging L work: does it run, does it break the demo |
| verifier | Sonnet 5.5 xhigh | Walks DEMO.md on the live preview; writes only under docs/verify/ |
| scout | Haiku 5.5 xhigh, web and read only | Facts with date and source; never fills gaps from memory |
| scene-builder | Opus 5.5 xhigh, own worktree | A new Stage scene |
| player-builder | Opus 5.5 max, own worktree | Builds the Stage player (only when the idea needs it) |
| expert | Opus 5.5 xhigh | This idea's domain questions |

The advisor is Opus 5.5. Text work (decks, copy) runs on Sonnet 5.5 xhigh.

**Finals roster (founder, 8 Dec 2026, until Demo Day on 14 Dec): this overrides the table above.** Every role runs on Opus 5.5 at xhigh: the Coordinator, builder, builder-fast, reviewer, verifier, scout, scene-builder, expert and all text work. Max effort only for the reviewer's last read before a production push. It is set **per dispatch**: every Agent call passes `model: "opus"` and `effort: "xhigh"` (the reviewer's last read: `effort: "max"`), which override the kit's agent files; the kit itself is not edited and no project agent file is added. Never Fable or Mythos; never set `CLAUDE_CODE_EFFORT_LEVEL`.

## Sizing

- **S**: one file or a small fix; the Coordinator does it directly, no brief.
- **M**: a module or a feature across a few files; a builder in a worktree, or the Coordinator if nothing runs in parallel.
- **L**: a cross-cutting feature or a new subsystem; a builder in a worktree, then a reviewer pass before merge.

## Git and shipping

`main` always runs. Lanes work in their own worktree and commit small logical steps.

- **Sprint**: lanes rebase and push straight to main. Ship = `git fetch origin && git rebase origin/main`, run the build, then `git push origin HEAD:main`. Push rejected: fetch, rebase, build, push again. Main deploys on every push, so it must deploy cleanly at all times: get it working end to end with placeholders, then improve in place.
- **Marathon**: lanes commit on their own branch. The Coordinator merges when the piece runs, integrates on main and pushes.
- **Local dry run** (kickoff `--local`, no origin): lanes commit on their worktree branch; the Coordinator merges into main locally and pushes nothing.

After every merge (sprint: every push that lands a lane) the Coordinator rewrites NOW.md and pushes, so the thinking partner stays current.

## Lanes

Each lane edits only its own folders. A lane that needs a contract change (a file format, a script's flags) stops and asks the Coordinator, who changes the contract on main first. The Coordinator writes `.kit/lane.json` into each worktree; the lane guard reads it. `/kit:freeze` sets or clears it.

| Lane | Agent | Folders |
| --- | --- | --- |
| Coordinator | main session | docs/ (but docs/deck/, docs/video/, docs/submission.md, docs/DEMO-DAY.md), CLAUDE.md, .claude/, contract/, design/, web/shared/, web/src/App.tsx, web/src/lib/api.ts, web/package.json, web/package-lock.json, web/vercel.json, web/vite.config.ts, web/tsconfig.json, web/api/tsconfig.json |
| API-1 | builder | web/server/seed.ts, web/server/content.ts, web/server/officials/, web/server/memory/, web/api/official/, web/api/memory.ts, web/api/memory/ |
| API-2 | builder | web/api/whatsapp.ts, web/api/wa-outbox.ts, web/server/whatsapp/ |
| API | builder | web/api/, web/server/, supabase/ (phase 1 and wave 2 fixes, when no API-1 or API-2 lane runs on the same files) |
| UI-1 | builder | web/src/pages/OfficialPage.tsx, web/src/pages/MemoryPage.tsx, web/src/components/officials/, web/src/components/memory/, web/src/lib/officials.ts, web/src/lib/memory.ts |
| UI-2 | builder | web/src/components/tour/, web/src/lib/tour.ts, web/src/pages/ChatPage.tsx, web/src/pages/chat.css, web/src/pages/MapPage.tsx, web/src/pages/map.css |
| UI | builder | web/src/, web/index.html (phase 1 and wave 2 fixes, when no UI-1 or UI-2 lane runs on the same files) |
| Data | builder-fast | web/content/, web/public/, scripts/bench/, scripts/seed/ |
| Media | builder-fast | README.md, docs/submission.md, docs/DEMO-DAY.md, docs/deck/, docs/video/, scripts/deck/, scripts/video/, scripts/tts.py |
| PHONE (B10) | builder | web/src/pages/StoryPage.tsx, web/src/components/story/ReportPanel.tsx, web/src/components/story/citizen/, web/src/pages/ChatPage.tsx, web/src/pages/chat.css, web/src/lib/story.ts, web/src/lib/tour.ts |
| REEL (B10) | builder | scripts/reel/, web/public/reel/, web/src/components/story/landing/ |
| SURFACE (B10) | builder-fast | web/src/components/Architecture.tsx, web/src/components/story/learn/, web/src/components/story/LearnPanel.tsx, web/src/pages/PresenterPage.tsx, presenter.css, PrivacyPage.tsx, privacy.css, web/src/components/officials/fixtures.ts, web/src/lib/officials.ts, web/index.html, web/public/og.*, scripts/share/ |
| API (B10) | builder | web/api/, web/server/, web/src/components/ops/, web/src/components/story/ops/, web/src/components/story/CityPanel.tsx, web/src/lib/ops.ts, web/public/audio/fillers/ |
| DOCS (B10) | builder-fast | docs/deck/readme.md.tpl, docs/deck/facts.json, docs/deck/form.md.tpl, scripts/deck/fill.py, README.md (generated), docs/readme/, docs/README.md, docs/verify/README.md |
| STAGE (B12) | builder | web/src/pages/StoryPage.tsx, web/src/components/story/story.css, spot.tsx, stage.ts, Rail.tsx, web/src/lib/story.ts, web/src/lib/cards.ts, web/src/components/cards/, web/content/story/beats.json, web/content/story/cases.json |
| LAND (B12) | builder | web/src/components/story/landing/, web/content/story/hook.json, scene/GameSlider.tsx, scene/slider.css, web/content/story/slider.json, the model label in scene/GuidePhone.tsx |
| REPORT (B12) | builder | ReportPanel.tsx, citizen/LiveMap.tsx, citizen/pins.ts, citizen/StepTrail.tsx, citizen/mirror.ts, citizen/citizen.css, web/src/pages/ChatPage.tsx, chat.css |
| SEES (B12) | builder | web/src/components/story/sees/ |
| ROOM (B12) | builder | web/api/story/join.ts, web/server/story/, web/content/story/neighbours.json, web/content/flows.json, web/src/lib/storyRoom.ts, web/src/lib/tour.ts, the route's types in web/shared/types.ts and its section in contract/README.md |
| CITY (B12) | builder | CityPanel.tsx, web/src/components/story/ops/, web/src/components/ops/, web/src/lib/ops.ts, web/src/pages/CrewPage.tsx, crew.css, web/src/components/crew/ |
| LEARN (B12) | builder | LearnPanel.tsx, web/src/components/story/learn/ except BUILT's files, helpers in web/src/components/model/files.ts |
| BUILT (B12) | builder | learn/Stack.tsx, learn/journey/, learn/Closing.tsx, learn/tech/ |
| ENGINE (B13) | builder | web/src/components/story/loop/engine/, loop/LoopPanel.tsx, loop/Dial.tsx, loop/Posters.tsx, loop/loop.css, loop/dev/, scripts/loop/capture.mjs, web/src/components/story/LearnPanel.tsx, chapter 6's lines in web/src/pages/StoryPage.tsx and story.css |
| FIGS (B13) | builder | scripts/loop/figs.py, scripts/loop/check.mjs, scripts/loop/pack.mjs, web/content/story/loop.figs.json, web/content/story/loop.json, loop/figs.ts, loop/data.ts, loop/words.ts |
| CAST (B13) | scene-builder | web/src/components/story/loop/cast/ |
| S1 (B13) | scene-builder | loop/scenes/b1-reports.tsx, loop/scenes/b5-crews.tsx, loop/scenes/map.tsx |
| S2 (B13) | scene-builder | loop/scenes/b2-signals.tsx, b2-parts.tsx, b3-history.tsx, b3-parts.tsx |
| S3 (B13) | scene-builder | loop/scenes/b4-trees.tsx, b4-tree.tsx |
| S4 (B13) | scene-builder | loop/scenes/b6-ninety.tsx, b6-props.tsx, loop/Future.tsx, future-art.tsx, future.css |
| ENGINE (B14) | builder | loop/engine/ except kit.ts and motion.ts, loop/LoopPanel.tsx, loop/loop.css, loop/Posters.tsx, loop/scenes/index.ts, loop/dev/, scripts/loop/capture.mjs, web/src/components/story/LearnPanel.tsx, chapter 6's lines in StoryPage.tsx and story.css |
| KIT (B14) | builder | loop/kit/, loop/engine/kit.ts, loop/engine/motion.ts |
| FIGS (B14) | builder | scripts/loop/figs.py, room.mjs, hook.mjs, check.mjs, pack.mjs, web/content/story/loop.figs.json, loop.json, loop/figs.ts, loop/data.ts, loop/words.ts |
| ART (B14) | builder | loop/art/, docs/loop2/ART.md, web/public/loop/ |
| CAST-P (B14) | scene-builder | loop/cast/people/ |
| CAST-T (B14) | scene-builder | loop/cast/things/, loop/cast/system/, loop/cast/index.tsx, loop/cast/sheet.tsx |
| SETS (B14) | scene-builder | loop/sets/ |
| LOOP (B14) | scene-builder | loop/ring/, loop/Arrival.tsx, loop/Future.tsx, loop/future.css, loop/future-art.tsx |
| S1 to S4 (B14) | scene-builder | loop/scenes/b1/ and b5/ (S1), b2/ and b3/ (S2), b4/ (S3), b6/ (S4) |
| GATE (B14) | builder | docs/verify/loop2-*.mjs, docs/verify/loop2-*.json, docs/verify/loop2-gateM*.md, docs/loop2/DEMO-M.md |
| LEAD (B15) | main session | loop/engine/ except kit.ts and motion.ts, loop/LoopPanel.tsx, loop/loop.css, loop/Posters.tsx, loop/scenes/index.ts, loop/kit/plain.tsx, loop/dev/, scripts/loop/capture.mjs, scripts/loop/pack.mjs, docs/loop3/, docs/verify/loop3-* |
| FIGS (B15) | builder | scripts/loop/figs.py, room.mjs, check.mjs, web/content/story/loop.figs.json, loop.json, loop/figs.ts, loop/data.ts, loop/words.ts |
| SIG (B15) | scene-builder | loop/scenes/b2/ |
| HIST (B15) | scene-builder | loop/scenes/b3/ |
| TREE (B15) | scene-builder | loop/scenes/b4/ |
| EDGE (B15) | builder | loop/scenes/b1/, b5/, b6/, loop/Arrival.tsx, loop/Future.tsx, loop/future.css, loop/future-art.tsx |
| LEAD (B16) | main session | loop/engine/ except kit.ts and motion.ts, loop/LoopPanel.tsx, loop/loop.css, loop/Posters.tsx, loop/scenes/index.ts, b5/index.tsx, b6/index.tsx, loop/kit/plain.tsx, loop/dev/, scripts/loop/capture.mjs, pack.mjs, pace.mjs, docs/loop4/, docs/verify/loop4-* |
| FIGS (B16) | builder | scripts/loop/figs.py, room.mjs, check.mjs, web/content/story/loop.figs.json, loop.json (the words outside the scene lanes' beats), loop/figs.ts, loop/data.ts, loop/words.ts |
| KIT (B16) | builder | loop/kit/info.tsx, loop/kit/info.dev.tsx |
| TREE (B16) | scene-builder | loop/scenes/b4/ |
| ANSWER (B16) | scene-builder | loop/scenes/b5/answers/ |
| CREWS (B16) | scene-builder | loop/scenes/b5/cover/ |
| CLOSE (B16) | scene-builder | loop/scenes/b6/closes/, loop/ring/ (the closing lap only) |
| RESULT (B16) | scene-builder | loop/scenes/b6/result/, loop/scenes/b6/aim/, the clock prop in b6/ready.tsx |
| EDGE (B16) | builder | loop/scenes/b1/, b2/, b3/, loop/Arrival.tsx, loop/Future.tsx, loop/future.css, loop/future-art.tsx |
| LEAD (B18) | main session | loop/engine/ except kit.ts and motion.ts, loop/LoopPanel.tsx, loop/loop.css, loop/scenes/index.ts, b4/index.tsx, loop/kit/, loop/cast/, loop/sets/, loop/art/, loop/dev/, scripts/loop/capture.mjs, pace.mjs, docs/polish/, docs/verify/polish-*, the merges to main |
| FIGS (B18) | builder | scripts/loop/figs.py, check.mjs, web/content/story/loop.figs.json, loop.json, loop/figs.ts, loop/data.ts, loop/words.ts, loop/scenes/b1/ |
| TABLES (B18) | scene-builder | loop/scenes/b2/, loop/scenes/b3/ |
| TREE (B18) | scene-builder | loop/scenes/b4/one.tsx and its cues |
| LIST (B18) | scene-builder | loop/scenes/b4/climb.tsx and its cues |
| SORT (B18) | scene-builder | loop/scenes/b5/answers/, loop/scenes/b5/cover/, b5/index.tsx |
| CLOSE (B18) | scene-builder | loop/scenes/b6/closes/, loop/ring/ |
| ECON (B18) | scene-builder | loop/scenes/b6/result/, loop/scenes/b6/aim/ |
| STAGE (B18) | builder | Reset, the recorded run and the stall line: web/src/pages/StoryPage.tsx, ChatPage.tsx, chat.css, web/src/components/story/Rail.tsx, stage.ts, story.css, web/src/lib/tour.ts |
| COST (B18) | builder | scripts/bench/cost_split.py, web/content/cost_split.json, web/content/numbers.json (the keys cost.py writes), docs/deck/cost_inputs.json, web/src/pages/PresenterPage.tsx, presenter.css, the two constants of C108 in web/server/spend.ts |
| GATE (B18) | builder | docs/verify/polish-gateU*.mjs, docs/verify/polish-gateU*.md |

Each run's lanes are in its brief (`docs/briefs/`); B10, the core code freeze (`docs/briefs/B10-core-freeze.md`), ran PHONE, REEL, SURFACE, API and DOCS in parallel, with a read-only AUDIT. After B10 the founder's changes are user flow, look and words only. B12, the stage cut round 1 (`docs/briefs/B12-stage-round-1.md`, log `docs/stage/LOG.md`), ran STAGE, LAND, REPORT, SEES, ROOM, CITY, LEARN and BUILT in parallel on branch `stage`, with ROOM's join route as the one exception to the finals freeze (DECISIONS 247). B13, the loop (`docs/briefs/B13-the-loop.md`, log `docs/loop/LOG.md`), ran ENGINE, FIGS, CAST and S1 to S4 in parallel on branch `loop`, with the server, API, shared types, contract and model left alone (DECISIONS 250 to 257); chapter 6 is now `web/src/components/story/loop/`, and B12's LEARN and BUILT folders are gone. B14, the loop round 2 (`docs/briefs/B14-loop-round-2.md`, log `docs/loop2/LOG.md`), ran ENGINE, KIT, FIGS, ART, CAST-T, CAST-P, SETS, LOOP, S1 to S4 and GATE on branch `loop2`, with the same paths left alone (DECISIONS 258 to 268); chapter 6 is fourteen hand-stepped steps drawn from a kit, a cast and three sets, and B13's scene files (`loop/scenes/b*.tsx`, `map.tsx`, `Dial.tsx`, the old cast) are gone. B15, the loop round 3 (`docs/briefs/B15-loop-round-3.md`, log `docs/loop3/LOG.md`), ran FIGS, SIG, HIST, TREE and EDGE on branch `loop3` with the same paths left alone (DECISIONS 270 to 277), live since 10 Dec 18:28 IST (tag `loop3`); chapter 6 is eleven steps in nine presses following one report (the bins at BCC Food Court), beats 2 to 4 plain tables and a tree from `loop/kit/plain.tsx`, with no orbs anywhere, the ring's included. B16, the loop round 4 (`docs/briefs/B16-loop-round-4.md`, log `docs/loop4/LOG.md`), ran KIT, FIGS, TREE, ANSWER, CREWS, CLOSE, RESULT and EDGE on branch `loop4` with the same paths left alone (DECISIONS 278 to 300), live since 11 Dec 03:02 IST (tag `loop4-live`); chapter 6 is eleven steps in eleven presses, presses 4 to 10 rebuilt to the founder's notes R72 to R82: one tree with its gauges, the climb on the chief's list, the answer (two answers per place, then a priority), the crews, the loop closed with the history curve, the result with the cost per query and its sum, and 2036; every rebuilt step is paced by `scripts/loop/pace.mjs` (900 ms + 300 ms a word) and drawn from `loop/kit/info.tsx`. B18, the final polish (`docs/briefs/B18-final-polish.md`, log `docs/polish/LOG.md`), ran FIGS, TABLES, TREE, LIST, SORT, CLOSE, ECON, STAGE, COST and GATE on branch `polish` with the same paths left alone (DECISIONS 302 on); the live path (Reset on the rail and Shift+R, the recorded run on Shift+F, the stall line, the presenter's live check, 300 tour turns a day) went to production first (tag `polish-stage`); an outage from about 00:35 stopped the run before the freeze (DECISIONS 308); on the founder's word the next morning round 5 shipped after gate U and the reviewer (DECISIONS 309, 14 Dec 09:26, tag `polish-live`): chapter 6 is ten screens in 43 presses, one block a press (motion at most 4 s; `pace.mjs`), one written form per figure from `loop.figs.json`, nothing under 18 px at 1280x720 (`capture.mjs words`); two presses merge with `"hold": false` on the first block in `loop.json`.

The interfaces between lanes are in [contract/README.md](contract/README.md) and [web/shared/types.ts](web/shared/types.ts) (/kit:scope, 26 Nov 2026).


Only the Coordinator edits docs/thinking-partner/ and this file. The thinking partner writes briefs into docs/briefs/.

## Thinking-partner habit

The claude.ai Project reads this repo live and has docs/ and CLAUDE.md synced as the fallback. At the end of every work session and after every merge:

1. Rewrite `docs/thinking-partner/NOW.md`: date and time, stage, what exists, what is next, blockers, founder asks.
2. Update DECISIONS.md, OPEN.md or DEMO.md when they changed; new findings go to RESEARCH.md (marathon).
3. Commit and push.

Briefs from the thinking partner land in `docs/briefs/`. Build from the brief you are given and say so in the hand-back.

## Founder communication

- The founder is the only human. He works by voice, does no coding and no clerical work, and supervises.
- Reports are short and voice-friendly: plain sentences, no tables or code unless asked.
- Ask him only for what you cannot do: logins, browser approvals and keys. One line each.
- Ask him only questions that really matter to the project (product, story, demo, judging) or that you need to understand his intent. Never ask process, logistics or format questions: settle those yourself and say what you decided in one line (founder, 29 Nov 2026).
- His files (AirDrop, Downloads) land in `inbox/` and `private/`; names never matter, read them by content. Both are gitignored: never commit them or put them on Vercel.

## Verify before relying

Check every CLI name, version, endpoint, model ID, frontmatter key and free-tier limit on the web (or with the scout) before relying on it, and note the date and source. Mark anything you could not confirm as unverified.

## Habits for long work

- **Long runs on frozen code.** Renders, sweeps and evals run from their own worktree at a fixed commit (`git worktree add ../<name>-run <commit>`), never from the live checkout, so edits cannot change a run in flight.
- **Shared caches.** Downloaded assets, model weights and package caches live in one folder outside the repo, shared by every worktree, never rebuilt per worktree. A lane worktree links `web/node_modules` to the main checkout's (`ln -s`) instead of installing again.
- **One source for numbers.** Every number in a deck, video or README is read from one source file and refreshed by one command; never typed by hand in two places.
- **Spend ledgers with hard stops.** Paid APIs go through their module's ledger (`out/spend/<module>.jsonl`) and refuse a call past the cap. No paid call outside it.
- **Disk.** Keep at least 20 GB free on the home volume; delete renders and `node_modules` copies you no longer need.
- Generated output goes under `out/` (gitignored). Large releases go to Hugging Face, not git.
- macOS has no `timeout`: use `perl -e 'alarm N; exec @ARGV' cmd ...`. Shell scripts must run under the system bash 3.2.

## Commands

- Install: `cd web && npm ci`
- Run: `cd web && npm run dev` (plain Vite; `/api` runs only under `vercel dev` or on Vercel)
- Build: `cd web && npm run build` (tsc, then vite build)
- Deploy: Vercel project `indore-saathi`, root `web/`, linked to this repo: every push to main deploys, every branch gets a preview
- Shared live state: `supabase/schema.sql` on the linked Supabase project (`supabase db query --remote -f supabase/schema.sql`); the server reads and writes it through `web/server/sharedState.ts`, and the browser reaches it only through `/api` (`web/src/lib/api.ts`)
- Voice: `uv run scripts/tts.py say "One line." --out out/tts/line.mp3` (spend ledger, cap 3 USD)
- fal: `uv run scripts/fal_call.py run MODEL --input @payload.json --est-usd auto --out out/fal` (spend ledger, cap 5 USD)
- Blender: `scripts/blender/run_blender.sh LABEL blender/SCRIPT.py -- ARGS` (one Blender at a time, machine-wide)
- Video: `scripts/video/make_video.sh` (edit list `docs/video/edit.yaml`)
- Deck: `uv run scripts/deck/build_deck.py --template docs/deck/template.pptx --content docs/deck/deck.yaml --out out/deck/deck.pptx`, then `uv run scripts/deck/render_deck.py out/deck/deck.pptx --max-mb 5`
- Smoke, per module: `$KIT_HOME/modules/<module>/smoke.sh --repo .`
- Type-check the server code: `cd web && npx tsc --noEmit -p api`
- Smoke, free (every route at 1440x900 and 390x844: loads, no error, no sideways scroll, no banned words, honest labels; no paid call): `node scripts/gate/smoke.mjs URL` (a protected preview: `vercel env run -- node scripts/gate/smoke.mjs URL`)
- The reel, both cuts (one live run, about 0.4 USD of the site's budget): `scripts/reel/run.sh URL`; the README's snapshots: `vercel env run -- node scripts/reel/shots.mjs --url URL --readme`
- Benchmark (writes `web/content/numbers.json`, the one source of numbers): `uv run scripts/bench/run.py --url https://indore-saathi.vercel.app`
- Reset a room: `curl -X POST 'https://indore-saathi.vercel.app/api/reset?room=demo'` (the city room is reseeded with `scripts/seed/`)
- Deck numbers: `build_deck.py ... --numbers web/content/numbers.json`

Kit commands: `/kit:office-hours`, `/kit:scope`, `/kit:shotgun`, `/kit:freeze`, `/kit:verify`, `/kit:deck`, `/kit:motion`, `/kit:learn`.
