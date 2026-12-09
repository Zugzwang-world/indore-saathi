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

## Drift at 00:35

From `$OUT2/art/strip/chapter-strip-640.png` (every screen's end frame at 1280x720 under the colour script, loop2 at 3136dd2) and `$OUT2/cast-p/cast-all-1920.png`. At most five a lane, worst first. The chapter is now one world in one light; these are the gaps left.

Fixed in the tokens instead: **gold** is darker with a narrower bright band (`TIME.gold` sky, haze, far and ground): BCC at gold measures **0.29** mean brightness at 1920x1080 (was 0.365; panel 14 is about 0.30), proof `$OUT2/art/bcc-gold-0040-1920.png`. SETS reads it with no change.

**The people (the lead's question 3): CAST-P is right.** `cast-all-1920.png` has no ink outline: a pixel walk across the road woman's skirt edge goes from the ground straight to the cloth, no dark line. The light line on each figure is the warm rim, on one side only. CAST-T's report is out of date (or saw the rim and read it as an outline).

**S1** (beats 1 and 5)
1. 1.1: the three report cards are the brightest whites in the frame, cream paper boxes in front of the lamps; information is light: dim the paper to about 0.85, give each card a soft glow in its agent's colour instead of the drop shadow, and let the woman's phone and the lamps lead.
2. 1.2: the chief does not lead; the four agents' bright bodies do. Put a `CHIEF` mint glow behind the chief (`LIGHT.glow`, the largest in the frame) and step the four agents down one level.
3. 5.1: the calendar's red ring round 14: red is only the mark on a report piece (`RED.mark`); use amber (`LAMP.amber`) for "tonight".
4. 5.1: the map's land is a dense grey texture that competes with the pools; flatten it to `C.map.land` with a few roads, so the violet-white pools and the amber reports read alone.
5. 1.2: the BCC hall cut at the bottom edge reads as a stray bright bar under "Sample reports"; lower it out of frame or dim it to the night.

**S2** (beats 2 and 3)
1. Labels: `b2/props.tsx` `Label` is a hard solid stroke (`#0B0818` at size × 0.16), and S3's beat 3 uses it too; import `Label` from `loop/art` (two soft halo strokes, a leader). One label style in the chapter.
2. 2.1: "0 → 1" under the vessels uses an arrow (the rule: no arrows); show the change as beads arriving, or the words "was 0, now 1".
3. 2.1: the dashed rectangle "From the report" reads as a UI placeholder; make it the lantern's pool of light on the counter where the words land.
4. 3.1: no focal point: six equal small icons in a dark arch. Let one lead (the 56 real places, in amber) and dim the rest to `MUTED`.
5. 3.2: tonight's row should be the brightest thing in the frame (amber, `LAMP.amber`), the other rows a step down; today they read the same.

**S3** (beat 4)
1. 4.1 and 4.2: the trees' leaves and nodes are amber; the models are violet (`MODEL.glow`, `MODEL.core`); amber only for tonight's rows and what a report changed.
2. 4.1: the questions sit in dark boxes with borders and run to ten words; a label is never a box: use `Label` from `loop/art` with a leader to its branch, and shorten ("Ten reports this week?").
3. 4.3: the seventeen lanterns are pink, blue and violet; keep them one violet family (`MODEL`), varied only in brightness, so they read as the models.
4. 4.2: the scene's own title "Each new tree corrects the last" repeats the subtitle above it; drop it, and the mark before "199" reads as an arrow.
5. 4.1 to 4.3: the violet band glowing across the back is brighter than the machine's 15%; dim it so the tree is the light.

**S4** (beat 6)
1. Labels: `b6/props.tsx` `Label` is a hard solid stroke (`#140e26` at size × 0.16); import `Label` from `loop/art`.
2. 6.3: one focal point: five numbers and two sentences compete with the crews in place; keep the crews and BCC's number as the lead, the others smaller and dimmer, at most four words each ("Lights out: 1.9 times").
3. 6.2: the backdrop is the page's flat dark; beat 6 steps 1 and 2 are `firstLight` (the blue hour, `<Sky time="firstLight" />`).
4. 6.3: check it again after SETS takes the darker gold (tokens at 00:40); the labels must still read on the horizon band.
5. 6.2: Day 1's arch frame has a pale lavender stroke round it; make it the dead brass of the arch (`BRASS.shade`) so Day 90's gold is the one lit frame.

**LOOP** (the loop, the arrival, the closing page)
1. The closing page has no sunrise: `TIME.sunrise` low on the page (its top is the site's ground), with `<Edge k={1} />`.
2. 6.1: the memory ring sits on the flat dark; it is `firstLight` (the blue hour) like the rest of beat 6 steps 1 and 2.
3. The arrival: add the dusk glow low on the page (`TIME.arrival`), so the chapter opens in the evening it then lives in.
4. The ring's labels ("Report", "Signals", "History") are near the 30 unit floor at 1280; take them to 34.

**SETS**
1. BCC at gold: done in the tokens (0.29); shoot the gold stills again and check the far city.
2. BCC wide at dawn and gold: the far city is a flat pale lavender slab with speckle lights (the haze lies too thick on it); let `far` show through (`hazeK` lower at gold), so the skyline reads against the band.
3. BCC wide: the black rounded block at the lower left edge (a near post cut by the frame) reads as a hole; move it in, or give it the rim.
4. The machine: the pale vertical band at the right edge in 3.1, 3.2 and 4.x (the window onto the late sky) reads as a seam; dim it or close it with the arcade.

**CAST-P**
1. No ink outlines: confirmed. Keep the rim to the outer silhouette on the key's side; today every part (arm in front of the body, sleeve, leg, foot) gets its own rim line, so at the wide shot the lines stack into stripes.
2. The rim is on the right of every figure on the sheet: make sure each scene passes `light` so the rim faces its lamp (5.2's lamp is on the left).
3. The vendor's torch beam is a pale lavender cone; a torch is a lamp: `LAMP.warm`.

**CAST-T**
1. The people's outlines: resolved (CAST-P's figures have none).
2. The chief token is the darkest figure in 1.2; give it its own `CHIEF` mint light (a glow from its face or lamp), so a scene can make it lead.
3. The agents' speech-bubble cards in 1.2 read as cream boxes; make them small glowing notes in the agent's colour, or let S1 hide them.
4. If the lantern piece takes a colour per model, default it to `MODEL` and vary brightness only (see S3, 3).

## Drift at 01:09: the machine's things are things

The rules are in `docs/loop2/ART.md` ("The machine's things are things"); the plate is `$OUT2/art/things.png`; the parts are in `loop/art/things.tsx` (`Marble`, `Rail`, `Branch` and `limb`, `NightWindow`, `GroundPool`, `PAPER`, `BARK`). `<Bead>` from `loop/art` now draws a marble, so CAST-T's vessels already have them. Read against `out/loop-2/lead/strip0050/chapter-strip-480.png`. Three lines a lane, worst first.

**S2**
1. 2.2 and 3.2: the rows are flat glowing dots on dark tracks with time pills ("19:10", "21:40"): each row a `<Rail>` with `<Marble>`s seated in it and its time on the rail's brass plate; in 3.2 every place's row is a rail on the counter, tonight's lit amber.
2. 3.1: six icons float in a dark arch (pins, badges, dots): each a thing on the counter (a `PAPER` slip of the 56 places, the festival calendar, a jar of rain), or one lit object; no icon on its own.
3. 3.2: the 180 days are a multi-colour bar and each row starts with a pin glyph: make the nights lit windows (`<NightWindow>`) along the far wall, tonight's the brightest, and drop the pins.

**S3**
1. 4.1 to 4.3: the trees are hairlines with glowing nodes: draw them with `<Branch d={limb(...)} />` (trunk and branches with thickness, `BARK`, a violet lit edge), leaves as violet `<Marble>`s; the question's path a lit branch, not a glowing tube.
2. 4.2: the grove is hairline trees over a flat violet glow, and "Still wrong" a glowing ring on black: drawn trees standing on the ground with contact shadows, the error a dark patch on drawn ground that shrinks (or marbles draining from a glass jar).
3. 4.3: each lantern carries an icon on a paper badge over a pale glow pad: a brass and glass lantern with the models' light inside (`BRASS`, `GLASS`, `MODEL`), its question on a `PAPER` tag; no icon in a box.

**S1's map (5.1)**
1. The city is a speckle of tiny grey marks under amber glow blobs: draw the ground (blocks, roads, the river) and let the forecast be `<GroundPool>`s that light the blocks they fall on.
2. The likelihoods are grids of small violet squares (badges): each place's a short `<Rail>` of marbles standing on the map (lit marbles for the nights with a report), or let the pool's size say it alone.
3. The calendar is a flat card on the map: a paper calendar (`PAPER`) standing in the pool's light with its contact shadow; the caption to four words ("Nine evenings in ten").

## Chapter colour, round 4 (02:03 to 02:08)

The note is in `docs/loop2/ART.md` under "Chapter colour, round 4" (per screen: the stage and its value, the key light, the one warm accent, the rim, as token names with values). The mock of the five screens is `$OUT2/art/round4.png`; the strip, filmed again with the new tokens, is `$OUT2/art/strip/chapter-strip-640.png`. Through the tokens alone, 6.1 is now a blue hour (violet pixels 44% to 8%) and 5.1's pools are warm (86% to 71%; its land is S1's own). Beat 4's trees use S3's own violet palette (`b4/TreeArt.tsx` `TP`), so they change only when S3 takes the note. New in `loop/art`: `STAGE`, `MOON`, `litEdge`, `nightStage`, `<NightStage>`; `BARK` warm, `Branch` lit by the lantern, `GroundPool` warm, `TIME.firstLight` blue, the forecast warm (the lead's call; my earlier violet forecast is gone).
