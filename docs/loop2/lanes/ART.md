# Lane ART (B14): the look's keeper

Brief: `docs/briefs/B14-loop-round-2.md` ("The look, and the bar", "ART: the look's keeper"). The bible: `docs/loop2/ART.md`. Owns `web/src/components/story/loop/art/`, `docs/loop2/ART.md`, `web/public/loop/`. Branch: the harness's worktree branch `worktree-agent-a74d4ea9fed41dcb6`. Port 5404. Frames: `$OUT2/art/`.

## Done

- `loop/art/tokens.ts` (re-exported by `loop/art/index.ts`): OKLab maths (`mixLab`, `shade`, `alpha`, `lab`, `unlab`); eight times of day (`TIME`: arrival, dusk, night, machine, late, firstLight, gold, sunrise; `skyBetween`, `timeBetween`, `stopAt`, `inLight`, `SET_TIME`); light (`LAMP`, `PHONE`, `RED`, `MODEL`, `BEAD`, `LIGHT`); materials (`FOLIAGE`, `SKIN` x5, `FACE`, `CLOTH` x12, `PRINT`, `STONE`, `IRON`, `BRASS`, `STEEL`, `WOOD`, `CLAY`, `CANE`, `GLASS`, `ROAD`, `HALL`); the vessels (`VESSEL`, `ARCH`); agents (`AGENT`, `CHIEF`, `spark`, `REPORT_LIGHT`, `uniform`); people (`SHOT_H`, `HEAD`, `FACE_LOD`); `LABEL`, `GRAIN`, `EDGE`.
- `loop/art/parts.tsx`: `Label` (+ dev warnings), `labelCss`, `Grain`, `grainCss`, `Sky`, `Haze`, `Edge`, `RimShape`, `RimFilter`, `Bead`.
- `loop/art/face.tsx`: `RefFace` (moods neutral, worry, look, ease; yaw on a sphere; gaze; blink; tone; phone light; time; key side).
- `loop/art/script-data.ts` (`COLOUR_SCRIPT`, 16 screens) and `loop/art/script.tsx` (default `ColourScript`, `ScreenFrame`).
- `web/public/loop/grain.png` (256 px tile).
- `loop/art/dev/`: the art page (port 5404) and `capture.mjs`.
- `docs/loop2/ART.md` with pictures in `$OUT2/art/`.

## Open

- Look at each hand-back beside the colour script (after T+100), fix drift in the tokens or write one line for the lead.
- ENGINE's `?board` to mount `ColourScript` (ENGINE's file, not mine).

## Calls

- Sixteen screens, not fifteen: the arrival, the fourteen steps and the closing page are sixteen (fifteen presses). `COLOUR_SCRIPT` has sixteen entries.
- Lab blending is OKLab (Ottosson's matrices): a Lab space, as the brief asks, cheaper and more even than CIE Lab.
- The tokens live in `art/tokens.ts`; `art/index.ts` re-exports tokens, parts and the script's data, so a lane imports from `../../art` (no circular import).
- Eight times of day, not six: `arrival` (the site's ground with a dusk glow) and `gold` (beat 6 step 3 only) split out so the first frame meets the page and gold is held back. SETS' `'dawn'` maps to `gold` (`SET_TIME`).
- The phone's light is warm (`PHONE.screen #FFE7B8`), not d1's cool white: amber is the citizen's light.
- Crews' uniforms (23:53): CAST-T's drawing kept and written into the tokens: workwear in one deep indigo, a hi-vis vest in the agent's colour with two cream bands, a cap in the agent's colour a little deeper (`uniform(agent).vest/reflect/cloth/cap`). My first take (the agent's colour dyed deep) is gone.
- Sanitation's amber and Traffic's violet overlap the citizen's light and the models (agents.json, read only): kept; shape tells them apart (spark with icon against lantern).
- Head is 0.31 of the height at every shot size (one rig for every s): CAST-P's and CAST-T's people as drawn (23:53; my first take was 0.27).
- The grain is a PNG tile in `web/public/loop/` (a still plate that earns its place: one image instead of a full-frame turbulence filter re-rasterised each frame).
- Label minimum 30 units (the lead's change from 28).
- The closing page's sky starts at the site's ground at its top, so it closes with no flash; the arrival likewise. Every other frame gets a light edge vignette.
- The forecast is the models' light (violet-white pools, `LIGHT.glow.forecast`); amber only where a report changed it (the brief: "amber is the citizen's light and what a report changed"; STUDY move 3). S1's beat 5 already draws it so; my first colour script had amber pools and is corrected (23:56).
- `ColourScript` fits its box: `cols` to a row, tiles shrink (ENGINE's board is 1440 wide and clipped two columns of fixed 220 px tiles).

## Drift, round 0 (23:56, from ENGINE's ?board with every lane's merged work and SETS's, CAST-T's and CAST-P's sheets)

For the lead to pass on, worst first:

1. **CAST-T and CAST-P: no ink outlines** (the pick is d1's rendering). The dark stroke round every limb, body and head goes (CAST-T's sheet p2, the rig's `PAL.ink` limb strokes); shapes separate by value and a rim on the key's side only (`RimFilter`, one a figure, `TIME[t].rim`, `LIGHT.rim` width by shot). CAST-P's at-ease woman and the man carry a light line all round: one side only.
2. **SETS and S4: beat 6 step 3 is `gold`** (sun low left, warm horizon, gold rims, `TIME.gold`); today it is a flat lilac wash with no source. SETS takes its skies from `<Sky stops={TIME[SET_TIME[time]].sky} />` and `<Haze time />`, so dusk, night and dawn match the colour script.
3. **Labels in one style:** `<Label>` from `loop/art` (Nunito 800, cream or amber, at least 30 units, a soft two-stroke halo, a leader to its thing). S4's beat 6 labels have a hard dark outline round every letter; S2's bucket names and S1's card words look under 30 units at 1440.
4. **LOOP: the closing page needs its sunrise** (`TIME.sunrise` low on the page; its top is the site's ground) and `<Edge k={1} />`; the arrival opens on `TIME.arrival` with `<Edge k={1} />`, so neither flashes against the page.
5. **The phone's light is warm** (`PHONE.screen`, `PHONE.onFace`), not CAST-P's pale violet cone.
6. **CAST-T's `PAL`** (`cast/things/base.ts`) reads from `loop/art` (SKIN, CLOTH, IRON, WOOD, FACE, `uniform(agent)`): one import, so ART retunes every piece in one place.
7. **Grain once:** ENGINE lays `grainCss` once over the stage's scene box (my suggestion), or every scene ends with `<Grain />`: one of the two, not both.

Kept as drawn and written into the tokens instead: CAST's head at 0.31 of the height; CAST-T's crews in workwear with a hi-vis vest in the agent's colour; S1's violet-white forecast.

## Hand-back, T+100 (23:57)

Landed (branch `worktree-agent-a74d4ea9fed41dcb6`): the tokens, the helpers, the reference face, the colour script (data and strip), the grain tile, the art page and its capture, `docs/loop2/ART.md`. Frames at 1920 wide in `$OUT2/art/`: `script.png`, `script-large.png`, `palette.png`, `light.png`, `faces.png`, `labels.png`, and `board/board-1440.png` (ENGINE's board with the strip over every screen as merged at 23:56). Nothing hidden. No perf line: the art page is a reference, not a step; the tokens cost nothing at run time, and the grain is one tiled image.
