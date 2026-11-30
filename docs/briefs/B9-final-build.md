# B9: the final build, one website, one app, a real learning model

From the thinking partner, 30 Nov 2026, 00:10 IST, written against `story` at `98f402a` (B8, gate S passed on the story preview) and main at `ed848ba` (production unchanged since `ops-freeze`). The founder agreed every item in the refinement round of 29 Nov (R3-1 to R3-6, and his answers at 23:58 IST). Build from this brief and say so in the hand-back.

**Size:** L, several lanes in parallel worktrees, run unattended overnight. The founder will not be there to answer anything. There are no clock targets: work down the priority order at the end of this brief, and stop each agent when its lane is done.

**What this run delivers:** the final website and app, technically complete, with UI and UX finished and working on phones, merged to production if the gate passes. **Not in this run:** the README, deck, video, form, leave-behind and WhatsApp. Those come tomorrow.

## Sessions

**The B9 lead:** a new Claude Code session (Opus 5.5 xhigh) in its own worktree, continuing the integration branch `story`.
- **First, while the founder is still at the Mac,** do every step that could need his approval. Then tell him in one line that you are on your own:
  - check disk space and free it up: remove merged worktrees, old renders and duplicate `node_modules`, toward the 20 GB rule; never touch `inbox/`, `private/` or anything on `story`
  - set the run's spend settings (below)
  - confirm the Vercel preview of `story` answers
  - save this brief as `docs/briefs/B9-final-build.md` on `story`
- Merge main into `story` (docs only since B8).
- Its builders run in their own worktrees, branched from `story`; the lead merges them into `story` after a reviewer's pass. It verifies on the `story` preview.
- **All major decisions are the lead's** (Opus 5.5 xhigh): the contract, the model specification, what goes on each page, what to drop. Lanes don't wait for the lead when it's busy: they make the smallest sensible call, log it, and the lead reconciles at merge.
- **The production step is the lead's in this run** (unattended, so the main Coordinator can't do it). After a reviewer's pass on the whole `story` diff and gate F on the preview, the lead merges `story` into main, gates production, tags `final-freeze`, folds its log into DECISIONS.md, folds the demo lines into DEMO.md and rewrites NOW.md. For this run only, that covers `docs/thinking-partner/`.
- **If the usage limit or anything else stops the run,** stop cleanly: everything committed and pushed, `docs/story/LOG.md` current, production untouched unless the production step already passed.

**The main Coordinator** ("Workspace trust setup") holds main still and does nothing until the founder is back.

## Models

| Role | Model | Used for |
| --- | --- | --- |
| Lead, reviewer | Opus 5.5 xhigh | Every major decision; the model specification; reviews before each merge and before production |
| LANDING, CITIZEN, OPS, LEARN builders | Opus 5.5 xhigh | The pages and their APIs |
| SCENE | scene-builder, Opus 5.5 xhigh | The 3D chapter |
| MODEL | builder-fast, Sonnet 5.5 xhigh | The long-running training work: simulation, training, evaluation, exports |
| DATA | builder-fast, Sonnet 5.5 xhigh | Content, sample media, facts |
| Verifier | Sonnet 5.5 xhigh | Gate F |

**In the product's model pipeline (API calls):**
- **Opus 5.5** (`claude-opus-5-5`, the highest effort the API offers) writes the decisions: each agent's playbook and the chief's day-1 and day-90 answers.
- **Sonnet 5.5** handles any other language steps.
- **Verify first** on docs.claude.com: Opus 5.5's model id, price, and the effort parameter's name and values. Record them, with the date, in the log.
- The live product stays on Sonnet 5.5 for speed.
- Never use Fable or Mythos models.

## The story, fixed for the whole site

- **Who:** the visitor is "you". You land in Indore, explore Rajwada in 3D, take the mission and report the overflowing bins by the food stalls at Rajwada at night.
- **What you see:** the city sorts your report, its agents fix it, and its model learns from it.
- **Cross-category example:** one more report, "the lane behind Rajwada is dark at night, unsafe for girls", shows one report splitting across two agents: Streetlights and Women safety.
- **End-to-end model example:** garbage (Sanitation).

**Rules for every page**
- Very few words. Each chapter has at most one headline and one short sentence; everything else is visual, in motion: infographics, the live phone, the live map.
- Numbers come only from the live room, `web/content/numbers.json` or the model's evaluation files. Never typed.
- **Honest labels everywhere:** simulated history, simulated crews and stall, sample photos, synthetic voices, "stylised 3D, not to scale".
- Never claim "trained on citizens' data". The model is real, trained and validated for real, on simulated data.
- No IMC logo, screenshots or photos, and no photo of any real person anywhere. Our own brand, look A.
- **Remove points and coins completely:** the server awards, `web/api/issue/points.ts`, `web/server/report/points.ts` and awards, the room keys, every card, the toast and the offer unlock, the copy, the owner's voice lines that mention points, and the demo lines. The stall keeps a plain offer, labelled simulated.

## Chapter by chapter

### Chapter 1: the landing (LANDING lane)

**The top fifth of the page:**
- The header: "Indore Saathi"
- Its line: "Indore's AI companion for visitors, citizens and the city"
- The QR code, which opens the site on a phone

**Removed:**
- "A layer built to plug into IMC's site and its 311 app"
- the cleanest-city line and its source
- the 311 line and its source
- "Everything here runs live, in your own sandbox room"

**The other four fifths: a one-minute pitch that plays on its own.**
- **The hook, about the first 20 seconds,** as a motion infographic:
  - the city's portal redrawn as a static page of text and photos (no logo, no screenshot)
  - then the city's WhatsApp helpline bot redrawn as its menu flow: choose an option, then municipal complaint or suggestion, then share location, then type
  - then the bold line in the founder's words, set large: "Explore a city that listens, acts and learns" / "in a cool way."
- **The reel, about the last 40 seconds:** footage recorded from the final preview, covering chapters 2 to 6 and ending on the learning model:
  - the 3D arrival
  - the live photo and the map mirroring the phone
  - the report splitting into two agents
  - the agent tree lighting up and "Fixed"
  - the learning curve, and day 1 against day 90
- **Playback:** short captions. Plays muted on its own, with one tap for sound (synthetic narration through the TTS ledger is allowed, labelled). One H.264 file at `-preset veryfast`, kept small, with a poster frame. The same reel plays inline on phones.

**The reel's pipeline:**
- a script records the chapters from the preview with Playwright and stitches them with ffmpeg
- the lead runs it at the end, once the other lanes have merged
- if recording fails, the fallback is the hook followed by an auto-advancing montage of chapter stills

**Also:**
- After "Do it all for me", every chapter it passed shows as visited on the rail.
- At phone size, everything stacks.

### Chapter 2: Explore (SCENE lane)

- **Keep the game as it is.** The founder likes it.
- **Rajwada must look like the real Rajwada:**
  - Rebuild the Blender model to its real proportions from reference photos: seven storeys, stone lower floors, wooden upper floors with jharokhas, the great gate.
  - Give it fal-made materials and facade textures.
  - Frame the palace in the arrival shot and the default camera, so it is always in sight.
  - fal image-to-3D only for small props, since it blurs a building's lines.
  - Use up to 10 USD of fal (below).
- **Space opens the hero's phone:** Saathi as a tour guide.
  - Ask anything about the place, by voice or text.
  - Tappable questions: "What's the history?", "What's good to eat here?", "Where can I buy a souvenir or a saree near here?", "When is it open?", "What's happening here tonight?"
  - It answers only from a checked Rajwada fact sheet (from DATA) plus the in-game stall and events; otherwise it says it doesn't know.
  - A small `/api/guide` on Sonnet 5.5, through the ledger, replies in the asker's language, with voice through the existing reply path.
- **The stall:** it keeps its menu and a plain offer (no points). Re-record the owner's offer line without points.
- **On the page:**
  - Remove the how-to-play infographic.
  - Add a slider of four motion infographics on what the game solves: (1) tourism you can walk; (2) ask the place anything, in your language; (3) local shops, offers and events inside the game; (4) one tap from fun to civic duty, the mission.
- **The mission marker** still moves to chapter 3, with the place set.
- **On a phone:** re-record the loop, and show the slider and "Start the mission".
- **The rule from B8 stands:** no complaints, pins or counts inside 3D.
- Record the frame rate and download size in `blender/NOTES.md`.

### Chapter 3: Report (CITIZEN lane)

- **Remove:** the step flow and its legend.
- **Layout:** the phone, and beside it the live 2D map, which mirrors the phone in real time:
  1. The place is set or said, and a pin appears.
  2. A voice note is recorded, and a voice badge attaches to the pin.
  3. A photo is taken, and the pin becomes a photo pin with its thumbnail.
  - The city's other pins are around it.
- **Around the phone:** each step appears in the empty space as it happens, in motion ("understood: garbage", "placed: Rajwada food stalls", "photo verified").
- **The time callout:** one small callout beside the pin with the two measured times, 2.6 s to the pin and 4.1 s to the spoken reply, from numbers.json.
- **The phone is not a plain chatbot.** Its moments are motion infographic cards: the pin, the photo verified, the category, routed, merged, fixed. Build these as one shared card system, used by the story's phones and the standalone `/chat`.
- **Chapter 3 ends with your own pin.**
- A Hinglish reporter's "Fixed" comes in Hinglish, in Latin script.

### Chapter 4: from your report to the city's data and agents (CITIZEN lane)

**The essence:** the link from the citizen's report to the city's side. Sorting, the parameters the model learns from, routing to the agents. The merge is one step, not the headline.

**Layout:** the same phone and live map, with no flow diagrams. In order:
1. **The others join:** the merge plays out as one step on the map.
2. **The dark-lane report arrives:** Sonnet 5.5 sorts it into two categories, Streetlights and Women safety, shown as tags with the primary agent first. Name the model and effort on screen, honestly (understanding runs on Sonnet 5.5 at medium effort).
3. **The parameter card:** what a report becomes, the exact fields chapter 6's model learns from:
   - kind and categories, place, hour, day type, urgency, language
   - the count of people, photo verified, and later the time to fix
   - one shared type in the contract
4. **Routing:** the report flows to its agents.
5. **The agents' priority list:** urgency, then the count of people, then age, as the officials' queue orders it.
6. **The issue's conversation:** a merged issue is a conversation, owned by one agent on the corporation's side, that locks when it is closed. The issue chat exists from B8; bring it in here.

### Chapter 5: the city acts (OPS lane)

**Remove:** the City Ops and Sanitation crew toggle.

**The phone**
- Bigger agents in a row that scrolls sideways (City Ops, Sanitation, Women safety, Traffic, Emergency, Roads, Water, Streetlights, Event operations).
- Tapping an agent opens its whole chat.
- The same in the standalone `/ops`.

**The left side: the family tree in motion**
- The chief at the top, the 8 department agents below, each agent's 3 simulated crews below them.
- A flow runs through it, wired to the phone and the right side by one shared activity bus: when a participant acts, its bubble blinks, and the data and orchestration are shown moving between them.

**Flows**
- **Four full flows:**
  1. **Sanitation**, continuing the visitor's Rajwada bins to "Fixed" through the crew's checked photo: the overflowing sample is rejected, the cleared one verified.
  2. **Women safety with Streetlights**, on the dark lane. It closes with the patrol's logged visit (never a photo of people) and a photo of the lit lamp at night.
  3. **Traffic.** It closes with the marshal's acknowledgement.
  4. **Emergency.** The 112 reply, then tracked; it is never "fixed" by us.
- **Four short flows:** Roads, Water, Event operations, and a second Sanitation case.
- One tap runs any flow; a judge can run any agent's flow on its own.

**The right side:** the live checklist ticking in step with the tree, and the "Fixed, in your chat" card.

### Chapter 6: the city learns (MODEL builds, LEARN shows)

The founder's most important chapter. **Simulated data, a real model, built, trained and validated for real.** The page must show how it is configured and how it works.

**The specification (the lead, first; Opus decides)**
- Write `docs/story/MODEL-SPEC.md` before MODEL starts: the parameters (the chapter 4 card), each model's objective, the validation scheme, the baselines, the checkpoints, the chief's replay, the export format and what the page shows.
- One model only: the new pipeline replaces B8's JavaScript simulation and forecast. Don't keep two.

**The simulated history** (`model/`, Python with uv, one fixed seed, labelled simulated everywhere)
- About 180 days of Indore, over places.json's places and every category.
- The category mix is shaped like a real Indian city's: streetlights, garbage and roads lead.
- Indore's festivals: Ganesh Chaturthi, Navratri, Diwali and Rang Panchami's Ger.
- The monsoon, events and crowd size, and food-stall nights (Sarafa, Chhappan Dukan, Rajwada).
- For each report: how many people reported, photo verified, false reports, crew capacity, backlog, time to fix, a rejected first crew photo, and repeat complaints.
- Hidden but plausible cause and effect, so there is something real to learn.

**The models, trained for real** (MODEL lane, Sonnet 5.5 xhigh, long-running)
- **A demand forecaster for each agent,** for each place and time slot:
  - gradient boosting with a Poisson objective (LightGBM, or scikit-learn's histogram gradient boosting; check the install on the Mac and pick one)
  - features: recent counts (1, 7, 14 and 28 days), hour, day type, festival and event flags, monsoon, neighbouring places, backlog and verified share
- **A time-to-fix model** for each agent.
- **A doubt score** for single unverified reports, learned from how they ended.
- **Validation:** rolling-origin backtests with no look-ahead, against naive baselines (yesterday, the same day last week, the average). Metrics: error, the hit rate on the top hotspots, and time-to-fix error.
- **The learning curve:** the same models retrained at day 1, 7, 30, 60 and 90, each scored on the days that follow.
- **The chief's replay:** over the test days, crews sent on the chief's ranking (predicted load × severity × backlog, from its agents' forecasts) against crews sent first-come-first-served. Measure the average time to fix and the hotspots missed, at each checkpoint, so the chief visibly improves as its agents do.
- **A model card for each agent:** features, objective, training window, validation, metrics, feature importance.

**Opus 5.5 writes the decisions, once, and they are stored:**
- each agent's playbook at day 1, 30, 60 and 90, from its model card
- the chief's answer to the same question ("What should we prepare for Rang Panchami at Rajwada?") from the day-1 model and from the day-90 model, side by side
- every number in these must come from the model outputs; the existing number check runs on them

**Runtime and live learning**
- A compact export the API reads at runtime: trees as JSON with a small TypeScript evaluator, or precomputed forecasts plus a principled live update; the lead decides and records why.
- The visitor's report and fix change the forecast at once, through real features, with the before and after shown ("updated from your issue").
- The chief's `forecast` tool, City Ops' "Tonight's risk" and `/memory`'s model view read the new model.
- One command writes the `MODEL_*` numbers into numbers.json.

**The page** (LEARN lane): a technical infographic deck of the highest order. Not generic, very few words, high impact.
1. **The configuration as a loop:** simulated data → the chapter 4 parameters → per-agent models → the chief → decisions → outcomes → retrain, with the real feature list and objectives.
2. **The learning curve,** day 1 to day 90, against the baselines.
3. **Day 1 against day 90:** the same question, both answers side by side.
4. **Each agent's scorecard,** improving.
5. **The chief's replay:** faster fixes, fewer missed hotspots.
6. **"Updated from your issue":** live.
7. **The architecture:** channels, the assistant core, AI steps and code steps, the store, the agents, the model.
8. **The closing:** the same design suits any Indian city, mapped to the BIS and NIUA municipal grievance taxonomy (verify its category list; if unverified, leave the taxonomy out). Phrase it as designed for, not deployed. It ties to The Rise of New India.

## Content and media (DATA lane)

- **The Rajwada fact sheet:** history, opening times, nearby food and shopping. Each line has a source and a date; anything unconfirmed is left out.
- The guide's tappable questions and their grounded answers.
- **The dark-lane report:** its text and voice notes (synthetic, through the TTS ledger).
- **Flow fixtures for every agent:** places, the crew lines, and sample photos through the fal ledger with no people, no text and no brands. These include the lamp lit at night and before-and-after pairs for water and roads.
- The slider's copy.
- The hook's redrawn diagrams' text.
- The owner's offer line re-recorded without points.
- Remove every points and coin line from the content.

## The app (standalone pages)

- `/chat`, `/ops` and `/crew` get the same upgrades as the story's phones, since they share components: the motion cards, the bigger scrolling agents, the issue conversation, and no points.
- `/map`, `/official`, `/memory`, `/how`, `/explore` and `/presenter` keep working.
- `/presenter`'s run-sheet points at the new chapters.

## Spend (the founder's limits for this run)

- **Anthropic:** up to 20 USD for this whole run, covering testing on previews and the model pipeline's Opus and Sonnet calls.
  - Set the previews' daily fuse by environment so testing isn't stopped at midnight, within that total.
  - The model pipeline gets its own ledger.
  - Production's ledger stays separate: no daily limit, the 30 USD total as the hard stop (refinement C).
- **ElevenLabs:** up to 10 USD across the TTS ledger and preview testing. The founder hasn't checked the real account balance: if calls are refused, carry on with text and cached audio, and log it.
- **fal:** up to 10 USD more. Raise the cap with `KIT_FAL_CAP_USD=24` (the ledger was at about 13.26 USD). Do it while the founder is present, in case the permission system asks.
- Never raise a cap beyond these. A lane that reaches its share carries on with fixtures and samples.

## Lanes (parallel worktrees)

| Lane | Agent | Work | Files (main ones) |
| --- | --- | --- | --- |
| Lead, first | B9 lead (Opus 5.5 xhigh) | The contract: remove points; the shared report-parameter type; the motion card and activity-bus events; the guide API shape; the model export and API shapes. MODEL-SPEC.md. The spend settings. `docs/story/DEMO-F.md` | contract/, web/shared/, docs/story/, web/server/spend.ts |
| LANDING | builder (Opus) | Chapter 1, the hook, the reel pipeline and player, the rail | `web/src/components/story/` (landing parts), StoryPage.tsx, scripts/reel/ |
| SCENE | scene-builder (Opus) | Chapter 2: the Rajwada rebuild, the guide phone and `/api/guide`, the slider, the loop, `/explore` | web/src/explore/, Explore.tsx, Stall.tsx, web/public/3d/, blender/, scripts/blender/, web/api/guide.ts |
| CITIZEN | builder (Opus) | Chapters 3 and 4, the shared motion card system, `/chat`, points removed from the server and the UI, Hinglish "Fixed" | ReportPanel.tsx, TogetherPanel.tsx, StoryMap.tsx, ChatPage.tsx, chat.css, web/src/components/issue/, web/server/report/, web/api/issue/ |
| OPS | builder (Opus) | Chapter 5: the tree, the activity bus, the agent row, flows for every agent, `/ops` and `/crew` | CityPanel.tsx, web/src/components/ops/, OpsPage.tsx, CrewPage.tsx, web/server/ops/, web/server/crew/ |
| MODEL | builder-fast (Sonnet 5.5 xhigh) | Simulation, training, validation, the chief's replay, the Opus playbooks and answers, exports, numbers | model/, web/content/model/, scripts/model/ |
| LEARN | builder (Opus) | Chapter 6's page, the runtime evaluator and live learning, the chief's tool and "Tonight's risk", `/memory`'s model view | LearnPanel.tsx, web/src/components/model/, web/server/model/, web/api/model/, MemoryPage.tsx |
| DATA | builder-fast (Sonnet 5.5 xhigh) | Facts, content, sample media and voices | web/content/, web/public/samples/, web/public/audio/, scripts/seed/ |

**Order and checks**
- The lead lands the contract and MODEL-SPEC.md on `story` first. Then every lane runs at once.
- UI lanes run on fixtures shaped like the contract until the APIs and the model's exports land.
- CITIZEN and OPS both touch the chat components: CITIZEN owns the card system, OPS uses it. The lead merges CITIZEN first.
- Every lane gets a reviewer's pass (Opus) before its merge.
- The verifier walks gate F on the preview at 1440x900 and 390x844 with voice. The lead fixes what fails, or sends it back to the lane.

## Gate F (in `docs/story/DEMO-F.md`)

- **F1 Landing:**
  - the header, its line and the QR in the top fifth
  - the pitch plays on its own: the hook (the redrawn portal, the menu bot, the bold line), then the reel; muted with captions, one tap for sound
  - the four removed lines are gone
  - it works at phone size
- **F2 Explore (desktop):**
  - Rajwada is recognisable and in frame from the arrival
  - Space opens the guide; each tappable question answers from the fact sheet, and an off-sheet question gets "I don't know"
  - the stall shows its menu and a plain offer; the marker moves to chapter 3
  - the slider plays; no how-to-play infographic
  - **On a phone:** the loop, the slider and "Start the mission"
- **F3 Report:**
  - the map mirrors the phone: the pin, then the voice badge, then the photo pin
  - the steps appear around the phone; the motion cards show in the chat; the time callout is there
  - no step flow, and no points or coins anywhere on the site
- **F4 Together:**
  - the others join as one step
  - the dark lane splits into Streetlights and Women safety, with the primary first
  - the parameter card, the routing, the priority list and the conversation; Sonnet 5.5 is named
- **F5 The city acts:**
  - no toggle; big agents that scroll sideways, each opening its chat
  - the tree blinks with each act
  - the four full flows reach their honest close (Sanitation by the checked photo, after one rejection), and the four short flows run
  - the checklist ticks in step
- **F6 The city learns:**
  - the configuration loop, the learning curve, day 1 against day 90, the scorecards and the chief's replay, all read from the model's files
  - "updated from your issue" changes after the visitor's report and fix
  - the architecture and the closing; simulated labels visible
  - every number traces to the evaluation files
- **F7 The app:**
  - `/chat`, `/ops` and `/crew` carry the upgrades
  - G1 to G3 and O1 to O6, updated where B8 changed them, pass
  - the one-tap "Approve, but send 3" speaks (not walked in B8)
  - a Hinglish reporter's "Fixed" comes in Hinglish in Latin script
- **F8 Phone and speed:** every chapter at 390x844 with no sideways scroll; first paint no slower than B8's
- **F9 At the total cap** (forced locally): a typed report still pins with the budget notice, and an emergency still gets the 112 reply

## Production (the founder's answer: yes)

1. After gate F passes on the preview and a reviewer's pass on the whole diff: merge `story` into main and push.
2. Walk gate F on production at both sizes, with voice.
3. **If it passes:**
   - tag `final-freeze`
   - reseed `city` with scripts/seed (so its pins carry reporter data)
   - fold `docs/story/LOG.md` into DECISIONS.md, and DEMO-S.md and DEMO-F.md into DEMO.md, with B8's notes: G2 and line 12 on `/map`; G1 reads "2 reports"; O1's fourth post; line 14's "has used its demo budget"
   - rewrite NOW.md
4. **If anything fails on production that passed on the preview:** revert the merge on main (`git revert -m 1`), push, confirm production is back to the `ops-freeze` behaviour, log why, and stop. Never leave production half-working.

## Priority order (if the run gets tight, cut from the bottom; never cut 1 or 2)

1. Chapter 6: the real model and its page
2. Chapter 1: the landing, its hook and the reel (or the reel's fallback montage)
3. Chapters 3 and 4, the shared motion cards, points removed everywhere
4. Chapter 5: the tree and the four full flows
5. Chapter 2: the guide phone and the slider (the game itself already works)
6. The production step (it runs whenever gate F passes on what has been built)
7. Last to build, first to cut: Rajwada detail beyond framing and textures, the four short flows, extra motion polish

## Not in this run

The README, deck, submission video, form and leave-behind; WhatsApp; new venues; 3D on phones (the loop only); a Hindi interface toggle; any real-world dataset.

## Hand-back

- **A pack for the founder:** screenshots of every chapter at both sizes, plus the reel, in `out/final-shots/`, copied to `~/Desktop/indore-saathi-final/` and numbered in story order.
- **`docs/story/LOG.md`, with a short summary at the top:**
  - what merged
  - gate F results on the preview and on production, with their `docs/verify/` files
  - the model's headline numbers (each with N, M and its baseline)
  - spend by ledger
  - what was dropped, if anything
  - the production result and its tag
- Tell the founder in a few plain lines that the final site is live (or why not), then stop.
