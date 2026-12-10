# Chapter 6: the art bible (B14)

Written by ART on 9 Dec 2026, 23:50 IST, from the pick (`docs/loop2/LOG.md`, 23:38): **direction 1, lamp-light** (its rendering, light, colour, depth and camera), **joined with direction 3's faces and acting and its five vessels.** Every lane draws from this page and from `web/src/components/story/loop/art/`, and from nowhere else. A lane should be able to draw from it in ten minutes.

```ts
import { TIME, inLight, mixLab, CLOTH, SKIN, LAMP, LIGHT, uniform, Label, Sky, Haze, Grain, RimFilter, Bead } from '../../art'
import ColourScript from '../../art/script'      // the strip; ScreenFrame draws one screen
import { RefFace } from '../../art/face'         // the face every person matches
```

The pictures are under `$OUT2/art/` (`OUT2=/Users/hrishikesh/code/indore-saathi/.claude/worktrees/loop2/out/loop-2`): `script.png` and `script-large.png` (the colour script), `palette.png`, `light.png`, `faces.png`, `labels.png`. See them live: from `web/`, `npx vite --config src/components/story/loop/art/dev/vite.config.ts --port 5404`, then `?cols=4&w=440`, `?sheet=palette`, `?sheet=light`, `?sheet=faces`, `?sheet=labels`. Film them again: `node web/src/components/story/loop/art/dev/capture.mjs $OUT2/art`.

## In one breath

One evening in one light, in full colour. A deep layered dusk; haze between the layers; a warm pool under every lamp; a rim of light on the lit side of every figure; a soft shadow where feet meet ground; bloom on every source; a fine grain. Shapes cut clean, each in its own colour, **no outlines**. People with large heads and faces that act. Information is light: a report is a spark in its agent's colour that keeps that colour; signals are beads of light; the history is a wall of lit windows; the trees are trees of light; the models are lanterns; the forecast is light falling on the city. The page round the scene stays the site's (dusk violet `#17112A`, cream, amber, Nunito).

## The palette (`palette.png`)

- **Built from the site's tokens** (`design/look.json`, read only; `engine/kit.ts`'s `C`). Nothing in a scene is a colour that is not in `art/tokens.ts`.
- **Amber** (`LAMP.amber` `#FFB547`) is the citizen's light and what a report changed: a phone's screen, a lit lamp, the moved beads, tonight's rows, what a report changed on the map. **Violet** (`MODEL.glow` `#B89CFF`) is the models: trees of light, lanterns, and **the forecast's light falling on the city** (`MODEL.core` at a pool's heart, `LIGHT.glow.forecast`). **Red** (`RED.mark` `#FF3B4E`) marks a piece of a report before it lifts, and nothing else.
- **Blend in OKLab, never RGB:** `mixLab(a, b, k)`, `shade(c, d)`, `inLight(base, time, k)`, `skyBetween(a, b, k)`. `alpha(c, a)` for rgba().
- **Three tones a material** (`Tone`: `lit`, `base`, `shade`): stone, iron, brass, steel, wood, clay, cane, glass, foliage, the five skins (`SKIN[0]` light to `SKIN[4]` deep; a crowd mixes them, a named person keeps hers), and cloth in the kind colours (`CLOTH.marigold, rose, sky, slate, violet, rani, leaf, red` plus `cotton, indigo, khaki, maroon`). Block print: `PRINT` (amber diamonds on rose).
- **Agents:** `AGENT[id]` is each agent's colour (agents.json). A report is `spark(agent)`; the three reports' lights are `REPORT_LIGHT` (garbage amber, traffic violet, dark road rose). A crew wears `uniform(agent)` (as CAST-T drew it): workwear in one deep indigo (`WORKWEAR`), a hi-vis vest in the agent's own colour (`vest`) with two cream reflective bands (`reflect`), a cap or helmet in the agent's colour a little deeper (`cap`); lit like everything else. The chief is `CHIEF` (mint).
- **Two overlaps, kept on purpose:** Sanitation's colour is amber and Traffic's is the models' violet (agents.json). Shape tells them apart: a report is a spark with its agent's icon; a model is a lantern.

## The colour script (`script.png`, `script-large.png`)

The night passes as the chapter does; the city learns overnight and is ready by morning. Data: `COLOUR_SCRIPT` (one entry a screen: `from` and `time`, the `lead` light and where it sits, `bright`, one line). Sixteen screens: the arrival, the fourteen steps, the closing page (fifteen presses).

| Screens | Sky (`TIME[...]`) | What leads the eye |
| --- | --- | --- |
| The arrival | `arrival`: the site's ground on top, a dusk glow low | the loop's travelling amber light |
| Beat 1 | `dusk` to `night` across step 1, `night` in step 2 | three sparks over three places; then the chief and four lit agents |
| Beats 2, 3, 4 | `machine`: under 15% brightness, lit only by what is in it | the red mark; the beads; tonight's amber rows; one violet tree; the shrinking dark pool; seventeen lanterns |
| Beat 5 | `late`: cold and deep over the city | the forecast's pools of the models' violet-white light (BCC the largest), with amber only where a report changed it; then the relit lamp at BCC |
| Beat 6 | `firstLight` (blue hour) in steps 1 and 2; **`gold` only in step 3** | the loop with its nights; Day 90 lit beside Day 1; the crews in place in the first gold |
| The closing page | `sunrise`: its top is the site's ground | "Indore Saathi" over the sunrise |

**One lead a frame.** Each screen's `lead` names the one light the eye goes to; everything else is dimmer or cooler than it. The jury's note for the machine: one focal point, not five competing vessels.

**First and last frames meet the page with no flash:** the arrival and the closing page draw `<Edge k={1} />` (their border is exactly `#17112A`); every other frame draws `<Edge />` (a light vignette).

## Shape and line

- **No outlines.** A shape is its fill. What separates a figure from what is behind it is its **rim** and its value, never a line round it. Inner detail (folds, seams, a lid) is drawn in the material's `shade` tone, never black.
- Strokes only for things that are lines in life: a lamp's iron arm, a leader, the branches of a tree of light, a mark of the red pen.
- Soft corners (about 4 to 8 units at the middle shot). Every figure and thing must read as a **silhouette at 48 px**.
- Shapes come in three values a layer: far (flat, `TIME[t].far`), middle (the action, full colour in light), near (darker, larger, passing faster).

## People

- **Shot sizes** (`SHOT_H`): **wide** 90 units tall, **middle** 220, **close** 420. A person is the same height in every shot of one size. At 1280x720 one unit is about 0.64 px.
- **Proportions** (`faces.png`, bottom): the head (crown to chin, hair included) is **0.31 of the height** (`HEAD`; about 1 to 3.2, larger than life, at every size, as CAST-P and CAST-T drew them). Shoulders about 0.3 of the height wide; the kurta's hem about 0.36 at the knee; the hip at 0.48 of the height; upper arm and forearm each about 0.18; a hand about 0.07; a foot about 0.11.
- **Faces** (`faces.png`, top; `RefFace` is the model): eyes at the middle of the head, each about a fifth of the head's width, an eye's width apart, **with whites, an iris, a pupil and a catchlight**, and a lid line on top; **brows** 15% of the head above the eyes; a nose as one hooked line; a mouth that curves and opens. The head is a sphere: features slide round it as it turns (`yaw`), they never flip.
  - **Worry:** the inner ends of the brows lift (5 units on a head of 100), the outer drop; the eyes widen 12%; the mouth opens a little. Shoulders rise 4 units.
  - **Looks round:** the eyes go first, the head follows 60 ms later and turns about 35°; the brows lift a little.
  - **At ease:** the outer ends of the brows lift, the lids lower about 14%, the mouth smiles. Shoulders drop.
  - Blinks on `life`, every 3 to 5 s, 120 ms. Mood changes at the start or end of a move, never mid-move.
  - What a face carries by shot (`FACE_LOD`): wide, dark eye ovals with a catchlight, brows, a mouth line; middle, whites and pupils, lids, brows, a nose line, a mouth that opens; close, all of that plus irises, cheeks, ears and a gold stud.
- **Cloth** (a little humour and life in it: it arrives late and overshoots 8 to 12%, then settles in two swings; dupatta 140 to 200 ms late, hair 120, bag 160):
  - **Kurta:** an A-line from the shoulders to the knee with a side split; two or three folds from the waist to the hem in the shade tone at 0.7, one lit fold on the key's side at 0.35; the hem swings against the stride.
  - **Dupatta:** a ribbon of even width over both shoulders, a V on the chest, the tail behind; a block-print band (`PRINT`) at its end.
  - **Saree:** five to seven pleats fanning from the waist, alternate pleats in `base` and `shade`; the pallu over the left shoulder as a ribbon that swings late; a border band along the hem and the pallu's edge, about a tenth of the cloth's width.
- **A hand holding a phone:** the hand is a mitten with a thumb; the thumb on the screen's side, the fingers round the back. At the middle shot the phone is about 12 by 22 units, at close 22 by 42 (`PHONE`). Its screen faces her face and **its light is warm** (`PHONE.screen`, `PHONE.onFace`, the citizen's amber): a radial pool on the lower face from below and in front, and on the hand, both growing with the screen's brightness (`RefFace lit`).
- **Indore, not anywhere:** kurta, saree and dupatta; an auto; a food stall with its scalloped awning; the old city's lanterns on iron posts; caricatures, never a real person; no flag, no religious symbol, no logo.

## Light (`light.png`)

- **The key light is always a thing in the picture:** the hall's glass and the lamps at BCC; one hanging lantern and then the beads in the machine; the forecast's pools (the models' light) over the city; the sun low in the east at dawn (`TIME[t].key`).
- **The rim:** on the side of every figure and thing that faces the key, in `TIME[t].rim`, at 0.85. Width by shot: wide 1.5, middle 2.5, close 4 (`LIGHT.rim`). One shape: `<RimShape d fill rim w light />`. A person of many parts: one `<RimFilter id rim w light />` in the scene's defs and `filter="url(#id)"` on the person's group (one filter a figure, never one a part). `light` is the direction the light comes from, in degrees (0 from the right, 180 from the left, 270 from above).
- **The shadow side:** a figure's colours are `inLight(base, time, 0.35)`; the side away from the key uses the material's `shade`.
- **Glow and bloom** (KIT's `Glow` and `Lights`): `Glow` for pools of light, no filter (`LIGHT.glow`: a lamp's pool is 1.6 times the lamp's height across, squashed to 0.28 on the ground, k 0.55; a lamp's head 0.35 times its height, k 0.7; a phone 60, k 0.6; a spark 18, k 0.9; a bead 14, k 0.5; a lantern 70, k 0.6; the forecast 120, k 0.7). **One `Lights` a scene**, last in the Camera, holding only the sources (a lamp's glass, a phone's screen, sparks, beads, lit windows, lanterns): `mode="add"` in the world, `"screen"` in the machine, blur 12.
- **Contact shadows:** KIT's `Shadow` under every foot, wheel, bin and vessel, `w` = 0.4 times the figure's height; it shrinks and fades as a thing lifts.
- **Haze** between the far layer and the middle: `<Haze time y />` at the horizon.
- **Staging by light:** before the lead moves, the rest dims to 0.6 brightness and 0.7 saturation in 300 ms; it comes back 400 ms after the lead settles (`LIGHT.stage`). A lamp warms to 110% and settles at 100% over 600 ms (KIT's `warmUp`).

## The machine (beats 2 to 4)

One room, deep night, lit only by what is in it: a long wooden counter (`WOOD`), the far wall of windows that become the nights (unlit until beat 3), one hanging lantern. **Five buckets, five everyday vessels** (`VESSEL`), drawn in this light with beads of light as tokens: Recent reports, a woven basket (`CANE`); Time, a brass lota with a clock (`BRASS`); The city's calendar, a wooden box with a tear-off calendar (`WOOD`); Weather, a clay pot with a painted sun (`CLAY`); The city right now, a glass jar with a small skyline (`GLASS`). **What comes from the city** comes through direction 1's **scalloped arch** (`ARCH`, brass, the `late` night city seen through it), never off the card. Beads: `<Bead amber? />` (`BEAD.pale` as it is, `BEAD.amber` moved).

## The machine's things are things (`things.png`, beats 2 to 5)

Beats 2 to 5 are the same world as the street: objects in light, never diagrams on black. The plate shows today's dot beside the drawn thing at the middle shot. All parts in `loop/art` (`things.tsx`).
- **A bead is a marble:** glass or brass, with a body darker at its edge, a core, a highlight towards the light and, at rest, a contact shadow: `<Marble kind="amber|violet|pale|dark|brass" rest />` (`<Bead>` now draws one). Never a flat glowing dot.
- **A row is a rail:** a wooden strip with a socket for each bead, the beads seated in it: `<Rail beads={[...]} plate="19:10" />`. Its time is engraved on a brass plate at the rail's end, never a pill.
- **A tree is a tree:** a trunk and branches with thickness and a lit edge, `<Branch d={limb(x0, y0, cx, cy, x1, y1, w0, w1)} />` in `BARK` with the models' violet on the lit side; leaves are violet marbles. Never nodes and hairlines.
- **A night is a lit window:** `<NightWindow k={0..1} />` (frame, panes, sill, light spilling down the wall); an unlit night is dark glass.
- **A pool on the map is light on a drawn ground:** `<GroundPool />` lights the blocks it falls on; never a blob over speckles.
- **No icon sits in a circle. No pill. No badge.** An icon is painted on a thing (a vessel, a plate, a slip of `PAPER`).
- **One material palette:** `WOOD`, `BRASS`, `GLASS`, `PAPER` (and `BARK` for the models' trees), lit by `LAMP` and `MODEL` light.

## Chapter colour, round 4 (02:03; the mock is `round4.png`)

The middle had drifted to one dark violet at one low contrast. Measured on the 02:01 strip, 4.1 and 4.3 have a mean of 0.105 and chroma 0.05, and 86% of 5.1's pixels are violet. Each screen now gets a palette for its moment and one light that leads. Violet stays in the models' small things (leaves, lantern glass) and is never a glow mass or a wash.

The parts, one line each:
- `<NightStage stage light at k />` draws the stage, the key's cone and its pool on the floor.
- `nightStage(stage, key, accent)` returns those values.
- `litEdge(light, base, k)` gives a form's lit edge.
- `STAGE.machine | grove | city` are the darks.
- `MOON #B8C4FF` is the cool rim.
- Changed in the tokens: `BARK` is now warm dark wood (`#3A2A26`, lit `#B08A6A`). `Branch` takes its edge from the lantern (`LAMP.warm`). `GroundPool` is warm by default (`LAMP.pool` to `LAMP.core` on `STAGE.city.block`). `TIME.firstLight` is now a blue hour (`#0C1430` to `#3E4A78`, horizon `#C98C86`). The forecast's light is warm (`LIGHT.glow.forecast`, `TIME.late.key #FFB45E`).

**4.1 One tree** (S3)
- Stage: `STAGE.machine`, bg `#110D12`, floor `#2A1A14`; mean about 0.10, the tree and its path at 0.7 or more.
- Key: the hanging lantern, upper left (`LAMP.glass #FFD98A`), its cone and pool `LAMP.warm #FFC27A`: `<NightStage stage="machine" at={[0.36, 0.06]} />`.
- Warm accent: the lit path the row takes ("No, No, No"), as cream marbles (`LAMP.core #FFF6DC`). These are history's rows, not tonight's amber.
- Rim and edge: trunk and branches in `BARK.base #3A2A26` with `litEdge(LAMP.warm, BARK.base)` on the lantern's side. The "Yes" branches stay unlit bark. Leaves are `<Marble kind="violet" />` (`MODEL.glow #B89CFF`). No glowing tubes.

**4.2 The grove** (S3)
- Stage: `STAGE.grove`, bg `#0E0F16`, floor `#221A16`. A far window onto the night lets in `MOON #B8C4FF` at 0.12. Mean about 0.12.
- Key: one lantern over the newest tree, front centre (`LAMP.warm`). Older rows step back into the dark at `mixLab(BARK.base, STAGE.grove.bg, 0.3 / 0.6)`.
- Warm accent: the heap of still-wrong marbles (`<Marble kind="amber" rest />`, `LAMP.amber #FFB547`), shrinking. It replaces the glowing ring.
- Rim and edge: the newest tree gets `litEdge(LAMP.warm, BARK.base)`. The back rows get a `MOON` edge on their far side. No glow under the canopy.

**4.3 Seventeen models** (S3)
- Stage: `STAGE.machine` with the room's lantern at half (`<NightStage k={0.5} />`); mean about 0.10.
- Key: the seventeen lanterns themselves.
  - Brass caps `BRASS.base #C8943E`; glass `mixLab(MODEL.dim, MODEL.core, 0.7)`.
  - Each throws a small pool on the counter (`MODEL.glow` at 0.16, about 46 units wide), with no glow pads and no haze.
- Warm accent: tonight's report waiting at the counter's left end, one amber marble on its rail (`<Rail beads={['amber']} plate="Tonight" />`). It is what the models are asked next, in 5.1.
- Rim and edge: the caps catch `BRASS.lit #F2C877`. Any tree under a lantern takes `litEdge(MODEL.glow, BARK.base, 0.5)`, the one place violet lights an edge.

**5.1 Tonight's forecast** (S1)
- Stage: `STAGE.city`, a night city, cool and dark, with no speckle and no violet (mean about 0.12).
  - bg `#0D111C`
  - blocks `#1A2030`
  - roads `#242A3A`
  - river `#16304A`
- Key: the forecast's warm pools, `<GroundPool />` (`LAMP.pool #FFB45E` to `LAMP.core #FFF6DC`). It is light on drawn blocks, never a blob.
- Warm accent: BCC's pool, the largest and the only one at full `k`; the others sit at k 0.5 to 0.8. The calendar is a `PAPER` thing standing in BCC's light.
- Rim and edge: blocks at a pool's edge catch `LAMP.warm`. The rest of the city gets a faint `MOON` edge at 0.2. Likelihoods are short rails of violet marbles; no badges.

**6.1 Tonight joins the memory** (S4, LOOP's ring)
- Stage: `TIME.firstLight`, now a blue hour (mean about 0.2), cool before the gold.
  - sky `#0C1430`, `#1C2C58`, `#3E4A78`, `#8A7088`, horizon `#C98C86`
  - far `#283256`
  - ground `#20253A`
- Key: the sky low in the east (`TIME.firstLight.key #F2C9B0`), behind the city's line.
- Warm accent: tonight's window, the only one at `<NightWindow k={1} warm={LAMP.amber} />`. The other nights sit at k 0.4 to 0.7 (`LAMP.warm`), the event nights a little brighter.
- Rim and edge: the ring's figures get `TIME.firstLight.rim #F2C9B0` on the east side. No violet.

**Others**
- 2.1 to 3.2 have the right stage (warm wood) but are too flat (chroma 0.08): put the room's lantern over the vessel or row the step is about (`<NightStage stage="machine" at={...} />`).
- The arrival's and the closing page's violet is the site's own ground (`C.bg`): keep it.

**Chapter pass (03:50).** `TIME.machine` is now warm neutral black (sky `#0C0A10`, `#141017`, `#1C151A`, `#241A1E`; haze `#3A2E34`; far `#15101A`; shadow tint `#0C0A10`; it was indigo).
- SETS's machine room mixes its walls from these with the wooden floor, so 2.1 to 4.3 no longer read grey-purple.
- The share of dark purple pixels fell from 0.51 to 0.80 to 0.15 to 0.44, with brightness and contrast unchanged. No other screen moved.
- Strips: `$OUT2/art/strip-before/` and `$OUT2/art/strip-after/`.
- The lanes' lists are in `docs/loop2/lanes/ART.md`, "Chapter pass, 03:44".

## Labels (`labels.png`)

`<Label x y text size tone anchor to long />`: Nunito 800, **cream or amber on the dark**, **at least 30 units** (the lead's change from 28), sentence case, **at most four words** for a name (a line appendix A gives may be longer: pass `long`), a **leader** (a hairline to a small dot on the thing) when it does not touch its thing, a **soft halo** of night behind (two strokes, no filter), **never a box**, no arrows or "A · B" strings, no small capitals. In development a label that breaks a rule warns in the console. In HTML: `labelCss(size, tone)`. Text and numbers never bounce or squash.

## Texture

One recipe: **the grain**, a 256 px tile of fine mono noise (`web/public/loop/grain.png`, rendered once from an SVG fractal noise with stitched tiles). ENGINE lays it, not the scenes: specks of the tile on transparency, blended normally at about 0.04, **on the stills, the arrival and the closing page only** (the lead's call, 00:35: on the GPU it doubled beat 1 step 1's late frames; the frame budget wins). The edge stays on every step. A scene draws no grain of its own.

## What ART checks in a hand-back

Beside the colour script: the sky and brightness for the screen; one lead light; no outline anywhere; rims on the key's side; contact shadows; labels in the one style at 30 units or more; faces with whites, pupils and brows that act; people at their shot's height; amber only for the citizen's light and what a report changed; violet only for the models; red only for the mark.
