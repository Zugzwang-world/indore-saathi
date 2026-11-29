# B8: the story site, one example from Rajwada to a city that learns

From the thinking partner, 29 Nov 2026, 16:50 IST, written against main at `ed848ba` (production unchanged since `ops-freeze`). Agreed with the founder in the refinement round of 29 Nov (R2). Build from this brief and say so in the hand-back.

**Size:** L, several lanes in parallel worktrees. It runs unattended as one heavy stretch. There are no clock targets; if it runs tight, cut from the drop order at the end of this brief.

## Sessions (so no session's context fills up)

**The B8 lead:** a new Claude Code session in its own worktree. It owns the integration branch `story`, cut from the latest main.
- It saves this brief as `docs/briefs/B8-story-site.md` on `story` first.
- Its builders run in their own worktrees, branched from `story`, and the lead merges them into `story`.
- It verifies on the `story` branch's Vercel preview. It pushes only `story` and the lane branches, never main.
- Wherever a rule says "the Coordinator, first" or "on main", the B8 lead does it on `story` instead.
- It never edits `docs/thinking-partner/` or `CLAUDE.md`. Its decisions go to `docs/story/LOG.md`, its demo lines to `docs/story/DEMO-S.md`.
- **Hand-back:** gate S passes on the `story` preview, the whiteboard pack is made (below), and the summary sits at the top of `docs/story/LOG.md`. Then it tells the founder in a few plain lines and stops.

**The main Coordinator** ("Workspace trust setup"): keeps main still while B8 runs. It does **not** merge `story` at hand-back. The founder whiteboards on the preview first; one fix run follows on `story`; then the main Coordinator merges after a reviewer pass, runs the gate on production, tags `story-freeze`, folds `docs/story/LOG.md` into DECISIONS.md and DEMO-S.md into DEMO.md, and rewrites NOW.md.

## The idea, in one paragraph

Today the city has a static "Explore the City" page and a WhatsApp helpline bot that makes you go through menus and share your location before you can say what's wrong. Indore Saathi replaces ten separate links with **one story website**. It follows **one example** from start to end, with **two sides**, the citizen and the city, and a **learning decision model** underneath. The visitor is "you": you land in Indore, explore Rajwada in 3D, take a mission to report the overflowing bins by the food stalls, see the city confirm it together, see the city's agents and crew fix it, and see the model learn from your issue to prevent the next one.

**The one line:** Indore's living map: explore the city, report in your own voice, and a city that learns to fix things before you complain.

**The example (fixed for the whole site):** bins overflowing by the food stalls at Rajwada, at night. Sanitation is provable with a photo, and it is Indore's identity as the cleanest city.

## Scope rules (the founder's)

- **Lean and visual.** High on infographics, low on words. Each chapter has at most one headline of up to 8 words and one sentence of up to 20 words. Everything else is visual: flow diagrams, icons, numbers with units, live panels.
- **One example, all the way through.** No second storyline. Other kinds and places appear only as background or in the model's forecasts.
- **Web-native.** WhatsApp is untouched and waits for later. The whole run works with WhatsApp off.
- **Product only.** No README, deck, video, PDF, leave-behind or form work in this run. The deliverables pass comes after the whiteboard round.
- **Build next to what works.** The working tools keep their URLs (`/chat`, `/ops`, `/crew`, `/official`, `/memory`, `/how`, `/explore`, `/presenter`), each with a small "Back to the story" link, but they are not in the story's menu. Keep these unchanged: the emergency path (fixed 112 reply, never on the map), women-safety routing, the `city` room's read-only 403, `/presenter` reset, and the auto crew in `demo` and `bench-*` only.
- **Honest labels.** Simulated history, simulated stall and offer, sample photos, synthetic voices, "Stylised 3D, not to scale". Never "trained on citizens' data", never "predicts crime".
- **Our own brand.** No IMC logo, layout or photos, no photo of any real person, nothing that could pass for the official portal. We are Indore Saathi in look A ("Dusk over Indore"), a layer built to plug into IMC's site and its 311 app.
- **The 3D scene shows no complaints.** No pins, counts, complaint props or complaint UI inside 3D. It is the tour and the interactions in the place only; the mission marker links out to the complaint in the story.

## The site (SITE lane)

**Routes**
- `/` is the story. It takes `?room=` (the stage uses `demo`, the verifier a `t-*` room); otherwise each browser gets its own sandbox room, reusing the tour's sandbox (`web/src/lib/tour.ts`).
- `/tour` redirects to `/`, keeping its query. `/map` is the full live map (today's `/` MapPage, room `city` by default), with the QR and "Talk to Saathi" as now.
- `/explore` shows the new compact 3D scene full screen.

**The frame**
- Six chapters on one page, scroll-driven, with a progress rail (six dots with names) that also jumps to a chapter.
- Each chapter: headline, one sentence, one infographic (SVG, look A tokens), and a live panel running in the sandbox.
- Every live step has a one-tap "Do it for me" (it sends the sample line and the sample photo, approves, runs the crew), so a judge in a hurry still sees the whole loop.
- Chapters unlock in order where the next depends on the last (the city can't act before you report). The rail shows where you are.
- Reuse the tour's pieces (`Stage`, `Merge`, `Ops`, `Hood`, `Card`) and the real components (Chat, RoomMap, OpsChat, the crew chat). Don't rebuild what works.
- At 390x844 everything stacks; live panels go full width; the chat opens as a full-screen sheet. No sideways scroll at 360 or 390.
- First paint is no slower than today's `/tour`; three.js loads only as chapter 2 nears.
- Every number comes from `web/content/numbers.json` or the live room. Never typed.

**Chapter 1: Land in Indore** (the problem and our fit)
- Infographic, "Today vs Saathi", two lanes:
  - **Today:** the city's helpline bot, as a redrawn diagram (never their screenshot or logo): choose an option, then municipal complaint or suggestion, then share location, then type. The complaint goes into a private chat; nobody sees the city's picture; nothing is learned.
  - **Saathi:** say it once, in Hindi, Hinglish or English, with a live photo. It lands on a shared map, the city acts, and the city learns.
- Two Indore facts with their source lines: "ranked India's cleanest city since 2016" and "about 9.7 lakh people on Indore 311" (both IMC's site, read 29 Nov 2026). Compute no backlog from IMC's complaint counts: they don't reconcile.
- The one line, the progress rail, and a "Start" button. On a desktop, a small QR opens the story on a phone.

**Chapter 2: Explore** (the 3D scene, from the SCENE lane)
- On a desktop: the compact Rajwada scene, embedded. The hero arrives by auto, walks the circle, hears Rajwada's story, talks to the stall owner, sees the menu and the offer, then steps into the yellow mission marker.
- The mission title card ("MISSION: Register a complaint") moves the page to chapter 3 and opens the chat with the place set to "Rajwada food stalls".
- On a phone: a short recorded loop of the scene, the stall card (menu and offer) as a 2D card, and a "Start the mission" button.

**Chapter 3: Report** (from the REPORT lane)
- The chat opens with a chip, "You're at Rajwada, by the food stalls", and three suggested lines:
  - Hinglish: "Rajwada ke paas khaane ke thelon ke paas dustbin bhar gaye hain"
  - Hindi and English versions of the same line
- Take a live photo (or the sample on a laptop) and say or type the line. The filler plays at once, the pin drops, and the photo check marks it verified.
- Infographic: the report's path, voice → text → understand → place → merge → pin, with the photo check beside it and the measured times from numbers.json.

**Chapter 4: Together** (the citizen side)
- "Watch" sends three more reports about the same bins (Hindi, English, Hinglish; synthetic voices). The count goes 1, 2, 3, 4.
- Tapping the pin opens the issue page: summary, photos with their "taken live" times, verified badge, status timeline, and the count of people.
- Live counts by category (traffic added as its own category); your points.
- Infographic: four reports become one pin (same kind, within 120 m and 12 hours), verified versus unconfirmed.

**Chapter 5: The city acts** (the government side, reusing B7)
- The City Ops panel: the chief's brief lists your Rajwada pin. Sanitation proposes a crew for it.
- You approve by tap or by voice, with one edit (for example "Approve, but send 3").
- The agents acknowledge. The crew panel: the overflowing sample is rejected with a reason; the cleared sample is verified; the pin closes.
- Your chat shows "Fixed" with the photo, your points go up, and the stall's offer unlocks.
- Infographic: chief → department agents → crew → photo check → Fixed, with each step's status.

**Chapter 6: The city learns** (from the MODEL lane)
- "Tonight in central Indore": the risk layer on the map and three decision cards, each with its "because" line and Approve:
  - a dark spot and women-safety risk in a lane near Sarafa, with lights checked and one patrol before 21:00
  - garbage by the Rajwada food stalls after 22:00, which includes your issue, with one extra bin and a sweep
  - the TiE Summit plan at BCC from similar past events (today's counted plan, extended)
- **The learning moment:** "Updated from your issue", showing the before → after of that slot's risk and of Rajwada's time to fix.
- Time to fix by area, with the slowest areas flagged.
- **The backtest:** "N of M" against the baseline, plus a small chart showing forecasts getting sharper as the history grows.
- Approving a card creates tasks in City Ops.
- **Under the hood** closes the chapter: one architecture loop diagram (channels → assistant core → AI steps and code steps → store → City Ops agents → the learning model → back to decisions), with which steps are AI and which are code, and the measured numbers.

## The 3D scene (SCENE lane)

**Reference:** the third-person feel of benglooru.com/play, as a style reference only. No assets, fonts or logos copied from it or from GTA. "GTA-style" means the spirit: bold condensed display type, a mission marker, a title card.

**The space**
- One compact circle in front of Rajwada: the palace (reuse `rajwada.glb` and its materials), the square, a ring of 4 to 6 shopfronts and stalls, trees, lamp posts, and the five fal-made citizens as an idle crowd.
- No road network, no city tiles, no BCC, no fast travel, no live pins or figures around pins.
- A soft edge (foliage, bollards, light fog), so you can't leave the circle.

**The hero**
- Reuse `hero.glb` and its animations, scaled up so the hero is large in frame.
- A close third-person camera behind the shoulder, with a smooth follow and a limited orbit.
- Movement is minimal: WASD or arrows, plus click to walk.

**The arrival:** the existing `auto.glb` pulls up at the edge of the circle and the hero steps out. That is the only auto use.

**Rajwada's story:** near the gate, a prompt to hear it. Reuse the sourced story text and its voice.

**One stall and its owner**
- An original stall with an invented name, built in Blender Python (low-poly, no brands). A signboard in Hindi and English.
- An original fictional owner: fal text-to-image concept, then image-to-3D, then a multi-animation rig with an idle and a talking gesture.
- Walk up and a prompt appears, "E: Talk". It opens a GTA-style panel:
  - the owner's line in Hinglish, with voice pre-rendered once through the TTS ledger as a static file, so it costs nothing at runtime
  - the menu (3 or 4 items with ₹ prices)
  - one offer that Saathi points unlock
- Labelled "simulated stall and offer".

**The mission marker**
- A glowing yellow translucent cylinder with a floating "MISSION" label, near the stalls.
- Walking in: the hero lifts his phone (reuse the phone animation), then the full-screen title card "MISSION: Register a complaint".
- Then the scene emits an event the story page listens for, with `place_id` set to the Rajwada food stalls.
- On `/explore` (outside the story), the same card links to `/?chapter=3`.

**The phone loop:** a short loop recorded from the desktop scene with Playwright (arrival, the stall, the marker), small enough to load fast on a phone, with a poster frame.

**Assets and budget**
- Keep the whole chapter's 3D download small: reuse first, compress textures.
- fal model ids and prices from `blender/NOTES.md` (verified 27 Nov 2026): `blackforestlabs/flux-3/klein/text-to-image`, `meshy/v7.1/image-to-3d`, `meshy/rigging/multi-animation`. Re-verify each id and price before calling, and record them with the date.
- Use the Meshy action catalogue for the talking gesture.
- Measure the frame rate on the Mac and record it in `blender/NOTES.md`.

## Report: live photo, proof, issue page, points (REPORT lane)

**The live photo**
- A camera button in the chat. It uses the in-app camera (getUserMedia), with the phone's native camera through a file input as the fallback.
- The photo is staged in the composer and goes with the next voice or text turn. A photo sent alone joins your latest report within 10 minutes.
- It is compressed in the browser. Stamped with the server's receive time, it gets a "taken live, hh:mm" badge.
- On a laptop sandbox, a "Sample photo" button (labelled) stands in.

**The citizen photo check**
- Reuse the crew check's pattern: Sonnet 5.5 vision, structured output, through the ledger. Any failure answers `unsure`, so it never blocks a report.
- Output: `{ matches: yes | no | unsure, people_or_plates: yes | no, reason }`.
- **Public rule:** a photo shows on the issue page only when `matches = yes` and `people_or_plates = no`. Otherwise it stays officials-only, as today.

**Verified or unconfirmed**
- A pin is verified when it has a matching live photo, or two or more distinct reporters, or the crew's verified photo.
- Otherwise it is unconfirmed: shown with that label, sorted lower in the officials' queue, never deleted.
- Voice-only reports always work. Emergencies are never delayed or gated.

**The issue page**
- A sheet that opens from any pin, on the story's map and on `/map`.
- It shows the kind, place, the pin's summary, the count of people, the public photos with times and badges, and a status timeline: reported → confirmed → assigned → on the way → done → verified → Fixed, with the "Fixed" photo last.

**Points** (drop order 5)
- Per device: +10 when your report is verified, +2 for confirming someone else's, +5 when your issue is fixed.
- Shown in the chat ("+10 Saathi points: your report is verified"), in chapter 4, and as the unlock of the stall's offer.
- Labelled simulated; no leaderboard.

**Chat on each issue** (drop order 6, only if there is room)
- On the issue page, anyone can read and post. Each message passes the existing abuse and personal-data filter.
- Officials' status updates appear in it, and it locks when the pin closes.

**From City Ops:** a new garbage pin that is verified gets a proposal from Sanitation (one crew to the place, now), so chapter 5 needs one approve. Reuse `taskForPin` and the proposal cards.

## The learning decision model (MODEL lane)

**A simulated history**
- `scripts/model/` generates 90 days for central Indore from places.json (Rajwada, Sarafa, Chhappan Dukan, BCC, Palasia, Vijay Nagar, Khajrana and others), with a fixed seed.
- Each report carries: kind, place, time, day type (weekday, weekend, festival, event night), event and venue size, confirmations, verified or not, time to fix, and whether the crew's first photo was rejected.
- Plant plausible patterns:
  - garbage by food stalls after 22:00 on weekends and event nights
  - dark-spot and women-safety reports in a few lanes from 21:00 to 24:00
  - crowd and traffic around events
  - slower fixes in some areas
- Ship it pre-aggregated as a compact file under `web/content/model/`, not as thousands of rows in Supabase. It is labelled simulated wherever it shows.

**The model** (`web/server/model/`, code, no AI spend)
- **Risk:** for each place, hour band, kind and day type, a Gamma-Poisson rate with recency decay. The prior is the city-wide rate for that kind and hour. Outputs: the expected reports tonight, the chance of at least one, and the uncertainty.
- **Time to fix:** by area and kind, the median and 80th percentile, updated by every close.
- **Similar events:** match by venue, size and day type to project an event's plan. This extends today's `countedPlan`, so its counts stay counted.
- **Assisted decisions:** for the top risks, a proposed pre-emptive task with unit, place and time, and a "because" line from templates (instant, free).
- **It learns live:** every report and every close in a room updates that room's counters on top of the base, and the forecast is recomputed at once. The site shows the before → after.

**The backtest**
- `scripts/model/backtest` trains on days 1 to 76 and predicts days 77 to 90.
- Metrics: of the top 10 predicted risk slots each night, how many had at least one report, against a baseline (the same slot last week); and the time-to-fix error against a baseline.
- It also runs on 30, 45, 60 and 76 days of history, for the "sharper with more data" chart.
- It writes `MODEL_*` keys, each with N and M, into numbers.json. The label everywhere: "on simulated history: it proves the method, not the city's numbers".

**In City Ops**
- The chief's unasked posts gain a fourth: "Tonight's risk", with three decision cards to approve.
- The chief gains a `forecast` tool, so "what should we prepare for tonight?" answers from it. The numbers rule holds: every number comes from a tool result.

**Elsewhere:** `/memory` gains the model view. The story's chapter 6 uses the risk layer and decision card components this lane provides.

## Data (DATA lane)

- **places.json:** add `rajwada-stalls` with a checked, dated point, under the existing rule: a source and a date, or it doesn't go in.
- **The stall:** an invented name (check by web search that no well-known Indore stall uses it), owner lines in Hinglish and English, a menu of 3 or 4 items with plausible ₹ prices, and one offer. Labelled simulated. The owner's voice lines are pre-rendered through the TTS ledger.
- **The three "Watch" notes** for chapter 4: Hindi, English and Hinglish, about the same bins, made with the TTS ledger and labelled synthetic voices.
- **Sample photos** through the fal ledger, with no people, no text and no brands:
  - the visitor's live-photo sample: bins overflowing by food carts at night, Rajwada-like surroundings
  - the crew's pair, the same spot and framing: one still overflowing, one cleared
- **The story sandbox's seed:** the city background, the past event and the next event at BCC as today, plus nothing at the Rajwada stalls (your report is the first).
- **The facts** for chapter 1, with source and date. The bot's flow is described from the founder's screenshot of 29 Nov 2026.

## Spend

**The app's limits (refinement C, the founder's decision)**
- Production has **no daily limit**. The totals stay the hard stop: Anthropic 30 USD, ElevenLabs 10 USD.
- Make the daily caps environment settings: unset on production; on previews (`_spend_test`), a daily fuse of 3 USD Anthropic and 1 USD ElevenLabs, because unattended runs spend real money there.
- At the total cap, the notice says Saathi "has used its demo budget". The per-sandbox turn limit (30 a day) stays.
- Update `/presenter`'s spend light to read the totals.

**This run's testing**
- Anthropic up to 2.5 USD on the preview ledger; ElevenLabs up to 0.5 USD; fal up to 6 USD of the 20 USD ledger (`KIT_FAL_CAP_USD=20`; about 11.5 USD used). The model costs nothing.
- If a limit is reached, carry on with fixtures and samples. Never raise a cap.

## Lanes (parallel worktrees)

| Lane | Agent | Work | Files |
| --- | --- | --- | --- |
| B8 lead, first | the B8 session, on `story` | Contract and types: photo check on reports; verified or unconfirmed on pins; the issue timeline; points; model outputs; the place handed from 3D to the chat. Route stubs `/`, `/map`, the `/tour` redirect. The spend change. `docs/story/DEMO-S.md` | contract/, web/shared/, web/src/App.tsx, web/server/spend.ts, docs/story/ |
| SITE | builder | The story page, chapters, rail, infographics, sandbox, live panels, phone layout, "Do it for me", the `/presenter` run-sheet's story step | `web/src/pages/StoryPage.tsx`, `web/src/components/story/`, `web/src/lib/story.ts`, PresenterPage; it may move tour components into story/ |
| SCENE | scene-builder | The compact Rajwada scene, the hero's scale and camera, the stall and owner, the HUD, the mission marker and its event, the arrival, the phone loop, `/explore` | `web/src/explore/`, `web/public/3d/`, `blender/`, `scripts/blender/`, `out/3d/` |
| REPORT | builder | The live photo in the chat, the citizen photo check, verified and unconfirmed, the public-photo rule, the issue page (API and sheet, wired into MapPage's pin tap), points, the Sanitation proposal for verified garbage pins, the issue chat if there is room | the photo parts of `web/server/assistant/`, `web/server/report/`, `web/api/issue/`, `web/server/ops/` (the proposal only), ChatPage.tsx, chat.css, MapPage.tsx, `web/src/components/issue/` |
| MODEL | builder | The simulated history, the model, the live learning, the forecast API, the backtest into numbers.json, the chief's `forecast` tool and "Tonight's risk" card, the risk layer and decision card components, the `/memory` model view | `scripts/model/`, `web/content/model/`, `web/server/model/`, `web/api/model/`, the chief's tool list in `web/server/ops/`, `web/src/components/model/`, MemoryPage.tsx |
| DATA | builder-fast | places, the stall content and voice lines, the Watch notes, sample photos, the story sandbox seed, the facts | `web/content/`, `web/public/samples/`, `web/public/audio/`, `scripts/seed/` |

**Order and checks**
- The lead lands the contract and the stubs on `story` first. Then all lanes run in parallel; the UI lanes run on fixtures until the APIs merge.
- REPORT and MODEL both touch `web/server/ops/`: REPORT only the Sanitation proposal, MODEL only the chief's tool and card. The lead merges them one after the other.
- Every L gets a reviewer pass.
- The verifier walks gate S on the preview at both sizes, with voice.

## New demo lines (gate S, in `docs/story/DEMO-S.md`)

- **S1:** `/` at 1440x900 and 390x844. Within 2 seconds: the one line, "Today vs Saathi", the two sourced facts and the six-chapter rail. No sideways scroll. `/tour` lands here.
- **S2 (desktop):** chapter 2 loads the Rajwada circle with a large hero. The auto drops him off. "Talk" at the stall shows the owner's line with voice, the menu and the offer, labelled simulated. Rajwada's story plays. The yellow marker shows "MISSION: Register a complaint" and moves to chapter 3. No pin, count or complaint UI anywhere in 3D. **(Phone):** the loop plays and "Start the mission" moves to chapter 3.
- **S3:** chapter 3: the chat opens with the Rajwada stalls chip. A live photo (the sample on a laptop) plus the line gives a filler at once, then the pin, then the photo verified with "taken live hh:mm". The photo is public.
- **S4:** chapter 4: Watch takes the count from 1 to 4. The issue page shows the summary, photos with times, verified, the timeline and the count. The category counts and your points update.
- **S5:** chapter 5: Sanitation's proposal for your pin; approve with one edit, by tap or voice. The agents acknowledge. The overflowing sample is rejected with a reason; the cleared one is verified and the pin closes. Your chat shows "Fixed" with the photo; points go up and the offer unlocks.
- **S6:** chapter 6: the risk layer and three decision cards, each with its "because" line. "Updated from your issue" shows the before and after. The backtest's N of M against the baseline, and the data-growth chart. Approving a card creates tasks in City Ops. Under the hood shows the loop with the measured numbers. Simulated labels are visible.
- **S7:** "Do it for me" runs chapters 3 to 6 end to end without typing. `/map`, `/chat`, `/ops`, `/crew`, `/official`, `/memory`, `/how`, `/explore` and `/presenter` open and work. At the total cap (forced locally), a typed report still makes a pin with the budget notice, and an emergency still gets the 112 reply.

**Gate:** S1 to S7, plus G1 to G3 and O1 to O6, at both sizes, on the `story` preview, with voice.

## Drop order (cut from the bottom; never cut 1 to 3)

1. The story frame with chapters 1, 3, 4 and 5 on the existing live panels
2. The learning decision model and chapter 6, with the backtest
3. The compact 3D scene: stall, owner, mission marker, phone loop
4. The live photo with its check, verified or unconfirmed, and the issue page
5. Points and the offer unlock
6. The chat on each issue

## Facts to verify (scout, with date and source, or mark unverified)

- IMC's tourism and home pages (read 29 Nov 2026): "consistently ranked as the cleanest city in India since 2016"; Indore 311 "970,630 subscribers".
- The fal ids and prices above, and the Meshy talking gesture's action id.
- The `rajwada-stalls` point.
- The stall's invented name is not a well-known Indore stall.

## Not in this run

WhatsApp; the README, deck, video, form and leave-behind; video uploads; a leaderboard; vendors placing their own stalls; citizens posting events; venues other than Rajwada; 3D on phones (the loop only); the Hindi UI toggle; any machine-learning training on real data.

## Hand-back

- **A whiteboard pack for the founder:** screenshots of every chapter at 1440x900 and 390x844 (the 3D chapter at three moments: the stall, the offer, the mission card), in `out/story-shots/`, copied to `~/Desktop/indore-saathi-story/`, numbered in story order. Include the `story` preview link; the founder views it signed in to Vercel.
- **`docs/story/LOG.md`,** with a short summary at the top: what merged into `story`, gate S results with their `docs/verify/` files, the backtest numbers, spend by ledger, anything dropped or blocked, and the open choices the founder should whiteboard. Below it, every call made.
- Tell the founder in a few plain lines that the pack is on his Desktop, then stop. The main Coordinator merges only after the founder's whiteboard round and one fix run.
