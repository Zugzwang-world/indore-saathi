// BCC on summit night, as beats 1 and 5 see it (S1): SETS's BccSet (the hall, the forecourt, the near ground with the dead
// lamp, Gate 2 and the food court), and on its near ground CAST's people and things where SETS's anchors put them. A picture
// of its state: it never reads the clock. Dusk to night is the dusk set under the night set, faded (SETS has three times).
import type { ReactNode } from 'react'
import { AUTO_SEAT, Auto, Bin, Car, Citizen, type Pose } from '../../cast'
import { Layer, sway } from '../../kit'
import { BccSet } from '../../sets'
import type { View } from '../../engine/kit'
import { CHEAT, DEPTH, SPOT, sAt } from './staging'

export interface Who { pose: Pose; dx?: number }

export interface BccState {
  /** 0 dusk, 1 night. */
  night: number
  /** The dead lamp on the parking road: 0 dead, 1 lit. */
  lamp: number
  /** The food court's bins: 1 overflowing, 0 emptied. */
  heap: number
  /** Gate 2's queue: how far the cars have rolled on (units); 0 stuck. */
  roll: number
  /** The evening's calm (SETS): 0 the jam's brake lights redden the road, 1 gone. */
  calm?: number
  man?: Who
  passenger?: Who
  woman?: Who
  /** Extra things on the near ground (crews in beat 5), drawn over the people. */
  add?: ReactNode
  life: number
  view: View
  uid?: string
}

const CAR_COLOR = ['#D35F5F', '#5E7FA8']

export function Bcc(s: BccState) {
  const n = Math.max(0, Math.min(1, s.night))
  const breath = (seed: number) => 0.5 + 0.5 * sway(seed, s.life, 0.27)
  const posed = (w: Who | undefined, seed: number): Pose | undefined => (w ? { breath: breath(seed), ...w.pose } : undefined)
  const brake = (i: number) => (s.roll > 4 ? 0 : 0.6 + 0.4 * Math.max(0, sway(40 + i, s.life, 0.6)))
  const set = { calm: s.calm ?? 0, lamp: s.lamp, view: s.view }
  const at = (a: { x: number; y: number; s: number }, dx = 0) => ({ x: a.x + dx, y: a.y, s: sAt(a) })
  return (
    <g>
      {n < 1 && <BccSet time="dusk" uid={`${s.uid ?? 's1'}-d`} {...set} />}
      {n > 0 && (
        <g opacity={n}>
          <BccSet time="night" uid={`${s.uid ?? 's1'}-n`} {...set} />
        </g>
      )}
      <Layer depth={DEPTH.near}>
        {SPOT.queue.map((q, i) => (
          <Car key={i} {...at(q, s.roll * (1 + 0.1 * i))} color={CAR_COLOR[i]} brake={brake(i)} lights={0.4 + 0.6 * n} />
        ))}
        <Auto {...at(SPOT.auto, s.roll)} lights={0.4 + 0.6 * n}>
          {s.passenger && <Citizen who="auto" x={AUTO_SEAT.x + (s.passenger.dx ?? 0)} y={AUTO_SEAT.y} s={1} pose={posed(s.passenger, 17)} />}
        </Auto>
        <Bin {...at(SPOT.bins, 12)} full={s.heap} />
        <Bin {...at(SPOT.bins, 34)} full={s.heap * 0.8} />
        {s.man && <Citizen who="foodcourt" {...at(SPOT.man, s.man.dx)} pose={posed(s.man, 11)} />}
        {s.woman && <Citizen who="road" {...at(SPOT.woman, s.woman.dx)} s={sAt(SPOT.woman) * CHEAT} pose={posed(s.woman, 23)} />}
        {s.add}
      </Layer>
    </g>
  )
}
