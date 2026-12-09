# CAST-P: the people (B14)

Brief: `docs/briefs/B14-loop-round-2.md` ("The story" beats 1, 5, 6 and the closing page; "The look, and the bar"; "What AI slop is"; "One world, one machine"; "Motion"; "The contracts", `loop/cast/`; "CAST-P, CAST-T and SETS"). Owns `web/src/components/story/loop/cast/people/` only (taken over from CAST-T's stubs at 23:40 IST; every export, prop, joint name and named pose kept). Worktree branch: `worktree-agent-ae1db5f0118ab99e7`. Port 5405.

## The look (the lead's pick, 23:38)

Direction 1's rendering with direction 3's faces and acting. No ink outlines: cut shapes, each in its own colour (skin, cloth, metal), a shade band on the side away from the light, a thin lit band and a rim of light on the lit side (the whole silhouette drawn once in the rim's colour, nudged 1.5 units towards the light, under the figure), a soft contact shadow (three stacked ellipses, no filter), the night sinking every colour, and a phone's screen lighting the face and the hand that holds it. Faces: a large head that turns on a sphere (features slide, never pop), eyes with whites, irises, pupils and a catchlight under a lid that lowers, brows that worry (inner ends lift) and ease, a mouth that smiles, frowns and opens. No filters per person. Colours are d1's (`people/look.ts`, `LOOK`) until ART's tokens land in `loop/art/`.

## State

- **Done (00:00):** the rig redrawn (`rig.tsx`, `face.tsx`, `look.ts`); the woman, the man, the auto passenger, the six of the crowd, the five crews and the vendor dressed (`index.tsx`); acting helpers (`acts.ts`); the poses tuned (`poses.ts`); a throwaway page to film them (`people/dev/`).
- **Open:** ART's tokens (switch `LOOK` to read them); the sheet's pages are CAST-T's (`cast/sheet.tsx`) and already draw the new people; a scene-side check of `phoneSpot` against a Lights layer; more poses as the beats ask.

## How to use the people (for S1, S4, LOOP)

- `import { Citizen, Patrol, ..., POSE, walk, roadWoman, foodcourtMan, autoPassenger, roadWomanAtEase, idle, climb, beckon, tipBin, phoneSpot, LOOK, type Light } from '../cast/people'` (`cast/index.tsx` re-exports the contract's names; the new ones are in `cast/people` until CAST-T adds them there).
- Every person: `{ x, y, s, o?, pose?, flip?, holding?, light? }`. Feet at the origin, faces right (`flip` left), 220 units tall at s 1; `SHOT.close` (about 420), `SHOT.middle` (220), `SHOT.wide` (about 90). The crowd's `Citizen 0..5` stand at their own heights (`CITIZEN_HEIGHT`, 0.93 to 1.06).
- **`light`** `{ side?: -1 | 1, rim?: 0..1, color?, night?: 0..1 }`: `side` is where the key light is on the screen (left or right, whatever the figure faces); `rim` its strength (default 0.8, a dead lamp about 0.2); `color` the rim (default lamp amber `#FFC27A`); `night` how dark it is round them (0 lit, 0.7 the dark parking road). Under a dead lamp: `{ side: 1, rim: 0.25, night: 0.75 }`. In the light: `{ side: -1, rim: 0.9, night: 0 }`.
- **The phone:** pose `phone` 0..1 lifts it in front of the chest, `glow` 0..1 lights its screen and her face. `phoneSpot({ x, y, s, pose, flip })` is the screen's place in the scene: draw its light again there inside `Lights`, and let a report's spark leave from there.
- **Acting** (`acts.ts`), each a pure function of the scene's t (ms since the act began) and life:
  - `roadWoman(t, life)` → `{ pose, x }`: walks (stride 1,000 ms), slows (1,400 ms), stops at 2,400; looks back 2,400 to 2,850 (450 ms), holds 300; shoulders rise; turns forward by 3,500; dips; lifts her phone 3,700 to 4,120; the screen lights her face from 3,900; holds from 4,500 breathing. `x` is how far she has walked at s 1 (multiply by s).
  - `roadWomanAtEase(t, easeAt, life)` → `{ pose, x }`: walking beside the patrol (stride 1,100 ms); at `easeAt` her shoulders drop, brows ease, she smiles in 600 ms.
  - `foodcourtMan(t, life)`: notices at 400; leans back 6 degrees in 180 ms (580 to 760) with a step back (move his x back about 10 units there); holds; lifts his phone in 420 ms from 1,400; the screen lights from 1,600.
  - `autoPassenger(t, life)`: pulls back 300 to 480, leans out over 620 ms, phone up 1,100 to 1,520. Put him in the `Auto`'s cabin (`AUTO_SEAT`).
  - `idle(life, seed)` breathing (3.6 s a breath), a weight shift and a blink every 4 s or so: add it on holds. `blinkAt(life, seed)` alone.
  - `climb(phase)` the electrician on a ladder (move his `y` up the rungs; draw the `Ladder` yourself against the lamp and give him `ladder={0}`, so it does not climb with him); `beckon(phase)` traffic police waving cars on at Gate 2; `tipBin(k)` sanitation lifting (0 to 0.5) and tipping (0.5 to 1) a bin.
- **Follow-through:** the acts key `cloth` (soft things' swing, degrees, + trails back) late by 170 ms, the head (`turn`, `tilt`) by 60, the phone by 80 (STUDY 9). A scene keying its own poses with KIT's `pose()` gives the same `late` map.
- **Props in the hand:** `holding` is drawn in the front hand's frame (x along the forearm). `Broom` is exported for Sanitation.

## The joints (the Pose keys)

CAST-T's table (in `docs/loop2/lanes/CAST-T.md`) stands: `x, y, lean, hip, breath, turn, tilt, eyes, eyesY, blink, brow, mouth, jaw, shrug, armF, elbowF, armB, elbowB, legF, kneeF, legB, kneeB, phone, glow`. Added: `cloth` (degrees: the dupatta's tail and front end, a pallu, the braid, the bag; + trails back), `lid` (0..1 the upper lids lower: disgust, calm, looking down), `wide` (0..1 the eyes widen, beyond what `brow` worry does). `turn` now turns the head on a sphere: 0 three-quarter to the right, 1 profile, -1 looking back over the shoulder with the face towards the viewer.

## Calls

- 23:45 The rim is the silhouette drawn once in the rim's colour, offset towards the light, under the figure (no filter); the front arm gets its own thin rim against the body. Shade and lit bands are cut from the same garment levels, so they never leave the shape. No gradients (a gradient needs an id per figure).
- 23:45 The phone is held in front of the chest (50, -132), not in front of the face: in front of the face it hid her eyes. Her eyes look down at it; the screen faces her face.
- 23:47 The man at the food court wears a cream kurta under a brick-red sleeveless jacket, not CAST-T's amber kurta: a saffron kurta can read as a sign in India, and amber is Sanitation's colour and the citizen's light.
- 23:48 Women's safety's patrol is a woman officer (rose vest, navy cap with a rose band, a torch). The volunteer is a young woman in a pink vest.
- 23:50 No bindi and no religious mark on anyone; earrings and bangles only. The old man in the crowd has grey hair and a beard and a jacket.
- 23:55 Detail by size: hem print, folds, buttons and bangles only at s 0.7 and up; at s under 0.5 the face keeps eyes, brows and a mouth (no pupils, catchlights, cheeks). Hands, shoes, ears, the braid and the bag are left out of the rim pass.
- 23:56 Nodes: about 130 a person at close, about 110 at middle (the woman's page 680 nodes for five figures; the crowd 667 for six). More than "a few dozen", inside KIT's tested load (24 posed people, about 2,000 nodes, median 10 ms); trimmed if a scene's perf pass says so.

## Commits

- `cb6df92` 23:50 the people in the lamp-light look with d3's faces; the throwaway page.
- (next) acting helpers, details, the lane file.

## Hand-back 1 (00:00 IST): the woman and the man first, the rest drawn too

- Landed: `cb6df92`, `ad06382` and this note. The build, `tsc` and `tsc -p api` pass.
- Frames under `$OUT2/cast-p/` (`OUT2=/Users/hrishikesh/code/indore-saathi/.claude/worktrees/loop2/out/loop-2`), each at 1280 and 1920 (`-1280.png`, `-1920.png`): `woman` (slows, looks back, her phone, at ease beside the patrol; close shot), `face` (the faces very close: worried, the phone's light, at ease; the man's disgust), `man` (stands, steps back, lifts his phone), `auto`, `sizes` (the three citizens at close, middle, wide), `crews`, `crowd`, `read` (48 px tall at 1280x720). Motion: `woman-motion-sheet.png` and `man-motion-sheet.png` (12 frames each of `roadWoman` and `foodcourtMan`, 1280x720 frames).
- Filmed from the throwaway page: `cd web && npx vite src/components/story/loop/cast/people/dev --config src/components/story/loop/dev/vite.config.ts --port 5405`, then `node web/src/components/story/loop/cast/people/dev/shoot.mjs 5405 woman,man,...` (`page:t` for an act at t). No console errors.
- Hidden: nothing; nothing ships from `people/dev/`.
- Perf: nodes as in Calls (about 110 to 130 a person); no step uses them yet.
- For the lead: merge `ad06382`. Ask CAST-T to re-export from `cast/index.tsx`: `phoneSpot`, `Light`, `LOOK`, `Broom`, `CITIZEN_HEIGHT` and the acts (`roadWoman`, `roadWomanAtEase`, `foodcourtMan`, `autoPassenger`, `idle`, `blinkAt`, `climb`, `beckon`, `tipBin`); until then scenes import them from `cast/people`.

## 00:15 IST: ART's tokens in (after `git merge loop2`)

- Every colour now comes from `loop/art` through `people/look.ts` (SKIN, CLOTH, PRINT, FACE, PHONE, WOOD, IRON, STEEL, CANE, LAMP, `uniform(agent)` for the crews, TIME's rim and shadow tint, `inLight`, `mixLab`). No hex is typed in `people/` any more.
- The rim is ART's `RimFilter`, one a figure, on the whole person (an inner rim on the side facing the key, width by shot 1.5, 2.5 or 4 scene units). My old rim pass (the silhouette drawn twice) is gone, so a person is about half the nodes it was. A scene with many people in one light can draw one RimFilter itself and pass its id as `light.filter`.
- `Light` gained `time` (TIME key, default 'night'), `angle` (degrees, ART's convention), `k` (inLight's k; default 0.35, falling to 0 as `night` rises; a scene raises it to about 0.75 in a lamp's pool) and `filter`. `side`, `rim`, `color`, `night` still work.
- The phone's light is warm: PHONE.screen on the screen, a radial pool of PHONE.onFace on the lower face (from below and in front, over the beard and features alike) and on the hand. The pale cone is gone.
- Faces by shot (FACE_LOD): wide, dark eye ovals with a catchlight, brows, a mouth line, no nose; middle, whites and pupils, lids, a nose line, a mouth that opens, ears; close, irises, catchlights, cheeks, the ear's shade, earrings. Worry: inner brows up 5, outer down 2.5, eyes 12% wider, mouth a little open. At ease: outer brows up, lids 14% lower, a smile. Blinks every 3 to 5 s, 120 ms (`blinkAt`).
- The crews wear `uniform(agent)`: one indigo workwear, the vest in the agent's colour with two reflective bands, the cap in the agent's colour a little deeper. Traffic police lost the white shirt and khaki trousers for it. Caps have a lower crown and a longer peak.
- Contact shadow: KIT's `Shadow` (w 88 at s 1, about 0.4 of the height).
- Frames again in `$OUT2/cast-p/` (every page at 1280 and 1920, both motion sheets).

## List 2 (00:08 to 00:30 IST): the crews' actions, night light, exports, phoneSpot, the crowd, the vendor, the cast sheet

All from `cast` (cast/index.tsx re-exports them; the people's own LOOK comes out as `PEOPLE_LOOK`, since `LOOK` there is CAST-T's). Every act is a picture of t (ms since it began) and life; lengths are body units at s 1 from where the person stands at t 0, facing right, so a scene multiplies by its s.

| Act | Returns | Things it touches | Length |
| --- | --- | --- | --- |
| `emptyBin(t, life)` | pose, x, bag, binFull, cartLoad | Bin at `EMPTY_BIN.bin`, CrewCart at `EMPTY_BIN.cart` (behind him; draw it after the flying `BinBag`), `SanitationCrew bag={held}` | 3,900 ms |
| `openGate(t, life)` | pose, gate 0..1, flow 0..1 | a barrier's lift, the traffic's start | 3,700 ms |
| `relight(t, life)` | pose, x, y, lamp 0..1.1 | Ladder `RELIGHT.ladder` (s like his), StreetLamp at `RELIGHT.lamp`, flipped; `Electrician lift={-y} ladder={0}`, inPool once lit | about 5,900 ms |
| `walkBeside(t, easeAt, life)` | pose, x | on roadWomanAtEase's stride; same t, easeAt and x | open |
| `standReady(t, life, seed)` | pose, x | any crew; seed keeps a row out of step | 1,800 ms, then life |
| `setCone(t, life)` | pose, x, cone {held, x, y} | `TrafficPolice cone={held}`, then CAST-T's Cone at (x, y) | 3,700 ms |
| `guideAtGate(life, seed)` | pose | a loop of 3,200 ms | loop |
| `vendorWork(life, seed)` | pose | `VendorAtStall` puts him in CAST-T's Stall | loop |

- Motion: anticipation before every big move (a crouch before the pull, a dip before the heave, the arm back before the gate, a dip before the climb, the hand back before the reach), hands on arcs, elbows 50 ms late so a swing whips, head and cloth late as before, a settle on landing (KIT's settle for the lamp, the cart's load, the gate).
- Night: `FIGURE_K` 0.58 is the figure's default inLight k (ART's 0.35 made people unreadable in TIME.night); faces sit 0.12 above their clothes. `inPool(light, k = 0.75)` for a lamp's pool. `night` still lowers it (a dark road).
- `handAt(...)` and `phoneSpot(...)` now come from the rig's own arm (exact). Checked: a dot drawn at phoneSpot sits on the screen at the middle and close shots, flipped or not, phone half or fully up (`spot-1920.png`).
- `Figure` (and every person) takes `atHand` (a thing hanging upright from the front hand, behind the hand: a bag, a cone, a ladle) and `lift` (feet above the ground: the shadow stays on the ground).
- `Crowd({ x, y, s, count, seed, life, lit, glow, w, rows, facing, light })`: dresses from the seed in ART's skins and cloth; breath, weight, glances and blinks on life, never in step; `lit` hold a lit phone up, the rest pockets; back rows smaller, higher, a little dimmer; one RimFilter. `crowdPhones(sameProps)` gives the lit screens for Lights.
- Frames in `$OUT2/cast-p/`: `act-<bin|gate|lamp|beside|cone|guide-ready>-motion-sheet.png`, `act-crowd-t2000`, `act-dawn-t2000`, `act-vendor-t4500`, `spot`; and the cast sheet: `cast-all` (all fifteen at close, middle and wide) and, for each of road, foodcourt, auto, c0..c5, sanitation, traffic, electrician, patrol, volunteer, vendor: `cast-<who>-poses` (all 28 poses at middle and wide), `cast-<who>-close` (all 28 at the close shot, head and shoulders), `cast-<who>-shots` (key poses at the three sizes); each at 1280 and 1920.
- Film it again: from `web/`, `npx vite src/components/story/loop/cast/people/dev --config src/components/story/loop/dev/vite.config.ts --port 5405`, then `node web/src/components/story/loop/cast/people/dev/shoot.mjs 5405 cast.all,cast.road.poses,act.bin:2560,...` (`page.sub:t`).
- Calls: the cart stands behind the sanitation crew so the bag goes over his shoulder (a big readable arc, a little humour); the lamp is flipped so its lantern hangs back over the ladder; the traffic police wear ART's uniform; `PEOPLE_LOOK` for the clash of names; the dev sheet keeps the broom in the sanitation crew's crouch and heave (the act itself drops it).

## List 3 (00:41 IST): rim on the silhouette only, the key's side from the scene, a warm torch, relight from the lamp's arm

- Rim: the per-part lit bands are gone (they stacked into stripes at the wide shot). The rim is ART's RimFilter once on the whole figure's group, reading its outer alpha; inner part edges keep the material's shade tone.
- The key's side has no default. `Light` is now `LightBase & ({ side } | { keyX } | { angle })`: every Light names `side` (-1 left, 1 right of the screen), `keyX` (the key's x in the scene: each figure works its side out from where it stands; a Crowd from its middle) or `angle` (RimFilter's degrees). A figure given no light at all draws no rim. `keyAngle(light, x)` is exported. Every scene's Light on loop2 already names its side or angle (the type-check passes). `Crowd` and `VendorAtStall` now require `light`; the vendor's own rim comes from his stall's bulb (on his left) once it is on.
- The patrol's torch beam is warm lamp light: a gradient from LAMP.glass at the torch through LAMP.warm to nothing (was LAMP.core at 0.18, which read lavender).
- `relight(t, life, { armY })`: armY is the lamp's arm height above the ground in his body units (scene units / his s). `relightPlan(armY)` (also on the return as `plan`) builds the Ladder to rest on the arm (`plan.ladder`, `plan.rest` is where its top meets the arm), with rungs at their true 36 and as many as it takes for his hand to reach the lantern; a tall lamp climbs faster per rung (2,400 ms over the rungs, never under 260 ms a rung). `plan.top`, `plan.on`, `plan.done` replace RELIGHT's for that lamp. armY 400 is the old default (RELIGHT unchanged). SETS's lamp (about 790): 16 rungs, 260 ms each, on at about 6,460 ms.
- Frames: `act-lamp-tall-t2600/5400/7300`, `act-beside-t1500` (the torch), `cast-all-side-1-1920.png` (the whole cast lit from the left), `list3-check-1280.png`; the whole cast sheet filmed again.

## Character (01:37 IST): a walking crowd, acting helpers, a held figure's life

All pure functions of t (and life), exported from `cast`. The acting page shows each one: `?page=acting&act=sheet.1|2|3` (six moments across) and `ghost.1|2|3` (the six laid over each other), each with one line on how to call it; `act=walk&t=` and `act=walkghost` for the walking crowd.

- `<WalkingCrowd x y s count seed t life lit from|path stagger period light turnTo? />`: everyone sets off from `from` (put it off frame) or through `path`, to their own place in Crowd's layout round (x, y); leaders first, in loose groups of two to four with gaps (`stagger`, default 650 ms); each walker has their own gait phase, pace (15% either side, the group sharing some) and bob; the last step eases over half a stride; then a weight shift and a look round before life, and the `lit` raise their phones one by one. One RimFilter for the crowd. Perf: 40 walking at 1920x1080 on a production build with GPU flags, 2,621 SVG nodes: work median 9.1 ms, p95 16, worst 19.3; 0 frames over 33 ms of 300 (`dev/perf.mjs --gpu`).
- `recoilFromBin(t, life?)`: the vendor at an overflowing bin: looks down, a sniff, recoils 450 to 750 (leans back, a hand over his nose, head away), held to 1,500, wary by 2,200.
- `glanceBack(t, life?)`: the woman before she types: eyes first at 250, head and shoulders back by 800 (the far arm swings, the weight shifts), the pause to 1,700, back to the phone by 2,100, thumb taps from 2,300.
- `pointAt(t, angle = 92, life?, at = 0)`: hand back and eyes first (220), out to angle by 520 with a touch of overshoot, settled by 800. `nodAndPoint(t, angle, life?)`: two nods, then pointAt from 650.
- `shrugAt(t, life?)`: a dip, palms up and head tilted by 500, held to 1,100, down by 1,500.
- `carryLadder(t, life?)` → { pose, x }, with `<CarriedLadder x y s pose flip h? />` drawn after the carrier: a ladder at the hip (the face stays clear), a stride every 1,150 ms.
- `turnToLight(t, toward = 1, life?, at = 0)`: eyes first, head round (toward -1: right round, the shoulders follow), chin up, a squint in the glare at 600, easing to a smile by 1,400. `Crowd` and `WalkingCrowd` take `turnTo={{ x, at }}`: a ripple out from the light's x (0.5 ms a unit plus a seeded lag).
- A held figure's small life: every person takes `life` (and `seed`, default from its x and y): a breath, a blink, a weight shift and a glance, never in step with its neighbours. Or `alive(pose, life, seed)` over any pose. Omit `life` and the pose is exactly as given.

## Crowds and crews as people, not a block (02:24 IST)

`WalkingCrowd` takes new props; with none of them it walks exactly as before (checked: the old walk's frames and ghost are pixel-identical), so nothing moves until S4 and LOOP opt in.

- `rows` (1 to 3) with `depth` (0 to 1): each further row sets off 280 ms later, walks 10% slower, and is drawn smaller, higher, dimmer and cooler (it sinks toward the time's night).
- `cluster` (default 4): clusters of two up to that many (3: two or three), with gaps between clusters. Each walker's pace is about 15% either side from the seed (part of it shared with their cluster).
- `bob` (default 1): the step bob's size; 2 reads at the wide shot.
- `overshoot` (units at s 1, default 0): the last step carries past their place and steps back over 450 ms, then the weight shift and the look about.
- `spread` (units at s 1, default 0): each walker strays either side of the path, drifting with distance (none at the ends), clusters side by side; a group on a curved `path` reads as people.
- `stopAt` (a scene x) and `release` (on t): they halt at a rope or a doorway, each row in turn, queued 30 units apart; from `release` they walk on, row by row.
- `walkersAt(props)`: the same walk without the drawing (x, y, s, flip, pose, walking, step for each walker), for a scene that draws its own figures, such as the arrival's crews.

Stills (page `?page=acting&act=`): `rows3ghost`, `ropeghost`, `pathghost`, `crewsghost`. 6.3 with `cluster={3} bob={2} overshoot={12} spread={14}` (a local edit, not committed): `b6s3-newprops-sheet.png` and `-ghost.png`. The arrival's crews are LOOP's own figures (ring/index.tsx), not WalkingCrowd: `walkersAt` is for them.
