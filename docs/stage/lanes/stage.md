# STAGE lane, B12 round 1

Built from docs/briefs/B12-stage-round-1.md (section "STAGE: the frame every chapter stands in").

## Calls

- **The branch.** The harness isolated this lane in its own worktree (`.claude/worktrees/agent-a56970181ac2f5e38`, branch `worktree-agent-a56970181ac2f5e38`) and refused git in `stage-stage`, and refused moving the `stage-stage` ref. The branch was reset to `stage-stage`'s tip (4b40515) and every commit lands there. The lead merges `worktree-agent-a56970181ac2f5e38` in place of `stage-stage`.
- **byLine.** `byLine(model, effort)` returns nothing unless `{ tech: true }` is passed. The cards keep their `model` and `effort` fields (the layers drawer and /how still read them); only the on-screen line goes.
- **Tag.** `Tag` (components/cards) draws one amber category tag with the agent's own icon; `AgentTags` now draws the same look. A single-category card shows its tag as its title ("Traffic" at the title's size); two categories keep the two tags, primary first.
- **The routed legs** draw amber tags; the agents' own colours leave the cards (`--a` is the accent).
- **R26.** `spot({ id, vars })` fills `{category}`, `{agents}` and `{place}`. A line whose value is missing falls back to the beat's `plain` line (never a wrong word). Chapter 3's beats fire once per pin of his, by hand or by a run; the photo's beat only when that report carried a photo.
- **`mine`.** Filled in StoryPage from his chat's `heard`, `step` (route), `pin`, `params` and `photo` events. A stand-in from `cases.json` goes through the same pipeline with his own user id and is marked `standIn`. `report` is unchanged (the bins, else the first).
- **Chapter 4** stands in the full width (a `wide` chapter: the copy on top, SEES's dashboard below), so SEES can lay the picture and the map out as two thirds and one third.
- **Chapter 4's run** (Do it for me): the bins (chapter 3's line) if he has no report, a stand-in for women's safety and for traffic when he did not report them, then SEES's `runJoin` for each of his reports, one category after another.
- **Chapter 5's run** no longer sends the Watch notes first: his report, then the Sanitation flow as today.
- **Chapter 6's run**: the city acts first (as before), the decision approved, then LEARN's `playFrames`.
- **The presenter menu** is on the mark: Back to the start, Start over, Do it all for me, and the keys written out in words (no arrows in text).
- **The rail's names** are appendix A's; the chapter's heading shows its side by the number ("3 For citizens"); chapter 1 has no side.
- **Chapters 4 and 5 no longer lock**: `locked` is always false; the lock card is gone.

## Stretch calls

- **Stand-ins on sample data.** The fixture turn sends no route or params, so a stand-in carries its case's own agent until a live turn's route and params name them; his own typed reports fall back to `routeOf(kind, guessSignals(summary))` (a dark lane goes to Women safety, a jam to Traffic), as the server routes them. Live, the turn's params win.
- **Stand-ins queue.** "Add example reports" asks for three at once; they go one at a time, each with his own user id and the Rajwada place.
- **`OwnReport.text`** (added, optional): his words, typed or heard; a stand-in's case line. SEES reads it for the report's line.
- **Chapter 4's run** ends on SEES's `showHook()`. When it had to report first, it comes back to chapter 4 after chapter 3's beats.
- **Chapter 5's run** gives the chief's brief about 2.6 s on screen (it sets `arrived` itself) before the Sanitation flow starts.
- **Chapter 6's run** no longer runs chapter 5 first or approves a decision by itself: his report, the forecast, then `playFrames`. The decision's Approve stays his, on frame 1.
- **Stage keys.** StoryPage registers chapter 6's keys on LEARN's `framesNext` and `framesPrev` (loaded with chapter 6). Two presses while the page still scrolls count from where the first one went.
- **The look.** Chapter titles are 56 px at 1440 (clamp 36 to 64), lines 22 px, the side 18 px. Chapter 3's and 5's own CSS (REPORT, CITY) still set their titles smaller.
- **The phone's chapter 5 button** reads "Open the chief's chat".

## The lead's fix list (14:16)

- **Stage sizes.** In story.css, over citizen.css and city.css (higher specificity, so the chapters' own files are untouched): titles `clamp(36px, 3.9vw, 64px)` (56 px at 1440), lines `clamp(18px, 1.53vw, 25px)` (22 px), the side 18 px, the chapters' own buttons 18 px. Phones keep 32 px titles and 17 px lines.
- **Chapter 5 fits 1440x900** (measured: the section is 900 high, the copy ends at 872): the copy's spacing is tightened, no words cut. At 1280x720 the copy column (title, line, tree, steps) is about 980 px and does not fit; it did not before either. CITY can fold the steps or shrink the tree under `max-height: 760px`.
- **Chapter 3** gets a wider copy column (`minmax(340px, 0.78fr)`) for the larger title; its steps (REPORT) still run below the fold at 1440x900.
- **"Understood: garbage"** is gone: the understood card names the categories the kind and signals route to (`routeOf`, the server's rows), and the beats read the report's params first, else its routed agents. Cards saved before this change keep their old title until the room is started over.
- **"Sent to Sanitation" after a roads report** was an older build: a typed pothole report on fixtures now captions "Understood: Roads", "Placed where you said: Rajwada", "Sent to Roads, the team that can fix it", and skips the photo beat.
- **Do it all for me** ends on the closing by scrolling to it, with no caption over its own words (the old `c6-close` beat duplicated them).

## For the lead

- TogetherPanel, citizen/together.ts and the Watch notes are no longer imported by StoryPage (StepTrail still is, for chapter 3). `lib/story.ts` keeps the Watch helpers for old saved progress; they can go with TogetherPanel at the freeze.
- `CityPanel`'s `onSayApprove`, `sayBusy` and `canSay` are no longer passed.
- **The smoke.** The full smoke (`node scripts/gate/smoke.mjs http://localhost:5197`, `vite preview` of the build, 14:23) passes every route at both sizes except one line on `/`: "honest label missing: synthetic". Both things that carried it left on purpose: the landing's narration and "Tap for sound" (LAND, R24) and chapter 4's Watch notes, "synthetic voices, three simulated neighbours" (TogetherPanel, R22 and R29). The smoke's `/` labels should drop `/synthetic/i` (the guide phone's "Synthetic voice" shows only once chapter 2's phone is open).
- **Vite dev in a lane worktree** fails the smoke on three's draco files (a 403 under the symlinked `node_modules`); `vite preview` of the build passes.
