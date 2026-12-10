# B17: the loop, round 5: a tree is grown, then read

From the thinking partner (Fable 5.2 at max effort), 11 Dec 2026, about 04:30 IST, written against main at `507ef6f`. Production serves round 4 (merge `282b34a`, tag `loop4-live`) with press 8's Safari fix (`cf8cb39`). At 03:25 IST the founder looked at the new press 4 on production, "one tree with its gauges", and sent one note with a screenshot. His verdict: the screen does not explain how the tree is made, what its numbers are, why a decision tree is the right tool or what the final number means, and the same number is written two ways on two screens. He asked for a new screen. This brief builds it. Build from this brief and say so in the hand-back.

**Size:** M. One lead and three lanes. One unattended run of about two and a half hours.

**Unattended.** Ask the founder nothing, open no key box, start nothing that needs a login from him. Where this brief does not fit what you find, make the smallest sensible call, log it in `docs/loop5/LOG.md` and keep moving.

**Read with it:** `docs/briefs/B16-loop-round-4.md` and `docs/loop4/LOG.md` (what is live, and why), `docs/loop4/LANES.md` (how a lane works on this Mac; it applies with `loop5` for `loop4`), and the folder `docs/briefs/B17/`:

- `press4-grown.jpg` and `press5-tonight.jpg`: the two end frames, drawn with the real numbers. **They are the target for what is on each screen and in what order it reads. They are not a pixel spec:** draw with the chapter's own kit, sizes and motion. The mock's small capital tags are under the chapter's 18 px floor; yours are not.
- `mock.cjs` and `mock-data.json`: how the mock was drawn (geometry, colours), if a lane wants them.
- `cues.mjs`: both screens' cue sheets, laid by the chapter's own pacing rule (appendix D). `node docs/briefs/B17/cues.mjs`.
- `tree_read.py` and `whatif_read.mjs`: the two scratch reads behind appendix B. They run as they are, change nothing, and print parity lines that all pass today.

## Whose words these are

Marks as in B16. **[F]** the founder's own, from his voice note of 11 Dec 2026, 03:25 IST, quoted as dictated. **[C]** a coordinator's call he has not contradicted (none new here). **[D]** the thinking partner's draft or design call: the lead and the lanes may change a **[D]** when a reader does not understand the screen or the files say otherwise, and log it. Never log a **[D]** as the founder's. Screen words live in `loop.json`, so he changes any of them in one file.

## What the founder said (R83 to R88, all [F])

- **R83** "This stage did not kill here. This infographic. So, what is it explain? It's not coming out clear as I'm still not understanding that."
- **R84** "How is this decision tree actually created? What are these numbers?"
- **R85** "if this is the best way to do it, then this is where we explain why decision trees are important and how is it exactly solving this."
- **R86** "Every decision tree going down this infographic, it's not coming out that how can I present it."
- **R87** "And also this final number is 0.203 in the next slide and 0.20 here."
- **R88** "So how this number is calculated is shown, but the significance aren't coming out correctly. So this screen is not properly created. So create a new screen and tell me if it's the best way to go forward for [our] model."

("[our]": the dictation wrote "Harper"; read as "our" **[D]**.)

## What was wrong, in one paragraph [D]

Press 4 shows a tree being **read** and never shows it being **made**, so nothing says the questions were learned. Its labels are tokens ("7 evenings", "> 9"): in round 4 the pacing rule, applied as written, gave 259 s against a cap of 165 s, so the words went (`docs/loop4/LOG.md`, 00:25), and the numbers lost their nouns. The answer, 0.20, arrives with nothing to measure it against. And B16's own rule 5 had press 5 write the same figure as 0.203 so that its sum multiplied out to 0.49. The tree is still the right thing to show: it is the model, it is the one kind of model an audience can watch work, and what it proves is the product's claim (learned from the city's history, every answer traceable, cheap enough to run for every place every evening). So the screen is rebuilt, not replaced by a metaphor.

## Calls (C85 to C96, all [D])

- **C85 Two presses where there was one.** Press 4 becomes `grow`: how one tree is grown from history. Press 5 is `one-tree`, rebuilt: tonight's report goes down that tree, the other trees correct it, and the answer gets its meaning. The climb becomes press 6 and every later press moves one along: twelve presses. He gets a place to pause between "how it is made" and "what it says tonight" (R86).
- **C86 The history is on screen, and it splits itself** (R84). 60,480 past time slots, the computer's first question, and the two groups it makes, drawn in proportion.
- **C87 One question in full, the rest as a path** (R84, R79). The first question is written out once and answered twice: by history on press 4, by tonight on press 5. The other four questions are a lit path with no words, ending in "5 questions → 5,132 past slots like tonight". No gauges, no "7 evenings", no threshold without a noun.
- **C88 "198 more trees correct it", with the count shown.** In round 3 he removed "199 trees. Still wrong" as unexplained (R68; B15's C51 then showed no count). Here the count arrives with its reason, drawn as the forecast moving tree by tree. If he overrules it, the heading becomes "Many more trees correct it" and "Tree 1 of 199" goes; both are in `loop.json`.
- **C89 The answer gets a yardstick** (R88). The same model, asked about the same evening with no event on the calendar and no report: 0.07 against tonight's 0.20, "about 3×". It is a forecast beside a forecast, labelled "expected", never a claim about accuracy.
- **C90 Three reasons, lit one by one** (R85): "Learned from history", "Every answer can be traced", "Milliseconds. No paid AI call." Each lights when the screen has just shown it, and its words arrive only then: before that its slot is empty.
- **C91 One number, one form** (R87). Reports expected are written with two decimals and a priority with one, on every screen, which is how presses 7 and 8 write them already. So only the climb changes: its sums read "0.20 × 2 × 1.2 = 0.5" and "0.18 × 2 × 1.0 = 0.4", which multiply out as shown. No third decimal and no ≈ anywhere. This replaces B16's rule 5; see "Rules".
- **C92 "Garbage reports".** Sanitation's model counts reports of kind garbage (`agents.json`). The question and the answer say "garbage reports"; the strip keeps "Bins · BCC Food Court" as live.
- **C93 Length, words first.** The two screens are sized the other way round from round 4: their words were fixed first, then laid by the rule (appendix D): `grow` 23.0 s, `one-tree` 24.7 s. Budgets: `grow` at most 24 s, `one-tree` at most 26 s, `climb` at most 13 s. The chapter's cap moves from 165 s to 192 s (it is 163.9 s now; the live press 4 is 22.8 s). The hand-back says the new total in its first lines.
- **C94 The readers are asked his questions** (R84, R85, R88). B16's strangers passed a screen he could not follow. See "The reads".
- **C95 Production** follows B16's pattern: live only if gate T passes; otherwise production stays as it is and he gets the preview.
- **C96 No orbs, still** (R63). The history is a hatched bar, a size in proportion to its number. The fifteen groups are marks coloured from quiet to busy; a mark stands for a group, never for a count.

## Not in this run

The README, the deck, the video, his script. Any drawing on presses 1 to 3 and 7 to 12. Any new model, training, endpoint, prompt or paid call. A table of the five checks: if he asks for all five questions written out, that is a later, small change. Shortening or dropping press 3 (the history table, 18.0 s) to pay for the new seconds: that is his call after he sees this, and `REPORT.md` gives him the figures for it.

## Leave alone

B16's list stands: `web/server/`, `web/api/`, `web/shared/`, `contract/`, `model/`, `web/content/model/`, `web/content/numbers.json`, `web/content/agents.json`, `design/`, chapters 1 to 5; `loop/engine/kit.ts`, `loop/engine/motion.ts`, `loop/cast/`, `loop/sets/`, `loop/art/`, `loop/ring/`, `loop/kit/`, and `loop/scenes/` outside `b4/`. `scripts/loop/figs.py` imports `model/sim.py` and `model/features.py` read only, as it already imports the simulator's calendar. Numbers only from the files; a size that stands for a number is in proportion to it.

## Rules

B16's rules 1 to 4 stand (one thing at a time; a number is born on screen from what made it; words are labels; one picture, one meaning). Rule 5 is replaced, and there is a sixth:

5. **One number, one form (C91).** A figure is written the same way on every screen of the chapter. Reports expected: two decimals ("0.20", "0.18", "0.07"). A priority: one decimal ("0.5", "0.4"), on presses 6, 7 and 8 alike. Hours: one decimal. A group's reports per slot: two decimals under 1, one from 1 up ("0.06", "2.8", "0.02", "9.6"). `figs.py` writes each as the string the screen shows, once, and every screen reads that one string. Every sum on screen still multiplies out as shown (`check.mjs --sums`, unchanged): "0.20 × 2 × 1.2 = 0.5", "0.18 × 2 × 1.0 = 0.4".
6. **A number keeps its noun.** No figure appears without the word for what it counts beside it or as its column head: "59,821 slots", "0.06 reports each", "Tonight: 1". When a step is over its seconds, a whole element goes, in the order "Words and pace" gives; a noun never does. This is what round 4 gave up to meet its budget.

## The two screens

The band's title stays "Decision trees learn the patterns" on both. Backdrop, palette and type as beat 4 has them now. The tree is the bundle's first Sanitation tree, as now (`figs.tree`), **laid out with No on the left and Yes on the right** (the live drawing has them the other way), so its fifteen groups run from the quietest on the left to the busiest on the right.

### Press 4. A tree is grown (beat 4 step 1, `grow`; lane GROW). Mock: `press4-grown.jpg`

Band line: "Grown from history. Nobody writes the questions."

In order:

1. **The history.** A wide hatched bar draws across. With it, as one landing: "Simulated history", "{60,480} past time slots", "{56} places × {6} slots a day × {180} days". The product is the number's origin (rule 2).
2. **The question.** A card drops from the bar's middle: the tag "The computer's first question" and the tree's own first question in full: "More than 9 garbage reports here at this time of day, last 7 days?" This is the one written sentence on the screen. It is the tree's content, not a caption, and it stays (round 3, his words: "questions stay on screen").
3. **The split.** The bar itself parts at its true proportion and travels (0.9 s or more) into two panels under the card's two branches. First "No" and the long piece: "Quiet", "{59,821} slots", "{0.06} reports each". Then "Yes" and a sliver about a hundredth as wide, lit amber: "Busy", "{659} slots", "{2.8} reports each". The pieces' widths are in proportion to the two counts. This is the picture the screen exists for: the computer's question has found the few busy slots among the many.
4. **Again, inside each group.** The rest of the tree grows down from both panels, a level at a time (1.2 s or more in all), to fifteen group marks in a row, coloured from dim to amber by reports per slot (a log scale; colour only). The label "Again, inside each group" lands beside it.
5. **The range.** As one landing: "{0.02} quietest group" under the first mark, "busiest: festival days {9.6}" under the last, and reason 1 lights with its words: "Learned from history". "Festival days" shows only because the busiest group's own path says so (appendix B); it is read from the tree, not typed.
6. Rest 2 s.

A reader must be able to say: a computer took 180 days of history, found the yes or no question that best separates a big quiet group from a small busy one, and kept asking inside each group, sorting history into groups from the quietest to the busiest; nobody wrote the questions.

Not here: tonight's report, a forecast, a gauge, any second written question.

### Press 5. Tonight goes down the tree (beat 4 step 2, `one-tree`; lane TONIGHT). Mock: `press5-tonight.jpg`

Band line: "Tonight's report goes down the same questions."

Opens on press 4's end frame. The tree grows to fill the left two thirds (a travel, 0.9 s or more, never a cut); the bar and the two panels leave; the question card stays above the root; the row of groups gets "quiet" and "busy" at its two ends in place of press 4's two figures. What press 4 already wrote (the card, No, Yes, reason 1) is not new: `data-pace="off"`. In order:

1. **Tonight.** The strip "Tonight · Bins · BCC Food Court" with its report slip, and the tag "Tree 1 of {199}".
2. **Tonight's answer.** Tonight's count travels from the slip to the card (0.9 s or more) and rests beside it as "Tonight: {1} → No"; the No branch lights. The 1 is the count the question asks about, tonight's report included.
3. **The path.** The light runs down four more questions, each mark turning amber as it is passed (2.4 s or more in all), and stops on one group, which glows. No words on these four.
4. **Where it lands.** From that group: "{5} questions → {5,132} past slots like tonight". Reason 2 lights: "Every answer can be traced".
5. **The other trees.** "{198} more trees correct it", and under it the forecast for tonight's row drawn as a stepped line from "tree 1" to "tree {199}" (1.2 s or more): every step is one real tree's correction (`tree.adds`), on a scale from 0. The two ticks are axis marks (`data-pace="off"`).
6. **The answer.** From the line's end: "{0.20}", large, "garbage reports expected here tonight". Reason 3 lights: "Milliseconds. No paid AI call."
7. **What it means.** A small panel headed "Expected here": two bars in proportion, "An ordinary Monday here {0.07}" and "Tonight {0.20}". Then, as the last landing: "about {3}×".
8. Rest 2 s.

A reader must be able to say: tonight's report answers the tree's questions (the first: one garbage report, so not more than nine) and ends among 5,132 past slots like it; 198 more trees correct that, and the model expects 0.20 garbage reports here tonight, about three times an ordinary Monday.

Not here: the five gauges, "7 evenings", "28 evenings", "7 days", a threshold without its question, "many trees, added", "0.18 without tonight's report", the numbers 59,821 to 7,383 along the path.

### Press 6. The climb (beat 4 step 3, `climb`; lane TONIGHT)

As built, with these changes only:

- It opens on the new press 5 stepped back, and the sum's first factor travels from where press 5 shows "0.20". Nothing gains a third decimal.
- The sums read "0.20 × 2 × 1.2 = 0.5" and, before, "0.18 × 2 × 1.0 = 0.4". Our row's figure on the list and its bar's label read "0.4", then "0.5"; the neighbours' rows read one decimal too (they are context: the bars and the ranks carry the order).
- Press 5 no longer shows 0.18, so it cannot travel from there. The "before" sum lands whole with its label as tonight's slip dims on the stepped-back screen: the dimmed slip is its origin.
- Ranks (69 to 45), the list's product, the motion and the title stay.

### Presses 7 and 8

Not touched. They already write our row as "0.20 × 2 × 1.2 = 0.5". Gate T checks that they still do.

## Words and pace

- **Words** (appendix A). No caption sentences: the band's line (eight words at most), the one question card, and labels of five words at most. One legend (six to eight words) a screen, as `check.mjs` has it: the history's product on press 4, the landing line on press 5. End frames: `grow` at most 50 words outside the question card; `one-tree` at most 60 outside what press 4 carried over. `check.mjs --words` gets these two budgets and allows the question by name, as it allows the sample reports' own words.
- **Pace.** B16's rule and its probe stand as written (0.9 s + 0.3 s a word after a landing; travel 0.9 s or more; one thing at a time; the last arrival 2 s before the end; no step above rate 1). Each lane writes its cue sheet first, starting from appendix D's, and `paceOf` returns no problem before round 1.
- **If a step is over its budget (C93),** cut whole elements in this order and log each: on press 4, the range lands with "Again, inside each group" (2.1 s), then the product line under the bar (2.4 s); on press 5, "about 3×" lands with the two bars (3.6 s), then "Tree 1 of {199}" (1.2 s). Never: a noun off a number (rule 6), the question's words, the two groups' four figures, the yardstick.
- `check.mjs --timing --limit 192`. `pace.mjs` reports the chapter's seconds and each step's; `pace.mjs --fit 165` prints what going back to 165 s would cost, for `REPORT.md`, beside the chapter's length without press 3.

## Data (lane FIGS; first hand-back by T+35)

Two new reads, both ported from `docs/briefs/B17/` and both read-only:

1. **The history down the tree** (`tree_read.py` → `figs.py`). Rebuild the model's rows as `model/export.py`'s `train_live` does (`simulate()`, `demand_features(sim, 0)`, `counts(sim)`; Sanitation; all 180 days), pass them down tree 0 with the rule `web/server/model/gbm.ts` uses (left when x <= t), and write, for every node, the rows there and their reports per row. Then tonight's row down all 199 trees in order.
2. **An ordinary Monday** (`whatif_read.mjs` → `room.mjs`). The site's own rows for the evening with no event on the calendar and an empty room, answered by the site's own `predict`.

Shapes (names may differ; say so in the hand-back; every figure also as its screen string under `s`):

```
tree.history   { rows 60480, places 56, slots 6, days 180, reports 5385 }
tree.nodes[i]  + { n, mean }                              every node
tree.nodes[0]  + q_kind: "More than 9 garbage reports here at this time of day, last 7 days?"
tree.split     { no: { node 1, n 59821, mean 0.0590 }, yes: { node 22, n 659, mean 2.8164 } }
tree.groups    { count 15, questions 14, order [5,6,8,9,11,12,15,16,19,20,21,23,26,27,28],
                 quietest { node 5, n 40886, mean 0.0236 },
                 busiest  { node 28, n 60, mean 9.6333, why "festival" } }
tree.path      + like { questions 5, n 5132 }             (steps[0].value, "1", is tonight's count at the first question: there already)
tree.adds      { trees 199, more 198, after [199 figures: 0.0886 ... 0.2025] }
round4.bins.plain  { expected 0.0658, times 3.08 }        s: "0.07", "3"
round4.bins.sums   expected "0.20" and "0.18", priority "0.5" and "0.4"
round4.bins.cell.s.priority, round4.bins.climb[..].s      one decimal
round4.bins.precision                                     one entry for the chapter, not one a press
```

`busiest.why` is "festival" only when a question on that group's path is on the `festival` signal and answered yes; else the label is "busiest group".

**Parity, printed by `figs.py` and required:**

- **P1** the rebuilt history has `MODEL_REPORTS_N` reports (20,155) and 56 × 6 × 180 rows a department.
- **P2** the fifteen groups hold every row; the two sides of the first question add up to all of them.
- **P3** tonight's path by this read is the one `tree.path` already holds (0, 1, 2, 3, 7, then 8).
- **P4** the last of `tree.adds` equals `cell.expected.after` (and the same read on the row before the report equals `cell.expected.before`).
- **P5** the what-if with the summit on the calendar and no report equals `cell.expected.before`.

If P1, P2 or P3 fails: press 4 is not built from guessed figures; see "Priority order". If P4 fails: no stepped line, the heading alone. If P5 fails: no "Expected here" panel. `REPORT.md` says so first.

`check.mjs` also learns rule 5: across the chapter's screens our cell's expected count has one string and its priority has one string, and "0.203" and "0.180" appear nowhere. `grow` joins the strictly checked steps.

`data.ts`: a typed `grown` beside `round4`, with appendix B's values as stubs at the lay-down; `gauges` goes when nothing imports it.

## Sessions, lanes, clock

**The B17 lead:** a new Claude Code session on Opus 5.5 at xhigh, its own worktree, branch `loop5` cut from main. Every Agent call passes `model: "opus"` and `effort: "xhigh"`; the reviewer's read before production runs at `max`. Never Fable or Mythos. Never set `CLAUDE_CODE_EFFORT_LEVEL`. No skill that starts its own agents. Lanes push nothing; the lead merges. `docs/loop4/LANES.md` applies with `loop5` for `loop4`; the lead writes `docs/loop5/LANES.md` with the clock in IST. Tags: `loop5-rc` at the freeze, `loop5-live` on production. Before the merge the lead tags the main that production serves as `loop4-fix`.

| Lane | Agent | Owns |
| --- | --- | --- |
| Lead | main session | `loop/scenes/b4/index.tsx`, `b4/shape.ts` (new: the tree's layout and the groups' colours, laid down at T+0 and then frozen), `loop/Posters.tsx`, `loop/dev/`, `scripts/loop/capture.mjs`, `pace.mjs`, `pack.mjs`, `docs/loop5/`, `docs/verify/loop5-*` |
| FIGS | builder | `scripts/loop/figs.py`, `room.mjs`, `check.mjs`, `web/content/story/loop.figs.json`, `loop.json`, `loop/figs.ts`, `loop/data.ts`, `loop/words.ts` |
| GROW | scene-builder | `loop/scenes/b4/grow.tsx`, `b4/grow.cues.ts` (new) |
| TONIGHT | scene-builder | `loop/scenes/b4/one.tsx`, `b4/cues.ts`, `b4/climb.tsx`, `b4/tree.tsx` (deleted, or cut to what `one.tsx` still needs) |

GROW's end frame and TONIGHT's first frame share one tree: both draw it from `b4/shape.ts` and neither edits it; a lane that needs it changed says so in its hand-back. Beat 6 already has three steps, so a third step in beat 4 should need nothing from the engine; if it does, the lead makes the smallest change in `loop/engine/` (never `kit.ts` or `motion.ts`) and logs it.

**The clock.** `TZ=Asia/Kolkata date +%H:%M`. At a cut-off, what is committed and builds is what exists. Never freeze early (R82): a lane that is done takes the next list.

- **T+0 to T+10.** `caffeinate -dimsu` for 170 minutes. Branch `loop5`; its preview answers. `docs/loop5/LANES.md`, `docs/loop5/DEMO-T.md`. `loop.json`'s step list for beat 4 (`grow`, `one-tree`, `climb`; rate 1; holds true) with appendix A's words; a stub `grow` so the chapter plays end to end with twelve presses; `b4/shape.ts`; `grown` as typed stubs. Production's presses 4 and 5 filmed at 1920x1080 into `out/loop-5/before/`. One line to the founder: started, and the hard stop's time in IST.
- **T+10.** Dispatch FIGS, GROW and TONIGHT. Scene lanes start with their cue sheet.
- **T+35.** FIGS's first hand-back: real figures in the shapes above, P1 to P5 printed. Merge; tell the lanes.
- **T+60.** Round 1: both steps play in chapter 6, with end frames at 1920x1080 and 1280x720 and a film. The reads; one list a lane, at most five items, worst first.
- **T+85.** Round 2 in. Merge. The reads again; lists of at most three.
- **T+105.** Round 3 in: the last fixes. `pace.mjs`, `pace.mjs --fit 165`, `check.mjs`, `--words`, `--timing`, `figs.py --check`.
- **T+110.** Freeze. Tag `loop5-rc`. Nothing merges after except a gate fix.
- **T+110 to T+130.** Gate T on the frozen build's fixed URL, and the reviewer's max read alongside.
- **T+130 to T+138.** Production, or not.
- **T+138 to T+150.** The pack, the hand-back, the paperwork.
- **T+150.** Hard stop. Paperwork may run a few minutes past; code may not.

## The reads (C94)

Each by a fresh agent with no context, given only images: the step's end frame at 1920x1080 and its film as frames 1 s apart.

1. **His questions.** Two readers a press, separately. Press 4: "Who or what wrote the question in the box, and from what? What do 59,821, 0.06, 659 and 2.8 each count? What happens below the two boxes?" Press 5: "What does 'Tonight: 1 → No' mean? What is 5,132? What is 0.20, and is that high or low, and how do you know? Where does 0.20 come from? What three reasons does the screen give for using this kind of model?" A reader passes a press when every answer is right in substance. A miss by either reader is the first item on that lane's list.
2. **The presenter** (R86). One reader a press: "You must present this screen aloud in three sentences. Write them." Passes when the sentences match the "must be able to say" line in substance. They go in `REPORT.md` beside appendix C's.
3. **The back row.** The end frame at 1280x720 scaled to half: "Read out every word and number you can. Which could you not read?" Passes when nothing that carries meaning is lost.
4. **The number check** (rules 2 and 6). "For each number, say what it counts and where it came from, using only what the screen showed." Passes when every number has both.

## Spend

No Anthropic call on the preview beyond 0.5 USD; chapters 1 to 5 are walked on fixtures (`?mock=1`). No voice. No fal. No other paid call.

## Gate T, and production

(T is unused: the docs hold gates 0 to 3, C, F, L, M, N, O, P, Q, R and S.) Walked on the frozen build's fixed URL, chapter 6 with the keys, at 1440x900, 1920x1080 and 1280x720, the phone at 390x844, chapters 1 to 5 on fixtures. `docs/loop5/DEMO-T.md` holds it; the walk is `docs/verify/loop5-gateT.mjs`, adapted from gate Q's. T1 to T7 decide production.

- **T1 Stepping.** Twelve presses (or as logged) from the arrival to the closing page; ← shows the previous end frame; a press during a step lands on its end frame; "Do it for me" reaches the closing page; the phone shows the list.
- **T2 What is on the two screens.** Press 4: the bar with its product, the one question, the two groups with their four figures in proportion, the grown tree with fifteen group marks, reason 1 lit. Press 5: tonight's answer to that question, the lit path of five, "5,132 past slots like tonight", "198 more trees correct it" with its line (or C88's fallback words), 0.20 with its label, the two bars and "about 3×", the three reasons lit. Nowhere on them: a gauge, "7 evenings", "28 evenings", "7 days" alone, a bare "> 9", "many trees, added".
- **T3 One number, one form** (R87). Wherever our cell's expected count shows, on presses 5, 6 and 7, it reads "0.20" (before the report, "0.18"); wherever its priority shows, on presses 6, 7 and 8, it reads "0.5" (before, "0.4"). "0.203" and "0.180" appear nowhere in the chapter. `check.mjs --sums` passes.
- **T4 True.** `check.mjs` and `figs.py --check` pass, P1 to P5 among them. The two pieces of the bar, the two bars of "Expected here" and the stepped line are in proportion to their figures. The path is the tree's own.
- **T5 Honest.** The footer's model label on both screens; "Simulated history" on the bar; "expected" on the answer and on the yardstick; nothing says accurate, correct, right, trained on citizens' data or retrains; no percentage gain; none of B14's banned words.
- **T6 Words and pace.** `check.mjs --words` and `pace.mjs` pass; no step above rate 1; at most 192 s on stage.
- **T7 Everything else.** Gate Q's walk still passes on the presses this run did not redraw (the old numbers 6 to 11 are now 7 to 12); the smoke passes; no sideways scroll at the four sizes; no word under 18 px; reduced motion shows end frames; the two rebuilt steps inside the frame budget at 1920x1080 on a production build, in Chromium and in WebKit; `git diff main --stat` shows nothing under "Leave alone".
- **T8 Clear** (reported, in the readers' own words): the four reads on presses 4 and 5, final frames. **If both of a press's readers miss the same one of his questions, production stays as it is** and he gets the fixed preview URL.

A failing line gets one fix of at most 10 minutes. Then the reviewer's read at max: does it run, does it break the presenter's path, did anything under "Leave alone" change, is every digit from a file, is any figure written two ways. `gitleaks` on `loop5`; merge into main as a merge commit; push; the smoke on production and one live walk of T1 to T3 at 1440x900. Passes: tag `loop5-live`. Fails: `git revert -m 1`, push, confirm production serves round 4 with the Safari fix again.

## Priority order

Cut from the bottom. Never cut 1 or 2.

1. The production rule: production stays as it is unless gate T passes.
2. **R87 alone is always shippable.** The climb's sums in the one form ("0.20 × 2 × 1.2 = 0.5"), on today's eleven presses, is a complete result if nothing else is ready.
3. Press 4, `grow` (R84).
4. Press 5, `one-tree` rebuilt (R85, R88).
5. The three reasons (C90).
6. The pack's film.

If `grow` is not ready at the freeze or P1 to P3 failed, the chapter ships with eleven presses: the new `one-tree` as press 4 if it passes its reads alone (it then opens by drawing the tree, with the tag "Grown from {60,480} past time slots" if P1 held), else the live press 4 with item 2. If `one-tree` is not ready, `grow` does not ship without it. The live gauges never ship beside a new screen.

## Hand-back (at the hard stop)

Tell the founder in a few plain lines: whether it is live or where it is; how many presses and how many seconds, what going back to 165 s would cost, and the length without press 3; what each reader answered to his questions, in the reader's words; the three sentences a reader wrote for each screen; and the **[D]** calls he may want to overrule, in this order: two presses and the seconds they add (C85, C93), the count 199 shown (C88), the other four questions unwritten (C87), the ordinary Monday yardstick (C89), the priority at one decimal on the climb (C91), "garbage reports" (C92). And that the README and the deck still describe round 1.

The pack, `~/Desktop/indore-saathi-loop-5/` (and `out/loop-5/pack/`): `REPORT.md`; the end frames of presses 4, 5 and 6 at 1920x1080; `before-after/` with production's old press 4 beside the new two; `LINKS.txt`; a film of presses 4 to 6.

Then the paperwork, docs only: `docs/loop5/LOG.md` with a summary on top; DECISIONS from 302, each marked as here; NOW.md; CLAUDE.md's lanes (B17's rows) and its line on chapter 6; gate T folded into DEMO.md above gate Q.

## Appendix A: the words

Everything here is **[D]**. A number in braces is never typed: it is read from `grown` or is a `{{KEY}}` that `figs.py` writes (FIGS chooses, as in round 4).

**Press 4, `grow`.** Step name: "A tree is grown". Line: "Grown from history. Nobody writes the questions." Bar: "Simulated history"; "{rows} past time slots"; the legend "{places} places × {slots} slots a day × {days} days". Card tag: "The computer's first question". Card: the first node's `q_kind`. Branches: "No", "Yes". Groups: "Quiet", "Busy", "{n} slots", "{mean} reports each". Beside the tree: "Again, inside each group". Under it: "{mean} quietest group"; "busiest: festival days {mean}" (or "busiest group {mean}").

**Press 5, `one-tree`.** Step name: "Tonight goes down it". Line: "Tonight's report goes down the same questions." Strip: "Tonight", "Bins · BCC Food Court" (as live). Tag: "Tree 1 of {trees}". Answer chip: "Tonight: {x} → No". Ends of the group row: "quiet", "busy". The legend: "{questions} questions → {n} past slots like tonight". Heading: "{more} more trees correct it" (C88's fallback: "Many more trees correct it"). Line ends: "tree 1", "tree {trees}". Answer: "{expected}", "garbage reports expected here tonight". Panel: "Expected here"; "An ordinary Monday here {plain}"; "Tonight {expected}"; "about {times}×".

**The three reasons.** "Learned from history"; "Every answer can be traced"; "Milliseconds. No paid AI call."

**Press 6, `climb`.** As live, in the one form: "0.20 … × 2 … × 1.2 … = 0.5 …", before "0.18 × 2 × 1.0 = 0.4".

## Appendix B: the figures, as the files hold them today

From `docs/briefs/B17/tree_read.py` and `whatif_read.mjs`, run on main `507ef6f`, every parity line passing. The FIGS lane must reach the same figures from the files; if one differs, the files win and the log says why.

- **The history:** 180 days × 56 places × 6 time slots = 60,480 rows for Sanitation; 5,385 reports in them (0.0890 a row; 4.2% of rows have one). The simulator rebuilds 20,155 reports, `MODEL_REPORTS_N`. The six slots of a day are not equal (00 to 06, 06 to 10, 10 to 14, 14 to 18, 18 to 21, 21 to 24): say "time slots", never "3-hour slots".
- **Tree 0 of `demand:sanitation`:** 14 questions, 15 groups. The first question, `c7 > 9.5` ("more than 9 reports here at this time of day, last 7 days"): No, 59,821 rows at 0.0590 reports a row; Yes, 659 rows at 2.8164.
- **The fifteen groups, quiet to busy** (node: rows, reports a row): 5: 40,886, 0.0236 · 6: 8,273, 0.0571 · 8: 5,132, 0.0719 · 9: 2,251, 0.1248 · 11: 629, 0.1399 · 12: 1,172, 0.3157 · 15: 300, 0.2200 · 16: 130, 0.5769 · 19: 155, 0.4000 · 20: 503, 0.7018 · 21: 390, 1.1026 · 23: 470, 1.8553 · 26: 26, 0.5385 · 27: 103, 3.8058 · 28: 60, 9.6333. Group 28's path: more than 9 here in 7 days, yes; more than 23, yes; a festival day, yes.
- **Tonight's row after the report:** `c1` 1, `c7` 1, `c14` 3, `c28` 4, `c7_place` 2, `neigh_c7` 3, `hour` 18, `dow` 0, `event` 1, `crowd` 2, `backlog` 1, `verified_28d` 0.40, the rest 0.
- **Its path down tree 0:** question 0 (`c7` 1, more than 9? no) → 1 (`c28` 4, more than 10? no) → 2 (`c7_place` 2, more than 10? no) → 3 (`c28` 4, more than 2? yes) → 7 (`c7_place` 2, more than 4? no) → group 8: 5,132 rows.
- **As the trees add up** (after the report): 1 tree 0.0886; 25 trees 0.0913; 50 trees 0.1043; 100 trees 0.1291; 150 trees 0.1643; 199 trees 0.2025. The line is not smooth: 52 of the steps go down.
- **The same evening, three ways:** no event on the calendar and no report, 0.0658; the summit on the calendar, no report, 0.1805; the summit and the bins report, 0.2025. 0.2025 ÷ 0.0658 = 3.08.
- **The priority:** 0.3610 before the report (rank 69), 0.4861 after (rank 45). As the screen writes them: 0.4 and 0.5.
- **The model:** 199 trees, 2,786 questions in all, 15 groups a tree. All 2,688 rows of an evening are answered in about 11 ms on the thinking partner's machine; the screen says "Milliseconds" and shows no figure.
- **Lengths today** (`docs/verify/loop4-gateQ-live-1440x900.json`): 1.1 7.5 s, 1.2 9.2 s, 2.1 11.2 s, 3.1 history 18.0 s, 4.1 one-tree 22.8 s, 4.2 climb 12.2 s, 5.1 25.7 s, 5.2 15.4 s, 6.1 18.3 s, 6.2 16.8 s, 6.3 6.8 s: 163.9 s.

## Appendix C: what he can say, and three answers [D]

**Press 4.** "Nobody writes rules for this model. It takes six months of the city's history, sixty thousand time slots, and finds for itself the question that best separates the quiet ones from the busy ones. Then it asks again inside each group, until history is sorted from the quietest spots to festival days at the busiest."

**Press 5.** "Tonight's report goes down the same questions and lands among five thousand past slots like tonight. One tree is rough, so 198 more correct it, and together they expect 0.2 garbage reports here tonight: about three times an ordinary Monday. Learned from history, every answer traceable, and it runs in milliseconds with no paid AI call."

**If asked "why 199 trees?"** The training kept adding trees while they still improved the forecast on two weeks of days it had not seen, and stopped when 30 more did not help (`model/train.py`, `fit_demand`: early stopping on the last 14 days, then one fit on all 180).

**If asked "why trees, and not a neural network or a language model?"** For tables of counts, calendar and weather, boosted trees are the standard tool. In the M5 forecasting competition (Walmart's sales, 5,507 teams, 2020) the first, second, fourth and fifth places were built on LightGBM, the library used here (Makridakis, Spiliotis and Assimakopoulos, International Journal of Forecasting 38(4), 2022; checked on the web 11 Dec 2026). The language model reads what a citizen says; the forecast is arithmetic.

**If asked "is 0.2 not almost nothing?"** It is one report expected about every five such evenings, at one spot, for one department, in one evening slot. The number's job is to rank 2,352 such rows so the crews go to the top of the list first.

## Appendix D: the two cue sheets, laid by the rule

`node docs/briefs/B17/cues.mjs` prints these and checks them with the repo's own `paceOf` (no problem on either). A start for the lanes' own sheets, not a spec: a word changed in `loop.json` moves everything after it.

**Press 4, `grow`: 23.0 s**

| From | To | What lands |
| --- | --- | --- |
| 0.0 | 0.9 | the bar draws; its three labels land as one (14 words) |
| 5.4 | 6.0 | the question card drops; its tag and the question land as one (18 words) |
| 11.4 | 12.3 | the bar parts and its two pieces travel into the two panels |
| 12.3 | 12.6 | No, and the quiet panel's three labels (7 words) |
| 15.3 | 15.6 | Yes, and the busy panel's three labels; the sliver lights (7 words) |
| 17.4 | 18.6 | the rest of the tree grows to the fifteen groups |
| 18.6 | 18.9 | "Again, inside each group" (4 words) |
| 20.7 | 21.0 | the two ends of the range and reason 1 (10 words), then 2 s of rest |

**Press 5, `one-tree`: 24.7 s**

| From | To | What lands |
| --- | --- | --- |
| 0.0 | 0.9 | press 4's tree grows to fill the left two thirds; the bar and panels leave |
| 0.9 | 1.2 | the strip with its slip, and "Tree 1 of 199" (9 words) |
| 3.9 | 4.8 | tonight's count travels from the slip to the card |
| 4.8 | 5.0 | "Tonight: 1 → No"; the No branch lights (3 words) |
| 5.0 | 7.4 | the light runs down four more questions to one group |
| 7.4 | 7.7 | "5 questions → 5,132 past slots like tonight" and reason 2 (12 words) |
| 11.9 | 12.2 | "198 more trees correct it" (5 words) |
| 13.4 | 14.6 | the stepped line draws from tree 1 to tree 199 |
| 14.6 | 14.9 | 0.20, its label and reason 3 (11 words) |
| 18.3 | 19.1 | the panel: two bars and their labels (9 words) |
| 22.4 | 22.7 | "about 3×", then 2 s of rest |

Both: 47.7 s against 22.8 s for the live press 4, so 24.9 s more: the chapter goes from 163.9 s to about 189 s.
