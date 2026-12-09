# CAST-T: the things and the system's pieces (B14)

Brief: `docs/briefs/B14-loop-round-2.md` ("The contracts", the `loop/cast/` block; "CAST-P, CAST-T and SETS"). Owns `loop/cast/things/`, `loop/cast/system/`, `loop/cast/index.tsx`, `loop/cast/sheet.tsx`, and the stubs in `loop/cast/people/` until CAST-P takes that folder over (about 00:30 IST). Worktree branch: `worktree-agent-a95dc577c635ea854`. Port 5406.

## State

- **Stubs: landed** (see "Commits"). Every piece in the contract exists, typed, drawn about its origin, taking `{ x, y, s }`, a Pose or a progress and its own few props; none reads the clock.
- **The cast sheet: landed** (`cast/sheet.tsx`: `CastSheet({ page, native? })`, `SHEET_PAGES` = 8). Pages: 1 the three citizens at close, middle, wide; 2 the crews, the vendor and the crowd; 3 beat 1's poses; 4 beats 5 and 6's poses; 5 the things at middle and wide with a citizen for scale; 6 the things' states (bin, lamp, phone, report card); 7 the system's pieces and states; 8 the reading test (every piece 48 px tall at 1280x720). Drawn in 1600 x 900; scaled to `SAFE_W` while the engine still has round 1's 1200, `native` skips that.
- **Construction, so far:** one world scale; the people's rig with a face (eyes that look, brows that worry or ease, a mouth, a head that turns back), weight shift, shrug, two-bone arms and legs, the phone lifted by a two-bone reach with its light on the face, a stride; 22 named poses; the things' states; the chief's read by reach. The report card laid out by Nunito's measured widths (`things/type.ts`), so a scene knows where each word sits (`cardGeom`, `cardSpanAt`) and lifts it off from exactly there (`CardWords`); its red marks draw on like a highlighter; `gone` leaves the lifted words' gaps. The old city's lamp with two lanterns (reads at 48 px). All in the stub palette (`PAL`), not yet in any look.
- **Round 1's cast is gone** (`7f46e67`, after ENGINE's floor `f502235`): `draw.tsx`, `paint.tsx`, `trial.tsx` deleted; `cast/index.tsx` exports only the new cast, under the contract's names, plus round 1's `PlaceLamp`, kept self-contained for round 1's closing page (`loop/future-art.tsx`, LOOP's) until LOOP redraws it.
- Open: the look (after 00:29) and ART's tokens (by 00:49); the things and the system's pieces at full quality by 01:59.

## Hand-back 1 (23:29 IST)

- Landed: stubs (`ec0a135`), the sheet (`22b93f3`). The build, `tsc -p .` and `tsc -p api` pass.
- Sheet frames: `$OUT2/cast-t/sheet-p1-1280.png` to `sheet-p8-1280.png`, and the same at 1920 (`-1920.png`). Filmed from the throwaway full-frame page `cast/dev/` (`npx vite src/components/story/loop/cast/dev --config src/components/story/loop/dev/vite.config.ts --port 5406`, `?page=N`), with a scratch Playwright script on `scripts/reel/paths.mjs`'s `launch()`; no console errors.
- Hidden: nothing; nothing ships from the sheet or `cast/dev/`.
- Perf: not measured (no scene uses the cast yet).
- For the lead: merge `22b93f3` (it includes the stubs). The sheet's ReportCards show appendix C's words from the sheet's own stand-in only while `loop.figs.json` has no `summit`; scenes read the files.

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
| `Phone` | 22 x 40, centre | `glow` 0..1, `r` |
| `ReportCard` | 400 wide, centre | `id` (garbage, traffic, dark); `words`, `time` (default: the summit's sample report); `lit` (words lit, fractional); `hot` one or more [from, to) word ranges marked red, `hotK` 0..1 draws the mark on; `gone` word ranges lifted off (gaps); `empty` 0..1 drains to an outline; `compact`. `cardGeom(id)` gives its size and every word's place; `cardSpanAt(g, from, to, { x, y, s, r })` where a span sits in the scene; `CardWords` draws lifted words exactly as the card did |
| `Bin` | 92 x 124, feet | `full` 0..1: shut, brimming, overflowing with a spill |
| `StreetLamp` | 450 tall, 150 across its arm, feet | `on` 0..1, or [left, right] for its two lanterns (a flicker is the scene's numbers), `pool`; `LAMP_LIGHTS` where the lanterns hang |
| `Car` | 520 x 186, feet | `color`, `lights`, `brake`, `flip` |
| `Auto` | 360 x 264, feet | `lights`, `flip`; `children` drawn in the cabin at `AUTO_SEAT` |
| `Stall` | 336 x 326, feet | `bulb` 0..1, `stripe`; `children` (the vendor) drawn behind the counter |
| `CrewCart` | 220 x 140, feet | `roll` (degrees), `load` 0..1, `flip` |
| `Cone` | 60 x 92, feet | |
| `Banner` | `w` x 380, feet | `sway` −1..1, `text` (a label a beat names) |

## The system's pieces (cast/system/)

| Piece | Size at s 1 | States |
| --- | --- | --- |
| `Chief` | 260 tall, feet | Pose: `look` −1..1, `read` 0..1 (both hands lift a card), `armF`, `armB` (degrees out from hanging), `glow`; `holding` at the front hand |
| `Agent` | 150 tall, feet | `id`, `lit` 0..1; Pose: `armF` (100 holds a card up), `look`; `holding` |
| `Token` | 40 across, centre | `bucket`, `changed` 0..1 (amber), `label` |
| `Bucket` | 180 x 190, feet | `id`, `n` tokens inside, the first `changed` amber, `lit`; `BUCKET_MOUTH`, `bucketSlot(i)` |
| `NightTile` | 36 x 36, centre | `kind` (plain, event, large, festival, rain, tonight), `lit` |
| `RowStrip` | 788 x 34, centre | `shown` cells (fractional), `changed` cell indices, `count` |
| `Lantern` | 76 x 120, centre | `kind` (demand, ttf, doubt), `agent`, `lit`, `k` (forming) |
| `Pool` | radius 140 at chance 1, centre | `chance` (area in proportion), `k` (grows from nothing), `tilt`, `color` |
| `TenEvenings` | 340 x 44, centre | `lit` (fractional), `rows` 1 or 2 |
| `Pin` | 48 x 66, tip | `closed` 0..1, `color` |
| `CalendarPage` | 160 x 180, centre | `day`, `month`, `weekday` (default: the summit's evening), `mark` 0..1 |
| `StopIcon` | 48 across, centre | `stop` 0..4, `on` 0..1 |

## Calls

- 23:20 World scale: an adult is 220 units at s 1 (the middle shot), 133 units a metre; every world thing at that scale. System pieces have their own sizes.
- 23:20 The seven names round 1 still exports (Citizen, Bin, Stall, CrewCart, Chief, Pin, StopIcon) stay round 1's in `cast/index.tsx` until ENGINE's merge removes round 1's scenes; the new ones are imported from the subfolders meanwhile.
- 23:20 The chief and the agents are drawn as figures (a lantern-headed keeper; small lantern-bodied helpers with their icon for a face), not icons in circles, which the brief names as slop. The look may restyle them.
- 23:20 The stub palette lives in `things/base.ts` (`PAL`) until ART's tokens land in `loop/art/`.
- 23:20 `people/rig.tsx` (one body, dressed) and `people/poses.ts` (every pose a beat asks for) are CAST-T's stubs; CAST-P owns them from about 00:30.
- 23:30 A report's words are laid out by the cast with Nunito's advance widths measured in the browser (canvas `measureText`, 100 px, weights 700 to 900, 9 Dec 2026), not by the browser's own text flow, so the scene and the card agree on where each word is. Words on a red mark stay dark ink: dark on that red is about 5.6 to 1, white on it about 3.2 to 1.
- 23:31 The old city's lamp has a cross-arm with two lanterns: a lamp with one small lantern on a 450-unit post read as a bare stick at 48 px.
- 23:32 Round 1's cast deleted once ENGINE's floor removed its scenes. Round 1's `PlaceLamp` stays (self-contained) because `loop/future-art.tsx` (LOOP's, round 1's closing page) still imports it; that file's `Stall` is now the new stall, about twice the old one's size at the same `s`, until LOOP redraws the closing page.

## Commits

- `ec0a135` 23:24 the stubs: every piece, typed; the build and both type-checks pass. **The lead may merge this now.**
- `22b93f3` 23:28 the cast sheet (eight pages), the reach for the phone and the chief, the throwaway sheet page.
- `31a53cf` 23:31 the report card's measured layout and lift-off; the two-lantern lamp; the stall's vendor.
- (merge of loop2 at `05427bd`, ENGINE's floor) then `7f46e67` 23:32 round 1's cast deleted; the contract's names exported from `cast/index.tsx`. **Merge this one.**
