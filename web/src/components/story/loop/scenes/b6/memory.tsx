// Beat 6, step 1, "Tonight joins the memory" (B14 S4). It says: BCC's evening folds into one lit night, joins the ribbon
// of nights, and the ribbon wraps round the loop as it grows; the loop turns and the memory lights, BCC's event nights
// glowing among them. Timeline: docs/loop2/lanes/S4.md. The large loop itself is the stage's (ENGINE places LOOP's Ring
// over the scene from M.wrap); this file draws round it and never draws a ring.
import type { ReactElement } from 'react'
import { C, GROUND, SAFE_W } from '../../engine/kit'
import type { View } from '../../engine/kit'
import { BCC_ANCHORS, BccSet } from '../../sets'
import { CREW_COLOR, Tick } from './cast'
import { ARRIVE, CAM, LEAVE, SMALL, arcAt, clamp01, landing, mix, ph, sway } from './ease'
import { NIGHTS, NIGHTS_N, NightWindow, ORBIT, orbitAt, ribbonAt, thetaOf } from './props'
import { M } from './time'

/** Where the evening folds to: the hall's door. */
export const FOLD = { x: SAFE_W / 2, y: GROUND - 150 }
const TAU = Math.PI * 2

/** The three ticks over the three places (beat 5's close). */
const TICKS = [
  { at: BCC_ANCHORS.cardFood, color: CREW_COLOR.sanitation },
  { at: BCC_ANCHORS.cardGate, color: CREW_COLOR.traffic },
  { at: BCC_ANCHORS.cardRoad, color: CREW_COLOR.patrol },
]

/** BCC at night, lit and calm, folding into one night. */
export function Evening({ t, view, uid }: { t: number; view: View; uid: string }): ReactElement | null {
  if (t >= M.born) return null
  const antic = ph(t, M.antic, M.foldA - M.antic, SMALL)
  const sy = t < M.foldA ? 1 + 0.015 * antic : mix(1.015, 0.045, ph(t, M.foldA, M.foldB - M.foldA, LEAVE))
  const sx = mix(1, 0.03, ph(t, M.foldB, M.born - M.foldB, ARRIVE))
  const zoom = mix(1, 0.94, ph(t, M.antic, M.born - M.antic, CAM))
  const warm = clamp01((1 - sy) * 1.3)
  return (
    <g transform={`translate(${FOLD.x} ${FOLD.y}) scale(${(sx * zoom).toFixed(4)} ${(sy * zoom).toFixed(4)}) translate(${-FOLD.x} ${-FOLD.y})`}>
      <BccSet time="night" lamp={1} calm={1} view={view} uid={`${uid}-eve`} />
      {TICKS.map((k, i) => (
        <Tick key={i} x={k.at.x} y={k.at.y - 6 * antic} color={k.color} />
      ))}
      <rect x={view.x} y={view.y} width={view.w} height={view.h} fill={C.accent} opacity={0.85 * warm} />
    </g>
  )
}

/** The deep night the memory lives in: behind everything in step 1, the faintest warmth at the bottom. */
export function MemorySky({ view, uid, k = 1 }: { view: View; uid: string; k?: number }): ReactElement {
  return (
    <g opacity={k}>
      <defs>
        <linearGradient id={`${uid}-mem`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0e0a1f" />
          <stop offset="0.75" stopColor="#1b1334" />
          <stop offset="1" stopColor="#3a2340" />
        </linearGradient>
      </defs>
      <rect x={view.x} y={view.y} width={view.w} height={view.h} fill={`url(#${uid}-mem)`} />
    </g>
  )
}

/** Where one night is at t (step 1): rising ribbon, then the wrap to the orbit. */
function placeOf(i: number, t: number): { x: number; y: number; s: number; o: number } {
  const r = ribbonAt(i)
  // The half year comes up row by row, oldest first, a small rise each (a sweep, not a pop).
  const rise = ph(t, M.ribbonIn + Math.min(1, i / NIGHTS_N) * 520, 360, ARRIVE)
  if (t < M.wrap) return { x: r.x, y: r.y + 22 * (1 - rise), s: r.s, o: rise }
  // The wrap: tonight first, the newest next, the oldest last; each 700 ms, spread over 400.
  const order = i === NIGHTS_N ? 0 : (NIGHTS_N - i) / NIGHTS_N
  const p = ph(t, M.wrap + 400 * Math.pow(order, 0.8), M.wrapDur - 400, ARRIVE)
  const q = orbitAt(i)
  // Out from the loop's centre on the way (an arc, never a straight slide), clear of the growing Ring.
  const dx = q.x - ORBIT.cx, dy = q.y - ORBIT.cy, d = Math.hypot(dx, dy) || 1
  const out = Math.sin(Math.PI * p) * 70
  return { x: mix(r.x, q.x, p) + (dx / d) * out, y: mix(r.y, q.y, p) + (dy / d) * out, s: mix(r.s, q.s, p), o: 1 }
}

/** The memory: tonight's night, the ribbon, the orbit, the two laps of light. */
export function Memory({ t, life }: { t: number; life: number }): ReactElement {
  // Lap one: a front of light, once round, clockwise from tonight (a machine: linear). Lap two, faster.
  const lap1 = ph(t, M.lap1, M.lap2 - M.lap1) * TAU
  const lap2 = ph(t, M.lap2, M.figure - M.lap2 - 60) * TAU
  const ripple = t >= M.ripple && t < M.ripple + 800 ? (t - M.ripple) / 600 : -1
  const nights = NIGHTS.map((n) => {
    if (n.tonight) return null
    const at = placeOf(n.i, t)
    const th = thetaOf(n.i)
    // Before the laps the half year is softly lit, its event nights faintly in their colour; the laps bring it all up.
    const lit = Math.max(0.32, clamp01((lap1 - th) / 0.35))
    const ev = n.size > 0 ? Math.max(0.45, clamp01((lap2 - th) / 0.12)) : 0
    const flare = n.size > 0 && lap2 > th ? Math.max(0, 1 - (lap2 - th) / 0.9) * (n.size === 3 ? 1.4 : 0.8) : 0
    const rip = ripple >= 0 ? Math.max(0, 1 - Math.abs(ripple - (NIGHTS_N - n.i) / NIGHTS_N) * 8) : 0
    const tw = life > 0 && t >= M.figure ? 0.08 * sway(n.i, life, 0.6) : 0
    return (
      <NightWindow key={n.i} x={at.x} y={at.y} s={at.s} lit={Math.min(1, lit + 0.5 * rip) + tw} ev={ev} size={n.size} flare={flare} o={at.o} />
    )
  })
  return (
    <g>
      {nights}
      <LapFront t={t} />
      <Tonight t={t} life={life} />
    </g>
  )
}

/** The bright front of each lap, riding the orbit. */
function LapFront({ t }: { t: number }): ReactElement | null {
  const on1 = t >= M.lap1 && t < M.lap2, on2 = t >= M.lap2 && t < M.figure
  if (!on1 && !on2) return null
  const a = on1 ? ph(t, M.lap1, M.lap2 - M.lap1) * TAU : ph(t, M.lap2, M.figure - M.lap2 - 60) * TAU
  const i = Math.round((a / TAU) * (NIGHTS_N + 1)) - 1
  const q = orbitAt(Math.max(0, Math.min(NIGHTS_N - 1, i)))
  return (
    <g>
      <circle cx={q.x} cy={q.y} r={34 * q.s} fill={on2 ? C.kind.event : '#fff3e6'} opacity={0.22} />
      <circle cx={q.x} cy={q.y} r={9 * q.s} fill="#fff3e6" opacity={0.9} />
    </g>
  )
}

/** Tonight's night: born from the fold, flies to the ribbon's end, rides the wrap to the front of the orbit. */
function Tonight({ t, life }: { t: number; life: number }): ReactElement | null {
  if (t < M.foldB + 150) return null
  const born = ph(t, M.foldB + 150, M.born - M.foldB, ARRIVE)
  const end = ribbonAt(NIGHTS_N)
  let x = FOLD.x, y = FOLD.y, s = mix(2.6, 1.9, born), r = 0
  if (t >= M.fly && t < M.wrap) {
    const p = ph(t, M.fly, M.landed - M.fly, (u) => u * u * (1.6 - 0.6 * u)) // slow up, fast down
    const a = arcAt([FOLD.x, FOLD.y], [end.x, end.y], p, 0.28)
    x = a.x; y = a.y; r = Math.max(-8, Math.min(8, a.angle * 0.3)) * (1 - p) * (p > 0 ? 1 : 0)
    s = mix(1.9, end.s, p)
  } else if (t >= M.wrap) {
    const q = placeOf(NIGHTS_N, t)
    x = q.x; y = q.y; s = q.s
  }
  const [sx, sy] = landing(t, M.landed)
  const [bx, by] = landing(t, M.born)
  const breathe = life > 0 && t >= M.figure ? 1 + 0.05 * sway(99, life, 0.4) : 1
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${(sx * bx).toFixed(3)} ${(sy * by).toFixed(3)})`}>
      <NightWindow x={0} y={0} s={s * breathe} tonight flare={t < M.born + 300 ? 0.8 * (1 - ph(t, M.born, 300)) : 0.2} />
    </g>
  )
}
