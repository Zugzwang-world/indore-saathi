// The future page's three small drawings (B13, S4). Drawn at rest; when the page builds, CSS animations (future.css,
// under .lp-future.is-build) play each one once from `at` ms, so the loop's capture can pause and set them like the rest
// of the build. The look's colours only (engine/kit.ts C); glows are gradients, never filters.
// 1. More of Indore: the city's lamps multiply and two food stalls join.
// 2. A sharper model, smoother operations: the loop, turning once, its centre growing sharper.
// 3. The next city: Indore's loop lights a second loop and a third, as lights with no map under them (C23).
import type { CSSProperties, ReactNode } from 'react'
import { C, seeded } from './engine/kit'

const W = 240
const H = 120
/** How long each drawing's own motion lasts, from its `at`. */
export const ART_MS = 1250

const d = (ms: number): CSSProperties => ({ animationDelay: `${Math.round(ms)}ms` })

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

function Stall({ x, delay }: { x: number; delay: number }) {
  return (
    <g transform={`translate(${x} 116) scale(1.2)`}>
      <g className="lp-f-rise" style={d(delay)}>
        <rect x={-17} y={-14} width={34} height={14} rx={2} fill={C.surface} />
        <path d="M-20 -26 H20 V-19 Q15 -14 10 -19 Q5 -14 0 -19 Q-5 -14 -10 -19 Q-15 -14 -20 -19 Z" fill={C.accent2} />
        <rect x={-6} y={-12} width={12} height={8} rx={2} fill={C.accent} />
      </g>
    </g>
  )
}

export function ArtMore({ at, id }: { at: number; id: string }) {
  return (
    <Frame id={id} label="The city's lamps multiply and food stalls join">
      {LAMPS.map((l) => (
        <g key={l.i}>
          <circle cx={l.x} cy={l.y} r={4.5} fill={C.map.lit} />
          <g className={l.i < 6 ? undefined : 'lp-f-on'} style={l.i < 6 ? undefined : d(at + (0.08 + (l.i - 6) * 0.04) * ART_MS)}>
            <circle cx={l.x} cy={l.y} r={14} fill={`url(#${id}-amber)`} />
            <circle cx={l.x} cy={l.y} r={4.5} fill={C.accent} />
          </g>
        </g>
      ))}
      <Stall x={78} delay={at + 0.66 * ART_MS} />
      <Stall x={162} delay={at + 0.78 * ART_MS} />
    </Frame>
  )
}

// ---- 2. The loop, turning ----

const R = 48
const CX = 120
const CY = 60
const onRing = (u: number): [number, number] => [CX + Math.sin(u * Math.PI * 2) * R, CY - Math.cos(u * Math.PI * 2) * R]
const TURN = 0.85 * ART_MS

export function ArtLoop({ at, id }: { at: number; id: string }) {
  return (
    <Frame id={id} label="The loop turning, its centre growing sharper">
      <circle cx={CX} cy={CY} r={R} fill="none" stroke={C.map.major} strokeWidth={5} />
      <circle className="lp-f-draw" style={{ ...d(at), animationDuration: `${TURN}ms` }} cx={CX} cy={CY} r={R} fill="none" stroke={C.ring} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" transform={`rotate(-90 ${CX} ${CY})`} opacity={0.9} />
      {[0, 1, 2, 3, 4].map((k) => {
        const [x, y] = onRing(k / 5)
        return (
          <g key={k}>
            <circle cx={x} cy={y} r={7.5} fill={C.map.minor} stroke={C.bg} strokeWidth={2.5} />
            <circle className="lp-f-on" style={d(at + (k / 5) * TURN)} cx={x} cy={y} r={7.5} fill={C.fg} stroke={C.bg} strokeWidth={2.5} />
          </g>
        )
      })}
      <circle className="lp-f-on" style={{ ...d(at + 0.2 * ART_MS), animationDuration: `${0.7 * ART_MS}ms` }} cx={CX} cy={CY} r={34} fill={`url(#${id}-violet)`} />
      <circle className="lp-f-grow" style={{ ...d(at + 0.2 * ART_MS), animationDuration: `${0.7 * ART_MS}ms` }} cx={CX} cy={CY} r={17} fill={C.model} />
      <g className="lp-f-light" style={{ ...d(at), animationDuration: `${TURN}ms` }}>
        <circle cx={CX} cy={CY - R} r={18} fill={`url(#${id}-amber)`} />
        <circle cx={CX} cy={CY - R} r={5.5} fill={C.accent} />
      </g>
    </Frame>
  )
}

// ---- 3. The next city ----

const LOOPS: { x: number; y: number; r: number }[] = [
  { x: 50, y: 64, r: 34 },
  { x: 138, y: 40, r: 25 },
  { x: 206, y: 82, r: 21 },
]

function SmallLoop({ x, y, r, id, delay }: { x: number; y: number; r: number; id: string; delay?: number }) {
  const dots = [0, 1, 2, 3, 4].map((k) => [x + Math.sin((k / 5) * Math.PI * 2) * r, y - Math.cos((k / 5) * Math.PI * 2) * r])
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="none" stroke={C.map.minor} strokeWidth={4.5} opacity={0.6} />
      {dots.map(([dx, dy], k) => <circle key={k} cx={dx} cy={dy} r={4} fill={C.map.minor} />)}
      <g className={delay === undefined ? undefined : 'lp-f-on'} style={delay === undefined ? undefined : d(delay)}>
        <circle cx={x} cy={y} r={r * 1.6} fill={`url(#${id}-amber)`} opacity={0.4} />
        <circle cx={x} cy={y} r={r} fill="none" stroke={C.accent} strokeWidth={4.5} />
        {dots.map(([dx, dy], k) => <circle key={k} cx={dx} cy={dy} r={4} fill={C.fg} />)}
        <circle cx={x} cy={y - r} r={5.5} fill={C.accent} />
      </g>
    </g>
  )
}

/** A thread of light from one loop to the next, drawn as it carries the loop across. */
function Thread({ a, b, lift, delay }: { a: (typeof LOOPS)[number]; b: (typeof LOOPS)[number]; lift: number; delay: number }) {
  const x0 = a.x + a.r, y0 = a.y - 4, x1 = b.x - b.r, y1 = b.y
  const path = `M${x0} ${y0} Q${(x0 + x1) / 2} ${Math.min(y0, y1) - lift} ${x1} ${y1}`
  return <path className="lp-f-draw" style={{ ...d(delay), animationDuration: `${0.26 * ART_MS}ms` }} d={path} fill="none" stroke={C.accent} strokeWidth={2.5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" opacity={0.55} />
}

export function ArtCities({ at, id }: { at: number; id: string }) {
  return (
    <Frame id={id} label="Indore's loop lights a second loop and a third">
      <Thread a={LOOPS[0]} b={LOOPS[1]} lift={18} delay={at + 0.08 * ART_MS} />
      <Thread a={LOOPS[1]} b={LOOPS[2]} lift={14} delay={at + 0.5 * ART_MS} />
      <SmallLoop {...LOOPS[0]} id={id} />
      <SmallLoop {...LOOPS[1]} id={id} delay={at + 0.36 * ART_MS} />
      <SmallLoop {...LOOPS[2]} id={id} delay={at + 0.78 * ART_MS} />
    </Frame>
  )
}

export const ARTS = [ArtMore, ArtLoop, ArtCities]
