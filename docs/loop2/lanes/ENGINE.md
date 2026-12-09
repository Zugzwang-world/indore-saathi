# B14 ENGINE: the stage, the steps, the capture

Lane file (docs/loop2/LANES.md). Built from docs/briefs/B14-loop-round-2.md ("The page", "Stepping", "The living hold", "Sizes", "The contracts", "ENGINE"). Branch: the harness's `worktree-agent-adbd4cb5f14901541`. Dev page port 5401.

## Owns

`loop/engine/` except `kit.ts` and `motion.ts`; `loop/LoopPanel.tsx`, `loop/loop.css`, `loop/Posters.tsx`, `loop/scenes/index.ts`, `loop/scenes/stub.tsx`, `loop/dev/`, `scripts/loop/capture.mjs`, `web/src/components/story/LearnPanel.tsx`, chapter 6's lines in `web/src/pages/StoryPage.tsx` and `story.css`.

## Done (the floor)

1. `engine/types.ts`: `SceneArgs { t, life, step, view, fig, say, summit, uid }`, `Step { id, end, keys, figureAt?, ring? }`, `Anchor`, `SceneModule { steps, Scene, handIn?, handOut? }`, and `RING_STAGE = { x, y, r }` (safe-area units; `r` is half the side of the square box the Ring fills).
2. `engine/store.ts`: `LoopSnap { at, step, state, t, far, again }`; `loopNext`, `loopPrev`, `loopGo(at, step?, play?)`, `playLoop`, `stopLoop`, `resetLoop`, `loopSeek`; each step at its `rate`, holding at its `end` unless loop.json says `"hold": false`. Reads `words.beats[n].steps[k]` defensively (rate 1, hold true, line '' until FIGS lands them; a beat with no steps shows its own line on step 1).
3. The `life` clock (`useLife`, `holdLife`, `lifeVisible`): runs while the chapter is mounted and in view; 0 under reduced motion; in capture only `__tick` and `__seek` move it.
4. The layout (R53) in `LoopPanel.tsx` and `loop.css`: the band (thumbnail, title, step line, a mark per step, the hairline), the scene box over the whole stage and back under the rail to the window's left edge, clipping; the safe area placed in the clear part (right of the rail, under the band, over the foot) by `stageView`; MODEL_LABEL as one line of HTML at the foot (19 px); "Start" bright, "Do it for me" quiet on the arrival. One floating Ring for the chapter, its box interpolated by k between the band's thumbnail and the large place (the arrival's own ring, measured; `RING_STAGE` in a beat; the closing page's own ring, measured).
5. The registry: `import.meta.glob('./b*/index.tsx', { eager: true })`; a missing beat is a stub with its steps (natural lengths; ids from loop.json when present, else ENGINE's slugs); beat 6 step 1 carries `ring: { large: true, at: 1500, dur: 1200 }`. `LANDED[n-1]` says whether beat n is its lane's.
6. The dev page: `?beat=N&step=K`, `?board`, `?cast`, `?sets`, `?ring`, `?kit`, `?trial`, `?chapter`, `&still`, `&bare`, `&capture`, `&nowords`. README updated with the ports.
7. The capture: `frames` (by step, 12 or `--dense` 36; `--arrival`; `--chapter`), `ghost` (every 100 ms, lighten or average), `still` (a step's end, the arrival, the closing page, or all 16 screens), `perf` (median and worst frame's work per step), `mp4` (a step, a beat, the chapter; holds rendered live on the life clock, `--copyhold` to copy), `board`, `pair` (seeded sides, mapping JSON), `--nowords`, `--out`, `--port`, `--lane`.
8. Deleted, as the lead said: round 1's `scenes/b*.tsx`, `map.tsx`, `engine/ride.tsx`, `Dial.tsx`, `future-dev.*`.

## Open (the "then" list, in order)

- The hand-offs between beats (handOut meets handIn; the thumbnail carries its light; else a 300 ms cross-fade under the band).
- The phone's list under 700 px (done in shape: `Posters.tsx` shows each beat's last frame, its title and last step's line, then the closing page still; to check at 390x844).
- Reduced motion (end frames only, by the same keys: in the store; to check).
- 1920x1080, 1440x900 and 1280x720 whole, no word under 18 px.
- The smoke still finds "simulated" on chapter 6.

## For other lanes

- **LOOP:** the Ring fills its box (any size); give the root `data-loop-ring` in Arrival and Future so ENGINE can find your ring, land the move on it, and hide it while the floating ring moves. The closing page with no ring of its own shows none from ENGINE (no loop over its words).
- **Scenes:** draw in safe-area units; the view covers the whole stage (behind the band and under the rail) so paint the backdrop over `view.x, view.y, view.w, view.h`. `life` is only for motion that says nothing new.
- **At 1280x720 one safe-area unit is about 0.64 px** (the safe area sits under the band and over the label): a word of 18 px needs about 29 units. At 1440x900 one unit is about 0.81 px (22 units); at 1920x1080 about 0.98 px.

## Calls (one line each)

- `Step.ring.at` is ms from the step's start, not the beat's (robust when steps are retimed).
- The Ring's k is a picture of `t` inside a beat (a step whose target differs from the screen before moves k over its first 900 ms, or `ring.at`/`ring.dur`); on the arrival and the closing page it eases on the life clock from where it was.
- The large ring on the arrival and the closing page is LOOP's own (measured in the DOM); the floating ring hides once k lands, and theirs hides while k moves: never two loops.
- The safe area excludes the band and the foot label, and the rail: the action never sits under them. The scene still paints the whole box.
- Capture: `__seek(ms, life = ms, step?)`; every capture call renders synchronously (flushSync) so `perf` times a frame's work as JS plus layout (paint is not counted: a guide, as the brief says).
- `perf` reports the median and worst of that work at 1920x1080 per step, with the 12 ms and 33 ms budget.
- The capture's default out is `$OUT2/<lane>` (or `out/loop-2/<lane>`), the lane from `--lane`, `.kit/lane.json`, else "lead"; default URL `http://localhost:5401/` (`--port` for another lane's page).
- "Do it for me" on the arrival is restyled quiet in loop.css (StoryPage's `doBtn` is unchanged).

## Hand-back notes

- Floor, 9 Dec, about 23:30 IST: see the report in the session; films under `$OUT2/engine/`.
