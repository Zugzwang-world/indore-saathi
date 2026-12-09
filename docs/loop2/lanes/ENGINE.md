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

## The "then" list

- Done: the hand-off between beats: the last beat's end frame fades over the next beat's first 300 ms inside the scene box (under the band), a picture of `t`; when beat n names `handOut` and beat n+1 `handIn`, the frame also moves and scales so the one lands on the other. Only when he steps forward from a beat's last step (not on a jump or a step back).
- Done (lead's list, 23:38): the thumbnail carries its light: `ringStop()` gives the Ring a fractional `at` on beat n's first step (n = 2 to 5) when he came from beat n-1: n-1 to n over 600 ms, starting 120 ms in (STUDY.md move 13). Beat 1 takes stop 1 with the shrink; beat 6 and the closing page are 6 (the whole loop). Shows once LOOP's Ring (which accepts fractional `at`) is merged.
- Checked: the phone's list at 390x844 (six beats' last frames with title and line, then the closing page; no sideways scroll; "simulated" as text).
- Checked: reduced motion on the site (each press shows the next step's end frame, life 0).
- Checked: 1920x1080, 1440x900 and 1280x720 on the site with ?mock=1: no sideways scroll, no text under 18 px in chapter 6, "simulated" present, no page errors.
- Checked: `node scripts/gate/smoke.mjs http://localhost:5442/ --only /` on a local build (vite preview): PASS at 1440x900 and 390x844. (Under plain `vite` dev the 3D's draco files are refused by fs.allow through the node_modules link: dev only.)

## For other lanes

- **LOOP:** the Ring fills its box (any size); give the root `data-loop-ring` in Arrival and Future so ENGINE can find your ring, land the move on it, and hide it while the floating ring moves. The closing page with no ring of its own shows none from ENGINE (no loop over its words).
- **Scenes:** draw in safe-area units; the view covers the whole stage (behind the band and under the rail) so paint the backdrop over `view.x, view.y, view.w, view.h`. `life` is only for motion that says nothing new.
- **At 1280x720 one safe-area unit is about 0.64 px** (the safe area sits under the band and over the label): a word of 18 px needs about 29 units. At 1440x900 one unit is about 0.81 px (22 units); at 1920x1080 about 0.98 px.

## Calls (one line each)

- `Step.ring.at` is ms from the step's start, not the beat's (robust when steps are retimed).
- The Ring's k is a picture of `t` inside a beat (a step whose target differs from the screen before moves k over its first 900 ms, or `ring.at`/`ring.dur`); on the arrival and the closing page it eases on the life clock from where it was.
- The large ring on the arrival and the closing page is LOOP's own (measured in the DOM); the floating ring hides once k lands, and theirs hides while k moves: never two loops.
- The safe area excludes the band and the foot label, and the rail: the action never sits under them. The scene still paints the whole box.
- Capture: `__seek(ms, life = ms, step?)`; every capture call renders synchronously (flushSync).
- `perf` is KIT's measure (loop/kit/dev/perf.mjs): in each animation frame the tick renders the step; `work` runs from the frame's start to the task after its paint. It reports work median, p95 and worst, and the gaps between frames, per step at 1920x1080; inside the budget when work's median is at most 12 ms and its worst at most 33 ms. perf launches Chromium without `--disable-partial-raster` (as a visitor has it); every other command films with it.
- `window.__loop.go(at, step?, play?)` is a wrapper with three declared parameters (`go.length` is 3, which FIGS's check reads); a boolean second argument is round 1's `play`.
- The light slides from 120 ms to 720 ms of the beat's first step: the lead's "first 600 ms" plus move 13's 120 ms answer.
- The capture's default out is `$OUT2/<lane>` (or `out/loop-2/<lane>`), the lane from `--lane`, `.kit/lane.json`, else "lead"; default URL `http://localhost:5401/` (`--port` for another lane's page).
- "Do it for me" on the arrival is restyled quiet in loop.css (StoryPage's `doBtn` is unchanged).
- `Step.ring.year` is ms from the step's start, like `ring.at`. `yearsOf(snap)` counts 1, plus each step with `year` passed (its own step from that time; any earlier step in full), 3 on the closing page: a picture of t, so stepping back un-lights. Beat 6 step 1 takes `year: M.figure` (4800, from S4's time.ts, not typed twice); the stub's beat 6 takes 4800 too.
- `?script` and the strip above `?board` find ART's `loop/art/script.tsx` by glob (named `ColourScript`, else its default), so the page builds before ART lands and picks it up after a merge with no edit.
- `sitting` reuses the frames' and ghost's code per step (one browser; one probe per beat); the files are named as `frames` and `ghost` name them, the no-words sheet `-sheet-nowords.png`.

## Hand-back notes

- Floor and most of the "then" list, 9 Dec, 23:31 IST. Films under `$OUT2/engine/`: `b1-1280.mp4` (beat 1's two stub steps, each held 2 s), `loop-1280.mp4` (the chapter, arrival to closing page, 1 s holds), `b1s1-1280-sheet.png`, `b1s2-1280-sheet.png`, `b1s1-1280-ghost.png`, `chapter-1440-sheet.png` (every screen's end frame), `board-1440.png`, `b1s1-1440-end.png`, `b1s2-1440-end.png`, `handoff-1to2-*.png`, `site-*.png` (the real story page at three sizes, reduced motion, the phone).
- Perf (stub beat 1, 1920x1080, JS plus layout): 1.1 median 0.2 ms, worst 1.8 ms; 1.2 median 0.3 ms, worst 2.2 ms.
- Lead's list, 9 Dec, 23:40 IST. (1) Every capture command but perf launches with `--disable-partial-raster`; `frames --beat 1 --step 1` filmed twice gives byte-equal sheets (sha256 811c2f29...). (2) perf: 1.1 work median 3.4 ms, p95 4.7, worst 5.9; 1.2 median 2.0, worst 3.1; gaps 16.7, none over 33 ms. (3) The light between stops (above). (4) With SAFE_W 1600, on the dev page at 1920x1080, 1440x900 and 1280x720, all 14 stub steps: band 140, 129 and 103 px (H/7 is 154, 129, 103), the safe area clear of the band and the label, no HTML word under 18 px, no title, line or label cut. One safe unit is 0.995, 0.81 and 0.64 px. Pictures: `size-*-b6s1-end.png`, `size-*-b4s3-end.png`. (5) FIGS's `check.mjs http://localhost:5401/` runs whole on the dev page: every screen's numbers from the files, ended on screen 7.
- Lead's list 2, 9 Dec, 23:52 IST. (1) Year timing: on the dev page, 5.2 end 1; 6.1 at 4.7 s 1, at 4.8 s 2; 6.2 2; back to 6.1 end 2; back to 5.2 end 1; closing 3; back from it to 6.3 end 2. (2) `?script` route and the strip over `?board`, waiting for ART (the page says "not yet" until `loop/art/script.tsx` is merged). (3) `node scripts/loop/capture.mjs sitting --steps 1.1,6.2 --out $OUT2/engine/sitting`: six files, about 10 s a step, no page errors.
