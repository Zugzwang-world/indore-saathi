// The future page's three small drawings (B13, S4). Each is a pure function of its own progress `p` (0 to 1): at p = 1 it
// is at rest, and that is the still. The look's colours only (engine/kit.ts C); glows are gradients, never filters.
// 1. More of Indore: the city's lamps multiply and two food stalls join.
// 2. A sharper model, smoother operations: the loop, turning once, its centre growing sharper.
// 3. The next city: Indore's loop lights a second loop and a third, as lights with no map under them (C23).
import type { ReactNode } from 'react'
import { C, arc, clamp01, lerp, ph, seeded } from './engine/kit'

const W = 240
const H = 120

function Frame({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <svg className="lp-f-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} preserveAspectRatio="xMidYMid meet">
      <defs>
        <radialGradient id={`${id}-amber`}>
          <stop offset="0" stopColor={C.accent} stopOpacity={0.75} />
          <stop offset="1" stopColor={C.accent} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}-violet`}>
          <stop offset="0" stopColor={C.model} stopOpacity={0.6} />
          <stop offset="1" stopColor={C.model} stopOpacity={0} />
        </radialGradient>
      </defs>
      {children}
    </svg>
  )
}

// ---- 1. More of Indore ----

const rnd = seeded(13)
/** The city's places as lamps on a loose grid: the six nearest the centre are lit from the start, the rest join from the
 *  centre outward, one after another. */
const LAMPS = Array.from({ length: 24 }, (_, i) => {
  const col = i % 8
  const row = Math.floor(i / 8)
  const x = 22 + col * 28 + (row % 2) * 12 + (rnd() - 0.5) * 12
  const y = 16 + row * 26 + (rnd() - 0.5) * 10
  return { x, y, d: Math.hypot((x - 120) / 1.6, y - 42) }
})
  .sort((a, b) => a.d - b.d)
  .map((l, i) => ({ ...l, i }))

function Stall({ x, o }: { x: number; o: number }) {
  if (o <= 0) return null
  const y = lerp(10, 0, o)
  return (
    <g transform={`translate(${x} ${(116 + y).toFixed(1)}) scale(1.2)`} opacity={o}>
      <rect x={-17} y={-14} width={34} height={14} rx={2} fill={C.surface} />
      <path d="M-20 -26 H20 V-19 Q15 -14 10 -19 Q5 -14 0 -19 Q-5 -14 -10 -19 Q-15 -14 -20 -19 Z" fill={C.accent2} />
      <rect x={-6} y={-12} width={12} height={8} rx={2} fill={C.accent} />
    </g>
  )
}

export function ArtMore({ p, id }: { p: number; id: string }) {
  return (
    <Frame id={id} label="The city's lamps multiply and food stalls join">
      {LAMPS.map((l) => {
        const on = l.i < 6 ? 1 : ph(p, 0.08 + (l.i - 6) * 0.04, 0.16)
        return (
          <g key={l.i}>
            {on > 0 && <circle cx={l.x} cy={l.y} r={14 * on} fill={`url(#${id}-amber)`} />}
            <circle cx={l.x} cy={l.y} r={4.5} fill={on > 0.5 ? C.accent : C.map.lit} />
          </g>
        )
      })}
      <Stall x={78} o={ph(p, 0.66, 0.18)} />
      <Stall x={162} o={ph(p, 0.78, 0.18)} />
    </Frame>
  )
}

// ---- 2. The loop, turning ----

const R = 48
const CX = 120
const CY = 60
const at = (u: number): [number, number] => [CX + Math.sin(u * Math.PI * 2) * R, CY - Math.cos(u * Math.PI * 2) * R]

export function ArtLoop({ p, id }: { p: number; id: string }) {
  const turn = clamp01(p / 0.85)
  const [lx, ly] = at(turn)
  const sharp = ph(p, 0.2, 0.7)
  return (
    <Frame id={id} label="The loop turning, its centre growing sharper">
      <circle cx={CX} cy={CY} r={R} fill="none" stroke={C.map.major} strokeWidth={5} />
      <circle cx={CX} cy={CY} r={R} fill="none" stroke={C.ring} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={`${turn.toFixed(4)} 1`} transform={`rotate(-90 ${CX} ${CY})`} opacity={turn > 0 ? 0.9 : 0} />
      {[0, 1, 2, 3, 4].map((k) => {
        const [x, y] = at(k / 5)
        const passed = turn >= k / 5
        return <circle key={k} cx={x} cy={y} r={7.5} fill={passed ? C.fg : C.map.minor} stroke={C.bg} strokeWidth={2.5} />
      })}
      <circle cx={CX} cy={CY} r={34} fill={`url(#${id}-violet)`} opacity={0.35 + 0.65 * sharp} />
      <circle cx={CX} cy={CY} r={lerp(10, 17, sharp)} fill={C.model} opacity={0.55 + 0.45 * sharp} />
      {turn < 1 && <circle cx={lx} cy={ly} r={18} fill={`url(#${id}-amber)`} />}
      {turn < 1 && <circle cx={lx} cy={ly} r={5.5} fill={C.accent} />}
    </Frame>
  )
}

// ---- 3. The next city ----

const LOOPS: { x: number; y: number; r: number }[] = [
  { x: 50, y: 64, r: 34 },
  { x: 138, y: 40, r: 25 },
  { x: 206, y: 82, r: 21 },
]

function SmallLoop({ x, y, r, on, id, light }: { x: number; y: number; r: number; on: number; id: string; light: number }) {
  const [lx, ly] = [x + Math.sin(light * Math.PI * 2) * r, y - Math.cos(light * Math.PI * 2) * r]
  return (
    <g>
      {on > 0 && <circle cx={x} cy={y} r={r * 1.6} fill={`url(#${id}-amber)`} opacity={0.4 * on} />}
      <circle cx={x} cy={y} r={r} fill="none" stroke={on > 0 ? C.accent : C.map.minor} strokeWidth={4.5} opacity={0.35 + 0.65 * on} />
      {[0, 1, 2, 3, 4].map((k) => (
        <circle key={k} cx={x + Math.sin((k / 5) * Math.PI * 2) * r} cy={y - Math.cos((k / 5) * Math.PI * 2) * r} r={4} fill={on > 0.5 ? C.fg : C.map.minor} />
      ))}
      {on > 0 && <circle cx={lx} cy={ly} r={5.5} fill={C.accent} opacity={on} />}
    </g>
  )
}

export function ArtCities({ p, id }: { p: number; id: string }) {
  const lit = [1, ph(p, 0.38, 0.18), ph(p, 0.78, 0.18)]
  const spark1 = p > 0.08 && p < 0.38 ? arc(p * 1000, 80, 300, [LOOPS[0].x + LOOPS[0].r, LOOPS[0].y - 6], [LOOPS[1].x - LOOPS[1].r, LOOPS[1].y], 18) : null
  const spark2 = p > 0.48 && p < 0.78 ? arc(p * 1000, 480, 300, [LOOPS[1].x + LOOPS[1].r, LOOPS[1].y + 4], [LOOPS[2].x - LOOPS[2].r, LOOPS[2].y], 14) : null
  return (
    <Frame id={id} label="Indore's loop lights a second loop and a third">
      {LOOPS.map((l, i) => (
        <SmallLoop key={i} {...l} on={lit[i]} id={id} light={(p * (i === 0 ? 1.5 : 1)) % 1} />
      ))}
      {spark1 && <circle cx={spark1[0]} cy={spark1[1]} r={5} fill={C.accent} />}
      {spark2 && <circle cx={spark2[0]} cy={spark2[1]} r={5} fill={C.accent} />}
    </Frame>
  )
}

export const ARTS = [ArtMore, ArtLoop, ArtCities]
export const ART_W = W
export const ART_H = H
