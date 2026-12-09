# KIT lane (B14): what makes chapter 6 move like a film

Built from `docs/briefs/B14-loop-round-2.md` ("Motion", "The frame budget", "The contracts", "KIT"). Owns `web/src/components/story/loop/kit/`, `loop/engine/kit.ts`, `loop/engine/motion.ts`. Branch: the harness's `worktree-agent-ab734381b49cd1778`. Port 5402. Frames and numbers under `$OUT2/kit/`.

## Done

- **Floor (23:20 IST):** `engine/kit.ts` has `SAFE_W = 1600`, `SAFE_H = 900`, `GROUND = 760`, every old export kept. `loop/kit/index.ts` exports every signature in the brief's `loop/kit/` block, and `loop/kit/timeline.ts` exports `useTimeline`. The floor commit is the first commit on this branch whose subject starts "B14 KIT floor".

## Open

- The proof of the timeline bridge (20 times in order and shuffled, byte-equal PNGs).
- The light layer's frame budget at 1920x1080 on a busy scene.
- `loop/kit/demo.tsx` (`KitDemo`) and `loop/kit/README.md`.

## Calls

- `pose`'s eases are named (`EaseName`: linear, in, out, inOut, smooth, site, snap, soft, back, outIn); the brief names the type but not its members.
- A `Shot` is a key: the camera is at shot i at its `at` and eases to shot i+1 by that shot's `at`, on that shot's `ease`. To hold, give a shot twice. Zoom eases in log space.
- `Layer` depth: 0 at the lens follows the camera 1.7 times, 0.5 (the action) 1 time, 1 (the horizon) 0.08 times. Things in a Camera but not in a Layer move as depth 0.5.
- `Layer still` is a `React.memo` whose comparison walks the children's types and props by value (plain objects and arrays too, functions ignored), so `<Layer still><BccSet view={view} time="dusk" /></Layer>` is drawn once even though the scene makes new elements each frame.
- `Count` counts only the first number in `to`; the digits it has not reached are invisible zeros, so the width never changes. It finishes counting at k = 0.82 and then settles its size (4.5 %), never its place.
- Extra, optional props beyond the brief's signatures (additive only): `Count` takes `anchor`, `fill`, `weight`, `font`. Extra exports: `impact`, `track`, `rush`, `hash`, `eased`, `phase`, `REST`, `lensAt`, `follow`, `sameTree`, `useLens`, `countText`.
