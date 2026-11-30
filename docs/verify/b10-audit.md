# B10 audit: what a stranger would trip on

The AUDIT pass of B10 (docs/briefs/B10-core-freeze.md, "AUDIT, then the sweep"): a read-only reviewer (Opus 5.5) read branch `b10` at 6d89f5d on 30 Nov 2026, from 19:12 to 19:31 IST. It built an import graph from `web/src/main.tsx` and every `web/api/*.ts`, scanned for unused exports, ran both type-checks (exit 0), started every script the README or CLAUDE.md names with `--help` (offline), ran `bash -n` on the shell scripts and `check_form.py --crlf`. The lead saved its list here; the **Status** of each item is the sweep's (filled in at the sweep: done, kept and logged, or a lane's).

## 1. Unused files, exports and dependencies (web/)

| # | Item | Fix proposed | Status |
| --- | --- | --- | --- |
| 1.1 | `web/src/components/tour/Stage.tsx`, `Card.tsx`, `Hood.tsx`, `Merge.tsx`, `Ops.tsx`: nothing imports them | delete | done (sweep 2, d3bfd4a) |
| 1.2 | `web/src/components/story/StoryMap.tsx`: imported and named by nothing | delete | done (sweep 2) |
| 1.3 | `web/src/lib/sharedState.ts`: imported by nothing; CLAUDE.md names it as the client | delete; CLAUDE.md says the browser reaches state through `/api` | done (sweep 2, with CLAUDE.md) |
| 1.4 | `web/src/components/tour/story.ts` and `tour.css` still live (used by `lib/tour.ts`, ChatPage, MapPage, CityPanel) under the old folder name | keep and log; rename after the freeze | kept and logged: the folder name stays until after the freeze |
| 1.5 | Exports used nowhere: `lib/tour.ts` loadTour, saveTour, watchPlan, OPS_LINE, mockCloseFoodCourt; `bits.tsx` KindSwatch; `look.ts` KIND_COLOR; `cards.ts` lastOf; `components/model/files.ts` fix2; `citizen/mirror.ts` Caption; `citizen/darklane.ts` DARK_LANE_FROM_DATA, DARK_LANE_LABEL; `landing/content.ts` HOOK_FROM_DATA; `server/model/files.ts` ROW_BY_KEY; `server/model/live.ts` dayTypeOfDate; `server/ops/flowSamples.ts` finalPhoto; `shared/fixtures.ts` fixtureMap; `shared/types.ts` FEATURED_AGENTS, CATEGORIES, StoryFact | delete each, or drop `export` | done (sweeps 4 to 6), except FEATURED_AGENTS, CATEGORIES and StoryFact, kept as the contract's documented shapes |
| 1.6 | `LANG_HINTS` not used yet | the API lane's parsing should use it; check at merge | done: the API lane parses lang_hint with it (web/api/turn.ts) |
| 1.7 | Dependencies: every entry in `web/package.json` is imported; opusscript and mpg123-decoder only by the parked WhatsApp voice path | keep (the adapter stays) | kept |
| 1.8 | Tooling kept on purpose: `web/src/lib/look-sync.mjs`; `web/server/whatsapp/fixtures/*.json` and `post.mjs` (placeholder numbers and Meta's sample ids) | keep; the repo map mentions them | kept; the repo map names them |

## 2. Lines that describe things that are gone

| # | Item | Fix proposed | Status |
| --- | --- | --- | --- |
| 2.1 | CLAUDE.md:5 "one WhatsApp assistant" (and project/PROJECT_INSTRUCTIONS.md:1); :63 lane UI-2 lists the deleted TourPage.tsx; :68-70 night-run and "3D lane is out" history | edit (the lead's file; the Purpose line at the production step) | done at the production step (CLAUDE.md, PROJECT_INSTRUCTIONS.md) |
| 2.2 | contract/README.md:165 "`/` the live city map … WhatsApp room switch … `/tour`"; :244 `getPoints` | rewrite to the B8 page list; drop the word | done (sweep 3, 5ad0c39) |
| 2.3 | Comments naming the map at `/` or the tour as a page: MapPage.tsx:1 and :4, map.css:1, ChatPage.tsx:5, tour/story.ts:3, lib/tour.ts:1, tour.css:1 | edit to `/map` and "the story" | done (sweeps 3 and 6) |
| 2.4 | Stand-in comments no longer true: landing/content.ts:2 (hook.json exists), citizen/darklane.ts:2-3 (darklane.json exists) | edit | done (sweeps 5 and 6) |
| 2.5 | README.md (old): the tour, `/` as the map, WhatsApp as a working adapter, `capture.py` snapshots | DOCS rewrote it (merged 71ccf65) | done (DOCS) |
| 2.6 | docs/deck/form.md.tpl and docs/submission.md give `/tour` as the link | DOCS fixed the false lines | done (DOCS) |
| 2.7 | docs/deck/deck.yaml, docs/video/*, docs/DEMO-DAY.md, docs/deck/leave-behind/*, design/look.html, design/shotgun/2026-11-27-tour/* speak of the tour and WhatsApp | the submission pass, and the record | kept |
| 2.8 | Points and coins: no remnants in web/, scripts/ or content (only the "Removed" note and the seed check's guard) | none | done |

## 3. What a stranger would trip on

| # | Item | Fix proposed | Status |
| --- | --- | --- | --- |
| 3.1 | `.claude/skills/kit` is a tracked symlink to the builder's home folder; it dangles on any clone | untrack it (`git rm --cached`, `.gitignore`), keep the local link; log it | done (sweep 7, 8c16474): untracked and ignored, linked locally |
| 3.2 | `web/api/hello.ts`: the kit's template route; nothing calls it, the contract doesn't list it | delete | done (sweep 1, f3582c1) |
| 3.3 | `/Users/hrishikesh` paths in scripts/reel (make.mjs, record.mjs, run.sh, shots.mjs) | the REEL lane | done (REEL, scripts/reel/paths.mjs) |
| 3.4 | `/Users/hrishikesh` paths in 51 docs/verify scripts, docs/b10 and docs/story lane rules, a shotgun brief | keep as the record; docs/verify/README.md says so | done (DOCS) |
| 3.5 | `hook.standin.json`: now only a fallback; `scripts/reel/make.mjs` reads it for fallback captions | REEL drops it with make.mjs, or keeps both and logs it | kept and logged: REEL keeps the stand-in as the per-field fallback and make.mjs's caption fallback; the comment says so (sweep 5) |
| 3.6 | About 2.6 MB of B5 3D files in `web/public/3d/` that nothing loads (bcc.glb, rajwada.glb, their JSON, route.json, people_*.glb, four textures); blender/NOTES.md keeps them as B5's record | keep and log (the 3D scene is leave-alone) | kept and logged: B5's record, and the 3D scene is leave-alone |
| 3.7 | `web/public/samples/close-1.jpg` and `crew-cleared.jpg` are byte-identical, both referenced | keep (tiny) | kept |
| 3.8 | Identical files in the record: four `gate*-qr-decode.swift`, two pairs of gateF JSONs, design/look.html and a shotgun option | keep | kept |
| 3.9 | Large tracked files are all used (reel.mp4 5.3 MB, story-loop.mp4 1.9 MB, osm_corridor.json 2.0 MB, template.pptx 1.8 MB, crew-samples.json 1.4 MB, bundle.json 1.0 MB) | none | kept |
| 3.10 | `web/server/sharedState.ts:14` (and seed_city.py:60, tts.py:97, fal_call.py:101) point a stranger at the kit's `machine/key-pull` | point at `.env.example` → `.env` | done for the site (sweep 8, ada8353); the kit's own scripts keep their hint |
| 3.11 | `web/vercel.json` header rule for `/(assets|data|models|textures|media)/`: only `assets` exists | trim or keep | kept: harmless |
| 3.12 | Verify reports link screenshots that are not in git (`docs/verify/img/` is gitignored) | one line in docs/verify/README.md | done (DOCS) |
| 3.13 | No LICENSE file (a public repo with none is all rights reserved) | say so in the README | done (DOCS) |

## 4. The contract against `web/api/`

| # | Item | Fix proposed | Status |
| --- | --- | --- | --- |
| 4.1 | Every live route is documented and nothing listed is missing, except `/api/hello` | delete the route (3.2) | done (sweep 1) |
| 4.2 | `GET /api/crew/auto` exists; the contract lists only POST | add the GET | done (sweep 3) |
| 4.3 | `GET /api/ops/turn` and `GET /api/ops/flow` are in the B10 section but not yet in the code | the API lane adds them; check at merge | done (API, merged 758ecff) |
| 4.4 | `GET /api/guide` (warm) is mentioned only in passing | optional row | kept: the B10 section names the warm GETs |
| 4.5 | contract:44 lists the dependencies without @vercel/functions, opusscript, mpg123-decoder and three | edit, or point at web/package.json | done (sweep 3) |

## 5. Scripts the README or CLAUDE.md names

| # | Item | Fix proposed | Status |
| --- | --- | --- | --- |
| 5.1 | All exist; every Python script prints its usage offline; the shell scripts pass `bash -n`; look-sync `--check` and both type-checks pass | none | done |
| 5.2 | `scripts/video/capture.py` visits `/` expecting the map, and `/tour`; the old README named it for snapshots | DOCS dropped the lines; the script belongs to the submission pass (deck.yaml reads its shots) | done (DOCS) |
| 5.3 | `scripts/deck/leave_behind.py:33` and `:160` assert `.../tour` | the submission pass | kept |
| 5.4 | Not run because they write: CLAUDE.md's `supabase db query --remote` and the reset curl | none | kept |
| 5.5 | Need the private kit: `$KIT_HOME/modules/<module>/smoke.sh`, `machine/key-*`, `machine/check.sh` | the README's Run it says so | done (DOCS) |

## 6. `@ts-expect-error` and `eslint-disable`

| # | Item | Fix proposed | Status |
| --- | --- | --- | --- |
| 6.1 | No `@ts-expect-error`, `@ts-ignore` or `@ts-nocheck` anywhere | none | done |
| 6.2 | 14 `eslint-disable(-next)-line react-hooks/exhaustive-deps` comments, inert (the repo has no ESLint): PinDetail.tsx:47, RoomMap.tsx:180 and :197, OpsChat.tsx:194, LiveMap.tsx:83, Pitch.tsx:147, :182 and :192, GuidePhone.tsx:54 and :175, MapPage.tsx:331, StoryPage.tsx:165, :263 and :314 | keep: they mark deliberate dependency lists; no churn across three lanes | kept |
| 6.3 | Python `noqa` markers in scripts/, model/ and blender/ | keep (ruff hints) | kept |

## 7. The honest labels (all present on 6d89f5d)

- `/map`: simulated pins drawn hollow and labelled (MapPage.tsx, map.css).
- The story: ch1 "redrawn" (Hook.tsx, hook.json) and "Synthetic voice" (Pitch.tsx:275-276); ch2 "Stylised 3D, not to scale" (Explore.tsx:69, RajwadaScene.tsx:411, ExplorePage.tsx:23), "Synthetic voice" (RajwadaScene.tsx:491, GuidePhone.tsx:215), the stall's offer labelled simulated (Stall.tsx); ch3 "sample photo" (CameraSheet.tsx, IssueSheet.tsx); ch4 "synthetic voices, three simulated neighbours" (TogetherPanel.tsx:109, :122); ch5 simulated crews and sample photos (OpsTree.tsx, FlowSide.tsx, CrewChat.tsx); ch6 "Simulated history" (learn/Plate.tsx:13, Loop.tsx:38, YourIssue.tsx:102, Replay.tsx:33, Stack.tsx:66 and :73).
- `/official`: "Sample photo, AI-generated for the demo" (PinDetail.tsx:124); simulated pins (OfficialsView.tsx, PinDetail.tsx). `/memory`: MemoryView.tsx, PlanCard.tsx, model/ModelView.tsx. `/how`: Architecture.tsx:56-57. `/ops` and `/crew`: OpsChat.tsx, CrewChat.tsx, ops/strings.ts.
- Watch at merge: SURFACE edited Architecture.tsx and learn/Stack.tsx (re-grep that "simulated" survives). The fal-made 3D models and textures carry no "AI-generated" label on the site, only "Stylised 3D, not to scale"; the README says it (DOCS, done).
- Still rendered at 6d89f5d: `CHANNEL_NAME.whatsapp = 'WhatsApp'` (lib/officials.ts:185, shown at PinDetail.tsx:190) — SURFACE fixed it ("Messaging channel", merged 484be43).

## 8. Personal details seen in passing

- `docs/deck/facts.json` TEAM_LEADER is the founder's full name: deliberate for the form (DECISIONS 94). Keep.
- The username in the symlink target, the reel scripts' paths and 57 docs/verify files; the Vercel team slug in preview URLs in docs/b10, docs/story/lanes and DECISIONS.
- `docs/thinking-partner/problem.md:39` names the founder's other Supabase projects.
- DECISIONS.md:206-207 and NOW.md:25 carry Meta's test number, its phone number ID and the WABA id: not secret, but they identify the business account.
- No personal emails or Indian phone numbers outside the record.

## The reviewer's first ten for the sweep

1. Delete `web/api/hello.ts`.
2. Delete the five dead tour components and `StoryMap.tsx`, then the now-dead `lib/tour.ts` exports.
3. Delete `web/src/lib/sharedState.ts` and fix CLAUDE.md:113 in the same commit.
4. Untrack `.claude/skills/kit` after the lanes merge, and log it.
5. REEL removes every `/Users` path from scripts/reel and handles `hook.standin.json` together with make.mjs.
6. contract/README.md: :165 the page list, :244 `getPoints`, :213 `GET /api/crew/auto`, :44 the dependencies; confirm the ops GETs at the API merge.
7. CLAUDE.md :5, :63, :68-70 and project/PROJECT_INSTRUCTIONS.md:1.
8. The stale comments (2.3, 2.4).
9. `CHANNEL_NAME.whatsapp` (done by SURFACE) and `web/server/sharedState.ts:14`'s hint.
10. README: no capture.py, no `/tour`, no map at `/`, no live WhatsApp (done by DOCS); docs/verify/README.md on the builder's machine and local screenshots (done by DOCS).
