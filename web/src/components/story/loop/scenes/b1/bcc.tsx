// BCC on summit night, as beats 1 and 5 see it (S1): SETS's BccSet (the hall, the forecourt, the near ground with the dead
// lamp, Gate 2 and the food court), and on its near ground CAST's people and things where SETS's anchors put them. A picture
// of its state: it never reads the clock. Dusk to night is one set by its hour (SET_HOURS: dusk to night); the cast is the
// set's children (under its foreground), and the set's lights and the scene's own share one bloom.
import { memo, type ReactNode } from 'react'
import { AUTO_SEAT, Auto, Bin, BinBag, Car, Citizen, Crowd, VendorAtStall, Volunteer, guideAtGate, type Pose } from '../../cast'
import type { Light } from '../../cast/people'
import { idle } from '../../cast/people/acts'
import { LAMP, LIGHT, PHONE } from '../../art'
import { Layer, Lights, sway } from '../../kit'
import { BccLights, BccSet, SET_HOURS } from '../../sets'
import type { View } from '../../engine/kit'
import { CHEAT, DEPTH, SPOT, sAt } from './staging'

export interface Who {
  pose: Pose
  dx?: number
  /** The light the figure stands in (CAST-P's Light); default its place's own (IN_LIGHT). */
  light?: Light
}

/**
 * Each place's light at night (CAST-P, 00:08: people read dark at night, so a figure inside a lamp's pool is raised to
 * about 0.75): the food court under its lamps and strings, the auto under Gate 2's lamps, and the parking road dark,
 * her face lit only by her phone.
 */
export const IN_LIGHT: Record<'man' | 'passenger' | 'woman' | 'crowd' | 'volunteer' | 'vendor', Light> = {
  // The vendors at the stalls, each under the stall's own bulb (CAST-P's Light now names its side: lead, 00:48)
  vendor: { k: 0.72, side: 1, color: LAMP.warm, rim: 0.8 },
  man: { k: 0.75, side: 1, color: LAMP.warm, rim: 0.9 },
  passenger: { k: 0.62, side: 1, color: LAMP.warm, rim: 0.7 },
  // the dark road: dark round her, but her phone's warm screen lights her face and rims her (the warmest figure in the hold)
  // Gate 2's queue and volunteer, in the light of the gate's lamps and the hall
  crowd: { k: 0.5, side: 1, color: LAMP.warm, rim: 0.5 },
  volunteer: { k: 0.68, side: 1, color: LAMP.warm, rim: 0.8 },
  woman: { k: 0.5, side: 1, color: PHONE.onFace, rim: 0.95 },
}

export interface BccState {
  /** 0 dusk, 1 night. */
  night: number
  /** The dead lamp on the parking road: 0 dead, 1 lit. */
  lamp: number
  /** S1 list 9: the overhead lamps' bloom read at this hour instead (an earlier hour is dimmer); default the set's own. */
  lampHour?: number
  /** The food court's bins: 1 overflowing, 0 emptied. */
  heap: number
  /** Gate 2's queue: how far the auto has rolled on (units); 0 stuck. */
  roll: number
  /** How far the two cars have rolled on (default roll): they go on out of the frame, clear of the crews. */
  rollCars?: number
  /** The near cars' brake lights 0..1 (S1 list 6: on when they stop); default, on whenever they have not rolled on. */
  brakes?: number
  /** The evening's calm (SETS): 0 the jam's brake lights redden the road, 1 gone. */
  calm?: number
  man?: Who
  passenger?: Who
  woman?: Who
  /** Extra things on the near ground (crews in beat 5), drawn over the people. */
  add?: ReactNode
  /** The scene's own light sources (sparks, phones, the relit lamp's heart), in the set's one bloom; in the camera's units. */
  glow?: ReactNode
  life: number
  view: View
  uid?: string
}

const CAR_COLOR = ['#D35F5F', '#5E7FA8']
/** Gate 2's jam (S1 list 3, item 2): a nearer lane of cars bumper to bumper under the arch, brake lights red, so the
 * picture says the report before the card does. They roll out with the far lane when the gate opens (beat 5). */
const JAM = [{ x: 840, c: '#8B6FB0' }, { x: 1010, c: '#C9A44B' }, { x: 1250, c: '#4F8F86' }, { x: 1490, c: '#B5726A' }]
const JAM_Y = 884
/** Litter round the overflowing bins (offsets from the bins' anchor, world units). */
const LITTER = [
  { x: -18, y: 12, w: 7, r: 20, c: '#D9CBB0' }, { x: 26, y: 14, w: 6, r: -30, c: '#B9C7A0' }, { x: 52, y: 9, w: 8, r: 12, c: '#E0B87A' },
  { x: 96, y: 13, w: 6, r: 40, c: '#D9CBB0' }, { x: 8, y: 16, w: 5, r: -8, c: '#C99A8A' }, { x: 118, y: 8, w: 7, r: -22, c: '#B9C7A0' },
]
/** The dark road's cold: a blue shadow over the parking road while its lamp is dead (gone as the lamp is relit). */
const COLD = '#0C1434'

const at = (a: { x: number; y: number; s: number }, dx = 0) => ({ x: a.x + dx, y: a.y, s: sAt(a) })

/** The standing cast's life clock steps this often (8 a second): their breath, a slow sway of the hip and a blink. */
const STAND_STEP = 125

/**
 * EDGE, B16's frame budget: the near ground's standing cast, the vendors at their stalls and Gate 2's queue on foot, on
 * a life clock that steps 8 times a second. Their idle (a breath over 3.6 s, a slow sway, a 140 ms blink) moves well
 * under a pixel in a step, so it reads the same, and their rigs are drawn again on one frame in 7 instead of every
 * frame (they were most of beat 1's work). The volunteer (her guiding arm), the cars (their brake lights), the auto's
 * passenger and the two who report stay on the full clock.
 */
const Standing = memo(function Standing({ life }: { life: number }) {
  return (
    <>
      {SPOT.stalls.map((a, i) => <VendorAtStall key={i} {...at(a)} life={life} seed={i + 1} bulb={1} light={IN_LIGHT.vendor} />)}
      <Crowd {...at(SPOT.crowd)} count={6} rows={2} w={420} facing={1} seed={5} life={life} light={IN_LIGHT.crowd} />
    </>
  )
})

/** The food court's bins and the overflow at their feet (list 3, item 2): bags and litter while they are full, gone when
 * sanitation has emptied them (beat 5). A picture of `heap` alone, so it is drawn again only when the heap changes. */
const Bins = memo(function Bins({ heap }: { heap: number }) {
  return (
    <>
      <Bin {...at(SPOT.bins, 12)} full={heap} />
      <Bin {...at(SPOT.bins, 34)} full={heap * 0.8} />
      {heap > 0.3 && (
        <g opacity={Math.min(1, (heap - 0.3) / 0.4)}>
          <BinBag x={SPOT.bins.x - 2} y={SPOT.bins.y + 8} s={sAt(SPOT.bins) * 1.05} r={-14} />
          <BinBag x={SPOT.bins.x + 74} y={SPOT.bins.y + 10} s={sAt(SPOT.bins) * 0.95} r={18} />
          {LITTER.map((l, i) => (
            <rect key={i} x={SPOT.bins.x + l.x} y={SPOT.bins.y + l.y} width={l.w} height={l.w * 0.6} rx={1} fill={l.c} opacity={0.85} transform={`rotate(${l.r} ${SPOT.bins.x + l.x} ${SPOT.bins.y + l.y})`} />
          ))}
        </g>
      )}
    </>
  )
})

export function Bcc(s: BccState) {
  const n = Math.max(0, Math.min(1, s.night))
  const posed = (w: Who | undefined, seed: number): Pose | undefined => (w ? { ...idle(s.life, seed), ...w.pose } : undefined)
  const rollCars = s.rollCars ?? s.roll
  const brake = (i: number) => (s.brakes !== undefined ? s.brakes : rollCars > 4 ? 0 : 1) * (0.6 + 0.4 * Math.max(0, sway(40 + i, s.life, 0.6)))
  const set = { calm: s.calm ?? 0, lamp: s.lamp, view: s.view }
  const hour = SET_HOURS.dusk + (SET_HOURS.night - SET_HOURS.dusk) * n
  return (
    <g>
      <BccSet hour={hour} uid={s.uid ?? 's1'} {...set} stalls={false}>
      <Layer depth={DEPTH.near}>
        {/* The places filled: a vendor at each stall, the queue on foot for Gate 2 and the volunteer guiding it in. */}
        <Standing life={Math.floor(s.life / STAND_STEP) * STAND_STEP} />
        <Volunteer {...at(SPOT.volunteer)} pose={guideAtGate(s.life, 2)} light={IN_LIGHT.volunteer} />
        {/* the dark road, cold blue while its lamp is out */}
        <defs>
          <radialGradient id={`${s.uid ?? 's1'}-cold`}>
            <stop offset="0" stopColor={COLD} stopOpacity={0.9} />
            <stop offset="0.6" stopColor={COLD} stopOpacity={0.62} />
            <stop offset="1" stopColor={COLD} stopOpacity={0} />
          </radialGradient>
        </defs>
        {s.lamp < 1 && <ellipse cx={SPOT.lamp.x + 60} cy={700} rx={460} ry={300} fill={`url(#${s.uid ?? 's1'}-cold)`} opacity={1 - s.lamp} />}
        {/* its bulb visibly dead: grey glass, a broken filament, no light */}
        {s.lamp < 0.3 && (
          <g transform={`translate(${SPOT.lampHead.x} ${SPOT.lampHead.y + 22})`} opacity={1 - s.lamp / 0.3}>
            <ellipse cx={0} cy={0} rx={9} ry={12} fill="#2B2A38" stroke="#4A4858" strokeWidth={1.4} />
            <path d="M-4 4 L-2 -3 L1 2 M2 -1 L4 5" stroke="#6E6A7C" strokeWidth={1} fill="none" />
            <ellipse cx={-3} cy={-5} rx={2} ry={3} fill="#8C8AA8" opacity={0.35} />
          </g>
        )}
        {SPOT.queue.map((q, i) => (
          <Car key={i} {...at(q, rollCars * (1 + 0.1 * i))} color={CAR_COLOR[i]} brake={brake(i)} lights={0.4 + 0.6 * n} />
        ))}
        {JAM.map((c, i) => (
          <Car key={`j${i}`} x={c.x + rollCars * (1.15 + 0.1 * i)} y={JAM_Y} s={sAt({ s: 1 + (JAM_Y - 760) * 0.0024 })} color={c.c} brake={brake(i + 2)} lights={0.4 + 0.6 * n} />
        ))}
        <Auto {...at(SPOT.auto, s.roll)} lights={0.4 + 0.6 * n}>
          {s.passenger && <Citizen who="auto" x={AUTO_SEAT.x + (s.passenger.dx ?? 0)} y={AUTO_SEAT.y} s={1} pose={posed(s.passenger, 17)} light={s.passenger.light ?? IN_LIGHT.passenger} />}
        </Auto>
        <Bins heap={s.heap} />
        {s.man && <Citizen who="foodcourt" {...at(SPOT.man, s.man.dx)} pose={posed(s.man, 11)} light={s.man.light ?? IN_LIGHT.man} />}
        {s.woman && <Citizen who="road" {...at(SPOT.woman, s.woman.dx)} s={sAt(SPOT.woman) * CHEAT} pose={posed(s.woman, 23)} light={s.woman.light ?? IN_LIGHT.woman} />}
        {s.add}
      </Layer>
      </BccSet>
      <Lights mode={LIGHT.bloom.world} blur={LIGHT.bloom.blur}>
        <BccLights hour={s.lampHour ?? hour} lamp={s.lamp} />
        {s.glow}
      </Lights>
    </g>
  )
}
