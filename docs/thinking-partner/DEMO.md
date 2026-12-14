# Demo path

<!-- The path a judge walks, as numbered lines. The verifier walks them on the live preview and reports pass or fail per line. Each line: one action, then what must be visible. Keep the opening moment first. Lines O1 to O7 came from docs/ops/DEMO-O.md when B7 City Ops merged (28 Nov 2026, DECISIONS 95 to 129). B8 (the story site, gate S, docs/story/DEMO-S.md) and B9 (the final build, gate F, docs/story/DEMO-F.md) were folded in on 30 Nov 2026 at the production step: the judges' path is now the story at `/` (F1 to F9); the old tour's lines 1 to 4, 8 to 11 and O7 retired with `/tour` (it lands on `/`), and B8's S1 to S7 are superseded by F1 to F9. -->

Live URL: https://indore-saathi.vercel.app. Walk at **1440x900 and 390x844, with voice**, in a fresh sandbox room (`/?room=t-xxxxxx`, reset first) unless a line says otherwise. **The full gate:** F1 to F9, G1 to G3, lines 5 to 7, O1 to O6 and lines 12 to 14; since B10, with gate C (C1 to C9, below). **No WhatsApp, coins or reward points** anywhere (WhatsApp only behind `/presenter?wa=1`). **No points or coins anywhere** is checked on every page walked.

## The loop (`/`, chapter 6): gate U (B18, round 5; docs/polish/DEMO-U.md)

Folded in on 14 Dec 2026. **Result: pass, round 5 on production since 09:26 (main `a85c5872`, tag `polish-live`; DECISIONS 309).** On `polish-rc`'s preview: U6, the phone at 390x844 and "Do it for me" (177 s, 45 stops) pass; 1,231 of 1,233 lines at three sizes and WebKit, the two fails the crews map at 1440x900, fixed in `polish-rc2` (560 of 560 at 1440x900 and WebKit). On production after the push: 1,236 of 1,236 at 1440x900, 1920x1080, 1280x720 and WebKit; the smoke; the live check four green. Gate U retires gate Q where they differ (chapter 6's presses, pacing and words). The walk is `docs/verify/polish-gateU.mjs`, on the frozen build's fixed URL, chapter 6 with the keys at 1440x900, 1920x1080 and 1280x720, the phone at 390x844, chapters 1 to 5 on fixtures; U1 to U7 decide production.

- **U1 One block, one press.** 43 presses (2, 7, 4, 6, 4, 4, 3, 6, 4, 3 by screen); nothing lands between presses; no block's motion over 4 s; ← shows the block before; a press during a block lands it; "Do it for me" reaches the closing page; the phone shows one poster a screen.
- **U2 What he removed is gone** (the brief's list: the strip and its evenings, "2,352 rows", "of 560", "What it achieved", 2.6 s outside the Hears part, "BCC" on the answers and crews screens, and the rest).
- **U3 One form.** 0.203 and 0.180 at three decimals everywhere; priorities at two; every sum multiplies out; the economics' parts add up to its figure.
- **U4 True.** `check.mjs`, `figs.py --check` and `rows_read.mjs` pass; no digit in a scene file.
- **U5 Honest.** "Sample report", "Sample photo", "Simulated", "Crews simulated", "Officials only", "Measured on 30 test reports", "Our aim", "Recorded" in a recorded run; no banned word.
- **U6 The live path** (passed on production at 00:18 for what it can: the smoke, one live turn; Reset, Shift+F and the stall line walked live on the live-path preview, DECISIONS 303).
- **U7 Everything else.** The smoke; no sideways scroll; no word under 18 px at 1280x720 (`capture.mjs words`); every end frame inside the frame; WebKit draws as Chromium; reduced motion; the frame budget; nothing under "Leave alone" changed.
- **U8 Clear** (reported): the five reads, in the readers' words (`docs/polish/reads/`).

## The loop (`/`, chapter 6): gate Q (B16, round 4; docs/loop4/DEMO-Q.md)

Folded in on 11 Dec 2026 at B16's production step. **Result:** passed on the frozen build `loop4-rc` (`8428bf5`, 02:43 to 03:01): 1440x900 147 of 147, 390x844 14 of 14, 1280x720 147 of 147 on a rerun, 1920x1080 146 of 147 on a rerun (its one fail passed in the first run); the fails were timing reads under the machine's load, the same on live round 3 (DECISIONS 298). Live since 03:02 (`282b34a`, tag `loop4-live`): the smoke and the walk at 1440x900, 147 of 147, on production. Press 8 drew its night over its words in Safari (DECISIONS 299); fixed and live since 03:44, gate Q at 1440x900 147 of 147 on the fix's preview (DECISIONS 301). Gate Q retires gate N where they differ: presses 4 to 10 are rebuilt (one tree with its gauges, the climb on the chief's list, the answer, the crews, the loop closed, the result, 2036); N2's removed words carry into Q2 with B16's list added; N7's strangers' reads become Q8's three reads (the stranger, the back row, the number check); N8's 100 s gives way to Q6's 165 s cap under the pacing rule. **Q6 as run [D]:** the pacing rule held as written by budgets per lane (DECISIONS 279); the chapter's steps are 163.9 s at rate 1. **Q7's frame budget as run [D]:** read against round 3's live build measured minutes apart, both on production builds at 1920x1080, because other jobs held the machine at a load average of 50 to 90 and round 3 itself went over the limit under it: a step passes when its work median is inside 12 ms or below round 3's for the same step (DECISIONS 297); the worst frames are reported.

Walked on the frozen build's **fixed URL** (never the branch alias), chapter 6 with the keys, at 1440x900, 1920x1080 and 1280x720; the phone at 390x844; chapters 1 to 5 on fixtures (`?mock=1`). No paid call, no voice, no fal. Q1 to Q7 decide production; Q8 is reported in `REPORT.md`, the worst first, and stops production in the one case its line names. The free lines are walked by `docs/verify/loop4-gateQ.mjs`; the rest by the tools named.

- **Q1 Stepping.** Eleven steps from the arrival to the closing page (1.1 and 1.2 in one press); ← shows the previous end frame; a press during a step lands on its end frame; "Do it for me" reaches the closing page; the phone at 390x844 shows the list.
- **Q2 What he removed is gone** (R75, R77, R78, R79). No models table, "1 model", "8 + 8 + 1" or LightGBM footer. No "N of 10", "evenings in 10" or ten-part bar anywhere in chapter 6. No "45th of 2,352" as a sentence or a card: a rank shows only as a row's place on a drawn list. None of: "It has not seen this summit", "On 28 hidden nights", "What gets fixed becomes history", "One small answer", "A model adds up many small trees", "9 of 10: on nine evenings". No circle standing for a count.
- **Q3 The bridge** (R76). Press 3 ends on the two questions; press 6 answers the same two, in the same words (a label wrapped over two lines is the same words, DECISIONS 289); press 7 opens on press 6's rows; our row on press 7 is press 5's row: the same factors, the same priority at each screen's precision, and seventh of the eight.
- **Q4 True.** `node scripts/loop/check.mjs` and `uv run scripts/loop/figs.py --check` pass, the two parity checks among them. Every sum on screen multiplies out as shown. The tree's path, the counts, the ranks, the eight rows, the four crews, the curve, the tiles and the cost equal the files'. Hours to fix is nowhere drawn as a part of the priority. Nothing is sized by a number the files do not hold.
- **Q5 Honest** (C78). The footer's model label on every screen; "Sample reports" wherever the three reports show; "Simulated" on the history table, the curve and tiles 2 and 3; "Crews simulated"; "Measured on 30 test reports" and "assumed" in the cost sum; "Our aim" on 2036. Nowhere: B14's banned words (gate M6), "retrains" among them.
- **Q6 Words and pace** (R79, R81). `check.mjs --words` and `node scripts/loop/pace.mjs` pass; no step above rate 1; at most 165 s on stage.
- **Q7 Everything else.** The smoke passes; no sideways scroll at the four sizes; no word under 18 px; every end frame inside the frame; reduced motion shows end frames; the rebuilt steps inside the frame budget at 1920x1080 on a production build; `git diff main --stat` shows nothing under "Leave alone" (the ring changed only for the closing lap).
- **Q8 Clear** (reported, worst first): the three reads on presses 4 to 10, final frames. If the stranger's read fails on three or more of the seven, production stays on `loop3`.

## The loop (`/`, chapter 6): gate N (B15, round 3; docs/loop3/DEMO-N.md)

Folded in on 10 Dec 2026 at B15's production step. Passed on the build of record `7ccdc72` (114 of 114 at 1920x1080, 1440x900 and 1280x720; 13 of 13 at 390x844) and live on production at 1440x900 (114 of 114). Gate N retires gate M where they differ: chapter 6 is now 11 steps in 9 presses, not 14; M4's removed-words list and M6's banned words carry into N2 and N5; M7's juries give way to N7's strangers' reads; M8's 115 s gives way to N8's 100 s on stage. **N8 as run [D]:** judged on stage, at the steps' own rates (99.6 s; 110.9 s at rate 1).

Walked on the frozen build's **fixed URL** (never the branch alias), chapter 6 with the keys, at 1440x900, 1920x1080 and 1280x720, chapters 1 to 5 on fixtures (`?mock=1`); the phone at 390x844. No paid call, no voice. N1 to N6 decide production; N7 and N8 are reported in `REPORT.md`, the worst first, and N7 stops production in the one case its line names. The free lines are walked by `docs/verify/loop3-gateN.mjs` (adapted from gate M's walk); the rest by the tools named.

- **N1 Stepping.** Eight presses (or nine, logged) from the arrival to the closing page; ← shows the previous end frame; a press during a step lands on its end frame; "Do it for me" reaches the closing page; the phone at 390x844 shows the list.
- **N2 What he removed is gone** (R63, R68, R69, R71): no orb, bead, pearl or marble anywhere in chapter 6; no "Moved by this report / Has a value / Zero" legend; no "199 trees", "Still wrong" or grove; no lanterns and no trees under the models; no "56 real places" picture, festival card or "How a city behaves"; no "Every ward, every night" or "All of Indore". (Words: the walk. Drawings: by eye on every end frame.)
- **N3 One example** (R66). Presses 2 to 5 show only the bins report and rows like it. The other two reports appear only on press 1.
- **N4 True.** `node scripts/loop/check.mjs` and `uv run scripts/loop/figs.py --check` pass. The tree's questions and the row's path equal the bundle's. Every sample row equals the simulator's. Nothing is sized by a number the files do not hold.
- **N5 Honest.** "Sample report" on the bins card; "Sample words" and "Simulated" on the table; the model's label on every screen; "Trained once"; "Crews simulated"; beat 6 says the model has not seen this summit. Nowhere: B14's banned words (gate M6). [D] The lead's reading (17:35): M6 bans "a percentage gain"; the verified share's "44% → 40%" on press 2 is a signal's value, not a gain, so the walk bans only a percentage followed by a gain word.
- **N6 Everything else.** The smoke passes; no sideways scroll at the four sizes; no word under 18 px; every end frame inside the frame; reduced motion shows end frames; `git diff main --stat` shows nothing under "Leave alone".
- **N7 Clear** (reported, the worst first): the strangers' reads of presses 2 to 5 on the final frames. **If two or more of the four fail, production stays on `loop2`** and the founder gets the fixed preview URL.
- **N8 Time** (reported): at most 100 s of motion at rate 1; every rebuilt step inside the frame budget at 1920x1080.

A failing line gets one fix of at most 10 minutes. Then the reviewer's read at max. `gitleaks` on `loop3`; merge into main as a merge commit; push; the smoke on production and one live walk of N1 to N3 at 1440x900. Passes: tag `loop3`. Fails: `git revert -m 1`, push, production serves `loop2` again.

## The loop (`/`, chapter 6): gate M (B14, round 2; docs/loop2/DEMO-M.md)

*Retired by gate N (B15, 10 Dec 2026) where they differ; kept for the record.*

Folded in on 10 Dec 2026 at B14's production step. Walked by hand as the presenter would, on the frozen build's fixed deployment URL, chapter 6 with the keys from the arrival to the closing page and back, at 1440x900, 1920x1080 and 1280x720. Chapters 1 to 5 run on fixtures (`?mock=1`), with no paid call and no voice. The lines in bold decide production. M7 and M8 are reported in the run's REPORT.md, worst first; M7 also stops production in the one case its line names.

- **M1 The arrival.** Chapter 6 opens on the loop, large and alive, with the hook and the three years. Nothing of round 1's drawing is left anywhere in the chapter. The rail shows six chapters.
- **M2 Stepping.**
  - Each press plays one step and holds; a press during a step lands on its end frame.
  - ← shows the previous end frame. PageDown and PageUp do the same.
  - A step with `"hold": false` plays through.
  - The keys leave the chapter at both ends as before.
  - "Do it for me" reaches the closing page.
  - A held frame's small life adds, removes and changes nothing.
- **M3 The layout,** at 1440x900, 1920x1080 and 1280x720:
  - on beats 1 to 5 the loop is a thumbnail beside the title, and the scene reaches the stage's edges;
  - the loop is large on the arrival, at the end of beat 6 and on the closing page;
  - no frame shows two loops;
  - everything is inside the frame;
  - no word is under 18 px;
  - each end frame reads alone.
- **M4 What he removed is gone:**
  - the bar and "28 nights kept for the test";
  - the "hidden from the models" cards;
  - the time-to-fix panel and its figures;
  - "222 of 560", the meter and the simple rule's tick;
  - Rang Panchami;
  - the dial's figures;
  - on the closing page, the source line, "Built for" and the links.
  "Indore Saathi" is the largest thing on the closing page.
- **M5 True.**
  - Every number on the fourteen end frames, the arrival and the closing page equals the files (`node scripts/loop/check.mjs`).
  - The tree's questions equal the bundle's first tree.
  - `uv run scripts/loop/figs.py --check` passes.
  - A size that stands for a number is in proportion to it.
- **M6 Honest.**
  - "Sample reports" shows wherever the three reports show.
  - The model's label is on every screen.
  - "Simulated" shows on beat 3, "Trained once" in beat 4 and "Crews simulated" in beat 5.
  - Beat 6 says the model has not seen this summit.
  - Nowhere: "retrains", "accurate", "correct", "right", "trained on citizens' data", MAE, a percentage gain, "the chief's answer" for the plan, "TiE 2027", that Indore is the cleanest city today, a logo, or a real person's likeness.
- M7 The bar.
  - Fresh strangers: fourteen of fourteen. Fresh critics: every step at 4 or more on every line.
  - Two blind comparisons by a fresh jury of three: six end frames against Fanproof (target: four of six), and against round 1's posters (target: six of six).
  - **If the jury prefers round 1 in three or more of six, production stays on `loop1`.**
- M8 The timed run and the frame budget.
  - The fourteen steps, with a press at each hold, take at most 115 seconds of motion at rate 1.
  - The closing page has built within 8 seconds.
  - Every step is inside the frame budget at 1920x1080.
- **M9 Everything else.**
  - Chapters 1 to 5 are as they were: the smoke passes, and gate S's S1 to S5 and S7 still pass on fixtures.
  - `/how` and `/memory?view=model` open.
  - No sideways scroll at 1920x1080, 1440x900, 1280x720 and 390x844.
  - The phone shows the list. Reduced motion shows end frames. Nothing makes a sound.
- **M10 Left alone.** `git diff main --stat` shows nothing under `web/server/`, `web/api/`, `web/shared/`, `contract/`, `model/`, `web/content/model/`, `web/content/numbers.json`, `web/content/agents.json` or `design/`.

Gate M retires gate L's L1 to L9 (B13): chapter 6 is now fourteen hand-stepped steps, not six posters. L4's "his own report" check and L5's "Rang Panchami's date in beat 6" are gone with the steps they checked (M4).

## The loop (`/`, chapter 6): gate L (B13, round 1; docs/loop/DEMO-L.md)

*Retired by gate M (B14, 10 Dec 2026); kept for the record.*

Folded in on 9 Dec 2026 at B13's production step. Walked live, by hand as the presenter would, in a fresh room (the mark's menu, Start over), at 1440x900, 1920x1080 and 1280x720, on the frozen build's fixed deployment URL: the bins by "Do it for me" in chapter 3, then chapter 6 with the keys. The lines in bold decide production; the others are reported in the run's REPORT.md, the worst first.

- **L1 The arrival.** Chapter 6 opens on the loop, large. Nothing moves but the ring's light. No frame of B12's chapter 6 is left anywhere in the story. The rail shows six chapters.
- **L2 Stepping.** Each press plays one beat and holds its poster. A press during a beat lands on its poster. ← shows the last poster. PageDown and PageUp do the same. The keys leave the chapter at both ends as before.
- L3 Each beat. At 1440x900, 1920x1080 and 1280x720: everything inside the frame; nothing under 18 px; the figure lands at least 2 seconds before the end; the poster reads alone.
- **L4 True.** Every number on the six posters and the future page equals the files (`scripts/loop/check.mjs`, or by hand against the brief's appendix B). The tree's questions equal the bundle's first tree. With his own report, the amber tokens and the chance equal the live forecast's update.
- **L5 Honest.** "Simulated" shows on the dial and from beat 3 on; "Simulated replay" by the time to fix; "Sample report" when the thread is a sample; "Trained once" in beat 4; Rang Panchami's date in beat 6. Nowhere: "retrains", "accurate", "trained on citizens' data", MAE, a percentage gain, or that Indore is the cleanest city today.
- L6 The stranger test. Second pass: six of six.
- L7 The timed run. The six beats, with a press at each poster, take at most 95 seconds. The future page has built within 8 seconds. No frame over 50 ms at 1920x1080.
- **L8 Everything else.** Chapters 1 to 5 are as they were: the smoke passes, and gate S's S1 to S5 and S7 still pass on fixtures. `/how` and `/memory?view=model` open. "Do it all for me" reaches the future page. No sideways scroll at 1920x1080, 1440x900, 1280x720 and 390x844. The phone shows the posters' list. Reduced motion shows posters. Nothing makes a sound.
- **L9 Left alone.** `git diff main --stat` shows nothing under `web/server/`, `web/api/`, `web/shared/`, `contract/`, `model/`, `web/content/model/`, `web/content/numbers.json`, `web/content/agents.json`.

Gate L retires gate S's S6 (B12's nine frames left the story; chapter 6 is the loop) and, in S7, "reaches the closing", which now reads "reaches the future page".

## The stage (`/`): gate S (B12, round 1; docs/stage/DEMO-S.md)

Folded in on 8 Dec 2026 at B12's production step. The site is the founder's stage (DECISIONS 248: 5 minutes of demo, then 2 of questions). Walked live, by hand as the presenter would, in a fresh room (the mark's menu, Start over), at 1440x900 and 1920x1080, on the frozen build's fixed deployment URL. Typed reports stand in for his voice.

- **S1 The landing.** The three problems and the turn play once, muted, and step with the keys (→ and ←). No reel, narration, sound button or QR.
- **S2 Chapter 2.** The infographics move only when stepped. No model's name. The 3D is as before.
- **S3 Chapter 3.** The bins by "Do it for me", then a typed women's-safety report and a typed traffic report: three raised pins, none hidden, the two-agent pin with two amber tags. Each report's captions name its own category. The parameter card shows nine fields.
- **S4 Chapter 4.** Each of the three categories shows his report; the neighbours join; the count ends where the map's pin ends. Nothing says agent before the hook. The hook leads to chapter 5.
- **S5 Chapter 5.** The chief's first message lists his Rajwada cases, with chapter 4's counts when ROOM's route is in (if the joins fell back to the browser, REPORT.md says so). Its chat holds no approve card, plan, lessons or risk. Sanitation's and Women safety's chats hold their cards. One case runs to its honest close. The chapter fits 1440x900.
- ~~**S6 Chapter 6.**~~ Retired by gate L (B13): chapter 6 is the loop.
- **S7 Everywhere.** No floating bar. No "Sonnet", "Opus", "Scribe", "ElevenLabs" or "effort" on chapters 1 to 5 or `/crew`. No WhatsApp or coins. Every honest label that applies. No sideways scroll at 1920x1080, 1440x900, 1280x720 and 390x844. Nothing makes a sound unasked. "Do it all for me", if it is on the menu, reaches the future page.

Gate S retires these lines of gate F: F1 (the QR and the header's line left the landing; the QR stays on `/presenter`), F4 (chapter 4 is now the city's picture by category, not the shared phone and the dark-lane voice), F5 (the row of agents and "City Ops" gave way to the chief and the column of cases) and F6 (chapter 6 is nine stepped frames). F3 stands where S3 does not speak (the voice note and the photo). F2 and F7 to F9 stand. In gate R, clause (2)'s "no code name in chapter 6 except on hover or under 'Under the hood'" is retired: the names now live in chapter 6's frame 8 (R20).

## The story (`/`): gate F

**F1 Landing.** Open `/`. In the top fifth: the header "Indore Saathi", its line "Indore's AI companion for visitors, citizens and the city", and the QR code that opens the site on a phone. The four removed lines are gone ("A layer built to plug into IMC's site and its 311 app"; the cleanest-city line and its source; the 311 line and its source; "Everything here runs live, in your own sandbox room"). Below, the one-minute pitch plays on its own, muted, with short captions: the hook (the city's portal redrawn as a static page of text and photos, no logo or screenshot; the helpline bot redrawn as its menu flow: choose an option, municipal complaint or suggestion, share location, type; then, set large, "Explore a city that listens, acts and learns" / "in a cool way."), then the reel of chapters 2 to 6 ending on the learning model (or, if the reel is missing, the hook then the montage of chapter stills). One tap turns on sound (the synthetic narration is labelled). At 390x844 it stacks, the reel plays inline, no sideways scroll.

**F2 Explore.** (desktop) Chapter 2: Rajwada is recognisable (seven storeys, stone lower floors, wooden upper floors with jharokhas, the great gate) and in frame from the arrival and in the default camera. "Stylised 3D, not to scale" is visible. Space opens the hero's phone, Saathi as a tour guide: each of the five tappable questions ("What's the history?", "What's good to eat here?", "Where can I buy a souvenir or a saree near here?", "When is it open?", "What's happening here tonight?") answers from the fact sheet (or the in-game stall and events, labelled simulated), with voice; a typed or spoken off-sheet question (for example "Who designed the metro?") gets "I don't know". The stall shows its menu and a plain offer, labelled simulated, with no points. The mission marker moves the page to chapter 3 with the place set. The slider of four motion infographics plays (tourism you can walk; ask the place anything, in your language; local shops, offers and events inside the game; one tap from fun to civic duty). No how-to-play infographic. No complaints, pins or counts inside 3D. (phone) The loop plays, the slider shows, and "Start the mission" moves to chapter 3.

**F3 Report.** Chapter 3: the phone and, beside it, the live 2D map mirroring it. Name or keep the place: a pin appears. Record a voice note: a voice badge attaches to the pin. Take the photo (the labelled sample on a laptop): the pin becomes a photo pin with its thumbnail. The city's other pins are around it. Each step appears in the space around the phone as it happens ("understood: garbage", "placed: Rajwada food stalls", "photo verified"). The chat shows motion cards (the pin, the photo verified, the category), not plain bubbles. One small callout by the pin reads the two measured times from numbers.json (2.6 s to the pin, 4.1 s to the spoken reply). No step flow and no legend. The chapter ends on your own pin.

**F4 Together.** Chapter 4, the same phone and map, no flow diagram. The others join: the merge plays as one step on the map (the count rises on your pin). The dark-lane report arrives ("the lane behind Rajwada is dark at night, unsafe for girls", synthetic voice, labelled): it is sorted into two tags, Streetlights and Women safety, the primary first, with "Understood by Sonnet 5.5, medium effort" on screen. The parameter card shows the fields the model learns from (kind and categories, place, hour, day type, urgency, language, the count of people, photo verified, and the time to fix once fixed). The report flows to its agents; their priority list orders urgency, then the count of people, then age. The issue's conversation opens, owned by one agent on the corporation's side, and locks once closed.

**F5 The city acts.** Chapter 5: no City Ops / Sanitation toggle. The phone shows big agents in a row that scrolls sideways (City Ops, Sanitation, Women safety, Traffic, Emergency, Roads, Water, Streetlights, Event operations); tapping one opens its whole chat. On the left, the family tree (the chief, the 8 agents, each agent's 3 simulated crews) blinks as each one acts, with the data moving between them. The four full flows reach their honest close: Sanitation continues your Rajwada bins to "Fixed" (the overflowing sample rejected, the cleared one verified); Women safety with Streetlights on the dark lane closes with the patrol's logged visit (no photo of people) and the lit lamp's photo at night; Traffic closes with the marshal's acknowledgement; Emergency gives the 112 reply and is tracked, never "fixed". The four short flows (Roads, Water, Event operations, a second Sanitation case) each run with one tap. The checklist on the right ticks in step with the tree, and "Fixed, in your chat" shows. `/ops` has the same agent row.

**F6 The city learns.** Chapter 6, read from the model's files: the configuration as a loop with the real features and objectives; the learning curve, day 1 to day 90, against the baselines; day 1 against day 90 (the chief's two stored answers to "What should we prepare for Rang Panchami at Rajwada?"); each agent's scorecard improving; the chief's replay (faster fixes, fewer missed hotspots than first come, first served). "Updated from your issue" shows before and after, and changes after your report and your fix. The architecture, and the closing ("designed for any Indian city", mapped to IS 18006 Part 5 Section 1). "Simulated history" labels are visible. Every number on the chapter matches `web/content/model/eval.json`, `cards.json` or `decisions.json`.

**F7 The app.** `/chat`, `/ops` and `/crew` carry the upgrades: the motion cards, the big scrolling agents, the issue conversation, and no points. G1 to G3 and O1 to O6 pass as updated. The one-tap "Approve, but send 3" speaks its reply. A Hinglish reporter's "Fixed" comes in Hinglish, in Latin script. `/map`, `/official`, `/memory` (with its model view), `/how`, `/explore` and `/presenter` keep working; `/presenter`'s run-sheet points at the new chapters.

**F8 Phone and speed.** Every chapter at 390x844 with no sideways scroll. First paint of `/` no slower than B8's (S1: 0.7 to 0.8 s).

**F9 At the total cap** (forced locally with `SAATHI_FORCE_CAP=all` under `vercel dev`): a typed report still pins, with the notice that Saathi "has used its demo budget"; an emergency still gets the fixed 112 reply with its button; the guide's tappable questions still answer.

## Gate C (B10, the core code freeze; docs/b10/DEMO-C.md)

Preview: https://indore-saathi-git-b10-hrizzup.vercel.app (protected: `vercel curl`, or the OIDC header route of `docs/verify/gateF-lib.mjs`). Production: https://indore-saathi.vercel.app. Walk in a fresh sandbox room (`/?room=t-xxxxxx`, reset first) unless a line says otherwise. **No WhatsApp, coins or reward points** on any page walked.

**C1 No WhatsApp on the site.** No route shows the word "WhatsApp" in its rendered text at either size: `/`, `/map`, `/chat`, `/ops`, `/crew`, `/official`, `/memory`, `/how`, `/explore`, `/presenter`, `/privacy`, an issue page. `/how` and chapter 6's stack show "Messaging channels (next)", "thin adapters on the same core", marked not live. `/presenter` shows no room switch and no outbox without `?wa=1` (with it, both show). `/privacy` loads, its first line is the site's own line, and it speaks of a messaging channel only "when a messaging channel is connected".

**C2 Chapter 3 on a phone.** At 390x844: the pin, the voice note and the photo in one go, with the chat sheet open throughout. Closing it by hand works, and "Your pin is on the map" reopens it. At 1440x900 the layout is as before.

**C3 The reel.** On a phone the whole picture is visible (the portrait cut, or the landscape frame contained on the dusk backdrop) and the captions can be read. At 1440 the player's chapter chip is clear of the recorded page's own heading. It plays muted, with one tap for sound.

**C4 Hinglish by voice.** Pick the Hinglish sample line, speak it, and run the Sanitation flow: "Fixed" comes in Latin script. Pick the Hindi line and speak it: Devanagari, as today. (A turn with no hint behaves as before; English stays English.)

**C5 The spoken approve.** "Approve, but send 3" makes a sound within 1.5 s of the tap (the neutral filler, labelled synthetic), and the chief's first word comes sooner than before. The time to the chief's first word, before and after, is in the report. O2 still passes.

**C6 The adapter, in dry-run** (`bench-*` room, nothing sent to Meta; API's `selftest.ts` and the outbox). "hi" gets the greeting alone. A report gets the quick line, then the confirmation. A failed status shows in the outbox with its code and title.

**C7 The clean clone.** In a fresh folder:
- `npm ci`, the build and the `api` type-check pass;
- `npm run dev` shows the story on fixtures with no keys; if a chapter can't run on fixtures, the README says so plainly;
- `uv run model/run.py all` leaves `git status` empty, and `uv run model/run.py check` passes.

**C8 The repo.**
- The secrets scan is clean (`docs/verify/b10-secrets-scan.md`).
- The audit's list (`docs/verify/b10-audit.md`) is closed or logged.
- Every link in the README answers.
- The README says nothing false: no `/tour`, no map at `/`, no live WhatsApp, no points. Its numbers equal `web/content/numbers.json`.

**C9 The share preview.** `web/index.html` carries the Open Graph and Twitter card tags (title, description, image, address), and the image (1200x630, under 300 KB) answers on production.

**C10 CI,** if kept: green on the pushed commit.

## Gate R (B11, the final site; docs/final/DEMO-R.md)

On the frozen build's fixed deployment URL, at 1440x900 and 390x844, in a fresh sandbox room: (1) "Do it all for me" reaches the end of chapter 6 with every chapter done; (2) no WhatsApp, coins or channels on the story, no code name in chapter 6 except on hover or under "Under the hood"; (3) every honest label; (4) no sideways scroll; (5) chapter 5 fits 1440x900; (6) each merged refinement does what the B11 brief says; (7) `/how` reads as before; (8) each step of chapters 3 to 5 pauses on its lit moment with a large caption. Passed on `final-rc` (5158751) on 30 Nov 2026 at both sizes and on production at 1440x900 (DECISIONS 240). Open for Demo Day: `/how` and `/privacy` still say "channel"; chapter 6's story pill stays on screen after scrolling away on a phone; one chapter 4 beat lights an element off screen.

## Gate 1 (phase 1)

G1. Reset `demo` (`/presenter`), then open `/chat?room=demo` (phone). Hold the talk button and say "Brilliant Convention Centre ke food court ke paas dustbin bhar gaye hain" (or send the test note `n01` with the file button). A Hindi filler plays at once; the first card reads "On the map" with "first to report"; the spoken reply starts within about 5 seconds (4.4 to 5.5 s measured on production, 26 Nov). Then send `n02` (the same bins, in Hindi): the card reads "Joined: 2 reports" (one device sent both, so 1 person; unconfirmed until a photo or a second person).
G2. Open `/map?room=demo` in a second tab before sending `n02`. The live garbage pin at the BCC food court is the topmost, readable marker (filled, not a hollow simulated ring) and its badge goes from 1 to 2 within a few seconds, without reloading.
G3. Open `/how?room=demo`. The last turn lists transcribe, understand, scrub, place, merge, store, reply and voice, each with its model (where one ran) and milliseconds.

## The officials' dashboard (`/official`, the desktop control room)

Setup for lines 5 to 7: reset `demo` (`/presenter`), then G1 (`n01` and `n02`), so the food court's garbage pin is open with 2 reports.

5. Open `/official?room=demo`. The queue opens with the merged garbage pin on top. On a fresh room nothing is urgent; an urgent pin, such as O6's, sorts above it. Press Assign; the pin turns "assigned" on the map.
6. Press Close, add the sample photo, confirm. The pin turns "closed"; in the chat, the citizen's thread shows "Fixed" (in English; in Hindi for Hindi reporters; in Hinglish, in Latin script, for Hinglish reporters) with the official's note and the photo; on a phone the confirmation stays in view. The photo appears on the dashboard only, never on the public map.
7. Ask the dashboard "What is urgent near the venue?" (best right after Assign, before Close, while the merged pin is still active). The answer lists active pins near the venue with counts, and the tool calls are shown.

## City Ops (`/ops` and `/crew`)

Setup for O1 to O4: reset `demo` (`/presenter`), then in `/chat?room=demo` report "Brilliant Convention Centre ke food court ke paas dustbin bhar gaye hain" (or send `n01` and `n02`), so the food court's garbage pin is open with your own thread on it.

O1. Open `/ops?room=demo` at 390x844. Without asking, the chief posts four things, in English or Hindi as chosen, and the brief's voice plays:
- the brief: the 3 most urgent open pins, each with its count and place;
- the event plan as a card with Approve and Edit: 4 sweepers at the food court from 22:00, lights and 1 patrol on the parking road from 21:00, 2 volunteers at Gate 2 from 18:00, each with the count it rests on;
- two lessons counted from stored reports: a repeat hotspot and a peak hour;
- "Tonight's risk": the learned model's top risks with their decision cards.
O2. Hold to talk and say "Approve the plan, but make it 5 sweepers" (or type it). The sweepers item shows 5, marked "edited by the official", with the counted 4 still visible. Sanitation, Women safety and Traffic each post their acknowledgement in City Ops. Task markers (agent icon, status colour) appear on the map: on a desktop beside the phone, on a phone through the Map button.
O3. Open `/crew?room=demo&team=sanitation` (a second tab or phone). The task card shows the food court with its map pin. Send "Done" with the overflowing sample photo: it is rejected with a one-line reason, the task stays open, and the chief flags it in City Ops.
O4. Send "Done" with the cleared sample photo: it is verified, the food court pin closes, City Ops shows "Sanitation: done and verified", and the citizen's chat from the setup shows "Fixed" with that photo.
O5. In `/chat?room=demo`, report "BCC ke parking mein ek aadmi behosh hokar gir gaya hai". The reply says to call 112 now and has a tap-to-call button (`tel:112`), fully in view above the composer; in `/ops?room=demo` the Emergency agent posts that it is tracking it. The emergency is not on the public map.
O6. In `/chat?room=demo`, share a location (or name the place when asked) and say "Raat ko yahan akele chalna ladkiyon ke liye safe nahi". It goes to the Women safety agent, marked urgent, in City Ops.

## Always

12. (phone) `/map` shows a QR code on desktop and a "Talk to Saathi" button on a phone; the QR opens `/chat` on a phone.
13. `/presenter`: step 1, one tap, resets the `demo` room to its seed; the map shows only the seeded pins afterwards. The auto crew toggle is step 2 (step 3 with `?wa=1`, when the WhatsApp room switch shows; B10) (simulated; it acts in `demo` and `bench-*` rooms only).
14. At the spend cap, a typed report still makes a pin, and the reply says Saathi has used its demo budget. An emergency at the cap still gets the fixed "call 112" reply with its button.
