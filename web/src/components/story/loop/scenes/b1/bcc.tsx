// BCC on summit night, as beats 1 and 5 see it (S1): SETS's BccSet (the hall, the forecourt, the near ground with the dead
// lamp, Gate 2 and the food court), and on its near ground CAST's people and things where SETS's anchors put them. A picture
// of its state: it never reads the clock. Dusk to night is one set by its hour (SET_HOURS: dusk to night); the cast is the
// set's children (under its foreground), and the set's lights and the scene's own share one bloom.
import type { ReactNode } from 'react'
import { AUTO_SEAT, Auto, Bin, Car, Citizen, Crowd, VendorAtStall, Volunteer, guideAtGate, type Pose } from '../../cast'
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
 * about 0.75): the food court under its lamps and strings, the auto under Gate 2's lanterns, and the parking road dark,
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
  /** The food court's bins: 1 overflowing, 0 emptied. */
  heap: number
  /** Gate 2's queue: how far the auto has rolled on (units); 0 stuck. */
  roll: number
  /** How far the two cars have rolled on (default roll): they go on out of the frame, clear of the crews. */
  rollCars?: number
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
/** The dark road's cold: a blue shadow over the parking road while its lamp is dead (gone as the lamp is relit). */
const COLD = '#14244E'

export function Bcc(s: BccState) {
  const n = Math.max(0, Math.min(1, s.night))
  const posed = (w: Who | undefined, seed: number): Pose | undefined => (w ? { ...idle(s.life, seed), ...w.pose } : undefined)
  const rollCars = s.rollCars ?? s.roll
  const brake = (i: number) => (rollCars > 4 ? 0 : 0.6 + 0.4 * Math.max(0, sway(40 + i, s.life, 0.6)))
  const set = { calm: s.calm ?? 0, lamp: s.lamp, view: s.view }
  const at = (a: { x: number; y: number; s: number }, dx = 0) => ({ x: a.x + dx, y: a.y, s: sAt(a) })
  const hour = SET_HOURS.dusk + (SET_HOURS.night - SET_HOURS.dusk) * n
  return (
    <g>
      <BccSet hour={hour} uid={s.uid ?? 's1'} {...set} stalls={false}>
      <Layer depth={DEPTH.near}>
        {/* The places filled: a vendor at each stall, the queue on foot for Gate 2 and the volunteer guiding it in. */}
        {SPOT.stalls.map((a, i) => <VendorAtStall key={i} {...at(a)} life={s.life} seed={i + 1} bulb={1} light={IN_LIGHT.vendor} />)}
        <Crowd {...at(SPOT.crowd)} count={6} rows={2} w={420} facing={1} seed={5} life={s.life} light={IN_LIGHT.crowd} />
        <Volunteer {...at(SPOT.volunteer)} pose={guideAtGate(s.life, 2)} light={IN_LIGHT.volunteer} />
        {/* the dark road, cold blue while its lamp is out */}
        <defs>
          <radialGradient id={`${s.uid ?? 's1'}-cold`}>
            <stop offset="0" stopColor={COLD} stopOpacity={0.75} />
            <stop offset="0.6" stopColor={COLD} stopOpacity={0.45} />
            <stop offset="1" stopColor={COLD} stopOpacity={0} />
          </radialGradient>
        </defs>
        {s.lamp < 1 && <ellipse cx={SPOT.lamp.x + 60} cy={700} rx={460} ry={300} fill={`url(#${s.uid ?? 's1'}-cold)`} opacity={1 - s.lamp} />}
        {SPOT.queue.map((q, i) => (
          <Car key={i} {...at(q, rollCars * (1 + 0.1 * i))} color={CAR_COLOR[i]} brake={brake(i)} lights={0.4 + 0.6 * n} />
        ))}
        {JAM.map((c, i) => (
          <Car key={`j${i}`} x={c.x + rollCars * (1.15 + 0.1 * i)} y={JAM_Y} s={sAt({ s: 1 + (JAM_Y - 760) * 0.0024 })} color={c.c} brake={brake(i + 2)} lights={0.4 + 0.6 * n} />
        ))}
        <Auto {...at(SPOT.auto, s.roll)} lights={0.4 + 0.6 * n}>
          {s.passenger && <Citizen who="auto" x={AUTO_SEAT.x + (s.passenger.dx ?? 0)} y={AUTO_SEAT.y} s={1} pose={posed(s.passenger, 17)} light={s.passenger.light ?? IN_LIGHT.passenger} />}
        </Auto>
        <Bin {...at(SPOT.bins, 12)} full={s.heap} />
        <Bin {...at(SPOT.bins, 34)} full={s.heap * 0.8} />
        {s.man && <Citizen who="foodcourt" {...at(SPOT.man, s.man.dx)} pose={posed(s.man, 11)} light={s.man.light ?? IN_LIGHT.man} />}
        {s.woman && <Citizen who="road" {...at(SPOT.woman, s.woman.dx)} s={sAt(SPOT.woman) * CHEAT} pose={posed(s.woman, 23)} light={s.woman.light ?? IN_LIGHT.woman} />}
        {s.add}
      </Layer>
      </BccSet>
      <Lights mode={LIGHT.bloom.world} blur={LIGHT.bloom.blur}>
        <BccLights hour={hour} lamp={s.lamp} />
        {s.glow}
      </Lights>
    </g>
  )
}
