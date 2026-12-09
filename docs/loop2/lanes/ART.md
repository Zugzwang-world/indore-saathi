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
