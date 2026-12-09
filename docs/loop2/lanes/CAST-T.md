# CAST-T: the things and the system's pieces (B14)

Brief: `docs/briefs/B14-loop-round-2.md` ("The contracts", the `loop/cast/` block; "CAST-P, CAST-T and SETS"). Owns `loop/cast/things/`, `loop/cast/system/`, `loop/cast/index.tsx`, `loop/cast/sheet.tsx`, and the stubs in `loop/cast/people/` until CAST-P takes that folder over (about 00:30 IST). Worktree branch: `worktree-agent-a95dc577c635ea854`. Port 5406.

## State

- **Stubs: landed** (see "Commits"). Every piece in the contract exists, typed, drawn about its origin, taking `{ x, y, s }`, a Pose or a progress and its own few props; none reads the clock.
- Open: the cast sheet (`?cast`), the construction (proportions, rigs, states), then the chosen look (after 00:29), full quality by 01:59.

## How to use the cast (for the scene lanes)

- **Import.** `import { ... } from '../cast'` for everything except the seven names round 1 still holds in `cast/index.tsx` until ENGINE's merge deletes round 1's scenes: import `Citizen` from `'../cast/people'`, `Bin`, `Stall`, `CrewCart` from `'../cast/things'`, `Chief`, `Pin`, `StopIcon` from `'../cast/system'`. The subfolder paths stay valid for good.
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
| `ReportCard` | 400 wide, centre | `id` (garbage, traffic, dark); `words`, `time` (default: the summit's sample report); `lit` (words lit, fractional); `hot` [from, to) word range in red, `hotK`; `empty` 0..1 drains to an outline; `compact` |
| `Bin` | 92 x 124, feet | `full` 0..1: shut, brimming, overflowing with a spill |
| `StreetLamp` | 440 tall, feet | `on` 0..1 (a flicker is the scene's numbers), `pool` |
| `Car` | 520 x 186, feet | `color`, `lights`, `brake`, `flip` |
| `Auto` | 360 x 264, feet | `lights`, `flip`; `children` drawn in the cabin at `AUTO_SEAT` |
| `Stall` | 336 x 326, feet | `bulb` 0..1, `stripe` |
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

## Commits

(filled as they land)
