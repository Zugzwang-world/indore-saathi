# B12 stage cut, round 1: the lead's log

Built from brief B12 (`docs/briefs/B12-stage-round-1.md`). Lead: Opus 5.5 xhigh, worktree `.claude/worktrees/stage`, branch `stage` cut from main at `ae66ee2`.

## Summary

- **Outcome.** Production serves the stage cut, round 1: main 95134f0 merges `stage` 90c2f64, and tag `stage1` marks it.
  - It is the frozen build `stage1-rc` (0481485) plus the reviewer's two fixes.
  - R19 to R38 landed; R38's logos are monogram slots for now.
  - Gate S passed live on the frozen build at 1440x900 and at 1920x1080, then S3 to S5 again on production.
  - The reviewer's max read said ship with notes.
  - The free smoke passes on the preview and on production.
- **The pack** for the founder is ~/Desktop/indore-saathi-stage-1/: REPORT.md, 25 screens at 1920x1080 in story order, and LINKS.txt. A copy is in out/stage-1/.
- **The one exception to the freeze:** `POST /api/story/join` (DECISIONS 247). The neighbours join his pins on the server, so chapter 5's chief shows chapter 4's counts. It was checked live.
- **The fallback** is `finals-baseline` (e744bb5): `git revert -m 1 95134f0`, then push.
- **For round 2:**
  - A hand approve doesn't run its flow to the close.
  - flowReport.ts has no traffic case in `ownPin`.
  - The chief's chat sits scrolled on arrival at 1920x1080.
  - The open-cases answer runs its last sentence on.
  - Chapter 3's "Do it for me" sends no voice note.
  - check_b9.py expects five landing captions.
  - On a phone, a frame taller than about 2.2 screens never builds.
  - The founder's own material and words (NOW.md).

## The clock (IST, 8 Dec 2026)

- Start (T+0): 13:55
- T+5 dispatch, branch, preview: 14:00
- T+12 contracts merged into `stage`: 14:07
- T+30 every lane's floor handed back and merged: 14:25
- T+40 the lead's first look and the fix lists: 14:35
- T+58 lanes' last hand-back: 14:53
- T+62 freeze, tag `stage1-rc`: 14:57
- T+76 gate S walked, reviewer's read done: 15:11
- T+82 production serves the frozen build, tag `stage1`: 15:17
- T+87 the pack on the Desktop, NOW.md and DECISIONS pushed: 15:22
- T+90 hard stop, one message to the founder: 15:25

## Calls the lead made

- The brief says it was written at about 14:25 IST; the run started at 13:55 IST by the machine's clock. The clock above follows the machine.
- Lanes push nothing, so they have no Vercel preview of their own. Each hand-back builds, type-checks and passes `scripts/gate/smoke.mjs` against its own local server (`vite` on fixtures, `?mock=1`); the lead smokes the merged `stage` on its Vercel preview.
- Contracts: each contract owner commits its contract files first, as a commit whose message starts `contract:`; the lead cherry-picks those into `stage` by 14:07 and lanes then `git merge stage`.

## Events
- 13:58 Eight lanes dispatched (Opus 5.5, xhigh). The harness put each lane in its own worktree, not the `stage-<lane>` ones the lead cut, so lanes commit on: STAGE `worktree-agent-a56970181ac2f5e38`, LAND `worktree-agent-a48cc9e021a3f2fda`, REPORT `worktree-agent-a2ecad94b33f1dc4d`, SEES `stage-sees-agent`, ROOM `stage-room-agent`, CITY `worktree-agent-a3d216564c20732e0`, LEARN `worktree-agent-af62bd9e27ef2b244`, BUILT `worktree-agent-ac2a74210cc93ef69`. The lead merges those; the empty `stage-<lane>` branches stay unused.
- 13:59 `stage` pushed; its preview builds from the branch (walks use the fixed deployment URL, never the alias).
- 13:59 Spend, from production's `/api/health`: Anthropic 10.33 of 30 USD, voice 3.41 of 10 USD. This run's ceiling: Anthropic 13.33, voice 4.41. Lanes on fixtures.
- 14:00 B11's leftovers: `final-land` and `final-citizen` hold nothing main lacks. Nothing taken.
- 14:00 `docs/stage/DEMO-S.md` written (gate S).
- Call: the lanes' `.kit/lane.json` guards were not written (the harness's own worktrees replaced the lead's); each lane's prompt names the files it owns.
- 14:01 Contracts merged into `stage` (ahead of T+12): STAGE 216166a, REPORT 73c914d, SEES f3a71bb, LAND c096195, ROOM 1ca9e20, CITY d67d25b, LEARN 88b8f4b. BUILT's `learn/tech/index.tsx` follows. Branch names corrected: LEARN commits on `stage-learn-agent`, BUILT on `worktree-agent-ac2a74210cc93ef69`. It builds and type-checks.
- Call: ROOM's `joinNeighbour` takes an optional third argument, the page's copy of the pin, so the browser's count starts from the real count. Kept.
- Call: lanes are told of `stage` changes by message as well as by the clock.
- 14:01 The stage preview answers (fixed URL https://indore-saathi-8z2xjqlla-hrizzup.vercel.app, /api/health ok, same models as production). Protected: walks run under `vercel env run` from the main checkout (the linked folder).
- 14:04 BUILT's contract fbf28ee merged. Every contract is on `stage` (T+12 met at T+9). It builds and type-checks.
- 14:06 ROOM's floor 56d7d29 merged (the route, the bare room, contract/README). Read from the code: a bare room breaks neither the forecast nor the chief's brief; the neighbours raise the pin's count and the brief, not the forecast (live inputs skip simulated reports, as designed). Live checks next, on the stage deployment.
- 14:05 STAGE's floor 9f19285 merged: R20, R21, R26, R28, appendix A's words, `mine` to chapters 3 to 6, chapters 4 and 5 unlocked, SeesPanel wired, the presenter menu on the mark, the stage keys, `cases.json`.
- 14:06 REPORT's floor b02b933 merged: R27 (raised pins, fanned with stems, two amber tags, the map frames his pins), `mergeInto`, C7 off the map. StoryPage already passes `mine` to ReportPanel.
- Call (lanes): `vite` dev in a lane worktree 403s three's draco files because `web/node_modules` is a symlink (Vite's fs.allow); lanes smoke on `vite preview` of their build instead.
- 14:08 LAND's floor 7a08590 merged (R24, R25). Floors merge as they land; the brief's merge order holds at the freeze.
- 14:09 CITY's floor d972719 merged (R30, R31, R32 on fixtures; chapter 5 is 900 px tall at 1440x900).
- 14:10 ROOM's stretch c870409 merged (C4: the Traffic flow at Rajwada). ROOM notes two frozen-file gaps in `web/server/ops/flowReport.ts` (ownPin has no traffic case, so the Traffic flow's first step says "(sample report)" even when it joined his pin; a traffic report the AI sorts as crowd is not joined). Not changed: outside ROOM's exception; round 2.
- 14:10 ROOM's live checks on the stage deployment (indore-saathi-1j6zpsm1e), room t-b12rm1: the bare reset (0 pins, 0 events); a typed garbage report pinned at Rajwada; three joins took the count to 2, 3, 4, verified, with a Hinglish, a Hindi and an English line; the Sanitation card ("1 sweeper to Rajwada now"); the forecast's update names Rajwada with his pin; /api/ops/open's brief: "Bins overflowing near Rajwada ... (reports: 4)", then a risk post (CITY's chief mode keeps only the brief on screen). Guards: city 403, missing pin 404. C2 and C3 hold on the bare room: no fallback.
- 14:10 SEES's floor 5b0a1ff merged (R29 on fixtures, the hook, stage keys). On fixtures the dark-lane stand-in routes to Streetlights only and traffic to Roads, so Women safety and Traffic stay quiet on fixtures; live routing differs.
- 14:12 REPORT merged up to fff39f7 (the steps beside the phone, the sent card's amber tags, and the fix SEES found: a merging pin no longer snaps back when the pins change).
- 14:14 The lead's first look (ahead of T+40), on the merged floors at 1440x900 on fixtures, with each chapter's "Do it for me": the landing's four parts, the stepped slider, chapter 3's raised photo pin and steps, chapter 4's categories, count of 10 and merging pins and the hook, chapter 5's tree with the official, the Chief chat, the column of cases and a Sanitation flow to its close. Fix lists in `docs/stage/fixes/` for STAGE (titles to 56 px, lines 22, labels 18; the category's name in "Understood"), CITY (no BCC in the fixture brief; no uppercase label; tree labels), SEES (the hook covers the report card), ROOM (the fixture routes the stand-ins wrongly), REPORT (bigger phone words). LEARN and BUILT had no floor merged yet: no list.
- Call: rule 5's "nothing under 18 px" applies to the page's own words, charts and controls. Text inside the phone mocks keeps the phone's scale, raised to at least 16 px with the space R20 freed; the 3D scene's own overlay stays as it is (the 3D is out of this run). The map's attribution stays small.
- 14:17 REPORT merged to 7595c44 (bigger phone words; neighbours land in the fanned pin) and LAND to edbb44d (media slots, projector-size scenes). Chapters 1 to 5 after each chapter's run, and /crew, name no model, effort or partner (Sonnet, Opus, Scribe, ElevenLabs, Claude, effort), no WhatsApp or coins. The free smoke passes on every route at 1440x900 and 390x844 on the merged build.
- 14:17 LEARN merged (dfc5ab3: Frame, R19, frames 1 to 7) and BUILT (40ec492: frame 8). LearnPanel renders BuiltFrame and ClosingFrame last. Every lane's floor is on `stage` before T+30.
- 14:20 Chapter 6 looked at, frame by frame: lists for LEARN (frame 4's legend under the step dots; frame 6's end state) and BUILT (Eleven v4 Turbo's chip sits on 'Placed').
- 14:23 The smoke's / line no longer requires "synthetic" on load: the narration it labelled left (R24) and TogetherPanel's synthetic voices left with chapter 4's rebuild. The bins note in chapter 3 still carries its label when it plays (checked at the walk).
- 14:25 T+30: every lane's floor was merged by 14:18. STAGE finished (floor, stretch, fixes) at 89b2489.
- 14:27 Merge round: STAGE 89b2489+, REPORT d64b180, SEES 9a6733c (the hook has its own place), CITY e2e560d (chapter 5 fits 1280x720, the chief's avatar), LEARN, BUILT, LAND. Builds, type-checks.
- 14:29 The pack script ran end to end on fixtures at 1920x1080 (25 shots, no errors, no sideways scroll). Small fixes sent: STAGE (the parameter card's uppercase labels, rule 4), CITY (the fixture brief's 'hain. at Rajwada'), REPORT (neighbouring pins' tags overlap at 1920 in chapter 4), LEARN (the race frame's large number is first come's, not the chief's).
- 14:28 Spend. Production's ledger is unchanged since the start (Anthropic 10.33, voice 3.41): nothing in this run touched production. The preview keeps its own ledger (caps 14.13 and 4.91): today Anthropic 0.10 USD and voice 0.05 USD, which is this run's spend so far (ROOM's checks and the early walk).
- 14:29 The early live walk (verifier, mocqgljc7, fresh room, 1440x900, typed reports): S1 to S7 pass live. The joins ran on the real route (no "Counted in this browser"); the chief's brief listed his three Rajwada cases at 10 reports each; the bins case ran to "Fixed, in your chat"; every frame fits 900; frame 8's names equal /api/health. Defects sent: SEES (a tile's count badge cuts its name), REPORT (chapter 3's step list runs past 900 px), CITY (the chief's answer loses its line breaks), LEARN (the first next during a build must visibly finish it). Not defects, by the brief: the chief's answer is spoken because he asked (R32); "Women safety has a plan waiting" is R32's own line.
- 14:29 LEARN finished (frames 1 to 7, the fixes, 1280x720 checked); merged.
- 14:33 Merged the walk's fixes: CITY 4cf1f1a (the chief's list answers on their own lines), SEES d5605f1 (badges), REPORT 6b4aaa8 (the step list fits), BUILT 38e5cb4 (frame 8 at 18 px; Eleven v4 Turbo under Heard). CITY, STAGE, LEARN and BUILT have finished.
- 14:33 Call: the reviewer's max read started now on the nearly final diff (main...stage), so it fits beside the gate walks; it re-reads the delta to `stage1-rc` when the tag lands and names the commit it read.
- 14:35 LEARN 7d02a09 merged (one press, one visible step; the race ends apart, the chief's 4.0 h in violet; the ring names the retrain days). Call: the freeze moves up to 14:41 (the brief's cut-off is 'by' 14:57) to leave room for gate S at two sizes, the review, production and the pack. REPORT, SEES and LAND told to hand back by 14:40; every floor and every fix already merged.
- 14:39 Freeze. Every lane handed back (STAGE, LAND, REPORT, SEES, ROOM, CITY, LEARN, BUILT: floors, stretches and every fix merged). Deleted, nothing imports them: `TogetherPanel.tsx`, `citizen/PriorityList.tsx`, `learn/Story.tsx` (the StoryBar). Kept: `citizen/together.ts` and `citizen/darklane.ts` (lib/story.ts still imports them), `learn/journey/Journey.tsx` (Stack.tsx imports it). The build, both type-checks and the free smoke (22 of 22, 1440x900 and 390x844) pass on the frozen build. Tag `stage1-rc`.
- REPORT's lane log was not written (the harness refused the file to that lane); its calls are here: without `mine` ReportPanel reads his reports from the chat's cards; the routed card no longer says "agent", so it does not pre-empt chapter 4's hook. LAND notes `scripts/seed/check_b9.py` still expects five landing captions (four now): a B9 check, not on any gate; left for round 2.
- 14:42 The frozen build's fixed URL: https://indore-saathi-1tskso869-hrizzup.vercel.app (Ready 14:38:38, from the `stage1-rc` push). The free smoke passes on it (11 routes at 1440x900 and 390x844). Gate S dispatched to two verifiers (Opus 5.5, xhigh), live, one at 1440x900 and one at 1920x1080 (with /ops, /chat, /map, /official, /memory, /how and /presenter, C11).
- 14:43 The reviewer's read at max, of `main...stage1-rc` (0481485): SHIP WITH NOTES. It builds and type-checks; only ROOM's files changed among the frozen ones; the join route's guards hold (t-*, demo and bench-* rooms only, city 403, simulated, emergency or closed pins 409, at most 12 joins, no AI call); five numbers equal eval.json. Two fixes: (1) after a click or drag on the live map the map's canvas kept focus, so → and PageDown (the clicker) panned the map instead of stepping the story; (2) chapter 4 showed the sample photo without "Sample photo". Notes: a browser that ran the old site keeps its seeded room until Start over (REPORT.md says to press Start over before every run); a frame taller than about 2.2 screens never builds on a phone (stage sizes are fine); `forgetRoom` is never called (harmless).
- 14:44 Both fixes made by the lead (90c2f64, within the 5-minute rule): the map takes no keyboard and its canvas no longer blocks the keys; chapter 4's photo mark reads "Sample photo" for the sample. Checked locally: a click on chapter 3's map, then →, steps the story. Builds and type-checks. The final build's fixed URL: https://indore-saathi-7f6gwcxff-hrizzup.vercel.app; the free smoke passes on it.
- 14:48 Gate S at 1440x900, live on the frozen build: S1 to S7 pass. The joins ran on the route (no "Counted in this browser"); the chief's brief listed the three Rajwada cases at 10 reports each; the bins case closed ("Fixed, in your chat", sample photo, the AI's photo check); five numbers equal numbers.json (20,155, 56, 174, 222, 214 of 560); frame 8's names equal /api/health (Scribe v2, Eleven v4 Turbo, Sonnet 5.5). Spend: Anthropic +0.16, voice +0.07 USD. Notes, round 2: the chief's open-cases answer runs its closing sentence on after the third item; chapter 3's "Do it for me" sends a photo and text, no voice note, so the bins note's synthetic label never shows (nothing unlabelled plays); the ring frame's side chart was caught mid-build at day 60 (the same data as the line; not a defect). "Sanitation has a plan waiting" in the chief's chat is R32's own link row, not a card.
- Spend watch: the preview's own voice ledger has 0.55 USD left of its 4.91 total cap (production's is separate and untouched).
- 14:52 Gate S at 1920x1080, live on the frozen build: S1 to S7 pass, and C11 (/ops, /chat, /map, /official, /memory, /how, /presenter load with no error). "Do it all for me" reached the closing in about 165 s. Spend: Anthropic +0.24, voice +0.09 USD (the shared preview ledger). Notes, round 2: on arrival in chapter 5 at 1920x1080 the chief's chat is scrolled so the top of his brief is out of view, while about 300 px below the phone stay empty (CITY); during "Do it all for me" three tiny built-in clips played, two of them the known silent unlock clip, the third not traced (asked for by the button, so not a gate fail).
- 14:52 Production: gitleaks on `main..stage` (122 commits) finds no leaks; no inbox/, private/ or key file in the diff; the frozen files touched are ROOM's exception only. `stage` (90c2f64) merged into main as a merge commit (95134f0) and pushed.
- 14:52 Production deployment `pwdr6tm5g` Ready (created 14:52:18) on https://indore-saathi.vercel.app; it serves the same bundle as the stage build (index-Mfiq6dfd.js). The free smoke passes on production (11 routes at 1440x900 and 390x844).
- 14:58 The pack's screens ran live on the final build's fixed URL at 1920x1080 (25 shots in story order, no errors, no sideways scroll): out/stage-1/screens and ~/Desktop/indore-saathi-stage-1/screens. Chapter 4 shows "Sample photo" (the reviewer's fix, live).
- 15:03 One live walk of S3 to S5 on production at 1440x900 (verifier, fresh room): S3, S4 and S5 pass. Three raised pins, the two amber tags, each caption naming its own category, nine fields. Each category climbs from 1 to 10 on the route (no "Counted in this browser"), and the map ends at 10. The chief's brief lists the three cases at 10, 10 and 10, with no approve card. Chapters 3 to 5 name no model or partner, and say nothing of WhatsApp or coins. The run to the close, by the case's tile, was shown in a second, empty room; in his room the script clicked the agent's tab and stopped at "Approved and dispatched". Both preview walks closed it in his room. Production spend: Anthropic +0.04, voice +0.02 USD.
- 15:04 Tag `stage1` (annotated) on 95134f0, pushed.
- Spend for the whole run: Anthropic about 0.4 USD and voice about 0.17 USD (preview today plus production's rise). The limits were 3 and 1 USD. No cap was raised.
