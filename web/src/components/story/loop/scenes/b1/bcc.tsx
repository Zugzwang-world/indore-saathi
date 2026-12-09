// BCC on summit night, as beats 1 and 5 see it (S1): the sky, the hall, the food court, Gate 2's queue and the parking road
// in depth layers for KIT's camera, and the three citizens where they stand. A picture of its state: it never reads the
// clock. The hall and the ground are S1's stand-in until SETS's BccSet lands; the people and things are CAST's.
import type { ReactNode } from 'react'
import { AUTO_SEAT, Auto, Bin, Car, Citizen, SHOT, Stall, StreetLamp, type Pose } from '../../cast'
import { Glow, Layer, sway } from '../../kit'
import { DEPTH, H, SPOT, W } from './staging'
import { Hall } from './stand-ins'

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
  man?: Who
  passenger?: Who
  woman?: Who
  /** Extra things in each layer (crews in beat 5), drawn over that layer's own. */
  add?: Partial<Record<'road' | 'gate' | 'food' | 'hall', ReactNode>>
  life: number
  view: { x: number; y: number; w: number; h: number }
}

const mixHex = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
  const [x, y] = [p(a), p(b)]
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',')})`
}

/** The scale of things at each place, so a person and a car there are in true proportion (CAST's one world scale). */
export const SCALE = { food: SPOT.man.h / 220, gate: SPOT.passenger.h / 220, road: SHOT.close }

export function Bcc(s: BccState) {
  const v = s.view
  const n = Math.max(0, Math.min(1, s.night))
  const big = { x: Math.min(v.x, -W * 0.4), y: Math.min(v.y, -H * 1.2), w: Math.max(v.w, W * 1.8), h: Math.max(v.h, H * 3) }
  const top = mixHex('#2B1F55', '#0C0820', n), mid = mixHex('#7A3F6E', '#1D1540', n), low = mixHex('#E38A5A', '#3A2650', n)
  const breath = (seed: number) => 0.5 + 0.5 * sway(seed, s.life, 0.27)
  const withBreath = (w: Who | undefined, seed: number): Pose | undefined => (w ? { breath: breath(seed), ...w.pose } : undefined)
  const brake = (i: number) => (s.roll > 4 ? 0 : 0.6 + 0.4 * Math.max(0, sway(40 + i, s.life, 0.6)))
  const gs = SCALE.gate
  return (
    <g>
      <defs>
        <linearGradient id="s1-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="0.5" stopColor={mid} />
          <stop offset="0.66" stopColor={low} />
          <stop offset="1" stopColor={low} />
        </linearGradient>
      </defs>
      <Layer depth={DEPTH.sky}>
        <rect x={big.x} y={big.y} width={big.w} height={big.h} fill="url(#s1-sky)" />
        {[[300, 140], [1210, 90], [1480, 200], [620, 60], [980, 120]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={2.4} fill="#FFF3E6" opacity={(0.35 + 0.25 * breath(70 + i)) * n} />
        ))}
      </Layer>
      <Layer depth={DEPTH.hall}>
        <rect x={big.x} y={600} width={big.w} height={big.h} fill={mixHex('#3A2A4E', '#1A1430', n)} />
        <Hall x={SPOT.hall.x} y={SPOT.hall.y} lit={0.6 + 0.4 * n} />
        {s.add?.hall}
      </Layer>
      <Layer depth={DEPTH.food}>
        <Stall x={SPOT.stalls.x} y={SPOT.stalls.y} s={SCALE.food} stripe="#E07A5F" />
        <Stall x={SPOT.stalls.x + 150} y={SPOT.stalls.y} s={SCALE.food} stripe="#5EC4F2" />
        <Bin x={SPOT.bins.x} y={SPOT.bins.y} s={SCALE.food} full={s.heap} />
        <Bin x={SPOT.bins.x + 48} y={SPOT.bins.y} s={SCALE.food} full={s.heap * 0.8} />
        {s.man && <Citizen who="foodcourt" x={SPOT.man.x + (s.man.dx ?? 0)} y={SPOT.man.y} s={SCALE.food} pose={withBreath(s.man, 11)} />}
        {s.add?.food}
      </Layer>
      <Layer depth={DEPTH.gate}>
        <rect x={big.x} y={700} width={big.w} height={big.h} fill={mixHex('#43335C', '#221A3A', n)} />
        <rect x={SPOT.gate.x + 140} y={560} width={26} height={176} fill="#5A4A76" />
        <rect x={SPOT.gate.x + 330} y={560} width={26} height={176} fill="#5A4A76" />
        <Car x={700 + s.roll * 1.12} y={744} s={gs} color="#C8D2E0" brake={brake(0)} lights={n} />
        <Auto x={SPOT.passenger.x + s.roll} y={744} s={gs} lights={n}>
          {s.passenger && <Citizen who="auto" x={AUTO_SEAT.x + (s.passenger.dx ?? 0)} y={AUTO_SEAT.y} s={1} pose={withBreath(s.passenger, 17)} />}
        </Auto>
        <Car x={1290 + s.roll * 0.96} y={744} s={gs} color="#D35F5F" brake={brake(1)} lights={n} />
        <Car x={1570 + s.roll * 0.9} y={744} s={gs} color="#5E7FA8" brake={brake(2)} lights={n} />
        {s.add?.gate}
      </Layer>
      <Layer depth={DEPTH.road}>
        <path d={`M${big.x} ${H + 600} L${big.x} 830 Q600 800 1100 812 L${big.x + big.w} 830 V${H + 600} Z`} fill={mixHex('#2A2140', '#120E22', n)} />
        {s.lamp > 0 && <Glow x={SPOT.lamp.x - 118} y={SPOT.woman.y - 40} r={520} color="#FFC870" k={0.55 * Math.min(1, s.lamp)} />}
        <StreetLamp x={SPOT.lamp.x} y={SPOT.lamp.y} s={SHOT.close} on={Math.min(1, s.lamp)} pool={false} />
        {s.woman && <Citizen who="road" x={SPOT.woman.x + (s.woman.dx ?? 0)} y={SPOT.woman.y} s={SCALE.road} pose={withBreath(s.woman, 23)} />}
        {s.add?.road}
      </Layer>
    </g>
  )
}
