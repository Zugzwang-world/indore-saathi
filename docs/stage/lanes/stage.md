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

## For the lead

- TogetherPanel, citizen/together.ts and the Watch notes are no longer imported by StoryPage (StepTrail still is, for chapter 3). `lib/story.ts` keeps the Watch helpers for old saved progress; they can go with TogetherPanel at the freeze.
- `CityPanel`'s `onSayApprove`, `sayBusy` and `canSay` are no longer passed.
