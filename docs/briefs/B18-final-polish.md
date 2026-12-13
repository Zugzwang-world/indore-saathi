# B18: the final polish: his ten notes, every block on its own press, a Reset, the live path checked

From the thinking partner (Fable 5.2 at max effort), 13 Dec 2026, about 22:45 IST, written against main at `507ef6f`. Production serves round 4 of chapter 6 (merge `282b34a`, tag `loop4-live`) with the Safari fix (`cf8cb39`). Between 20:49 and 21:25 IST the founder walked the site and sent ten notes with twelve screenshots, then asked for one unattended run of exactly 4 hours that does all of it. **Demo Day is tomorrow, 14 Dec:** five minutes live through this site, then two minutes of questions. Build from this brief and say so in the hand-back.

**B17 is superseded.** B17 (`docs/briefs/B17-loop-round-5.md`, on branch `claude/project-thread-utrse9`) was never run and is not on main. The founder's 13 Dec words on the tree screen differ from B17's design. Do not read B17 for instructions.

**Size:** L. One lead, nine lanes in parallel worktrees, and short-lived agents that read and walk.

**Unattended.** Ask the founder nothing, open no key box, start nothing that needs a login from him. Where this brief does not fit what you find, make the smallest sensible call, log it in `docs/polish/LOG.md` and keep moving.

**Read with it:** `docs/briefs/B16-loop-round-4.md` and `docs/loop4/LOG.md` (what is live now, and why), `docs/loop4/LANES.md` (how a lane works on this Mac), `docs/briefs/B14-loop-round-2.md` (the engine, the contracts and "Leave alone" still stand where this brief does not change them), `docs/loop2/ART.md` (the lamp-light world: palette and type stay), `docs/briefs/B18/rows_read.mjs` (the scratch read behind appendix B; it runs as it is: `node --experimental-strip-types --no-warnings docs/briefs/B18/rows_read.mjs .`).

## Whose words these are

Every requirement and every screen word carries one of three marks. The lead keeps the marks in the log and in DECISIONS and never logs a **[D]** or a **[C]** as the founder's.

- **[F]** The founder's own, from his voice messages of 13 Dec 2026 (20:49 to 21:30 IST). Quoted as dictated, cut with "..." and nothing added. Not cut, softened or traded away by any critic, reader or lane.
- **[C]** The project coordinator's restatement or call, told to him at the time. He has not contradicted it. Built as a default; he can overrule it.
- **[D]** The thinking partner's draft or design call. The lead and the lanes may change a **[D]** when a reader does not understand the screen or the files say otherwise, and log the change. Screen words live in `loop.json`, so the founder changes any of them in one file.

## What the founder said (R89 to R101, all [F])

- **R89 Reset (20:49, 20:51).** "a reset button. Basically, it's a simple button which just refreshes the entire workflow, so I can start from the start again when I am presenting." Then: "the map reset is not required... But the workflow which we do, like the voice first, three prompts or queries which I'm going to give. So all that, whenever a workflow runs, the reset button should go back to the initial state so that I can make these queries again."
- **R90 The AI must be live (20:49, 20:51).** "all the AI APIs and... all the keys should be activated so that the entire flow... can be presented perfectly without any glitches." And: "I have tried the AI for now. It is giving quick and nice answers. So yeah, I think you're using the fast model of Sonnet 5.5."
- **R91 "Each report becomes signals" (20:55).** "a few infographics for each of the 5 buckets like recent reports, time should get a clock, weather, calendar, and right now... remove this which highlights what changed in his reports, but rather just... highlight in yellow all the pointers like the Monday no, yes, medium, the time slot, and don't highlight the text on the left. And remove bright changed by the report here. Now besides the query, make a sample picture of bins overflowing. That bin on the map. So basically the query and the map both are shown in the above part where when where what is given."
- **R92 "Six months of Indore, simulated" (20:58).** "The reports tonight and hours to fix should be red in color. Also, on the left side of the report, the text looks a lot cluttered... rather two, one, and then the final tonight. So you can actually show this in a more clear and spaced out way... people are not even seeing where the divisions of the table are."
- **R93 "Decision trees learn the patterns" (21:03, 21:05).** "remove the rectangle on the top, which is yellow, the bins, 1 evening, 7 evening, 28, 7 days... remove this entire greater than 9, greater than 10. Also, the numbers which are shown there... look like they're placed in a random place... animate this entire decision tree so that we focus on only one number, which is 0.203... the decision tree animation on the left, and on the right, while the decision tree is transversed down, how do we achieve this number... this many trees added, this wording should be removed. And also this 0.8 without tonight's report doesn't look nicely aligned... the final figure should come out very boldly, which is 0.203". Two minutes later: "we are not showing the exact calculation of 0.203. But we are showing how exactly is the tree going forward, and then this number is being created... the output, what is the exact output and the significance of the output, that we are predicting how many reports will come... this decision tree which you have created looks very random... That has to be clearly shown rather than just showing animations of greater than 9, greater than 10, which people can't even understand".
- **R94 0.203 is carried, not rounded (21:03).** "this has to be carried forward in the next screen, not rounded off."
- **R95 "The forecast moves the chief's list" (21:07).** "The chief's list 56 places × 7 departments × 6 slots = 2,352 rows : remove. Remove the statement of History. Do not add random facts... below the 43 to 70, this table and animation looks good, but in the above place you're just wasted the left space and crammed everything on the right side... make the equation... on the left, and then infographics show the order of these 8 AI agent severity. So when the severity will get its own branch, which will show all these with infographic logo of sanitation, women safety, traffic, etc., as we have already created it, and then properly show these in a list, and then calculate the priority, and then in bracket of priority you mention... what exactly changed in our priority and how are we prioritizing it better than not having this decision tree made."
- **R96 "Two answers for every place tonight" (21:10).** "we are highlighting BCC food code, but there is again a brilliant convention center event tops which is highlighted over here... remove event ops from a brilliant convention center and then... make it traffic so that gets more important, and also add woman safety... add a little bit of animation where you are again sorting it by priority, and then... you don't highlight BCC food code from the start. Basically, after this end of animation, then... the red highlight comes on... don't use BCC here, use Brilliant Convention Center, and both of them should be highlighted in red. Of course, one will be low, which is 0.5, 4.7 will be on the top, and this is how we show that how an event can be prioritized, and so all the queries which were for BCC, which was the sanitation, the traffic, and the street light movement safety, all are shown in this specific screen with certain other places like you have shown."
- **R97 "Crews go out before the complaints" (21:12).** "This gets created by the motion of the first slide, and then the screen appears... And hence this become coherent".
- **R98 "The loop closes" (21:14).** "remove this bar graph of 222 in yellow... the report which we took initially, the garbage bins overflowing should be above report. The signals... the BCC venue, time, etc. Those should be beside signals. Like history, you have shown what gets closed, and the models you can show this decision tree animation, and the forecast you can then show this priority order... So basically it becomes the center, and then I can close this loop... make sure that these 5 elements... are infographically made, and they can clearly be seen that okay, this is for forecast, this is for signals... do this animation of one by one, report, signal, history. I don't like this animation which was in the start, which just wastes time of something getting inside the loop and then something going out of the loop... remove it. Rather keep it simple and crisp as the conclusion of the entire loop."
- **R99 Every block on its own press (21:23).** "The screen, the animation in the four boxes are like a video type. When I press next, all come together or it runs as a video. So there should be four next ones, as every block should be created. And the next block... when I press next button, it should start the next animation. So I have the control of making each animation, so I can cover every screen."
- **R100 "The economics of the model" (21:23, 21:24, 21:24).** "I don't think this simulated report of how much time to fix is relevant... We focus on the money part of it. So remove the measured simulated, and rather only keep, instead of the heading what it achieved, make it the economics of the model. We want you to show amazing animations of the breakup that goes into this 1.22. Also, it should be very less verbose and just quick... and clear shots of what all went into getting this... a part of this goes here, a part of this goes here. Like the model, like whatever tech we have used behind generating a single query's output... it should come on the screen, go back, and it should surround this 1.22 figure". Then: "Remove this one rack queries. It's just a random number and a multiplication... remove this 2.6 seconds from voice to pin. You can add it in the bullet point of the part of 1.22 where voice is used, but not in the center screen." Then: "use the exchange rate of 13 December and do not mention anything from where you are sourcing it. Just mention whatever the exchange rated and in a small bracket write December 13th."
- **R101 The run (21:30).** "this will run exactly 4 hours... use Opus 5.5 Xhigh as we do, Fable 5.2 for the advisor as we have already used, and Opus 5.5 Max wherever required... Do not use Sonnet or Haiku or anything... below Xhigh."

## The one thing in his notes the model does not say (settle this first)

R96 expects Traffic at the Brilliant Convention Centre near the top, at about 4.7. The site's own model, run offline in the room chapter 6 uses (the summit on the calendar, the bins report alone), says otherwise. `docs/briefs/B18/rows_read.mjs` prints all of it:

| Row tonight | Sum as the screen writes it | Rank of 2,352 |
| --- | --- | --- |
| Traffic, Rajendra Nagar, 18:00 to 21:00 | 1.578 × 3 × 1.0 = 4.73 | 1 |
| Event ops, Brilliant Convention Centre, 18:00 to 21:00 | 2.331 × 2 × 1.0 = 4.66 | 2 |
| Sanitation, the centre's food court (ours) | 0.203 × 2 × 1.2 = 0.49 | 45 |
| Women safety, the centre's food court | 0.105 × 4 × 1.0 = 0.42 | 52 |
| Traffic, the centre's parking road (its highest there) | 0.113 × 3 × 1.0 = 0.34 | 73 |

The 4.7 he saw at the centre is the Event ops row (the crowd at the venue). The Traffic row at 4.7 is Rajendra Nagar. In the simulated history, crowd trouble at the centre on event nights was filed under Event ops, so Traffic there stays low. With all three sample reports in the room Traffic at the centre is still 0.15 to 0.34, and our own cell stops being 0.203 (it becomes 0.233), so that room is not used.

**C98 [C]: numbers on this screen come from the model, never typed** (told to him at 21:10; no objection). So "Traffic 4.7 at the centre" cannot be drawn.

**C100 [D], the default this run builds (`"bcc_rows": "model_top"` in `loop.json`):** the model's top row at the centre stays, under its real department, and Traffic and Women safety at the centre are added with their real figures. After the sort four rows are red: 4.66 second from the top, and 0.49, 0.42, 0.34 low. His story holds as he told it: one red row near the top, ours low, every department his three queries touched on the screen. It also keeps the crews screen whole: the product's second crew tonight is the volunteers for the crowd at the centre, which needs that row.

**The other reading, built only if his paste line asks for it (`"bcc_rows": "three_queries"`):** the Event ops row leaves; the centre's three rows (0.49, 0.42, 0.34) are all red and all in the lower half; the crews screen then draws three crews and `REPORT.md` says the product's fourth is not shown. Never built: a typed 4.7, a retrained model, or a second room.

## Calls (C97 to C116)

- **C97 [C] The press rule covers the whole site** (told to him at 21:23). This run applies it to every screen of chapter 6. Chapters 1, 2 and 4 already step on the keys; the lead audits them and fixes only a step that plays more than one block on one press when the fix is small (priority 9). Chapters 3 and 5 move only when he acts.
- **C99 [C] "Remove the statement of History"** is read as the footer line "Simulated history, a real model: it proves the method, not the city's numbers" (asked at 21:07, not answered). It leaves every chapter 6 screen except the history table, where it stays once. `"footer": "history"` in `loop.json`; `"all"` and `"none"` are the other values. The short tags stay where a figure is simulated ("Simulated", "Crews simulated", "Sample report").
- **C101 [D] One written form for every figure, on every screen.** Reports expected: three decimals (0.203, 0.180, 1.578). Priority: two decimals (0.49, 0.36, 4.73). Open-here factor: one decimal. Hours to fix: one decimal. Rupees: two decimals. `rows_read.mjs` shows every sum then multiplies out as written. No screen picks its own precision (`pick_precision` goes). This is R94 made a rule; B16's per-screen precision is what put 0.20 beside 0.203.
- **C102 [D] One room for the tree, the list, the answers and the crews:** the summit on the calendar and the bins report alone (B16's C64). It is the only room where our cell is 0.203.
- **C103 [D] Eight agents in the severity branch,** ordered by severity, Emergency carrying the "Officials only" tag it already has on the answers screen. He said "these 8 AI agent severity"; beat 1 already says "Eight AI agents"; the public list ranks seven. `"severity_show": "all"`; `"public"` shows seven.
- **C104 [D] Reset clears his own pins and stays on the chapter he is on.** See "Reset".
- **C105 [D] A recorded run is the fallback for a slow or failed live call.** See "Recorded run".
- **C106 [D] The cost is measured again tonight, with its parts.** The repo holds no split of 0.0132 USD: the ledger keeps one total per provider and the 27 Nov run saved only the sum. A break-up with amounts needs a measurement, so the headline becomes tonight's figure (expect it within a few paise of ₹1.22: the voice now runs through fal). See "The cost measurement". If it cannot run, or his paste line says to keep ₹1.22, the screen keeps ₹1.22 and names the parts without amounts. No amount is ever estimated or scaled.
- **C107 [D] The rate.** 13 Dec 2026 is a Sunday, so no rate was fixed that day. The rate in force is the RBI reference rate of Friday 11 Dec: **92.7024**, shown as **92.70 (13 Dec)**, no source on screen. Same source family as the stored 26 Nov rate (MSEI's archive of RBI reference rates, read 13 Dec). Other readings the same day: 92.31 (a mid-market converter), 92.45 (Friday's interbank close, provisional). All three give ₹1.22 for 0.0132 USD. The source goes in `docs/deck/cost_inputs.json` and the LOG, never on screen. The stage's rate is its own dated key; the README, the deck and DEMO-DAY keep their 26 Nov rate and are not regenerated.
- **C108 [D] Limits raised for Demo Day.** `TOUR_TURNS_PER_DAY` 30 → 300 (a visitor in a `t-*` room gets the "used its 30 turns" notice after 30 turns in a day; a morning of rehearsal could end the demo). A production total cap with less than 5 USD of room is raised by 10 USD. Both are constants in `web/server/spend.ts`.
- **C109 [D] The tree screen** shows tree 0's own five questions on tonight's path, in plain words, each with tonight's value and Yes or No. 0.203 lands in its own panel, never inside the leaf: it is the model's answer (199 trees), and tree 0's leaf holds 0.1617. "0.180 without tonight's report" is the result's last line.
- **C110 [D] The blocks** are listed per screen below: 43 presses where round 4 had 11. A block's motion is at most 4 s at rate 1, most under 2.5 s. Two blocks merge by one flag (`"hold": false` on the first), so the founder can thin the presses on demo morning with no new code.
- **C111 [D] No fal image call.** The voice runs through fal and its balance is for the stage. The bins picture is `web/public/samples/story-bins.jpg`, cropped to the bins (the left 55%, which leaves the Rajwada palace out), tagged "Sample photo".
- **C112 [D] One red,** an existing palette token (Emergency's `#FF5A47`, or the palette's alert red): the two questions on the history table, and the centre's rows after the sort. Nothing else on those screens is red.
- **C113 [D] "Called up tonight" leaves the answers screen,** with its side bars and lighter rows. The red rows are that screen's one highlight; the crews screen says who goes out.
- **C114 [D] One name where the centre's rows are compared.** On the list, the answers, the crews and the loop's forecast card a centre row reads "Brilliant Convention Centre", its part on a second, smaller line ("food court", "parking road"). The signals screen's small map carries the full name once. Elsewhere "BCC Food Court" stays as it is (the history table's Where column, the tree's result, the report's own words, beat 1's title). `loop.json` gets a `place_names` map; `places.json` is not touched.
- **C115 [D] "Fable 5.2 for the advisor"** is read as Claude Code's advisor tool, set to Fable 5.2 for this run. See "Sessions, lanes, clock".
- **C116 [D] Not refreshed:** the README, the deck, the video, DEMO-DAY.md, the leave-behind. They still describe round 1's chapter 6 and quote the 27 Nov cost; `REPORT.md` says so.

## If his paste line says otherwise

The founder may add a sentence to the line that starts this run. Each maps to one switch; anything else he adds wins over this brief the same way.

| He says | The run does |
| --- | --- |
| only the three queries' rows at the convention centre | `"bcc_rows": "three_queries"` (see above) |
| keep ₹1.22, do not measure again | COST skips the measurement; the economics screen takes the fallback of C106 |
| the model line on every screen, or on none | `"footer": "all"` or `"none"` |
| seven departments in the severity list | `"severity_show": "public"` |
| Reset goes back to the first chapter | Reset also goes to chapter 1 |
| leave the old pins on the map | Reset does not clear his reports; `REPORT.md` says a repeated query then joins its old pin |

## Not in this run

The 5-minute pitch and the demo walk-through (his items 3 and 4, in the project chat). The README and deck refresh. WhatsApp. Any change to the model, its training or the simulated history. New screens. Chapters 2 to 5's content.

## Leave alone

`web/api/`, `web/server/` (but the two constants of C108), `web/shared/`, `contract/`, `supabase/`, `model/`, `web/content/model/`, `web/content/places.json`, `web/content/agents.json`, every key of `web/content/numbers.json` that `scripts/deck/cost.py` does not write, `docs/deck/` (but `cost_inputs.json`), `README.md`, `docs/DEMO-DAY.md`, `docs/submission.md`, the kit plugin, chapters 1 to 5's panels except what "The live path" names.

## Six rules for every screen [D]

1. **One block, one press (R99).** A press plays one block and holds its end frame. Nothing else moves until the next press, except the ambient life already there. A press during a block lands it. ← shows the block before, at rest. "Do it for me" still plays everything. **Round 4's read-time rule is retired inside a block** (900 ms + 300 ms a word between landings, 2 s of rest at the end): he reads and talks between presses, so a block's things land together or in quick order, and **a block ends within 300 ms of its last motion**. A press on a block that looks finished must start the next one, never land a tail.
2. **One form per figure (R94, C101).** `check.mjs` fails on "0.20", "0.18", "0.5", "4.7" or "4.4" where our cell's or a row's figure is written, and on any sum that does not multiply out.
3. **Nothing typed (C98).** Every digit comes from `loop.figs.json` through `fig()`; every word from `loop.json` through `say()`. A scene holds no number and no sentence.
4. **Removed means gone.** `check.mjs` and gate U2 look for each thing he removed, by word and by drawing. What B14 and B16 banned stays banned.
5. **Space and lines.** A screen uses its full width. Equal gaps between like things. A table shows its column lines. No element sits where a reader cannot say what it belongs to. Nothing under 18 px at 1280x720. No `foreignObject` in a scene (DECISIONS 299: Safari draws it in the wrong place); the bins picture is an SVG `image`.
6. **Short and honest.** A block lands at most 14 words; a tree question with its answer may run to 16. Round 4's 45-word budget for an end frame does not apply to the tree's walk (R93 asks for the questions in words); elsewhere it stands. Every simulated figure keeps its tag; every measured figure says what it was measured on.

## The live path (R89, R90)

These protect the demo itself and ship first (see the clock: a production push of their own at about T+95).

### Reset (R89; STAGE)

- **Where.** One small button on the rail under the mark (on a phone, beside the mark), always visible, labelled "Reset" **[D]**. Also Shift+R, ignored while he types in a field. The mark's menu keeps "Start over" as it is.
- **What it does [D].** Everything `forgetProgress()` does today (`web/src/pages/StoryPage.tsx`, about line 704): the chat empties and returns to its greeting with the mic ready, the steps beside the phone clear, chapter 4's joins and chapter 5's flows start fresh, chapter 6 returns to its arrival, any audio stops. And his own reports leave the room (`resetSandbox(room, true)`), so the same three queries land as new pins.
- **What it does not do.** It does not jump to chapter 1 (he stays on the chapter he is on; that is how he repeats the queries; "Start over" in the menu still goes to the start). It does not reload the page, rebuild the map or move its camera: **[F]** "the map reset is not required".
- **Why his pins must go [D].** A report repeated from the same phone joins its old pin and gets the short template reply with no AI-written line (`web/server/merge.ts` `findMerge`; `sameReporter` in `web/server/assistant/turn.ts`). A second run would not look like the first. In the story's bare room his pins are the only pins.
- **Passes when:** in the `demo` room and in a `t-*` room, live and recorded: three reports, Reset, the same three again; each lands as a new pin with its own reply; the page never left the chapter; under 2 s.

### The services (R90; COST at T+0, the lead after each push)

What the code says today (checked 13 Dec, main `507ef6f`):

| Step | Model | Where it is set |
| --- | --- | --- |
| Hears | Scribe v2, through fal (`SAATHI_ELEVEN_VIA=fal`; DECISIONS 246) | `web/server/eleven.ts` |
| Understands | `claude-sonnet-5-5`, effort medium, structured output | `web/server/claude.ts` |
| Replies | `claude-sonnet-5-5`, effort low | `web/server/claude.ts` |
| Speaks | Eleven v4 Turbo, through fal | `web/server/eleven.ts`, `web/content/voice.json` |

It is Sonnet 5.5 at low and medium effort, not a separate fast mode. **Change none of it:** he finds it quick and good. `REPORT.md` tells him this in one line.

COST does items 1 to 3 at T+0 and reports to the lead by T+15; the lead repeats 1 and 3 on production after each push:

1. `GET /api/health` on production: `ok`, `store_ok`, `capped`, each provider's `total_usd` against `total_cap_usd`, `last_keepalive_at`, `models`. Log the numbers. The lead applies C108.
2. `vercel env list` for Production and Preview, **names only** (see `vercel env --help` for this CLI version's form): `ANTHROPIC_API_KEY`, `FAL_KEY`, `SAATHI_ELEVEN_VIA`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `CITY_RESET_KEY`. No value is printed, logged or committed. A missing name: no key box (unattended); `REPORT.md`'s first line names it and where to set it.
3. One real voice turn end to end on the branch's preview: a committed test note (`web/content/test-notes/audio/`) posted to `/api/turn` in a `bench-` room, as `scripts/bench/run.py` posts it. Passes when the trace shows transcribe, understand, reply and voice all `ok`, audio bytes arrive and a pin is stored. Log each step's milliseconds. A protected preview is reached the way the smoke reaches it (CLAUDE.md, Commands).
4. The account balances at Anthropic and fal: read them only if the provider's API allows it without printing a key (check the docs; unverified). Otherwise `REPORT.md` gives him the two dashboard links, checked on the web that day, as the one thing to look at before the stage.
5. The address to present from: the `demo` room (`/presenter`'s story link), which has no daily turn limit. `REPORT.md` and the stage card say so.

Small open glitches from NOW.md, fixed by STAGE only where the fix is small and touches no server file: a rail jump from chapter 3 to 6 opens chapter 5's paid brief on the way; chapter 3's pin can show a dark photo until the photo loads; the rail's highlight can stay on chapter 6 after ←.

### Recorded run (R90, C105; STAGE)

The story already plays whole on fixtures with `?mock=1` (`web/src/lib/tour.ts`, `mockTurn`). Make it a stage tool:

- **One press switches.** Shift+F (ignored while he types in a field), and "Recorded run" in the mark's menu: the story reloads on the same chapter in the same room with `mock=1`; the same press goes back to live. A quiet "Recorded" tag shows on the phone while it is on.
- **His three queries, in order.** In a recorded run the first voice note plays the bins, the second the dark lane, the third the traffic jam (`web/content/story/cases.json`); today every voice note plays the bins. Reset starts the order again.
- **A stall says so.** A live turn with no pin 12 s after sending shows one quiet line under the phone: "Slow connection. Shift+F plays the recorded run." Nothing switches by itself.
- **The presenter's live check (COST, after its measurement).** `/presenter` gets one button that sends one committed voice note through `/api/turn` in a `bench-` room and shows four lights with their times: heard, understood, replied, spoken. Client only.

## Chapter 6, screen by screen

Ten screens, 43 presses **[D]** (round 4: 11). Each block is short, so he sets the pace: tapped straight through, the chapter is about 100 s; `REPORT.md` gives the measured figure. The dots at the top right show the blocks of the screen on stage. The phone's list shows one poster a screen (its last block). `playLoop`'s guard (64) still covers the count.

| Screen (title) | Lane | Blocks, one press each |
| --- | --- | --- |
| Summit night at BCC | FIGS | 2: three reports; the chief and the agents (1.1 now holds) |
| Each report becomes signals | TABLES | 7: the report with its picture and map; where, when, what; then the five groups, one each |
| Six months of Indore, simulated | TABLES | 4: two example rows; one more; the table's length; tonight's row |
| Decision trees learn the patterns | TREE | 6: the tree with question 1; questions 2 to 5; the answer |
| The forecast moves the chief's list | LIST | 4: 0.203 arrives; the severity branch; open here and the priority; the climb |
| Two answers for every place tonight | SORT | 4: reports tonight; hours to fix; priority; the sort, then the red |
| Crews go out before the complaints | SORT | 3: the list makes room for the city; three crews placed ahead; the citizen's |
| The loop closes | CLOSE | 6: five stations; the loop closes |
| The economics of the model | ECON | 4: the figure; hears; understands and replies; speaks |
| By 2036 | ECON | 3: one pair each |

### Each report becomes signals (R91; TABLES; `loop/scenes/b2/`)

- **Block 1, the top row [F].** Left to right: the report's card as now ("19:10", its words, "Sample report"); the bins picture (C111) in a rounded frame, "Sample photo"; a small plan of the centre with one pin at the food court (the plan beat 1 draws, `loop/sets/bcc.tsx`), labelled "Brilliant Convention Centre" with "food court" at the pin. "the query and the map both are shown in the above part".
- **Block 2.** Where, When, What write in beside them, in the same row. The reading sweep over the card stays.
- **Blocks 3 to 7, one group each,** in his order: Recent reports, Time, Weather, Calendar, Right now. Each group: a drawn icon in the screen's line style at its head (**[F]** Time is a clock; **[D]** Recent reports a small stack of report slips, Weather a cloud with rain, Calendar a calendar page, Right now a pin with a pulse), its name, its question (`why_*`), then its signals.
- **Yellow on the values only [F].** Every value on the right ("18:00 to 21:00", "Monday", "no", "yes", "medium", "1", "40%") is yellow. Every name on the left is plain: not bright, not bold, not yellow.
- **Gone [F]:** "Bright: changed by this report."; any mark of what the report changed. With it **[D]**: the before → after form ("0 → 1"): a value is written once, as it is tonight.
- **Stays:** "18 signals for the models", landing with the last group.
- **Must be able to say:** "The report was read for where, when and what. The city added what it knows about that place and evening: eighteen plain facts in five groups."

### Six months of Indore, simulated (R92; TABLES; `loop/scenes/b3/`)

- **Block 1.** The header and two example rows. **Block 2.** One more row. **Block 3.** The thin rules that stand for the table's length, with the three counts (180 days, 56 places, 20,155 reports). **Block 4.** Tonight's row, its last two cells empty: "?" and "?".
- **Red [F].** The two "?" boxes and the words "Reports tonight?" and "Hours to fix?" are red (C112).
- **Clear [F].** A vertical line at every column edge and a rule under the header, strong enough to read from the back. Row height at least 2.4 times the type size. Padding on both sides of every cell and a clear gap between Report and Where. An example's Report cell holds at most six words on at most two lines (FIGS shortens the samples; they stay sample reports); tonight's row keeps the report's own sentence. Three example rows in all, where round 4 showed six.
- **Stays:** the brass mark on real places and dates; "Highlighted: real places and dates. Reports simulated."; the footer line (C99: this is its one screen).
- **Must be able to say:** "Six months of simulated reports, one row each. Tonight's row is the same shape, with two empty cells: how many reports, and how long to fix."

### Decision trees learn the patterns (R93, R94; TREE; `loop/scenes/b4/one.tsx`, `tree.tsx`, `cues.ts`)

- **Left: the tree.** Tree 0 of the Sanitation model (`loop.figs.json` `tree`), whole, tidy and quiet: boxes and branches, no number, no threshold, no word inside it, no copies behind it. Tonight's path lights as it goes; each path box carries a small badge, 1 to 5, and its taken branch a small Yes or No.
- **Right: the walk.** One line a press, numbered like the badges: the question in plain words, tonight's value, Yes or No. The questions are the figures' own (`tree.path.steps[].q`); TREE may shorten their words, never their numbers:
  1. More than 9 reports here at this time of day, last 7 days? Tonight: 1. No.
  2. More than 10 reports here at this time of day, last 28 days? Tonight: 4. No.
  3. More than 10 reports here at any hour, last 7 days? Tonight: 2. No.
  4. More than 2 reports here at this time of day, last 28 days? Tonight: 4. Yes.
  5. More than 4 reports here at any hour, last 7 days? Tonight: 2. No.
- **One thing bright at a time.** The question being asked is bright; the ones before it dim. At the answer all five dim, and 0.203 is the brightest thing on the screen and at least three times the size of any other figure.
- **Block 1:** the tree draws; question 1. **Blocks 2 to 5:** questions 2 to 5, each lighting its box and branch. **Block 6, the answer:** the path reaches its end; in its own panel at the lower right, large and bold, **0.203**, "reports expected tonight"; under it, small, what it is the answer for **[D]**: "bins · BCC Food Court · 18:00 to 21:00"; then, aligned to the same left edge, "0.180 without tonight's report".
- **Never (C109):** 0.203 inside or touching the leaf; the leaf's own value; any other number on the tree.
- **Gone [F]:** the yellow strip (Bins · BCC Food Court, "7 evenings", "28 evenings", "7 days" and their counts); every "> 9" style label; the five gauges with their scattered numbers; "many trees, added". With them **[D]**: the faded tree copies behind the tree; 0.20 and 0.18 at two decimals; the band line "One tree checks tonight's counts." (appendix A).
- **Must be able to say:** "The tree asks plain questions about tonight, one after another; each answer picks a branch. The answer is 0.203: the reports expected at this place in this time slot tonight."

### The forecast moves the chief's list (R94, R95; LIST; `loop/scenes/b4/climb.tsx`)

- **Top band, full width [F].** Left half: the equation, large, on one line: `0.203 reports expected × 2 severity × 1.2 open here = 0.49 priority`. Right half: the severity branch.
- **Block 1.** 0.203 travels in from the last screen's panel to the equation's first place, unrounded. The other places are empty outlines.
- **Block 2, the severity branch [F].** A branch line runs from "severity" to a list on the right: every agent with its mark (the product's own icon and colour, `web/content/agents.json` `icon` and `color`, as chapters 4 and 5 show them), its name and its weight, most severe first (C103): Emergency 5 (Officials only), Women safety 4, Traffic 3, Water 3, Sanitation 2, Roads 2, Streetlights 2, Event ops 2. Sanitation's row lights and its 2 slides into the equation.
- **Block 3.** "1.2 open here" slides in from our report's slip (one open issue here), then "= 0.49 priority" lands with the note in brackets **[C]**: "(0.36 before the report)".
- **Block 4, the list (kept [F]: "this table and animation looks good").** "The chief's list" with rows 67 to 70; our row climbs to 45 among rows 43 to 47, its bar growing from 0.36 to 0.49; the note completes: "(0.36 before the report: up 24 places, rank 69 → 45)". Centre rows are named by C114.
- **Gone [F]:** "56 places × 7 departments × 6 slots = 2,352 rows". **[C]:** the footer line (C99). **[D]:** the faded thumbnail of the tree screen on the left; the separate "before" sum line (it becomes the note); the stray "0.18 without tonight's report".
- **Must be able to say:** "Priority is the reports expected, times how severe that department's work is, times what is already open there. The citizen's report moved this row from 69th to 45th."

### Two answers for every place tonight (R96; SORT; `loop/scenes/b5/answers/`)

- **The rows (default, C100).** Each public department's most urgent evening cell, and at the centre: ours, and Women safety's and Traffic's most urgent evening cell there. Ten rows, appendix B. Before the sort they stand in department order, a centre row under its department's own top row.
- **Names [F].** A centre row reads "Brilliant Convention Centre", its part beneath (C114). Never "BCC" on this screen or the next.
- **Block 1.** The rows with "Reports tonight?" filled (three decimals). **Block 2.** "Hours to fix?" filled. **Block 3.** "Priority": each row's sum as written in appendix B, with its bar. No row is highlighted in blocks 1 to 3 **[F]**. **Block 4.** The rows fly into priority order, each keeping its bar; when the last row lands, the four centre rows turn red **[F]** (C112).
- **Fit.** Ten rows and the Emergency line at 1280x720 with nothing under 18 px: the room comes from "Called up tonight" leaving and from the rows' spacing, not from smaller type.
- **Gone [F]:** the highlight on our row from the start; "BCC". **[D]:** "Called up tonight" and its marks (C113).
- **Stays:** "Emergency: Officials only"; "Looks real" on our row; "expected × severity × open here"; the agents' small figures.
- **Must be able to say:** "Every department's model answers two questions for every place. Sorted by priority, the convention centre's rows show: the event crowd near the top, the citizen's bins lower down."

### Crews go out before the complaints (R97; SORT; `loop/scenes/b5/cover/`)

- **One motion [F].** This screen's first block starts from the last screen's end frame, with nothing cut or redrawn: the sorted, red-marked table narrows to the left (the two answers fold away; each row keeps its priority and bar), and the city of lights comes in on the right. The title changes as it moves.
- **Block 1.** That motion. **Block 2.** The three crews placed ahead go out in order, each from the chief to its place, its row ticking: marshals at Rajendra Nagar from 18:00, volunteers for the crowd at the Brilliant Convention Centre from 18:00, an extra bin and a sweep at Rajwada food stalls from 21:00; "Placed ahead". **Block 3.** The fourth: an extra bin and a sweep at the centre's food court from 18:00; "A citizen reported".
- **Stays:** "Crews simulated"; each crew's hours to fix; the four crews are `computeForecast`'s own decisions (parity check 2).
- **Must be able to say:** "The same list, now acted on: crews go to the most urgent places before anyone complains, and the citizen's report gets its own."

### The loop closes (R98; CLOSE; `loop/scenes/b6/closes/`, `loop/ring/`)

- **The loop is the centre [F].** One ring, centred, its five stations evenly spaced round it (Report at the top, then clockwise as now). Outside each station, a recap card of one size, with the station's name as its heading. Nothing in the middle until the end.
- **Blocks 1 to 5, one station each [F]:** the station lights and its card lands.
  1. **Report:** the bins report's card, small ("The bins at the BCC food court are overflowing.", "Sample report").
  2. **Signals:** Where, When, What, as three short lines.
  3. **History:** "Fixed tonight": bins overflowing, jam at Gate 2, dark road, each ticked; "Sample reports".
  4. **Models:** the tree, small, its path lit, and "0.203".
  5. **Forecast:** the priority order as four short rows with bars: the top three and ours, red where it is the centre's.
- **Block 6.** A light runs one lap, Report to Forecast and home; "The loop, closed." lands in the middle.
- **The cards are CLOSE's own small drawings** from the kit and `data.ts`; it copies no other lane's scene.
- **Gone [F]:** the bars 23, 161, 196, 214, 222 "of 560" with "More history, better forecasts" and "trouble spots named ahead"; the opening where things fly into and out of the loop. **[D]:** the street scene behind and the cast in the middle of the ring, so the five cards are the only things to read.
- **Must be able to say:** "One report went round the whole loop: read, turned into signals, kept as history, learned by the models, used in tonight's forecast. Then the loop closes."

### The economics of the model (R100; ECON; `loop/scenes/b6/result/`)

- **Title [F]:** "The economics of the model".
- **Block 1, the figure.** In the centre, the largest thing on any screen: "₹X per query" (X from the measurement; ₹1.22 if it did not run). Under it, small: "AI cost. Measured on 30 test reports." and the sum "U USD × 92.70 ₹ per USD (13 Dec)". No source named **[F]**.
- **Blocks 2 to 4, one part each [F].** Each part comes on large near the centre, then goes back to its place around the figure, joined to it by a thin line: an icon, two or three words, the tech's name, its rupees.
  2. **Hears** · Scribe v2 · ₹a · "voice note to pin: T s" (**[F]** 2.6 s lives in the voice part and nowhere else; **[D]** it sits here, where the voice note comes in).
  3. **Understands and replies** · Claude Sonnet 5.5 · ₹b.
  4. **Speaks** · Eleven v4 Turbo · ₹c.
  The three add up to the figure as written (largest-remainder rounding to the paisa; no part moves by more than one paisa; logged). The tech names are `/api/health`'s `models`, shown through a small name table in `loop.json`.
- **A calm ground [D].** The living street behind this screen goes dark or leaves, so the figure is the one bright thing.
- **Gone [F]:** the three tiles (2.6 s, 222 against 174, 4.41 h → 4.01 h) with "Measured" and "Simulated" as tile heads; "₹1.22 × 1,00,000 queries a month, assumed = about ₹1,22,000 a month"; "What it achieved"; "26 Nov 2026" and any source. **[D]:** the 30 slips, the ledger drawing and "average" (the parts replace them); "Simulated: 180 days · 56 places · 20,155 reports" (no simulated figure is left here).
- **Must be able to say:** "One query costs about one rupee of AI, and here is where it goes: hearing the voice note, understanding and replying, and speaking the answer."

### By 2036 (ECON; `loop/scenes/b6/aim/`)

Words and layout as now. Three blocks: "Our aim" with the first pair, then one pair a press.

## What the lead lays down first (T+5 to T+15, on `polish`, before the scene lanes go out) [D]

- **Blocks in the engine.** Every block is a step: `loopNext`, `loopPrev` and `playLoop` in `engine/store.ts` stay as they are. A screen keeps one scene and one timeline; its blocks are cuts in it. `engine/parts.tsx`'s `Part` gains the cuts (the end of each block in ms from the part's start, the last one its `len`) and each block's id, and `beatOfParts` gives one Step a cut. `figureAt`'s "2,000 ms before the end" goes with the read-time rule. Beat 4's index (the lead's) composes TREE's and LIST's screens the same way.
- **`loop.json`'s step list:** one entry a block (id, name, the screen's title, `"screen"`, rate 1, `"hold": true`), the switches (`bcc_rows`, `severity_show`, `footer`), appendix A's words. Round 4's words stay until T+115 so nothing throws and a screen can still go back.
- **`loop/data.ts`: `round5`,** typed, with appendix B's values as stubs and every figure's screen string beside it. FIGS fills it from the files by T+35, keeping names and shapes. A lane draws the string and never formats a number.
- **The band:** dots for the blocks of the screen on stage; the footer by the `footer` switch; `Posters.tsx` one poster a screen. "Do it for me" holds 1.2 s on every end frame today: set that so the chapter plays in about the time round 4 did.
- **Shared places.** TREE's cue sheet exports where 0.203 rests; LIST starts its figure there. A lane imports from another lane's folder only what the lead names here.
- **A stub for every block,** so the chapter steps end to end from T+15.
- **`docs/polish/LANES.md`:** the clock in IST, the ports, and what differs from `docs/loop4/LANES.md`: rule 1's block pacing in place of the read-time rule, a cue sheet that lists blocks, "FIGS owns `loop.json` and `loop.figs.json`: a word or a figure a lane needs goes in its hand-back".

## Data and words (FIGS, first hand-back by T+35)

- `loop.figs.json` gains `round5` (written by `figs.py`, never by hand), from `room.mjs`, which folds in `rows_read.mjs`: `rows` (the ten, or nine, rows with each figure's written form and `centre: true`), `sorted` (their order after the sort), `note` (0.36, 69, 45, 24), `severity_of` with all eight, `crews`, `tree` (the five questions with value and answer), `recap` (the loop's five cards), `cost` (below). Keys nothing reads are removed with their scenes at T+115.
- **The written forms (C101)** are made once, in `figs.py`, and carried as strings. `BINS_EXPECTED_AFTER` is "0.203", `BINS_EXPECTED_BEFORE` "0.180".
- **Parity** stays: our cell 69 → 45 equals `computeForecast`'s; the citizen's crew is the product's fourth decision.
- **The rate (C107):** `docs/deck/cost_inputs.json` gains `COST_USD_INR_RATE_STAGE` "92.7024", its date "13 Dec 2026" and its source line (the RBI reference rate of 11 Dec 2026, the last fixed before 13 Dec, a Sunday; MSEI archive; read 13 Dec). FIGS reads the archive page once more at the start; if it shows another figure for 11 Dec, that figure is used and logged. `cost.py` passes the stage keys through to `numbers.json`; its other keys do not change.
- **`loop.json`:** `place_names`; the tech name table; the new words of appendix A; the removed words deleted at T+115. `signals_show` is retired: all 18 show and none is marked.
- **`check.mjs`:** rule 2's ban list; every block has a title; no block over 14 words (the tree's 16) or 4,000 ms; the removed strings of gate U2; every sum multiplies out; the parts add up to the figure. Its `--timing` limit of 165 s goes: it reports the chapter's presses and seconds.
- **1.1 holds:** "Three reports" stops on its own end frame, at rest (`loop/scenes/b1/`).

`pace.mjs` (the lead's) reads blocks: it reports each screen's presses and seconds, and fails a block over 4 s or one that ends more than 300 ms after its last motion.

## The cost measurement (COST, hand-back by T+55)

A new script in `scripts/bench/` (it never writes `numbers.json`), run against the branch's preview, whose `/api/health` `models` must equal production's:

1. Reads `/api/health`: each provider's `total_usd`.
2. Sends the benchmark's 30 test notes through `/api/turn` in a `bench-` room, as `run.py` does, and keeps each turn's trace. Nothing else may call that preview's paid routes meanwhile.
3. Waits 10 s (a turn writes its spend at its end), then reads `/api/health` again.
4. Writes `web/content/cost_split.json`: the date, the count, the models, and per report: **Claude** = the `anthropic` delta ÷ 30; **hears** = the sum of each trace's `transcribe.detail.seconds` at the ledger's own Scribe price (`PRICES` in `web/server/spend.ts`, read, not typed) ÷ 30; **speaks** = the `elevenlabs` delta less the hearing, ÷ 30 (the ledger books both voice steps under that one provider). The three add up to the whole delta ÷ 30, which is how the 27 Nov figure was made. Also the median time to pin, taken as `run.py` takes it, and, as a check only, the characters spoken at the ledger's voice price.
5. **Refuses** (writes `"ok": false` with the reason) when: any note failed; a cap was hit; either delta is zero; the hearing comes out larger than the `elevenlabs` delta; the preview's models differ from production's.

`figs.py` turns it into rupees at the stage rate. With `"ok": false`, no file, or his word to keep ₹1.22, the screen falls back (C106): ₹1.22 and 2.6 s from `numbers.json`, the three parts named with their tech, no amounts. One measurement gives every figure on the screen, or none of it does.

## Sessions, lanes, clock

**Models (R101 [F]).** The lead is a new Claude Code session on Opus 5.5 at xhigh, in its own worktree, on branch `polish` cut from main. Every Agent call passes `model: "opus"` and `effort: "xhigh"`, whatever the kit's agent file says: no Sonnet, no Haiku, nothing under xhigh. `effort: "max"` in three places **[D]**: the reviewer's read before each production push; the "his questions" reader on the tree, the answers and the economics in the final round; a lane's third try after the same read failed it twice. Never set `CLAUDE_CODE_EFFORT_LEVEL`. No skill that starts its own agents. At most ten agents at once; six if `uptime` shows a load over 20 at T+0 (DECISIONS 297).

**The advisor is Fable 5.2 (R101 [F]; C115 [D]).** The founder sets Claude Code's advisor before he pastes the run line; agents inherit it. For this run his word overrides CLAUDE.md's "never Fable" for the advisor only: no session and no agent runs on Fable or Mythos. Consult it at five points and log what it changed: your plan after reading this brief, before the scene lanes go out; round 1's lists; before the live path's push; the freeze; before the production push. A lane consults it at most twice: on its cue sheet before it draws, and when the same read has failed it twice. If no advisor tool is among your tools, or a consultation comes back unavailable, go on without it and say so in `REPORT.md`. Do not stop for it and do not set one up yourself.

Lanes push nothing; the lead merges. `docs/loop4/LANES.md`'s rules apply with `polish` for `loop4`, but for what "What the lead lays down first" changes. Tags: `polish-base` (main at T+0), `polish-stage` (the live path's push), `polish-rc` (the freeze), `polish-live` (production).

| Lane | Agent | Owns |
| --- | --- | --- |
| Lead | main session | `loop/engine/` except `kit.ts` and `motion.ts`, `loop/LoopPanel.tsx`, `loop/loop.css`, `loop/Posters.tsx`, `loop/scenes/index.ts`, `loop/scenes/b4/index.tsx`, `b5/index.tsx`, `b6/index.tsx`, `loop/kit/`, `loop/dev/`, `scripts/loop/capture.mjs`, `pack.mjs`, `pace.mjs`, the two constants in `web/server/spend.ts`, `docs/polish/`, `docs/verify/polish-*` |
| FIGS | builder | `scripts/loop/figs.py`, `room.mjs`, `check.mjs`, `web/content/story/loop.figs.json`, `loop.json`, `loop/figs.ts`, `loop/data.ts` (after the lead's stubs), `loop/words.ts`, `docs/deck/cost_inputs.json`, `scripts/deck/cost.py`, the stage keys in `web/content/numbers.json`, `loop/scenes/b1/` |
| COST | builder | "The services" items 1 to 3; the new script in `scripts/bench/`, `web/content/cost_split.json`; then `web/src/pages/PresenterPage.tsx`, `presenter.css` |
| STAGE | builder | `web/src/pages/StoryPage.tsx`, `web/src/components/story/Rail.tsx`, `stage.ts`, `story.css`, `web/src/lib/tour.ts`, `web/src/lib/story.ts`, and in `ChatPage.tsx` and `chat.css` only the stall line and the Recorded tag |
| TABLES | scene-builder | `loop/scenes/b2/`, `loop/scenes/b3/` |
| TREE | scene-builder | `loop/scenes/b4/one.tsx`, `b4/tree.tsx`, `b4/cues.ts` |
| LIST | scene-builder | `loop/scenes/b4/climb.tsx`, `b4/climb.cues.ts` (new) |
| SORT | scene-builder | `loop/scenes/b5/answers/`, `loop/scenes/b5/cover/` |
| CLOSE | scene-builder | `loop/scenes/b6/closes/`, `loop/ring/` |
| ECON | scene-builder | `loop/scenes/b6/result/`, `loop/scenes/b6/aim/`, and round 3's shared files in `loop/scenes/b6/` (`ready.tsx`, `memory.tsx`, `question.tsx`, `props.tsx`, `cast.tsx`, `ease.ts`, `time.ts`) while anything still imports them |

**The clock.** Check it with `TZ=Asia/Kolkata date +%H:%M`. Exactly 4 hours **[F]**: never extend a cut-off, and **never freeze early** (B15's lesson): a lane that is done takes the next improve list.

- **T+0 to T+5.** `caffeinate -dimsu` for 250 minutes. Tag `polish-base`. Branch `polish`; its preview answers. Dispatch STAGE, COST and FIGS at once: they need nothing from the lead (FIGS starts in `figs.py` and `room.mjs`, and merges `polish` at T+15 for `round5`'s types). One line to the founder: started, and the hard stop's time in IST.
- **T+5 to T+15.** "What the lead lays down first". The advisor on the plan.
- **T+15.** Dispatch the six scene lanes. Each starts with its cue sheet: the blocks, each one's end.
- **T+15 to T+35.** The lead: C108 from COST's health report, `docs/polish/DEMO-U.md`, and production's end frames filmed at 1920x1080 into `out/polish/before/`.
- **T+35.** FIGS's first hand-back: `round5`, the words, the bans, parity passing. Merge; tell the lanes.
- **T+55.** COST's hand-back: `cost_split.json`, or the reason there is none. FIGS folds it in; ECON is told which screen it is building.
- **T+75. Round 1.** Every screen steps block by block inside chapter 6, with its end frames at 1920x1080 and 1280x720. The reads (below); one list a lane, at most five items, worst first.
- **T+95 to T+110. The live path ships.** STAGE's Reset and recorded run, and C108, on the preview: the Reset line, the recorded line and one live turn pass; the reviewer at max; merge to main, push, the smoke on production, "The services" items 1 and 3 there, tag `polish-stage`. If any line fails, it waits for the last push.
- **T+115. Round 2** in. Merge all. **The per-screen decision** (see "What ships"). Then delete what nothing imports, and round 4's words. The reads again; lists out.
- **T+115 to T+170. Two improve rounds,** about 25 minutes each, in this order: the tree; the answers and the crews; the list; the economics; the loop; the signals; the history table. What "better" means, in his words: clear what it is depicting; spaced out; one focus; nothing random; less verbose.
- **T+170.** Last hand-backs. Final reads. `pace.mjs`, `check.mjs`, `check.mjs --words`, `figs.py --check`, `rows_read.mjs`.
- **T+175.** Freeze. Tag `polish-rc`. Nothing merges after except a gate fix.
- **T+175 to T+205.** Gate U on the frozen build's fixed URL, and the reviewer's max read beside it.
- **T+205 to T+218.** Production, or not.
- **T+218 to T+240.** The pack, the stage card, the hand-back, the paperwork.
- **T+240.** Hard stop. Paperwork may run a few minutes past; code may not.

## The reads

Each by a fresh agent that sees only images, per screen, on its last block's end frame (and, for the press read, the film):

1. **The stranger.** 1920x1080. "A presenter shows you this slide for ten seconds. What is happening on it? Two sentences. Then name anything you could not make sense of." Passes when the answer matches the screen's "must be able to say" in substance.
2. **His questions** (B17's lesson: strangers passed a screen he could not follow). The reader answers the founder's own complaint about that screen:
   - Signals: "Which words are highlighted, and why those? What does the picture at the top show?"
   - History: "Where does each column begin and end? What is being asked about tonight?"
   - Tree: "What is the tree doing at each step? What is 0.203, in plain words? Name any number you cannot explain."
   - List: "Where does 0.49 come from, part by part? What changed because of the report?"
   - Answers: "Why are some rows red? Which is most urgent tonight, and where are the citizen's bins?"
   - Crews: "How does this screen follow from the one before?"
   - Loop: "Say what belongs to each of the five stations."
   - Economics: "What does one query cost, and what are its parts?"
3. **The back row.** 1280x720 at half scale. "Read out every word and number you can read. Which could you not?"
4. **The number check.** "For each number, say where it came from, using only what the screens showed. Is any figure written two ways across these screens?" It sees the tree, list, answers, crews and loop frames together.
5. **The press read.** The film's frames at half-second steps, with the press times marked. "Between two presses, how many separate things appeared? Did anything move without a press?" Passes when every press brings one block.

## Spend

At most 1.5 USD in all, on the previews' ledger: the live turns of "The services" and gate U6, and the cost measurement (about 0.45 USD). One live turn on production after each push. Chapters 1 to 5 are otherwise walked on fixtures (`?mock=1`). No fal image call (C111). No other paid call. If a preview's daily fuse (3 USD and 1 USD) or its total is the thing in the way, give the previews a fresh ledger room (`SAATHI_SPEND_ROOM=_spend_polish`, Preview only, with `vercel env`; a plain value, not a key), redeploy the preview and log it. The advisor's own usage is the session's, not this cap's.

## Gate U, and production

(Letters used so far: 0 to 3, C, F, L, M, N, O, P, Q, R, S; T belongs to B17, which never ran.) Walked on the frozen build's fixed URL, never the branch alias: chapter 6 with the keys at 1440x900, 1920x1080 and 1280x720, the phone at 390x844, chapters 1 to 5 on fixtures. `docs/polish/DEMO-U.md` holds it; the walk is `docs/verify/polish-gateU.mjs`, adapted from gate Q's. U1 to U7 decide production.

- **U1 One block, one press (R99).** The presses as logged, from the arrival to the closing page; between presses nothing lands; no block over 4 s; a press on a finished block starts the next; ← shows the block before; a press during a block lands it; "Do it for me" reaches the closing page; the phone shows one poster a screen.
- **U2 What he removed is gone.** Nowhere in chapter 6: "changed by this report", a "→" between two values on the signals screen, a highlighted signal name; the strip and its "7 evenings", "28 evenings", "7 days"; any ">" beside a number; "many trees, added"; "2,352 rows" or its product; "of 560", "More history, better forecasts"; "What it achieved", "222 against 174", "4.41 h", "1,00,000", "a month"; 2.6 s outside the Hears part; "BCC" on the answers and crews screens; a highlight on the answers screen before the sort; the footer line off the history screen (or as `footer` says). Words: the walk. Drawings: by eye on every end frame.
- **U3 One form (R94).** 0.203 on the tree, the list, the answers, the crews and the loop; never 0.20. 0.180, never 0.18. Priorities at two decimals. Every sum multiplies out as written. The economics' parts add up to its figure.
- **U4 True.** `check.mjs`, `figs.py --check` and `rows_read.mjs` pass, both parity checks among them. The rows, the sort order, the crews, the tree's five questions and the rate equal the files'. 0.203 is not drawn as the leaf's value. No digit in a scene file.
- **U5 Honest.** "Sample report", "Sample photo", "Simulated" on the history table, "Crews simulated", "Officials only", "Measured on 30 test reports", "Our aim"; the footer line where `footer` puts it; "Recorded" in a recorded run. No banned word (gate M6; the smoke's list).
- **U6 The live path (R89, R90).** On the frozen preview: one voice turn end to end with every step ok; Reset as "Passes when" says, in the `demo` room; Shift+F there and back; the stall line appears when the turn route is held for 12 s. `/api/health` on production: not capped, the store ok, room under both caps.
- **U7 Everything else.** The smoke passes; no sideways scroll at the four sizes; no word under 18 px at 1280x720; every end frame inside the frame; chapter 6 draws the same in Playwright's WebKit as in Chromium at 1440x900 (DECISIONS 299); reduced motion shows end frames; the rebuilt blocks inside the frame budget at 1920x1080 on a production build; `git diff main --stat` shows nothing under "Leave alone".
- **U8 Clear** (reported, in the readers' words): the five reads on every screen, final frames.

**What ships.** Production keeps serving what it serves unless U1 to U7 pass. The live path ships by itself as soon as its lines pass (T+95). For chapter 6 there are two decision points:

- **T+115, screen by screen.** A screen whose lane has no working version by round 2 goes back to round 4's: the lead restores its scene files, its step entry and its words from `polish-base`, and `REPORT.md` says so, first. The tree, the list, the answers and the crews go back together or not at all: one figure and one set of rows run through them, and the loop's cards then quote them as round 4 wrote them.
- **The freeze, as one piece.** After T+115 chapter 6 ships whole or not at all.

A failing line gets one fix of at most 10 minutes. Then the reviewer's read at max: does it run, does it break the presenter's path, did anything under "Leave alone" change, is every digit from a file, is any figure written two ways, does Reset leave anything behind. `gitleaks` on `polish`; merge into main as a merge commit; push; the smoke on production; one live walk of U1 to U3 at 1440x900 and U6 with one live turn. Passes: tag `polish-live`. Fails: `git revert -m 1`, push, confirm production serves `polish-stage` (or `polish-base`) again.

## Priority order

Cut from the bottom. Never cut 1 or 2.

1. The production rule: nothing that is live breaks.
2. The live path: the services checked, C108, Reset (R89, R90).
3. One form per figure and nothing typed (R94, C98).
4. The chain: the tree, the list, the answers, the crews (R93, R95, R96, R97).
5. One block, one press on chapter 6 (R99).
6. The economics (R100).
7. The loop closes (R98).
8. The signals screen and the history table (R91, R92).
9. The recorded run's key and stall line; the presenter's live check; NOW.md's small glitches; chapters 1, 2 and 4's audit; the 2036 blocks; the film.

## Hand-back (at the hard stop)

Tell the founder in a few plain lines: what is live; whether every service answered and what he must look at himself (balances, a missing key); the address to present from, Reset and Shift+F; which reading of the centre's rows was built and what the red rows now say; the cost per query as measured and its parts, or why it stayed ₹1.22; how many presses each screen takes and how to merge two; what each "his questions" reader answered, in the reader's words; whether the advisor was there; the **[D]** and **[C]** calls he may want to overrule, in this order: the centre's rows (C100), Reset clearing his pins and staying on the chapter (C104), the cost measured again (C106), eight agents (C103), the footer (C99), 2.6 s in the Hears part, the place's name (C114). And that the README and the deck still describe round 1.

The pack, `~/Desktop/indore-saathi-polish/` (and `out/polish/pack/`): `REPORT.md`; `STAGE-CARD.md`, one page for the morning: the address, the four lights, Reset, the keys, the recorded run, the microphone; the end frames at 1920x1080 in press order; `before-after/`; `LINKS.txt`; the chapter's film.

Then the paperwork, docs only: `docs/polish/LOG.md` with a summary on top; DECISIONS from 302, each marked [F], [C] or [D] as here; NOW.md; OPEN.md; CLAUDE.md's lanes (B18's rows), its line on chapter 6 and the advisor's exception for this run; gate U folded into DEMO.md above gate Q, which it retires where they differ; RESEARCH.md for what was checked on the web (the rate, the dashboards, the advisor).

## Appendix A: the words

Existing words stay unless listed. All of these are **[D]** except where marked; all live in `loop.json`.

| Screen | Key | Words |
| --- | --- | --- |
| Signals | `photo` | Sample photo |
| Signals | band line | Claude reads it. The city adds context. (as now) |
| Tree | band line | A tree asks plain questions about tonight. |
| Tree | `tonight` | Tonight: |
| Tree | `expected_here` | reports expected tonight (as now) |
| Tree | `meaning` | bins · BCC Food Court · {slot} |
| Tree | `before_report` | without tonight's report (as now) |
| List | `sev_head` | Severity, by department |
| List | `note_before` | {priority_before} before the report **[C]** |
| List | `note_rank` | up {places_up} places, rank {rank_before} → {rank_after} **[C]** |
| Answers, crews, list | `part_food_court`, `part_parking_road` | food court · parking road |
| Economics | title | The economics of the model **[F]** |
| Economics | `per_query` | per query (as now) |
| Economics | `cost_under` | AI cost. Measured on {n} test reports. (as now) |
| Economics | `rate_date` | (13 Dec) **[F]** |
| Economics | `part_hear`, `part_think`, `part_speak` | Hears · Understands and replies · Speaks |
| Economics | `to_pin` | voice note to pin |
| Rail | `reset` | Reset |
| Menu | `recorded` | Recorded run |
| Phone | `recorded_tag`, `stall` | Recorded · Slow connection. Shift+F plays the recorded run. |

Deleted at T+115: `legend` (signals), `strip`, `count_c7`, `count_c28`, `count_c7_place`, `more_than`, `trees`, `s_before`, `list_places`, `list_departments`, `list_slots`, `list_rows`, `called`, `curve_head`, `curve_of`, `days_axis`, `cost_month`, `cost_about`, `cost_a_month`, `cost_ledger`, `cost_average`, `measured`, `tile_*`, `bar_*`, `basis`, and the step title "What it achieved".

## Appendix B: the figures, as the files hold them today

From `rows_read.mjs` on main `507ef6f` (parity passes: 69 → 45; every row multiplies out at these forms).

**Our cell:** reports expected 0.180 → 0.203 (raw 0.180496 → 0.202525); priority 0.36 → 0.49; rank 69 → 45 of 2,352, up 24; hours to fix 5.8 → 7.2. Before: 0.180 × 2 × 1.0 = 0.36. After: 0.203 × 2 × 1.2 = 0.49.

**The ten rows (C100's default), in the order they hold after the sort:**

| # | Place | Department | Slot | Reports tonight? | Hours to fix? | Priority | Rank |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Rajendra Nagar | Traffic | 18:00 to 21:00 | 1.578 | 2.1 | 1.578 × 3 × 1.0 = 4.73 | 1 |
| 2 | **Brilliant Convention Centre** | Event ops | 18:00 to 21:00 | 2.331 | 2.9 | 2.331 × 2 × 1.0 = 4.66 | 2 |
| 3 | Rajwada food stalls | Sanitation | 21:00 to 24:00 | 1.853 | 7.2 | 1.853 × 2 × 1.2 = 4.45 | 4 |
| 4 | Bengali Square | Streetlights | 21:00 to 24:00 | 1.285 | 8.2 | 1.285 × 2 × 1.2 = 3.08 | 7 |
| 5 | Yashwant Niwas Road | Women safety | 21:00 to 24:00 | 0.277 | 2.1 | 0.277 × 4 × 1.0 = 1.11 | 24 |
| 6 | Chhatri Bagh | Water | 18:00 to 21:00 | 0.223 | 4.1 | 0.223 × 3 × 1.0 = 0.67 | 36 |
| 7 | **Brilliant Convention Centre**, food court (ours) | Sanitation | 18:00 to 21:00 | 0.203 | 7.2 | 0.203 × 2 × 1.2 = 0.49 | 45 |
| 8 | **Brilliant Convention Centre**, food court | Women safety | 18:00 to 21:00 | 0.105 | 2.1 | 0.105 × 4 × 1.0 = 0.42 | 52 |
| 9 | Super Corridor | Roads | 18:00 to 21:00 | 0.181 | 7.5 | 0.181 × 2 × 1.0 = 0.36 | 67 |
| 10 | **Brilliant Convention Centre**, parking road | Traffic | 18:00 to 21:00 | 0.113 | 2.1 | 0.113 × 3 × 1.0 = 0.34 | 73 |

Not added: Streetlights at the centre (its highest there: the food court, 21:00 to 24:00, 0.144 × 2 × 1.0 = 0.29, rank 90). He named Traffic and Women safety; ten rows are what the screen holds.

**The four crews** (`computeForecast`'s decisions for this room): marshals at Rajendra Nagar from 18:00 (row 1); volunteers at Brilliant Convention Centre for the crowd from 18:00 (row 2); an extra bin and a sweep at Rajwada food stalls from 21:00 (row 4); an extra bin and a sweep at the food court from 18:00, the citizen's report counted in (row 45).

**Severity** (`STATE.severity`): Emergency 5, Women safety 4, Traffic 3, Water 3, Sanitation 2, Roads 2, Streetlights 2, Event ops 2.

**The tree:** `demand:sanitation`, tree 0, 29 boxes; tonight's path through boxes 0, 1, 2, 3, 7 to leaf 8 (its own value 0.1617, never shown).

**The cost today:** 0.0132 USD a report (`numbers.json`, 27 Nov, 30 test reports, the ledger's delta); × 92.70 = ₹1.22. The 30 test notes are 167 s of audio.

**Limits in code:** total caps 30 USD (Anthropic) and 10 USD (the voice side), no daily cap on production; previews have a daily fuse of 3 and 1 USD on their own ledger; a visitor in a `t-*` room gets 30 turns a day.

## Appendix C: what he can say [D]

- **Signals.** "Claude reads the report: where, when, what. The city adds what it already knows about that place and that evening. Eighteen plain facts."
- **History.** "This is what the models learn from: six months, one row a report. Tonight's row has two empty cells. Those are the two questions."
- **Tree.** "This is one of the model's decision trees. It asks plain questions about tonight, and each answer picks a branch. The model has 199 such trees; together they expect 0.203 reports here tonight. Without the citizen's report, 0.180."
- **List.** "The chief multiplies that by how severe the department's work is and by what is already open there. The report moved these bins from 69th to 45th in the city."
- **Answers.** "Every department's model answers two questions for every place: how many reports, how long to fix. Sorted by priority, look at the convention centre: the event crowd is second in the whole city before anyone has complained, and the bins a citizen just reported sit lower."
- **If a judge asks why traffic at the venue is low:** "The model learned from simulated history, where crowd trouble at the venue was filed under event operations. With the city's real reports it would learn the real pattern."
- **Crews.** "So crews go out before the complaints: three placed ahead, and one for the citizen's report."
- **Loop.** "One report, all the way round. What gets fixed tonight becomes history, and tomorrow's forecast is better for it."
- **Economics.** "And it is cheap: about one rupee of AI a query. Hearing, understanding and replying, speaking. The forecasting model adds nothing to that: it runs on our own server, with no paid AI call."

## Appendix D: what the thinking partner could not check, and what it read on the web

The live site and its health route cannot be reached from the thread that wrote this brief. Not checked, and the run's to check at T+0: production's spend against its caps; whether every key is set on Vercel; the Anthropic and fal balances; whether fal's API can show a balance; fal's price for the two voice models against the ledger's price table; whether the 27 Nov benchmark's detail file still exists in `out/bench/`; whether the founder's Claude Code is new enough for a Fable 5.2 advisor and his account allows it.

Read on 13 Dec 2026, for RESEARCH.md:

- **The rate.** MSEI's archive of RBI reference rates (11 Dec 2026: 92.7024; 10 Dec: 92.7148; none on 12 or 13 Dec), a mid-market converter (13 Dec: 92.31) and a news report of Friday's interbank close (92.45, provisional), all through stored copies.
- **The advisor.** code.claude.com/docs/en/advisor: set with `/advisor <model>`, the `advisorModel` setting or `--advisor`; an Opus 5.5 session accepts Fable or Opus 5 and later as its advisor; Fable 5.2 as the advisor needs Claude Code v2.1.321 or later and Fable access, and on some plans consent to bill it to usage credits (without it Claude Code does not save Fable as the advisor); agents inherit the advisor; the tool is experimental.
- **Vercel's CLI.** vercel.com/docs/cli/env (a copy stored 10 Dec): `vercel env list`, `add`, `remove`, `update`, and `vercel env run -e preview -- <command>`; the `--environment` option on `list` needs CLI 64.6.0 or later.
