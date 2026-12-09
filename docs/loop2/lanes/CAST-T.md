# CAST-T: the things and the system's pieces (B14)

Brief: `docs/briefs/B14-loop-round-2.md` ("The contracts", the `loop/cast/` block; "CAST-P, CAST-T and SETS"). Owns `loop/cast/things/`, `loop/cast/system/`, `loop/cast/index.tsx`, `loop/cast/sheet.tsx`, and the stubs in `loop/cast/people/` until CAST-P takes that folder over (about 00:30 IST). Worktree branch: `worktree-agent-a95dc577c635ea854`. Port 5406.

## State

- **Stubs: landed** (see "Commits"). Every piece in the contract exists, typed, drawn about its origin, taking `{ x, y, s }`, a Pose or a progress and its own few props; none reads the clock.
- **The cast sheet: landed** (`cast/sheet.tsx`: `CastSheet({ page, native? })`, `SHEET_PAGES` = 8). Pages: 1 the three citizens at close, middle, wide; 2 the crews, the vendor and the crowd; 3 beat 1's poses; 4 beats 5 and 6's poses; 5 the things at middle and wide with a citizen for scale; 6 the things' states (bin, lamp, phone, report card); 7 the system's pieces and states; 8 the reading test (every piece 48 px tall at 1280x720). Drawn in 1600 x 900; scaled to `SAFE_W` while the engine still has round 1's 1200, `native` skips that.
- **Construction, so far:** one world scale; the people's rig with a face (eyes that look, brows that worry or ease, a mouth, a head that turns back), weight shift, shrug, two-bone arms and legs, the phone lifted by a two-bone reach with its light on the face, a stride; 22 named poses; the things' states; the chief's read by reach. The report card laid out by Nunito's measured widths (`things/type.ts`), so a scene knows where each word sits (`cardGeom`, `cardSpanAt`) and lifts it off from exactly there (`CardWords`); its red marks draw on like a highlighter; `gone` leaves the lifted words' gaps. The old city's lamp with two lanterns (reads at 48 px). All in the stub palette (`PAL`), not yet in any look.
- **Round 1's cast is gone** (`7f46e67`, after ENGINE's floor `f502235`): `draw.tsx`, `paint.tsx`, `trial.tsx` deleted; `cast/index.tsx` exports only the new cast, under the contract's names, plus round 1's `PlaceLamp`, kept self-contained for round 1's closing page (`loop/future-art.tsx`, LOOP's) until LOOP redraws it.
- **The look: landed, on ART's tokens** (the pick of 23:38: d1's lamp-light with d3's acting and vessels; ART.md and `loop/art/`, merged 00:00). Every thing and system piece is drawn with no ink outlines, lit by what is in the picture: gradients, ART's `RimShape` on the side that faces the key light (the night's rim in the world, the machine's in the room), inner detail in the material's shade tone, KIT's `Shadow` and `Glow`. Every colour comes from `art/tokens.ts`: `things/base.ts` `LOOK` names them by role (LAMP, PHONE, RED, MODEL, BEAD, IRON, BRASS, WOOD, CLAY, CANE, GLASS, STEEL, CLOTH, WORKWEAR, AGENT, TIME), and the few mixes are ART's `mixLab` (OKLab). No hex is left in `things/index.tsx`, `system/index.tsx` or `system/vessels.tsx`. `PAL` (the stub palette) stays as it is because CAST-P's people still read it.
- **The buckets are five everyday vessels** (`system/vessels.tsx`): a woven basket (Recent reports), a brass lota with an engraved clock (Time), a wooden box with its lid open and a calendar page pinned on (The city's calendar), a clay pot painted with a sun and a cloud (Weather), a glass jar with a skyline etched on it (The city right now). Each is lit only by the beads inside it and brightens as it fills. A signal is a bead of light: its brightness is its value, amber when a report moved it, pale violet otherwise, and it lands with KIT's squash.
- **CAST-P owns `cast/people/`** from 23:38; CAST-T keeps out of it. The joints table below stays as the contract's record.
- The sheet has 9 pages now (a vessels page after the states page).
- Beads are ART's `Bead` (Token) or its gradient (RowStrip: one gradient pair per row, not per bead). The night tile is panel 06's window. Lanterns and the forecast's pool are the models' violet.

## Hand-back 1 (23:29 IST)

- Landed: stubs (`ec0a135`), the sheet (`22b93f3`). The build, `tsc -p .` and `tsc -p api` pass.
- Sheet frames: `$OUT2/cast-t/sheet-p1-1280.png` to `sheet-p8-1280.png`, and the same at 1920 (`-1920.png`). Filmed from the throwaway full-frame page `cast/dev/` (`npx vite src/components/story/loop/cast/dev --config src/components/story/loop/dev/vite.config.ts --port 5406`, `?page=N`), with a scratch Playwright script on `scripts/reel/paths.mjs`'s `launch()`; no console errors.
- Hidden: nothing; nothing ships from the sheet or `cast/dev/`.
- Perf: not measured (no scene uses the cast yet).
- For the lead: merge `22b93f3` (it includes the stubs). The sheet's ReportCards show appendix C's words from the sheet's own stand-in only while `loop.figs.json` has no `summit`; scenes read the files.

## Hand-back 2 (by 01:30 IST)

- Landed: the vessels and the bead (`8edb452`), the things in the look (`7dfe4d8`), the system in the look (`f7c3eba`), then the sheet and this file (see "Commits"). The build, `tsc -p .` and `tsc -p api` pass at each.
- Sheet frames, refreshed: `$OUT2/cast-t/sheet-p1-1920.png` to `sheet-p9-1920.png` (and `-1280.png`). Page 7 is the vessels, 8 the system, 9 the reading test. Pages 1 to 4 show CAST-T's old people stubs (CAST-P's sheet is the record for the people).
- Then ART (00:00): `8618283` every colour from ART's tokens, no outlines, ART's Bead, NightTile as panel 06's window, violet lanterns and pool, the warm phone; `346a8fb` the vessels' measures renamed `VESSEL_GEOM` (ART's `VESSEL` is each bucket's vessel and tone). Sheet frames refilmed after it.
- Contract changes a scene must know: `Pool`'s default colour is the forecast's violet (`LIGHT.glow.forecast.color`; beat 5 passes its own, so it is unchanged); `NightTile` is 36 x 42 and adds `glow` (0..1, a night's brightness); the cast exports `VESSEL_GEOM`, not `VESSEL`.
- Earlier contract changes (none broke a scene on loop2): `bucketSlot(i, id)` takes the bucket (each vessel holds its beads differently), `bucketMouth(id)` gives each vessel's mouth (`BUCKET_MOUTH` is the jar's); `Token` takes `value`, `changed`, `squash` (`bucket` is ignored); `Bucket` adds `values`, `land`, `gulp`, `open`; the lamp has one lantern (`LAMP_LIGHTS` has one entry) and `wake`, `yawn`, `face`, with `lampLevel()` for dead, flicker, warming and on; `AUTO_SEAT` moved to the back bench (`{ x: -96, y: -44 }`); `RowStrip` adds `place`; `TenEvenings` defaults to two rows of five.

## How to use the cast (for the scene lanes)

- **Import.** `import { ... } from '../cast'` (or `'../../cast'` from a beat's folder): every piece, its prop types, `POSE`, `walk`, `SHOT`, `PERSON_H`, `reach`. The subfolders (`cast/people`, `cast/things`, `cast/system`) export the same.
- **One world scale.** At `s = 1` an adult is `PERSON_H` = 220 units tall (the middle shot). `SHOT.wide` (0.41), `SHOT.middle` (1) and `SHOT.close` (1.91) give the three shot sizes (a person about 90, 220, 420 tall). Every world thing (Bin, StreetLamp, Car, Auto, Stall, CrewCart, Cone, Banner, Phone) is drawn at the same scale, so at the same `s` it stands in true proportion to a person (`M` = 133 units per metre).
- **Origins.** People, the chief, the agents, buckets and every world thing: the feet (on the ground, centred). Phone, ReportCard, Token, NightTile, RowStrip, Lantern, Pool, TenEvenings, CalendarPage, StopIcon: the centre. Pin: its tip.
- **Facing.** People face right; `flip` faces them left.

## The people's joints (the Pose keys)

A Pose is `Record<string, number>`; a missing key is 0 (or the default named here). Angles in degrees: 0 hangs straight down, positive swings towards the side the person faces (forward), so 90 is straight forward and 180 straight up. Elbows and knees are relative to the bone above them.

| Key | Range | What it does |
| --- | --- | --- |
| `x`, `y` | units | the body's offset over the feet (a bob, a step) |
| `lean` | degrees | the torso leans about the hips (+ forward, − back) |
| `hip` | −1..1 | weight shift: the hips slide and the legs answer |
| `breath` | 0..1 | the chest rises a little (for `life`) |
| `turn` | −1..1 | the head turns: 1 towards the facing side, −1 looks back over the shoulder (the far side of the face shows) |
| `tilt` | degrees | the head tilts (+ down towards the facing side) |
| `eyes` | −1..1 | the eyes look back (−1) or ahead (1) |
| `eyesY` | −1..1 | the eyes look up (−1) or down (1) |
| `blink` | 0..1 | the lids close |
| `brow` | −1..1 | −1 eased and soft, 0 plain, 1 worried (the inner ends lift) |
| `mouth` | −1..1 | −1 a frown, 1 a smile |
| `jaw` | 0..1 | the mouth opens |
| `shrug` | 0..1 | the shoulders tighten and rise; the arms draw in |
| `armF`, `elbowF` | degrees | the front arm (the one towards the viewer). Default 6 and 8 |
| `armB`, `elbowB` | degrees | the back arm. Default −6 and 6 |
| `legF`, `kneeF`, `legB`, `kneeB` | degrees | the legs; a knee's negative angle folds the shin back |
| `phone` | 0..1 | lifts the phone: blends the front arm to the phone-up pose and shows the phone in the hand |
| `glow` | 0..1 | the phone's screen lights, and its light falls on the face |

`walk(phase, amount)` returns the legs, arms and bob of a stride; merge it over a pose. `POSE` holds every pose a beat asks for: `stand`, `breathe`, `shift`, `recoil`, `phoneUp`, `phoneDown`, `leanOut`, `wary`, `lookBack`, `phoneInDark`, `atEase`, `sweep`, `liftBin`, `reachUp`, `wave`, `stopHand`, `point`, `torch`, `ready`, `guide`, `smile`, `chat`.

The people: `Citizen { who: 'foodcourt' | 'auto' | 'road' | 0..5; pose }`, `SanitationCrew { broom? }`, `TrafficPolice`, `Electrician { ladder? }` (the ladder leans behind him), `Patrol { torch? }`, `Volunteer`, `Vendor`. Each takes `{ x, y, s, o?, pose?, flip?, holding? }`; `holding` is drawn in the front hand's frame (x along the forearm).

## The things (cast/things/)

| Piece | Size at s 1 | States |
| --- | --- | --- |
| `Phone` | 22 x 40, centre | `glow` 0..1 (a warm screen, ART's `PHONE`, whose light falls on the face as the citizen's amber), `r` |
| `ReportCard` | 400 wide, centre | warm paper that gives a soft light, its agent's colour down its left edge, the time in amber ink. `id` (garbage, traffic, dark); `words`, `time` (default: the summit's sample report); `lit` (words lit, fractional); `hot` one or more [from, to) word ranges marked red, `hotK` 0..1 draws the mark on; `gone` word ranges lifted off (gaps); `empty` 0..1 drains to a dashed cream outline (the only line on it); `compact`. `cardGeom(id)` gives its size and every word's place; `cardSpanAt(g, from, to, { x, y, s, r })` where a span sits in the scene; `CardWords` draws lifted words exactly as the card did |
| `Bin` | 92 x 124, feet | `full` 0..1: shut, brimming, overflowing (the lid pushed up, a spill on the ground), `color` |
| `StreetLamp` | 450 tall, its lantern 104 right of the post, feet | one lantern on a swan neck (`LAMP_LIGHTS[0]` is its glass). `on` 0..1 (or [a, b]: the brighter counts); `lampLevel(state, t, start, seed)` gives `on` for `dead`, `flicker`, `warming` (KIT's warmUp) and `on`. Its personality: a face on the glass; `wake` 0..1 (default follows `on`) lifts its drooping head and opens its eyes; `yawn` 0..1 opens its mouth; `face` false for a lamp in a row. `pool` its light on the road; `flip` |
| `Car` | 520 x 186, feet | `color`, `lights` (head and tail, with the beam on the road), `brake`, `flip` |
| `Auto` | about 370 x 264, feet | d1's auto turned to face right: `lights` (its headlamp), `flip`; `children` (the passenger) drawn on the back bench at `AUTO_SEAT` = `{ x: -96, y: -44 }` |
| `Stall` | 336 x 326, feet | `bulb` 0..1 lights the awning from under and the counter, `stripe`; `children` (the vendor) drawn behind the counter |
| `CrewCart` | 220 x 140, feet | `roll` (degrees), `load` 0..1, `flip` |
| `Cone` | 60 x 92, feet | `lit` 0..1: its band catches a headlamp |
| `Banner` | `w` x 380, feet | `sway` −1..1, `text` (plain words a beat names; never a logo), `color` |

## The system's pieces (cast/system/)

| Piece | Size at s 1 | States |
| --- | --- | --- |
| `Chief` | 292 tall with his finial, feet | a keeper in a long coat (iron with the models' violet) whose head is his own mint lantern (the chief's colour), as LOOP's council draws him: its light falls on his shoulders, his hands and what he holds, and pools at his feet, so he leads the frame. Pose: `look` −1..1, `read` 0..1 (both hands lift a card), `armF`, `armB` (degrees out from hanging), `glow` (default 0.6), `brow` (−1 worried, 1 lifted), `blink`; `holding` at the front hand |
| `Agent` | 150 tall, feet | a helper whose body is a lantern in its colour with its icon glowing in the glass, under an iron hood with eyes. `id`, `lit` 0..1 (dark glass waiting, alight at work); Pose: `armF` (100 holds a card up), `look`, `blink`, `brow`; `holding` |
| `Token` | a bead 30 across (its glow about 60), centre; `BEAD_R` | `value` 0..1 its brightness (0 a dark glass bead), `changed` 0..1 amber (this report moved it; else pale violet), `squash` KIT's k about its foot (pass `impact(t, landedAt)`; −1 the stretch of a fall), `label` a figure; `bucket` kept and ignored |
| `Bucket` | each vessel its own size (`VESSEL_GEOM[id]`: 164 to 224 wide, 128 to 206 tall), feet | `id` picks the vessel: `recent` a woven basket, `time` a brass lota, `calendar` a wooden box, `weather` a clay pot, `now` a glass jar. `n` beads inside (at s 0.8): the first `changed` amber (or one flag per bead), `values` each one's brightness, `land` each one's squash k; `lit` (default: brightens as it fills); `gulp` the vessel's own small squash as beads land; `open` the box's lid. `bucketSlot(i, id)` where bead i rests, `bucketMouth(id)` where beads drop in (both in bucket units) |
| `NightTile` | 36 x 42, centre | a window in the wall of nights, as ART's panel 06 draws it: dark (the machine's far wall) until lit; lit in history's cream (`LAMP.glass`) or, for `tonight`, the citizen's amber with its glow. `kind` (plain; event a small star, large a big one, festival a string of festival lights (a sagging wire, five coloured bulbs across the top), rain streaks, marked faintly in the pane; tonight), `lit` 0..1, `glow` 0..1 a night's brightness (panel 06's 0.55 to 0.95). One piece for beat 3's wall (S2) and beat 6's orbit (S4) |
| `RowStrip` | 788 x 34, centre | one place on one night: `place` glyph (foodcourt, gate, road, hall, place), its 18 beads in the buckets' groups (6, 3, 3, 3, 3): `shown` (fractional), `changed` indices amber; `count` that night's reports there as lit windows in a small dark house (up to six) |
| `Lantern` | 76 x 120, centre, its hook 64 above | a model: violet glass (ART's `MODEL`) under an iron cap. `kind` (demand a globe, ttf a tall lantern with clock ticks, doubt a diamond with an eye), `agent` (its icon in the glass, in the agent's colour), `lit`, `k` (forming) |
| `Pool` | radius 140 at chance 1 (soft, to where it fades), centre | the forecast as the models' light: `chance` (area in proportion), `k` (grows from nothing), `tilt`, `color` (default the forecast's violet; pass amber only where a report changed it) |
| `TenEvenings` | 236 x 110 (two rows of five), centre | each evening a little sky over a lamp; `lit` (fractional) fills from the left, column by column; `rows` 2 (default) or 1; `tone` 'model' (default: the models' violet-white, a forecast) or 'amber' (the citizen's dusk); `tones[i]` overrides one evening (amber where a report changed it); `color` replaces the lamp's glow |
| `Pin` | 48 x 66, tip | a drop of light with a bright heart; `closed` 0..1 turns it the chief's green and draws the tick; `color` |
| `CalendarPage` | 160 x 180, centre | a tear-off calendar's page: warm paper, the month large on a rani band (76 units), the day under it (76 units); no weekday (`weekday` accepted, not drawn), so no word on it falls under 18 px (gate M3); `day`, `month` (default: the summit's evening), `mark` 0..1 rings the day in `ring` (default the citizen's amber, `LAMP.amber`), `r` (a swing) |
| `StopIcon` | 48 across, centre | `stop` 0..4, `on` 0..1 (lights amber with a glow) |

## Acting (cast/system/acting.tsx; sheet page 12, and page 13 for the agents at s 2)

Pure functions of a scene's t (ms) and the action's start; spread what they return. `c` is where the chief stands, `{ x, y, s }` as passed to `<Chief>`.

- `chiefLook(t, start, from, to, dur = 650)` returns pose keys `{ look, lean }`: a small turn the other way, the turn, a little past, home. `<Chief pose={{ ...chiefLook(t, 1200, -0.6, 0.9) }} />`. His head now moves 15 units per unit of look and his body leans with it.
- `chiefThrow(t, start, c, target, fly = 450)` returns `{ pose, held, slip, path, release, arrive }`: wind-up, the throw, the release at start + 300, follow-through, the arm home by start + 920. `holding={held ? <ReportCard compact .../> : undefined}`; once released draw `<ReportCard compact x={slip.x} y={slip.y} r={slip.r} />` while `slip.k < 1`; `path(u)` for a trail; the catch is at `arrive`.
- `agentCatch(t, at)` returns `{ pose, squash, flare }` for `<Agent {...agentCatch(t, arrive)} holding={t >= arrive ? slip : undefined} />`: both hands up from at − 300, a small recoil, the lantern flaring.
- `chiefTear(t, start, c, dur = 900)` returns `{ pose, split, halves, at }`: hold, pull (a tremble), the split at start + 0.6 dur with the halves springing apart. Before the split draw the slip between his hands; from it draw `<SlipHalf side={-1} agent="streetlights" {...halves[0]} />` and `<SlipHalf side={1} agent="women_safety" {...halves[1]} />` (x, y, r in scene units), then fly each from there.
- `chiefPlace(t, start, c, target, dur = 800)` returns `{ pose, light, landed }`: the hand rises palm down, presses down as he dips, his mint light travels from the hand to the target; draw `<ChiefLight x={light.x} y={light.y} k={light.k} />` and start the crew at `landed`.
- `<ThoughtDots t={t} start={start} from={chiefHeadAt(c, look)} to={target} />` (or `thoughtDots(...)` for the points): three dots on a rising arc, popping in turn 180 ms apart.
- `agentHold(id)` returns the props of one held moment of `agentAct` (broom mid-sweep, whistle up and blowing, the bulb lit by the ladder, the torch's beam out mid-stride, and the other four): `<Agent id={id} lit={1} gear {...agentHold(id)} />` for a step's end frame.
- `agentAct(id, t, start, dur = 1000)` returns `{ pose, tool, toolR, toolK, flare, squash, ladder }`: one second in character for each agent: sanitation sweeps a broom, traffic raises a hand and blows a whistle, streetlights lifts a bulb by its ladder and it warms on, women_safety walks with a torch, roads sets down a cone, water turns a wrench, emergency flashes, event_ops waves a flag. `<Agent id={id} lit={1} {...agentAct(id, t, 2000)} />`.
- `chiefHandAt(c, pose, side)` and `chiefHeadAt(c, look)` give his hand and head in scene units, for anything a scene attaches to him.
- New joints, usable directly: the chief's `lean`, `dip`, `pull`; the agent's `armB`, `bob`, `lean`, and the props `flare`, `tool`, `toolR`, `toolK`, `ladder`.

## Calls

- 23:20 World scale: an adult is 220 units at s 1 (the middle shot), 133 units a metre; every world thing at that scale. System pieces have their own sizes.
- 23:20 The seven names round 1 still exports (Citizen, Bin, Stall, CrewCart, Chief, Pin, StopIcon) stay round 1's in `cast/index.tsx` until ENGINE's merge removes round 1's scenes; the new ones are imported from the subfolders meanwhile.
- 23:20 The chief and the agents are drawn as figures (a lantern-headed keeper; small lantern-bodied helpers with their icon for a face), not icons in circles, which the brief names as slop. The look may restyle them.
- 23:20 The stub palette lives in `things/base.ts` (`PAL`) until ART's tokens land in `loop/art/`.
- 23:20 `people/rig.tsx` (one body, dressed) and `people/poses.ts` (every pose a beat asks for) are CAST-T's stubs; CAST-P owns them from about 00:30.
- 23:30 A report's words are laid out by the cast with Nunito's advance widths measured in the browser (canvas `measureText`, 100 px, weights 700 to 900, 9 Dec 2026), not by the browser's own text flow, so the scene and the card agree on where each word is. Words on a red mark stay dark ink: dark on that red is about 5.6 to 1, white on it about 3.2 to 1.
- 23:31 The old city's lamp has a cross-arm with two lanterns: a lamp with one small lantern on a 450-unit post read as a bare stick at 48 px.
- 23:32 Round 1's cast deleted once ENGINE's floor removed its scenes. Round 1's `PlaceLamp` stays (self-contained) because `loop/future-art.tsx` (LOOP's, round 1's closing page) still imports it; that file's `Stall` is now the new stall, about twice the old one's size at the same `s`, until LOOP redraws the closing page.

- 23:40 The look's colours by role (`LOOK` in `things/base.ts`) from `loop/trial/d1/kit.tsx`, `a.tsx` and `b.tsx`, until ART's tokens land; `PAL` kept unchanged for CAST-P's people.
- 23:44 Beads rest differently in each vessel: in the four opaque ones they heap in the open mouth (a pyramid), half hidden by the rim, so the light shows above it; in the glass jar they fill from the bottom. Each vessel's beads, mouth and size are in `VESSEL`; `bucketSlot(i)` without an id is the jar's, as the stub's was.
- 23:44 Each vessel carries a small mark of its bucket that is not a word (the lota an engraved clock, the box a calendar page, the pot a sun and a cloud, the jar a skyline): the names stay the scene's labels.
- 23:46 A bead's colour mixes from dark glass to pale violet (or amber) by its value; its glow grows with it. No filter: three circles and a highlight, so a row of 18 stays cheap.
- 23:50 The lamp is one lantern on a swan neck, as both picked trials drew it (d1's dead lamp, d3's sleeping lamp), with d3's personality: a face on its glass, asleep and drooping when dead, a yawn as it warms, a small smile when on. It reads at 48 px as a hooked post with a lit lantern. This replaces the 23:31 two-lantern call.
- 23:51 The auto is d1's auto (its canopy that sweeps down at the back), turned to face right; the passenger sits on the back bench in the open side.
- 23:53 The chief and the agents keep the 23:20 call (figures, not icons in circles) and gain d3's acting: eyes and brows on their lantern glass that look, blink and worry. The agent's icon is the light inside its glass; the chief's mark glows on his chest.
- 23:54 A row of the history is one place on one night: a place glyph, 18 beads, and that night's reports as lit windows; ten evenings fill a 2 by 5 block column by column from the left.
- 00:04 ART's tokens are the only colours: `LOOK` stays as the cast's names by role, each one a token or an OKLab mix of tokens, so the pieces keep their code and the palette has one source. Where a stub colour had no token (the bin's green, the banner's rani, the auto's two tones, the car's grey) it took the nearest of ART's cloths and materials (CLOTH.leaf, CLOTH.rani, CLOTH.marigold with BRASS, STEEL).
- 00:04 No ink outlines: the silhouettes that had an outline or an offset rim copy (vessels, bin, car, cart, lantern glass, the chief's coat, the agent's glass) use ART's `RimShape` on the key's side; inner lines (a bin's ribs, a box's planks, a basket's weave) are in the material's shade tone. Iron parts (a lamp's frame, a lantern's cap and bar, an arm) stay as stroked shapes in IRON's shade: they are the thing, not an outline. The report card has no border; its dashed cream outline appears only as it drains (beat 2's hold).
- 00:05 The night tile follows panel 06: a window shape (36 x 42, round corners), history's nights in cream at varying brightness, tonight in amber with a glow; a night's kind is only a faint mark in the pane, so a wall of hundreds reads as windows, not icons.
- 00:05 Lanterns are the models, so they are violet (ART: violet is the models); the agent shows only as its icon's colour in the glass. The forecast's pool defaults to the models' violet; beat 5 already passes its own colours.
- 00:38 (list 2) Ten evenings take a `tone`, 'model' by default, so beat 5's forecast is not amber on every place; one evening can be amber (`tones`). S1 can drop its stand-in.
- 00:40 (list 2) The reading test in ART's night and machine (sheet pages 10 and 11: the wide shot, then 48 px): the only piece that vanished was the dead lamp's iron post and neck on the machine's dark. Its rim now holds when it is dead (the iron catches the other lamps), and every rim keeps at least ART's wide width on the stage (`rimW(s)` in `things/base.ts`), so a rim does not shrink away at the wide shot or at 48 px.
- 00:41 (list 3) The chief carries his own light: his lantern head is mint (the chief's colour) and lights his shoulders, hands and the card he reads from above, with a mint pool at his feet; coat and head match LOOP's council (`ring/council.tsx`), so it is one chief. The chest mark is gone (the council has none); a mint stripe runs down his coat instead.
- 00:41 (list 3) A card an agent holds (`ReportCard compact`) is a small glowing slip in its agent's colour: dim paper lit from within, its lines as light, its own glow. The full card stays warm paper with words.
- 00:50 (list 4) The calendar page's ring is amber by default (`ring` for any other colour): red belongs only to a report's mark. S1 can drop its own amber ring.
- 01:04 (list 5) The festival night's mark is a string of festival lights, not a diya (a diya reads as a religious symbol, which the brief does not allow): a wire sagging across the window's top from (-16, -15) through its low point (0, -8) to (16, -15), with five bulbs of radius 2.9 hanging 2.6 below it at t 0.12, 0.31, 0.5, 0.69, 0.88, in rose, marigold, sky, leaf and rani (ART's CLOTH, lit tone). The kind is still 'festival'. S2 draws the same mark in its batched wall.
- 01:22 (list 6) The calendar page is a tear-off page with two big words: the month at 64 units on its band, the day at 80 (gate M3). The weekday is dropped (at 22 units it was a 6.6 px word in beat 2's room); the prop is still accepted so no scene's call changes. `capture.mjs words --steps 2.1,5.1` at 1280x720: 0 under 18 px; "Dec" is 19.2 px at 2.1.
- 01:40 (list 7) Acting for the chief and the agents as pure functions of t (`system/acting.tsx`); every action anticipates, moves, settles, never bounces. The agents' tools are drawn in ART's materials and follow the arm. At s 2 the agents read as the same characters (sheet page 13).
- 02:02 (list 8) The calendar's month is 76 units on a taller band (the day 76, its ring 45): "Dec 14" measures 21.1 px on 2.1 at 1280x720 (S2 now draws the page smaller than at 01:22), 26.8 at 1440x900, 33 at 1920x1080; `capture.mjs words --steps 2.1,5.1` at all three sizes: 0 under 18 px on 6 screens.
- 02:28 (list 9) Each agent has its department's own body, driven by its id, so it reads from its outline alone at 60 px: sanitation a squat round pot on a wide foot, traffic tall and narrow on two straight legs, women safety a long cloak with a hood and a small lantern window, streetlights a small lantern high on long splayed legs, roads a broad block, water a drop, emergency a hexagon, event ops a bell. The head (hood top at −136, eyes at −114) and the shoulders (±30, −88) stay where they were, so held cards, hands and S1's own hats still land. The chest icon is a small emblem (18 units, was 34). `gear` (default off) draws S1's four hats from its `Gear` plus the other four, in ART's tokens with no outlines; S1 can switch and drop its own. `agentHold(id)` gives each agent's held pose with its tool for a step's end frame. The chief is broader (hem ±62), stands on two boots, and has his own mint lantern on a staff planted at his back side (`staff`, default on); `chiefHandAt` and `chiefHeadAt` are unchanged.
- 00:06 The vessels' measures are `VESSEL_GEOM`, so a scene can import ART's `VESSEL` (each bucket's vessel and tone) and the cast together.

## Commits

- `ec0a135` 23:24 the stubs: every piece, typed; the build and both type-checks pass. **The lead may merge this now.**
- `22b93f3` 23:28 the cast sheet (eight pages), the reach for the phone and the chief, the throwaway sheet page.
- `31a53cf` 23:31 the report card's measured layout and lift-off; the two-lantern lamp; the stall's vendor.
- (merge of loop2 at `05427bd`, ENGINE's floor) then `7f46e67` 23:32 round 1's cast deleted; the contract's names exported from `cast/index.tsx`. **Merged into loop2 at `7e22157`.**
- (merge of loop2 at `ac4dff6`: KIT, SETS, FIGS, the trials) then `8edb452` 23:47 the five vessels and the bead of light; `LOOK`; the sheet's vessels page.
- `7dfe4d8` 23:53 the things in the look; the lamp with one lantern and its personality; `lampLevel`; d1's auto.
- `f7c3eba` 23:55 the system in the look: lantern figures with eyes, lanterns, nights, rows, pools, ten evenings, pins, the calendar page, the stops.
- `a3101f1` 23:56 the sheet refreshed (nine pages); this file's tables and calls for the look.
- `84195c2` 23:58 follow-through (the lamp's and the lanterns' swing, the pin's and the agent's squash); `Spark` (a report in flight in its colour).
- (merge of loop2 at `fcd206f`: ART) then `8618283` 00:05 every colour from ART's tokens, no ink outlines, ART's Bead, NightTile as panel 06's window, violet lanterns and pool, the warm phone.
- `346a8fb` 00:06 the vessels' measures renamed `VESSEL_GEOM`.
- (merge of loop2) then list 9: a body per department, `gear`, `agentHold`, the chief's staff, boots and breadth; sheet page 14 (the agents' silhouettes).
- (merge of loop2) then list 7: the acting helpers, the chief's and the agents' new joints and tools, sheet pages 12 and 13.
- (merge of loop2) then list 6: the calendar page redrawn for gate M3.
- (merge of loop2) then list 5: the festival night's string of lights.
- (merge of loop2) then list 4: the calendar's ring amber, with `ring`.
- (merge of loop2) then list 3: the chief under his own mint lantern; the agents' slips.
- (merge of loop2) then list 2: ten evenings' `tone` and `tones`; rims that hold at small sizes; the dead lamp's rim; sheet pages 10 and 11 (the reading test in ART's night and machine).
