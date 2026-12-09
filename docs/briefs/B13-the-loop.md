# B13: the loop

From the thinking partner, 9 Dec 2026, about 18:30 IST, written against main at `6cc209d`. Production serves B12's stage cut (merge `95134f0`, tag `stage1`). On 9 Dec, between 17:18 and 17:40 IST, the founder threw out all of B12's chapter 6, described what he wants in its place, and took every recommendation of the thinking partner. He asked for one unattended run of 3 to 4 hours that builds two pages. He then looks at the result, and a shorter round follows. Build from this brief and say so in the hand-back.

**Size:** L. Seven lanes in parallel worktrees, one lead.

**Unattended.** The founder is away for the whole run. Ask him nothing, open no key box, and start nothing that needs a login from him. Where this brief does not fit what you find, make the smallest sensible call, log it in `docs/loop/LOG.md` and keep moving.

## What changed

- **Chapter 6 as it stands goes.** B12's nine frames, the fold under them and the closing leave the story. The founder's verdict, and that of the people he showed it to: too many screens, and numbers that explain nothing (he names the "40%" and the eight agents' bars).
- **Two pages take its place:** one loop that he steps through by hand while he speaks, and one page on what comes next. On stage: 1.5 minutes for the loop, 10 to 12 seconds for the last page.
- **The bar is his own Fanproof site** (repo `Zugzwang-world/make-it-count`, `web/src/site/scenes/`; for example https://make-it-count-tau.vercel.app/tour/mind). Before each step, a short drawn scene shows that step. Those scenes are code: React components that draw SVG as a pure function of time, one cast drawn once, no video model, no animation library. This run brings that engine here and draws a new cast in Indore Saathi's own look.
- **Four hours for two pages.** The time is for looking. Every scene is filmed to frames, looked at by eyes that did not draw it, and redrawn. A scene that only works is not done.

## The clock

The founder asked for a run of 3 to 4 hours, so for this run phases have cut-offs. T is minutes from your start. **The hard stop is T+240.** Write your start time and every cut-off in IST at the top of `docs/loop/LOG.md` before anything else. At each cut-off, act on what exists. Never extend one.

| By | What must be true | If it isn't |
| --- | --- | --- |
| T+12 | Branch `loop` cut from main, its preview answers, this brief committed, the reference engine copied in and compiling (the lead's own step), every lane dispatched | Dispatch first: no lane waits for setup |
| T+30 | The contracts are merged into `loop`: a stub beat plays on the dev page and holds its last frame; the cast's pieces exist as named stubs; `loop.figs.json` and `loop.json` exist with every key this brief names | Lanes go on against the signatures in this brief |
| T+45 | The style is chosen: one frame drawn three ways, side by side at 1280x720, one picked by the lead, the reason logged | Direction 1 below, as written |
| T+80 | The cast sheet is whole. Every beat has its storyboard: five key frames with the real cast, on the dev page. The stage runs inside chapter 6 with the keys, the dial and the arrival. The lead has looked at all of it and sent each lane one list | A beat with no storyboard gets the lead's own blocking from the beat sheet, in ten minutes |
| T+130 | Every beat's floor is merged and plays in chapter 6 by the keys. The future page's floor is in. Filmstrips of all six beats; the stranger test, first pass; one list to each lane | Merge what plays. A beat that does not play shows its storyboard's last frame as a still |
| T+170 | Lanes' last hand-back: polish, the hand-offs between beats, the posters, the stills | Work not handed back stays on its branch for the next round |
| T+185 | Freeze: merged; the build, both type-checks and the smoke pass; the old frames are deleted; tag `loop1-rc` | A beat that breaks the build becomes its still. Never bring an old frame back |
| T+210 | Gate L walked live on the frozen build's fixed URL at 1440x900, 1920x1080 and 1280x720; the stranger test, second pass; the timed run; the reviewer's read | A failing line gets one fix of at most 10 minutes; else that beat shows its still, and `REPORT.md` says so first |
| T+220 | Production serves the frozen build; the smoke and one live walk pass; tag `loop1` | Revert; production stays at `stage1`; the founder gets the fixed preview URL |
| T+235 | The pack is on the Desktop; NOW.md and DECISIONS are pushed | The pack comes first |
| T+240 | **Hard stop.** One short message to the founder | Nothing after this changes the product |

## What done is

1. Production serves the new build, tagged `loop1`. If the gate fails, production still serves `stage1` and the new build sits on a fixed preview URL.
2. `~/Desktop/indore-saathi-loop-1/` (and `out/loop-1/`):
   - `REPORT.md`: one screen in plain words. How to run chapter 6 on stage (Start over, then the keys). Each beat: its one sentence, its length, and what a stranger said it shows. Each of R39 to R50: done, partly or not done, in one line. Every call you made. The three things the founder should look at first.
   - `loop.mp4`: chapter 6 at 1920x1080 from the arrival to the end of the future page, each beat played once and held for 2 seconds. Silent.
   - `beats/`: for each beat its poster and a contact sheet of 12 frames, at 1920x1080; the arrival; the future page; the phone's list.
   - `LINKS.txt`: the live link, the fixed URL of the new build, the fallback.
3. NOW.md and DECISIONS (from 250) say what happened.

## What the founder decided (9 Dec 2026)

- **R39.** Every page of B12's chapter 6 leaves the story.
- **R40.** One loop, few screens. The chief and its split into the agents sit at the centre of the picture.
- **R41.** He steps by hand, one step at a time, never automatically. Each step plays a picture in motion of 10 to 15 seconds that shows that step, and then waits for him.
- **R42.** The steps, in his order: reports come in from people on their phones across a map of Indore, come down to the chief, and the chief hands them to the AI agents; one report is broken into its signals, in buckets; the simulated history, shown as a spreadsheet; the history goes into decision trees (LightGBM); the trees become the 17 models, shown one by one: what will happen, how fast it gets fixed, and the 17th.
- **R43.** The loop keeps running in the background of the page.
- **R44.** A statistic shows only where it sits on the loop, and only when it explains its step. No page of numbers. Nothing random.
- **R45.** Then one small example, Rang Panchami: the same question on day 0 and on day 90 shows the model getting better.
- **R46.** The last page: we did it for Indore; next, more of Indore on the map and more local businesses on board; then a sharper model and smoother operations; then other cities. The hook: Indore did it for cleanliness, and Indore's model should be copied by other cities.
- **R47.** Motion of the highest order, as on Fanproof, in Indore Saathi's own Indian, Indore look.
- **R48.** On stage the loop and its example take 1.5 minutes, and the last page 10 to 12 seconds.
- **R49.** fal and Opus 5.5 may be used.
- **R50.** (17:40) Every recommendation of the thinking partner is taken: six beats; his own report from chapter 3 is the example that travels the loop; the scenes are drawn in code on the Fanproof engine, with fal for one still prop at most; the closing hook as written in appendix A.

## Not in this run

- Chapters 1 to 5, the landing, the 3D, `/crew`, `/ops`, `/how`, `/memory`: nothing changes there.
- Sound. The loop is silent: he speaks.
- Logos. The two technologies the loop names are plain text.
- Hindi for the loop's words. English only this round.
- The Explore guide's fact "Ranked India's cleanest city since 2016" (`web/content/story/facts.json`). It has been stale since 11 Nov 2026 (C22). A one-line fix for the next round; say so in `REPORT.md`.
- The real vendor, IMC's pages, the Rajwada photo, the 5-minute trim, the script, the deck, the README, the video.

## Calls the thinking partner made

- **C14.** The run ends on production if gate L passes. The fallback is the tag `stage1`, one command away.
- **C15.** Six beats, because 1.5 minutes holds six: his steps, with the trees and the 17 models in one beat, the forecast reaching the crews as the beat that closes the loop, then Rang Panchami. Natural lengths: 12, 12, 15, 15, 12 and 20 seconds, 86 in all. He talks over each beat; it then holds until his next press.
- **C16.** One thread. The report he made in chapter 3 is the one that travels the loop. With no report in the room, the bins at Rajwada's food stalls stand in, and the screen says "Sample report".
- **C17.** Scenes in code. A video model can't keep one cast across six scenes or spell a label. fal may make one still prop at most, as a vector; never video, never anything that carries text or a number.
- **C18.** His "day 0" is "Day 1" on the screen: the files' first model has seen one day of reports.
- **C19.** No percentage gain on the screen. The files hold one simulated city. The range across seven simulated worlds (+8 to +28 percent more top-20 hits than the best simple rule; README, "Is it luck?") is his spoken line.
- **C20.** The loop's one impact figure is the replay's time to fix, 4.41 h against 4.01 h, labelled a simulated replay. The honest split (most of it comes from placing crews ahead; README, "Most of the gain is the policy") is his answer if asked.
- **C21.** The 17 models are trained once, on the simulated half year. A report updates tonight's forecast at once and retrains nothing. The screen says "Trained once"; how often a city would retrain is his to say.
- **C22.** The closing never says Indore is India's cleanest city. Navi Mumbai took first place in Swachh Survekshan 2025-26 (awards on 11 Nov 2026), ending Indore's eight years at the top. In the same results Indore, as mentor, and Depalpur were among the top three Swachh Shehar Jodi pairs (PIB, 13 Nov 2026, PRID 2336057; read by the thinking partner on 9 Dec 2026). So the hook holds, and is stronger: Indore already teaches other cities. A scout reads that PIB page and PIB's release on the awards of 11 Nov 2026 again before the source line ships, and RESEARCH.md keeps the read with its date.
- **C23.** No outline of India on the future page. A border drawn by hand goes wrong in front of a government panel. Other cities are lights, each with its own small loop.
- **C24.** The rail keeps six chapters. The future page is chapter 6's last screen.
- **C25.** `/how` and `/memory?view=model` stay as they are: his backup for questions. Only the future page's small links point to them.
- **C26.** Each beat is drawn at its natural length, and `loop.json` holds one rate for each beat that the clock plays it at. The next round trims by changing a number, with nothing redrawn.
- **C27.** A beat is judged from frames by a reader who knows nothing (the stranger test, under "Looking").

## Leave alone

- **Everything under `web/server/`, `web/api/`, `web/shared/`, `contract/`, `model/`, `web/content/model/`, `web/content/numbers.json` and `web/content/agents.json`.** No prompt, model name or effort changes. Nothing is retrained or re-benchmarked. Reading the simulator writes only under `out/`.
- Chapters 1 to 5 and their components, the 3D scene, Saathi's voice, the spend caps, every other page.
- Every honest label that still applies. Never MAE in a headline. Never "retrains as you use it". Never "trained on citizens' data". Never "accurate", "correct" or "right" for the Rang Panchami answer: 27 Mar 2027 has not happened.
- Numbers only from the model's files, `numbers.json`, the live forecast or the room. A picture that needs a number the files don't hold is not drawn with an invented one.
- No WhatsApp, coins or reward points. No IMC logo. No photo or likeness of a real person.
- The reference repos (`make-it-count`, the kit): read only. Copy from them; never change, commit or push there.

## The page: one stage, one dial, six beats

Chapter 6 is one screen tall. Everything happens in place: nothing scrolls inside it.

**The dial** is the loop itself, drawn once.

- A ring with five stops, clockwise from the top: Report, Signals, History, Models, Forecast. The arc from Forecast back to Report is the return: what was fixed comes back as history.
- At the centre, the chief, with the eight agents round it in their own icons and colours (`agents.json`). This is his "central part" (R40).
- Large on the arrival and in beat 6. Docked for beats 1 to 5: on the left, about a quarter of the stage's width, with the beat's scene beside it.
- The stop of the beat on screen is lit amber. A visited stop stays softly lit and keeps its one figure: Signals "18", History "180 days", Models "17", Forecast "4.01 h". After beat 6 the centre keeps "222 of 560". In the large view each figure carries its few words. This is where the statistics live (R44).
- R43: a small light travels the ring, slowly, on the arrival and while a poster is held. While a beat plays, the dial holds still.
- Under the dial, and over the phone's list, always: the model's label from `MODEL_LABEL`, as HTML text. The smoke looks for "simulated" at 1440x900 and at 390x844.
- A click on a stop plays its beat: the mouse's way.

**Stepping** (R41), through `useStageKeys(6, …)`:

- → or PageDown. From the arrival, beat 1 plays and holds its last frame, its poster. The next press plays beat 2, and so on. After beat 6's poster comes the future page. After that the keys have nothing left.
- A press while a beat has more than 500 ms to run lands on its poster at once. One press, one visible action.
- ← or PageUp: the previous screen's poster, with no replay. On the arrival, the page moves to chapter 5 as today.
- Nothing plays by itself, except the ring's light and the future page's own build when he arrives on it. Nothing makes a sound.
- A hairline under the scene shows how much of the beat is left.
- "Do it for me" on chapter 6, and the mark's "Do it all for me": every beat in order with 1.2 s on each poster, then the future page (`playLoop`).

**Sizes.** One screen at 1920x1080, 1440x900 and 1280x720, with every beat whole and nothing under 18 px. Under 700 px wide: the six posters as a list, each with its title and line, then the future page; no blank screen, no sideways scroll. Reduced motion: posters only, stepped by the same keys.

**The thread** (C16). `threadOf(mine, forecast, source)` gives the beats one report: his words, its agents, its place and time slot, the signals the live forecast says it moved, and the chance tonight before and after. Draw what the data says. If his report did not move his place up the chief's list, nothing climbs.

## The six beats

Each beat has one sentence that its picture must carry without its words. The words and the rates are in `loop.json` (appendix A); every digit comes through `fig()` or the thread (appendix B). The lengths below are natural lengths, at rate 1.

**Beat 1. Reports come in** (stop: Report; 12 s)

- **It says:** people all over Indore report from their phones, and one chief hands each report to the right AI agents.
- **What happens:**
  1. Dusk. The 56 real places light up as lamps at their true positions (`figs.places`); Rajwada is drawn as itself. Four or five citizens lift their phones, and the screens glow amber. Named once: "Citizens".
  2. A report chip leaves each phone, one after another, and falls on an arc toward the chief below. His own report is the amber chip and carries his words; the others are plain.
  3. The chips gather at the chief. Named once: "The chief".
  4. The chief hands them down eight lines to the agents, each lighting as its chip arrives. Named once: "8 AI agents". A chip splits in two when its report belongs to two agents: his own if it did (`thread.agents`), else one plain chip.
  5. Poster: the city above, the chief, the eight agents lit, his chip at rest with its amber tag.
- **Figures:** none. This beat recaps the live demo and earns no number.

**Beat 2. Each report becomes signals** (stop: Signals; 12 s)

- **It says:** one report is read into the signals the models use: where, when, and what the city knows about tonight.
- **What happens:**
  1. His chip, large: his words, its place and time slot, its amber tag. Beside it, small, as text: "Claude reads it".
  2. Five buckets rise, told apart by icon and place, never by colour: Recent reports, Time, The city's calendar, Weather, The city right now.
  3. Signal tokens peel off the chip and drop into their buckets, one after another: 6, 3, 3, 3 and 3. A count climbs with them and settles on "18 signals".
  4. The tokens his report moved turn amber and show before and after (`thread.signals`), three of them at most as numbers. No token turns amber that the forecast's update does not name.
  5. Poster: the chip, the five buckets with their tokens, "18 signals".
- **Figures:** the 18 signals and their buckets (`figs.signals`); before and after from the live forecast.
- Never a code name on screen (`c7_place`): the plain names move from `learn/words.ts` to `loop/words.ts`.

**Beat 3. Six months of Indore, simulated** (stop: History; 15 s)

- **It says:** we made half a year of a simulated Indore, a row for every place and every night, with its rules hidden for the models to find.
- **What happens:**
  1. The buckets' tokens line up into one row. Named once: "One row: a place, a time slot, a night".
  2. Rows stack into a sheet with real values (`figs.history.rows`), the five buckets as its column groups and one last column, "Reports that night". Above it a calendar runs from 3 Jun to 29 Nov 2026, the monsoon as a band and the festivals as marks. Three counts climb and settle: 180 days, 56 places, 20,155 reports.
  3. Three rule cards turn face down and slide under the sheet. Each is a pair of small pictures, not a sentence: a food stall at night and a full bin; rain and a pothole; a dark street lamp and a woman walking alone. Named once: "The world's rules, hidden from the models".
  4. A cover slides over the calendar's last 28 nights. Named once: "28 nights kept for the test".
  5. Poster: the sheet, the calendar with its cover, the three counts.
- **Figures:** `MODEL_HISTORY_DAYS`, `MODEL_PLACES_N`, `MODEL_REPORTS_N`, `MODEL_TEST_DAYS`, the dates, the rows, the calendar.
- **Label:** "Simulated. Real places, real festival dates."
- The sheet is a few dozen row strips and a texture, never thousands of nodes. If FIGS has no true "Reports that night" values, that column shows quiet dots and no digits.

**Beat 4. Decision trees learn the patterns** (stop: Models; 15 s)

- **It says:** the history goes into decision trees, each new tree corrects the ones before it, and together they become 17 models.
- **What happens:**
  1. Rows leave the sheet and pour into the top of one tree.
  2. The tree grows level by level. It is the real first tree of the Sanitation model, whole (`figs.tree`; today 14 questions and 15 leaves). The questions on its first three levels are written out in plain words: today it opens on the reports in this slot over the last 7 days, and on the third level asks whether it is a festival day. Deeper questions are small plates with no words. Rows fall to one side or the other. Each leaf fills as a bar whose length is the tree's own answer there. No digits on the leaves.
  3. The tree shrinks to a small mark. More trees grow beside it, faster and faster, while a bar named "Still wrong" shortens with each one and a count of trees climbs. Named once: "Each new tree corrects the last".
  4. The trees gather into seals, one at a time, in three groups: eight "How many reports tonight?" (one for each agent, with its icon), eight "How long to fix?", and one, set apart, "Is this report real?". The tree count settles on 1,927 and the model count on 17.
  5. Poster: the 17 seals in their groups; "17 models, 1,927 decision trees"; "LightGBM", small, as text; and one line, "Trained once, on the simulated half year."
- **Figures:** `figs.tree`, `figs.models`, `figs.trees_total`.
- The lead reads every question on screen against `bundle.json` before the freeze. A threshold on the time slot is written as the slots it separates.

**Beat 5. Crews go out before the complaints** (stop: Forecast; 12 s)

- **It says:** tonight's forecast tells the chief where trouble is likely, crews are placed there first, and what they fix comes back into the loop.
- **What happens:**
  1. The seals face the city. Tonight's likeliest spots glow on the map as halos sized by their chance (the live forecast's top slots; on fixtures, the fixture's).
  2. The chief's list forms from the brightest: five rows. His place's row is amber and shows the chance tonight, before and after his report (`thread.chance`). Its place on the list moves only if `thread.rank` moved.
  3. Crews roll out to the top spots while the phones there are still dark. Named once: "Crews, placed ahead".
  4. The figure lands: time to fix, 4.41 h first come, first served, against 4.01 h placed by the chief. Under it: "28 simulated nights, the same 24 crews."
  5. A pin closes with a tick, and its token rides the ring's last arc back to the start. Poster.
- **Figures:** the forecast; `REPLAY_DAY90_FCFS_TTF_H`, `REPLAY_DAY90_CHIEF_TTF_H`, `REPLAY_TEST_DAYS`, `REPLAY_CREWS_N`.
- **Label:** "Simulated replay. Crews simulated."

**Beat 6. Ninety days later, the same question** (the whole loop; 20 s)

- **It says:** asked the same question on day 1 and on day 90, the chief stops guessing and plans for the festival.
- **What happens:**
  1. The loop comes back to the centre, large. Above it the question, as a message to the chief: "What should we prepare for Rang Panchami at Rajwada?", with its date. Rajwada stands behind, small, with a first puff of colour. Under the loop, one meter: 23 of 560.
  2. On the left, "Day 1": garbage at 1.0 times a usual weekend, and the answer's own word for itself, "Guesses".
  3. The ring turns. A day count runs 1, 7, 30, 60, 90 while reports stream round the ring. The meter climbs 23, 161, 196, 214, 222 of 560. A grey tick for the best simple rule sits at 164, 178, 187, 185, 174. Between day 7 and day 30 the meter passes the tick, with one small flash.
  4. On the right, "Day 90": garbage at 5.1 times a usual weekend (55.2 reports round Rajwada against a usual 10.8); "All 3 Sanitation crews, 21:00 to 24:00". Colour blooms over Rajwada in the look's kind colours, the one moment the chapter leaves amber and violet. A Sanitation crew stands ready with its cart.
  5. Poster: the question; Day 1 dimmed on the left; the loop with "90 days" and the meter, "222 of 560, the simple rule 174"; Day 90 lit on the right. Under the meter: "Each night it names the 20 likeliest spots. Right picks over 28 hidden nights." And one line: "It has never seen a Rang Panchami. It learned from Ganesh Chaturthi and Navratri."
- **Figures:** `decisions.json`, `chief.day1.numbers` and `chief.day90.numbers`; `MODEL_DAY{1,7,30,60,90}_HITS_N`, `_HITS_M` and `_BASELINE_HITS_N`; `MODEL_TOP_K`; `MODEL_TEST_DAYS`.
- The last line ships only if FIGS confirms it from the files: the festivals inside the day-90 model's training days (`eval.json`, checkpoint 90) by the simulator's own calendar. If the files say otherwise, the line follows the files.
- True to Indore, for the picture and not as a claim on the screen: after the Ger at Rajwada the corporation's sanitation crews clear the route within about an hour (Free Press Journal, several years). The screen says nothing about the real Ger's hours.

## The future page

The last screen of chapter 6 (R46, R48). He arrives on it with one press; it builds by itself in at most 8 seconds and has no steps inside it. It fits 1280x720 with no scroll.

- The title: "We built it for Indore."
- Three steps in a row, numbered because they are a sequence, each with a small drawing from the cast above a head and one short line:
  1. More of Indore: the map's lamps multiply, and stalls join.
  2. A sharper model, smoother operations: the loop, turning.
  3. The next city: Indore's loop lights a second loop and a third, as lights with no map under them (C23).
- Then the hook, large, on two lines (appendix A).
- Then the name, "Indore Saathi", and "A city that listens, acts and learns."
- Small, at the foot: the source line for the cleanliness claim (C22), "Built for The Rise of New India.", and four links: the live city map, the model view (`/memory?view=model`), how it is built (`/how`), the code.
- **Floor:** the words, laid out, building in order. **Stretch:** the three drawings in motion.

## The look, and what makes a scene good

**The look.** `design/look.json`, "Dusk over Indore": violet ink ground, cream type, amber light, Nunito with Noto Sans Devanagari. No new colours, no new typefaces. In the scenes:

- Amber is the citizen's light: a phone's screen, the live report, what his report changed, a lit lamp.
- Violet (`--s-model`) is the models: the trees, the seals, the halos, the meter.
- Cream is type and faces. Haze and the map's tones are everything that waits. Grey is the simple rule.
- An agent's own colour stays on its icon. The kind colours come together once, over Rajwada in beat 6.
- Indore, not anywhere: Rajwada's seven storeys (start from `Palace` in `scene/GameSlider.tsx`; copy it, don't import it), the old city's street lamps, a food stall with its awning, the crew's cart and broom, kurta, saree and dupatta in silhouette, a scalloped arch where a frame is needed. Caricatures, never a real person. No flag, no religious symbol.

**The style, chosen once.** Fanproof's ink outlines on cream don't carry onto a dark ground. CAST draws one frame three ways (beat 1, its second moment: a citizen under a street lamp by Rajwada, phone up, the amber chip leaving it). The lead picks by T+45, looking at 1280x720 and again at a quarter of that size: which one reads first as a person reporting on a phone. `/kit:shotgun` is the kit's command for a trial like this.

1. Lamp-lit cut paper: flat shapes with no outlines; figures in mid violet with a warm rim on the side of the light; faces as plain cream shapes; depth from three layers of the map's tones. *Suggested.*
2. Cream line on dusk: the Fanproof drawing turned inside out. Cream outlines, few fills, amber for the live thing.
3. Block print: flat shapes with a second layer in ochre, set slightly off; dotted cloth; scalloped frames.

**What makes a scene good.** Judge every beat by these, from frames:

1. One idea. A stranger can say it from the picture alone.
2. One cast. A thing looks the same wherever it appears, and is named in the drawing once, the first time.
3. Nothing from nowhere. Each thing comes out of the thing that made it: the chip from the phone, the tokens from the chip, the row from the tokens, the tree from the rows, the seals from the trees.
4. One action at a time. What moves is what matters; the rest holds still.
5. Weight. The kit's ease, no bounce, no overshoot. What flies travels an arc. A group arrives one after another, 80 to 150 ms apart. Only walking and counting run at an even pace. After each key moment, a hold of at least 600 ms.
6. A calm camera: one slow push of a few percent, or one pan. No cut inside a beat.
7. The figure lands at least 2 seconds before the beat ends, and stays.
8. The last frame is a poster: whole, composed, readable alone. It stays up while he talks.
9. The same every time: a pure function of `t`; anything random comes from a seed.
10. It reads from the back of a hall. At 1280x720 nothing is under 18 px (30 units in a scene). A label in the drawing has at most four words. Cream or amber on the ground; never haze on violet for anything meant to be read.
11. Light. No frame over 50 ms at 1920x1080 on this Mac (the capture's perf pass). Glows are gradients, not filters. A beat stays under about 1,500 SVG nodes.
12. True. Every digit comes through `fig()` or the thread.

**Words.** Over each beat, in HTML: a title of at most 7 words and one line of at most 14. In the drawing: only the labels this brief names. Sentence case; no small capitals, no "A · B · C" strings, no arrows in text.

## Sessions and models

**The B13 lead:** a new Claude Code session (Opus 5.5 xhigh), its own worktree, branch `loop` cut from main. Every other session pushes nothing until the hard stop. All decisions are the lead's; a lane that needs one makes the smallest sensible call and logs it in `docs/loop/lanes/<lane>.md`.

- Every Agent call passes `model: "opus"` and `effort: "xhigh"` (DECISIONS 245): the lanes, the walks, the stranger.
- The one reviewer's read before production runs at `max`.
- Never Fable or Mythos. Never set `CLAUDE_CODE_EFFORT_LEVEL`.
- An agent that stops on a usage or billing error is dispatched again once. After that the lead finishes its floor or leaves it. The clock does not move.
- Kit commands where they fit: `/kit:shotgun` for the style trial, `/kit:motion` for the capture contract, `/kit:freeze` for the lanes' guards, `/kit:verify` for the walks, `/kit:learn` after the hard stop.

## The lead, first (T+0 to T+12)

1. **Awake.** Keep the Mac awake for the whole run (`caffeinate`, in the background, for the run's length).
2. **The branch and the preview.** `loop` from main; its preview answers. Film and walk only on a fixed deployment URL, never the branch alias (B10, decision 25).
3. **The reference.** The engine to copy is the Fanproof scenes': `web/src/site/scenes/` in `Zugzwang-world/make-it-count`, at commit `011b2de` or later. Find a checkout on this Mac (`mdfind -name make-it-count`); if there is none, `gh repo clone` it into a folder outside this repo. Read only. In it: `kit.ts`, `clock.ts`, `common.tsx`, `types.ts`, `Player.tsx`, `player.css`, `cast.tsx` and `dev/` under `scenes/`; `web/src/site/pictures/motion.ts`; `contract/walk.md` section 5; `docs/briefs/MIC-05-refinements.md` section 6. Whole scenes to read as the bar: `register.tsx` (the smallest), `mind.tsx`, `rush.tsx`, `home.tsx`. The kit's Stage module (`~/code/hrishikesh-kit/stage/`) may hold a newer player and capture: look once, and take whichever is whole and newer. Give every lane the path.
4. **The copy, before dispatch.** Copy `kit.ts`, `motion.ts`, `clock.ts`, `common.tsx` and `types.ts` into `web/src/components/story/loop/engine/`, set the safe area below and the look's colours, make it compile, commit, push. Every lane starts from a kit that runs.
5. **Spend.** At most 1 USD of Anthropic (the live walks) and 3 USD of fal (`KIT_FAL_CAP_USD=3`, through `scripts/fal_call.py` only). No voice. Lanes work on fixtures (`?mock=1`) unless a live turn is the point.
6. **`docs/loop/DEMO-L.md`:** gate L below.
7. Tell the founder in one line: started, the hard stop's time in IST, where the pack will be.

## The contracts

Each owner lands its piece by T+30. Every lane codes against these signatures from T+0.

```ts
// web/src/components/story/loop/engine/kit.ts (the lead's copy, then ENGINE)
// The reference kit's helpers keep their names and meaning: ph, lin, smooth, shown, stride, tf, lerp, clamp01, seeded, keys, cam.
// C holds the look's colours by token name (design/look.json). New: arc(), for things that fly.
export const SAFE_W = 1200, SAFE_H = 900, GROUND = 720   // every beat keeps its action inside this area; the view extends it to fill the box
export interface View { x: number; y: number; w: number; h: number; narrow: boolean }
export function arc(t: number, start: number, dur: number, from: [number, number], to: [number, number], lift?: number): [number, number]
```

```ts
// loop/engine/types.ts (ENGINE)
export interface SceneArgs {
  t: number                        // ms since the beat began; the picture is a pure function of it
  view: View
  fig: (key: string) => string     // a figure as the screen writes it. In dev a missing key throws; in production its element is not drawn
  say: (key: string) => string     // a label from loop.json for this beat
  thread: Thread                   // the report that travels the loop
  uid: string                      // a prefix for SVG ids
}
export interface Anchor { x: number; y: number; s: number }
export interface SceneModule {
  duration: number                 // ms: the beat's natural length (12000, 12000, 15000, 15000, 12000, 20000)
  Scene: (a: SceneArgs) => ReactElement
  keys: [number, number, number, number, number]   // the five key moments: the storyboard, and the contact sheet's anchors
  figureAt?: number                // when the beat's figure has landed: at least 2000 ms before the end
  handIn?: Anchor                  // where the thing carried in from the last beat sits on the first frame
  handOut?: Anchor                 // where the thing carried to the next beat sits on the poster
}
```

```ts
// loop/engine/stage.tsx (ENGINE): one stage, stepped by hand. `at`: 0 the arrival, 1 to 6 the beats, 7 the future page.
export function LoopStage(p: { thread: Thread; forecast?: ForecastResponse; source?: Source }): JSX.Element
export function useLoop(): { at: number; state: 'idle' | 'playing' | 'held'; t: number }
export function loopNext(): boolean        // playing with more than 500 ms left: land on the poster. Else play the next. On the future page: false
export function loopPrev(): boolean        // the previous screen's poster. On the arrival: false
export function loopGo(at: number, play?: boolean): void   // the dial's stops, and the dev page
export function playLoop(): Promise<void>  // "Do it for me"
export function stopLoop(): void
// Capture, as in the reference clock: with ?capture the clock is driven by window.__start() and window.__tick(ms),
// and window.__scene = { beat, duration, time }. The clock plays each beat at its `rate` from loop.json (C26): on stage a
// beat lasts duration / rate.
```

```ts
// loop/data.ts (FIGS): the report that travels the loop
export type BucketId = 'recent' | 'time' | 'calendar' | 'weather' | 'now'
export interface Thread {
  sample: boolean                  // no report of his in this room: the bins at Rajwada's food stalls stand in
  words: string                    // his own words, cut to about 60 characters for the chip
  agents: AgentId[]                // primary first
  place: string
  slot: HourBand
  signals: { key: string; bucket: BucketId; name: string; before?: number; after?: number }[]   // all 18, in bucket order
  chance?: { before: number; after: number }
  rank?: { before: number; after: number }
}
// His own when forecast.update exists and the source is not a fixture, as B12's gaugeOf decided it. Else the sample.
export function threadOf(mine: OwnReport[] | undefined, forecast: ForecastResponse | undefined, source: Source | undefined): Thread
```

```jsonc
// web/content/story/loop.figs.json (FIGS): written by scripts/loop/figs.*, never by hand. A lane may ask for more keys; none is renamed.
{
  "made_at": "", "from": ["web/content/model/bundle.json"],
  "signals": { "buckets": [{ "id": "recent", "name": "Recent reports", "keys": ["c1", "c7", "c14", "c28", "c7_place", "neigh_c7"] }],
               "names": { "c7": "last 7 days here" } },
  "places": [{ "id": "rajwada", "name": "Rajwada", "x": 0, "y": 0, "named": true }],     // all 56; x and y inside the safe area, from lat and lon; four named
  "history": { "from": "2026-06-03", "to": "2026-11-29", "slots": 6, "rows_per_agent": 60480,
               "calendar": [{ "date": "2026-06-03", "monsoon": false, "festival": null }],  // 180 days
               "rows": [{ "place": "", "slot": "", "x": [], "y": null }] },                // about 24 real rows; y is "reports that night" when FIGS has it
  "tree": { "model": "demand:sanitation", "index": 0,                                        // the whole tree; q is written out on levels 1 to 3 only
            "nodes": [{ "id": 0, "level": 1, "q": "", "yes": 1, "no": 2 }, { "id": 5, "level": 4, "leaf": 0.4 }] },  // leaf: its size against the largest leaf
  "models": [{ "id": "demand:sanitation", "agent": "sanitation", "kind": "demand", "trees": 199 }], "trees_total": 1927,
  "curve": [{ "day": 1, "hits": 23, "of": 560, "rule": 164 }],
  "rang": { "question": "", "date": "", "day1": { "times_usual": "", "word": "" },
            "day90": { "times_usual": "", "reports": "", "usual": "", "crews": "", "slot": "" }, "seen": [], "in_test": [] }
}
```

```jsonc
// web/content/story/loop.json (FIGS): every word, and each beat's rate. Appendix A has the drafts.
{ "stops": ["Report", "Signals", "History", "Models", "Forecast"],
  "beats": [{ "id": "reports", "stop": 0, "title": "", "line": "", "rate": 1, "says": "", "labels": {} }],
  "future": {}, "labels": {} }
```

```tsx
// loop/cast/index.tsx (CAST): the shared cast, drawn once. Each piece is drawn about its own origin (the feet, or a thing's centre),
// takes { x, y, s } and its own few props, and never reads the clock: a scene gives it poses and progress.
// People: Citizen { look: 0 | 1 | 2 | 3; phone?: number; glow?: number }   CrewWorker { walk?: number; broom?: boolean }
// City:   Rajwada { lit?: number }   Lamp { on?: number }   Stall   CrewCart   PlaceLamp { on?: number }   Pin { closed?: number }   Colour { k: number }
// System: ReportChip { own?: boolean; words?: string; tags?: AgentId[] }   Chief { busy?: number }   AgentNode { id: AgentId; lit?: number }
//         SignalToken { bucket: BucketId; changed?: number; label?: string }   Seal { kind: 'demand' | 'ttf' | 'doubt'; agent?: AgentId; k?: number }
//         StopIcon { stop: 0 | 1 | 2 | 3 | 4 }
// A beat's own props (the sheet, the calendar, the tree, the list, the meter) are drawn by its lane with the kit, in the chosen style.
```

`LearnPanel` keeps its props and renders the loop: `threadOf(mine, forecast, source)` into `LoopStage`. In `StoryPage.tsx`, `framesLib` becomes the loop's module, `ensureLearn` ends on `playLoop()`, and `stop()` calls `stopLoop()`.

## The lanes

Each lane works in its own worktree on `loop-<lane>` and edits only its own files. **Floor first, then the stretch.** Every hand-back builds (`npm run build`, `npx tsc --noEmit -p api`) and comes with its contact sheet and its perf line. **A thing that does not work yet is hidden, never left broken.**

| Lane | Agent | Owns | Floor | Stretch |
| --- | --- | --- | --- | --- |
| ENGINE | builder | `web/src/components/story/loop/engine/`, `loop/LoopPanel.tsx`, `loop/Dial.tsx`, `loop/loop.css`, `loop/dev/`, `scripts/loop/capture.mjs`, `web/src/components/story/LearnPanel.tsx`, chapter 6's lines in `web/src/pages/StoryPage.tsx` and `story.css` | Its contracts by T+30. By T+80: the stage in chapter 6, the keys, the dial, the arrival, posters held, the dev page, the capture | The hand-offs between beats; the phone's list; reduced motion; the stage at the window's full width |
| FIGS | builder | `scripts/loop/figs.*`, `scripts/loop/check.mjs`, `scripts/loop/pack.mjs`, `web/content/story/loop.figs.json`, `web/content/story/loop.json`, `loop/figs.ts`, `loop/data.ts`, `loop/words.ts` | Both files, `fig()`, `say()` and `threadOf` by T+30 | True "Reports that night" values; the number check; the pack's scripts |
| CAST | scene-builder | `loop/cast/` | Named stubs by T+20; the style trial by T+40; the cast sheet by T+80 | Second poses; the colour over Rajwada; what the beats ask for |
| S1 | scene-builder | `loop/scenes/b1-reports.tsx`, `loop/scenes/b5-crews.tsx`, `loop/scenes/map.tsx` | Beats 1 and 5 | |
| S2 | scene-builder | `loop/scenes/b2-signals.tsx`, `loop/scenes/b3-history.tsx` | Beats 2 and 3 | |
| S3 | scene-builder | `loop/scenes/b4-trees.tsx` | Beat 4 | |
| S4 | scene-builder | `loop/scenes/b6-ninety.tsx`, `loop/Future.tsx`, `loop/future.css` | The future page's floor by T+50, then beat 6 | The future page's three drawings in motion |

### ENGINE: the stage, the dial, the keys

- **The port.** From the lead's copy: the clock keeps its capture mode, gains a rate, and holds on the last frame. The player becomes `LoopStage`: part of chapter 6's page, never an overlay; no voice, no "Skip or press any key", no closing by itself. Reduced motion shows the poster.
- **The dial** and **the stepping**, as written under "The page". The dial's geometry is ENGINE's; its five stop icons are CAST's.
- **Chapter 6's wiring.** `LearnPanel.tsx` becomes a thin wrapper. The chapter's head (number, side, title, line, "Do it for me") stays on the arrival and steps aside when beat 1 starts. `onApproved` has no use in the loop: frame 1's Approve left with the frames, and chapter 5 keeps the approvals. Nothing under `learn/` is imported any more; the lead deletes the folder at the freeze.
- **The dev page** (`loop/dev/`, its own entry, never in the production build): `?cast` (the cast sheet on the dusk ground at three sizes), `?trial` (the style trial), `?board` (every beat's five key frames in one grid), `?beat=N` (a scrub bar and the key moments; `&still`; `&capture`).
- **The capture** (`scripts/loop/capture.mjs`, with the launcher in `scripts/reel/paths.mjs`): `frames` (12 frames to one contact sheet, at any size), `perf` (frames over 50 ms), `still` (the poster), `mp4` (one beat, or the whole chapter from the arrival to the future page; ffmpeg, as the reel's scripts use it). It waits for the fonts before the first frame, as the reference clock does.
- **Stretch, the hand-offs.** The thing a beat ends on is the thing the next beat starts from, at the same place and size (`handOut` meets `handIn`): his chip at its agent becomes the large chip; the buckets' tokens become the row; the sheet pours into the tree; the seals turn to face the city; the closed pin's token rides the ring into beat 6. Without it: a cross-fade of 300 ms while the dial's light moves to the next stop.

### FIGS: every figure and every word, from the files

- **`scripts/loop/figs.*`** reads `bundle.json` (the 18 signals' names, the first tree of `demand:sanitation`, the 17 models and their tree counts), `eval.json`, `decisions.json`, `state.json`, `numbers.json`, `places.json` and `agents.json`, and writes `loop.figs.json`. One command; it prints what it wrote. The 1.1 MB bundle never reaches the browser.
- **The calendar** (the monsoon and the festival days) comes from the simulator's own calendar: import `model/sim.py` read only, as `model/run.py` runs it (`uv run`, its pinned dependencies). If that is not working within ten minutes, take the dated table in `model/NOTES.md` ("The festival dates", and the monsoon's onset and withdrawal), keep it in one small file with its source, and log it.
- **The tree.** Every node of the first tree, with its level. On levels 1 to 3 each split becomes a plain question from the signal's plain name and its threshold ("More than 9 reports here in the last 7 days?"). A leaf carries only its size: the model counts reports on a log scale, so a leaf's size is `exp(v)` against the largest leaf's.
- **The rows.** About 24 rows with the most non-zero values, from `state.json`. Stretch: true rows with their "reports that night", sampled from the simulator's history (`out/model/`, or one `uv run model/run.py sim`). `git status` stays clean under `model/` and `web/content/model/`.
- **`threadOf`**, and the sample thread from `web/content/story/cases.json`'s first line and the forecast's fixture.
- **`loop.json`:** appendix A's words, and a rate of 1 for each of the six beats.
- **Stretch, `scripts/loop/check.mjs`:** opens each poster and the future page, collects every number on screen, and fails on one that is not in `numbers.json`, `loop.figs.json` or the thread. Then `scripts/loop/pack.mjs` for the pack.

### CAST: one cast, drawn once

- **Stubs first** (T+20): every piece in the contract, as a plain shape of the right size with its name, so the beats can block.
- **The style trial** (T+40), then the cast sheet in the chosen style (T+80): each piece at three sizes on the dusk ground, and the people in two poses.
- A piece reads at 48 px tall. Faces are two dots and no more. Nothing in the cast carries text except `ReportChip`.
- **fal, only if it earns its place.** At most one still prop (Rajwada's façade is the candidate), as a vector, through `scripts/fal_call.py` only: `verify` and `price` the model first, and stay under the 3 USD cap. The thinking partner's read on 9 Dec 2026, unverified: Recraft's text-to-vector models on fal, about 0.08 USD an image. The result is recoloured to the look, cut to under 150 nodes, and checked: no text, no people, nothing that reads as a photo. If two tries don't match the cast, draw it in code. Log the model, the prompt and the spend.

### S1 to S4: the beats

- **T+0 to T+30:** read the four reference scenes; write the beat's timeline (its five key moments and what each thing does between them) against the stubs.
- **By T+80, the storyboard:** the five key frames with the real cast, on `?board`.
- **By T+130, the floor:** the beat plays from start to poster, with every figure through `fig()` and every label through `say()`.
- **By T+170, the polish:** the lead's list, the twelve points, the hand-off.
- A beat is one file of about 150 to 300 lines. If it grows past that, its props move into a file of its own beside it.
- S1 draws the city's map once (`scenes/map.tsx`) for beats 1 and 5: the 56 lamps, Rajwada, four names. No streets are invented.
- S4 lays out the future page first: it needs no cast, and it must ship.

## Looking

- Every hand-back comes with a contact sheet: 12 frames of the beat at 1280x720.
- The lead looks at T+45 (the style), T+80 (the storyboards), T+130 (the floors) and T+170 (the polish), each time against the twelve points. One list to each lane, at most five items, the worst first.
- **The stranger test.** A fresh agent that has read nothing of this repo or this brief gets one beat's contact sheet with the title and line cropped off, and one question: "These are 12 frames, in order, from a short silent animation. In one sentence, what does it show?" Dispatch it with that image alone and tell it to open no file. The lead sets the answer beside the beat's "It says": yes, partly or no. Partly counts as no. First pass at T+130; second pass at the gate. Every answer goes into LOG.md and `REPORT.md`, word for word.

## Freeze, gate L, production

1. **Merge** in this order: ENGINE, FIGS, CAST, S1, S2, S3, S4. The build, the type-checks and the smoke after each. Delete `web/src/components/story/learn/` once nothing imports it. The lead updates `scripts/gate/smoke.mjs` only where a labelled thing left the page; chapter 6 still shows "simulated" as text.
2. **Gate L** (`docs/loop/DEMO-L.md`), walked by hand as the presenter would, live, in a fresh room, on the frozen build's fixed URL: the bins by "Do it for me" in chapter 3, then chapter 6 with the keys. L1, L2, L4, L5, L8 and L9 decide production. L3, L6 and L7 are reported in `REPORT.md`, the worst first.
   - **L1 The arrival.** Chapter 6 opens on the loop, large. Nothing moves but the ring's light. No frame of B12's chapter 6 is left anywhere in the story. The rail shows six chapters.
   - **L2 Stepping.** Each press plays one beat and holds its poster. A press during a beat lands on its poster. ← shows the last poster. PageDown and PageUp do the same. The keys leave the chapter at both ends as before.
   - **L3 Each beat** at 1440x900, 1920x1080 and 1280x720: everything inside the frame; nothing under 18 px; the figure lands at least 2 seconds before the end; the poster reads alone.
   - **L4 True.** Every number on the six posters and the future page equals the files (`check.mjs`, or by hand against appendix B). The tree's questions equal the bundle's first tree. With his own report, the amber tokens and the chance equal the live forecast's update.
   - **L5 Honest.** "Simulated" shows on the dial and from beat 3 on; "Simulated replay" by the time to fix; "Sample report" when the thread is a sample; "Trained once" in beat 4; Rang Panchami's date in beat 6. Nowhere: "retrains", "accurate", "trained on citizens' data", MAE, a percentage gain, or that Indore is the cleanest city today.
   - **L6 The stranger test,** second pass: six of six.
   - **L7 The timed run.** The six beats, with a press at each poster, take at most 95 seconds. The future page has built within 8 seconds. No frame over 50 ms at 1920x1080.
   - **L8 Everything else.** Chapters 1 to 5 are as they were: the smoke passes, and gate S's S1 to S5 and S7 still pass on fixtures. `/how` and `/memory?view=model` open. "Do it all for me" reaches the future page. No sideways scroll at 1920x1080, 1440x900, 1280x720 and 390x844. The phone shows the posters' list. Reduced motion shows posters. Nothing makes a sound.
   - **L9 Left alone.** `git diff main --stat` shows nothing under the paths in "Leave alone".
3. **Tag `loop1-rc`. Nothing merges after.**
4. **One reviewer's read** of the whole diff, at max effort, alongside the walks: does it run, does it break the presenter's path, did anything under "Leave alone" change, are the honest labels there, is every digit read from a file.
5. **Production:** `gitleaks` on `loop`; merge into main as a merge commit; push; the smoke on production and one live walk of L1, L2 and L5 at 1440x900.
   - Passes: tag `loop1`.
   - Fails: `git revert -m 1`, push, confirm production serves `stage1` again. The founder gets the fixed preview URL.

## Priority order

Cut from the bottom. Never cut 1.

1. The production rule, and the pack
2. The stage in chapter 6: stepping by hand, posters held, the keys, the dial. Six true stills on a working loop may ship; old frames may not
3. True figures and honest labels (L4, L5)
4. The future page's floor
5. Beats 1, 4 and 6 in motion
6. Beats 2, 3 and 5 in motion
7. The hand-offs between beats; the dial's figures; the colour over Rajwada
8. The future page's drawings in motion; the phone's list; the fal prop; the stage at full width

## Hand-back (at the hard stop)

Tell the founder in a few plain lines: the new chapter 6 is live (or where it is), the pack is on his Desktop, which beats landed in motion and which are stills, what the stranger said, and the three things to look at first. Then the paperwork, docs only: `docs/loop/LOG.md` with a summary on top, DECISIONS, NOW.md, RESEARCH.md (C22's read), CLAUDE.md's lanes, gate L folded into DEMO.md with the gate S lines it retires (S6, and "the closing" in S7).

## Appendix A: the words

These are drafts. The founder changes them in the next round; they live in `loop.json`, so a change is one file.

**Chapter 6** keeps its name, side, title and line (`web/src/lib/story.ts`).

**The stops:** Report, Signals, History, Models, Forecast.

| Beat | Title | Line |
| --- | --- | --- |
| 1 | Reports come in from all over Indore | One chief sorts them. Eight AI agents take them. |
| 2 | Each report becomes signals | Where, when, and what the city knows about tonight. |
| 3 | Six months of Indore, simulated | Real places and real festival dates. The world's rules stay hidden. |
| 4 | Decision trees learn the patterns | Each new tree corrects the last. Together they make 17 models. |
| 5 | Crews go out before the complaints | Tonight's forecast goes to the chief. Crews are placed first. |
| 6 | Ninety days later, the same question | What should we prepare for Rang Panchami at Rajwada? |

**The labels in each drawing.** Every number inside a label is written by `fig()`, not typed.

- **Beat 1:** "Citizens"; "The chief"; "8 AI agents"; "Sample report" (only with the sample).
- **Beat 2:** "Claude reads it"; the five buckets ("Recent reports", "Time", "The city's calendar", "Weather", "The city right now"); "18 signals".
- **Beat 3:** "One row: a place, a time slot, a night"; "Reports that night"; "The world's rules, hidden from the models"; "28 nights kept for the test"; the label "Simulated. Real places, real festival dates."
- **Beat 4:** "Each new tree corrects the last"; "Still wrong"; "How many reports tonight?"; "How long to fix?"; "Is this report real?"; "17 models, 1,927 decision trees"; "LightGBM"; "Trained once, on the simulated half year."
- **Beat 5:** "Crews, placed ahead"; "First come, first served"; "Placed by the chief"; "28 simulated nights, the same 24 crews."; the label "Simulated replay. Crews simulated."
- **Beat 6:** "Day 1"; "Guesses"; "Day 90"; "All 3 Sanitation crews, 21:00 to 24:00"; "90 days"; "the simple rule"; "Each night it names the 20 likeliest spots. Right picks over 28 hidden nights."; "It has never seen a Rang Panchami. It learned from Ganesh Chaturthi and Navratri."

**The future page**

- Title: "We built it for Indore."
- 1. "More of Indore": "More places on the map. More local businesses on board."
- 2. "A sharper model, smoother operations": "The city's own reports take the place of simulated ones."
- 3. "The next city": "The same loop, in a new city."
- The hook: "Indore showed India how to be clean." / "Now it can show India's cities how to listen."
- "Indore Saathi" / "A city that listens, acts and learns."
- The source line: "India's cleanest city eight years in a row, to Swachh Survekshan 2024-25. In 2025-26 a mentor city, with Depalpur (Swachh Shehar Jodi). Source: MoHUA, PIB."
- "Built for The Rise of New India."

## Appendix B: where each figure comes from

The values are today's, for a check by eye. The code reads the source, never this table.

| On screen | Source | Today |
| --- | --- | --- |
| The signals and their count | `bundle.json`, `demand:sanitation`, `features` | 18 |
| The five buckets | this brief: recent (`c1`, `c7`, `c14`, `c28`, `c7_place`, `neigh_c7`), time (`hour`, `dow`, `weekend`), calendar (`festival`, `event`, `crowd`), weather (`monsoon`, `rain_1d`, `rain_7d`), now (`backlog`, `verified_28d`, `lights_out`) | 6, 3, 3, 3, 3 |
| Days, places, reports | `MODEL_HISTORY_DAYS`, `MODEL_PLACES_N`, `MODEL_REPORTS_N` | 180, 56, 20,155 |
| The history's dates | `eval.json`, `history.from` and `history.to` | 3 Jun to 29 Nov 2026 |
| Nights kept for the test | `MODEL_TEST_DAYS` | 28 |
| The tree's questions | `bundle.json`, `demand:sanitation`, `trees[0]` | opens on `c7` at 9.5 |
| Models, trees | `bundle.json`: the count of `models`, the sum of their `trees` | 17 and 1,927 |
| Time to fix | `REPLAY_DAY90_FCFS_TTF_H`, `REPLAY_DAY90_CHIEF_TTF_H` | 4.41 h, 4.01 h |
| The replay's nights and crews | `REPLAY_TEST_DAYS`, `REPLAY_CREWS_N` | 28, 24 |
| Tonight's spots, his chance and rank | `GET /api/model/forecast`: `slots`, `update` | live |
| The meter | `MODEL_DAY{1,7,30,60,90}_HITS_N` of `MODEL_DAY90_HITS_M` | 23, 161, 196, 214, 222 of 560 |
| The simple rule's tick | `MODEL_DAY{1,7,30,60,90}_BASELINE_HITS_N` | 164, 178, 187, 185, 174 |
| Picks a night | `MODEL_TOP_K` | 20 |
| The question and its date | `decisions.json`, `chief.question`; `chief.day90.numbers.date` | 27 Mar 2027 |
| Day 1's garbage | `chief.day1.numbers.sanitation_times_usual` | 1.0 |
| Day 90's garbage | `chief.day90.numbers`: `sanitation_times_usual`, `sanitation_reports_area`, `sanitation_reports_area_usual`, `crew_count`, `sanitation_slot` | 5.1, 55.2, 10.8, 3, 21-24 |
| The festivals it learned from | the simulator's calendar inside `eval.json`'s checkpoint 90 `train` days | 4 Aug to 1 Nov 2026 |
