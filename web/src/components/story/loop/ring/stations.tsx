// The loop's five stations (B14 LOOP): each stop is a small living picture of its beat, standing on the ring. Each is drawn
// about its base (the point where it stands on the track; up is -y), about 130 units tall at s 1, and takes `l` (the life
// clock, ms: idle motion that says nothing new) and `lit` (0 to 1: how much light is on it now). No clock of its own,
// nothing random: every seed is fixed.
import type { ReactElement } from 'react'
import { clamp01, frac, lerp, smooth } from './geom'
import { RC } from './palette'

interface StationProps { l: number; lit: number; wait?: number }

/** The three sample reports' colours, in the story's order (their agents': Sanitation, Traffic, Women's safety). */
const THREE = ['#FFB547', '#B89CFF', '#FF7B8C']

/** A pad of light on the track where a station stands. */
function Pad({ lit, w = 70 }: { lit: number; w?: number }) {
  return (
    <g>
      <ellipse rx={w} ry={w * 0.26} fill={RC.pad} opacity={0.9} />
      <ellipse rx={w * 0.8} ry={w * 0.2} fill={RC.cream} opacity={0.06 + 0.16 * lit} />
    </g>
  )
}

/** 1. Report: a phone standing on the track, its screen lit, and a report rising from it as a small card, over and over.
 *  `wait` (the arrival): tonight's three reports hover over it as three lights in their agents' colours, about to go round. */
export function ReportStation({ l, lit, wait = 0 }: StationProps) {
  const p = frac(l / 2800)
  const rise = smooth(p / 0.8)
  const op = (p < 0.12 ? p / 0.12 : p > 0.72 ? clamp01((1 - p) / 0.28) : 1) * (1 - wait)
  // the card leaves the screen on an arc, tilting into its turn
  const cx = lerp(0, 22, rise) + Math.sin(rise * Math.PI) * 10
  const cy = lerp(-78, -168, rise)
  const r = lerp(-4, 8, rise)
  const glow = 0.55 + 0.45 * lit
  return (
    <g>
      <Pad lit={lit} w={56} />
      <g transform="rotate(-7)">
        <rect x={-26} y={-104} width={52} height={96} rx={10} fill={RC.metalDark} />
        <rect x={-20} y={-96} width={40} height={76} rx={5} fill={RC.amber} opacity={0.35 + 0.6 * glow} />
        <rect x={-20} y={-96} width={40} height={30} rx={5} fill={RC.amberHot} opacity={0.35 * glow} />
        <rect x={-14} y={-88} width={28} height={5} rx={2.5} fill={RC.paper} opacity={0.75} />
        <rect x={-14} y={-78} width={20} height={5} rx={2.5} fill={RC.paper} opacity={0.55} />
        <circle cy={-13} r={2.6} fill={RC.ink} />
        {/* rim: the phone's edge catches its own light */}
        <path d="M-26 -94 Q-26 -104 -16 -104 L16 -104" fill="none" stroke={RC.rim} strokeWidth={2.5} strokeLinecap="round" opacity={0.6} />
      </g>
      <g opacity={op} transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${lerp(0.55, 1, smooth(p / 0.3)).toFixed(3)})`}>
        <rect x={-30} y={-19} width={60} height={38} rx={7} fill={RC.paper} />
        <rect x={-21} y={-9} width={36} height={5} rx={2.5} fill={RC.amberDeep} />
        <rect x={-21} y={2} width={26} height={5} rx={2.5} fill={RC.inkSoft} opacity={0.6} />
      </g>
      {/* the spark it leaves */}
      {[0.08, 0.16, 0.24].map((d, i) => {
        const q = clamp01(rise - d)
        return <circle key={i} cx={lerp(0, 22, q) + Math.sin(q * Math.PI) * 10} cy={lerp(-78, -168, q) + 22} r={4 - i} fill={RC.amber} opacity={op * (0.7 - i * 0.2) * (q > 0 ? 1 : 0)} />
      })}
      {/* tonight's three, waiting: each bobs on its own breath */}
      {wait > 0 && THREE.map((c, i) => {
        const x = (i - 1) * 30
        const y = -142 - (i === 1 ? 14 : 0) + 5 * Math.sin((l / 1700 + i * 0.37) * Math.PI * 2)
        return (
          <g key={i} opacity={wait}>
            <circle cx={x} cy={y} r={20} fill={c} opacity={0.22} />
            <circle cx={x} cy={y} r={9} fill={c} />
            <circle cx={x - 2.5} cy={y - 2.5} r={3} fill={RC.cream} opacity={0.8} />
          </g>
        )
      })}
    </g>
  )
}

/** 2. Signals: a glass jar of beads of light; more beads drop into it, one after another, and it brightens as each lands. */
export function SignalsStation({ l, lit }: StationProps) {
  const beads = [0, 1, 2].map((i) => {
    const p = frac(l / 2400 + i / 3)
    const fall = clamp01(p / 0.5)
    const y = lerp(-176, -84, fall * fall)
    const x = [-10, 4, 12][i] * (1 - fall * 0.8)
    const op = p < 0.5 ? clamp01(p / 0.1) : 0
    return { x, y, op, i, landed: p >= 0.5 ? 1 - clamp01((p - 0.5) / 0.3) : 0 }
  })
  const flash = Math.max(...beads.map((b) => b.landed))
  const cols = [RC.amber, RC.cream, RC.violet]
  // the beads already inside: a fixed heap
  const heap = Array.from({ length: 17 }, (_, i) => {
    const row = i < 6 ? 0 : i < 11 ? 1 : i < 15 ? 2 : 3
    const inRow = [6, 5, 4, 2][row]
    const j = i - [0, 6, 11, 15][row]
    return { x: (j - (inRow - 1) / 2) * 11.5 + (row % 2) * 2, y: -16 - row * 10.5, c: cols[(i * 5) % 3] }
  })
  return (
    <g>
      <Pad lit={lit} w={54} />
      {/* the jar's back, its glow, the beads inside, the glass, the neck */}
      <path d="M-34 -8 Q-42 -42 -26 -70 L-20 -80 L20 -80 L26 -70 Q42 -42 34 -8 Q0 2 -34 -8 Z" fill={RC.violetDim} opacity={0.35} />
      <ellipse cy={-30} rx={30} ry={26} fill={RC.amber} opacity={0.08 + 0.25 * flash * (0.5 + lit / 2)} />
      {heap.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={5.2} fill={b.c} opacity={0.55 + 0.35 * lit} />)}
      {beads.map((b) => b.op > 0 && <circle key={`f${b.i}`} cx={b.x} cy={b.y} r={6.5} fill={cols[b.i]} opacity={b.op} />)}
      <path d="M-34 -8 Q-42 -42 -26 -70 L-20 -80 L20 -80 L26 -70 Q42 -42 34 -8 Q0 2 -34 -8 Z" fill={RC.cream} opacity={0.07} />
      <path d="M-30 -14 Q-37 -42 -23 -66" fill="none" stroke={RC.cream} strokeWidth={3} strokeLinecap="round" opacity={0.45} />
      <path d="M30 -14 Q36 -36 28 -56" fill="none" stroke={RC.rim} strokeWidth={2} strokeLinecap="round" opacity={0.4} />
      <rect x={-23} y={-88} width={46} height={10} rx={4} fill={RC.brass} />
      <rect x={-23} y={-88} width={46} height={3} rx={1.5} fill={RC.rim} opacity={0.6} />
    </g>
  )
}

/** A fixed pattern of nights: which windows were lit (a seed, the same every time). */
const NIGHTS = Array.from({ length: 24 }, (_, i) => ((i * 37 + 11) % 10) / 10)

/** 3. History: a wall of lit nights; a wave of light runs along it. */
export function HistoryStation({ l, lit }: StationProps) {
  const wave = frac(l / 3600)
  return (
    <g>
      <Pad lit={lit} w={66} />
      <rect x={-62} y={-128} width={124} height={120} rx={8} fill={RC.wall} />
      <path d="M-62 -128 L0 -146 L62 -128" fill={RC.metalDark} />
      {NIGHTS.map((n, i) => {
        const c = i % 6, r = Math.floor(i / 6)
        const x = -52 + c * 17.6, y = -118 + r * 26
        const w = Math.exp(-(((c / 5 - wave * 1.6 + 0.3) / 0.16) ** 2))
        const on = clamp01(0.25 + n * 0.55 + w * 0.6) * (0.55 + 0.45 * lit)
        const tonight = i === 23
        return <rect key={i} x={x} y={y} width={13} height={18} rx={2.5} fill={tonight ? RC.amber : RC.window} opacity={tonight ? 0.6 + 0.4 * lit : on} />
      })}
    </g>
  )
}

/** The tree: a trunk, three limbs and a crown of light. Each limb ends where a cluster of leaves hangs. */
const LIMBS = [
  { d: 'M0 -44 C0 -70 -14 -84 -30 -104', end: [-30, -104] },
  { d: 'M0 -44 C2 -76 2 -100 0 -124', end: [0, -124] },
  { d: 'M0 -44 C0 -70 16 -86 30 -102', end: [30, -102] },
] as const
/** The crown's leaves (a fixed spiral, the same every time), and which limb feeds each. */
const LEAVES = Array.from({ length: 22 }, (_, i) => {
  const a = i * 2.39996
  const r = Math.sqrt((i + 0.5) / 22)
  const x = Math.cos(a) * r * 50, y = -110 + Math.sin(a) * r * 34
  const limb = x < -14 ? 0 : x > 14 ? 2 : 1
  return { x, y, limb, s: 0.7 + 0.3 * (((i * 7) % 5) / 4) }
})

/** 4. Models: a tree of light. Light climbs the trunk and one limb, and the leaves at its end flare; a different limb each time. */
export function ModelsStation({ l, lit }: StationProps) {
  const cyc = Math.floor(l / 2400)
  const p = frac(l / 2400)
  const limb = [1, 0, 2, 1, 2, 0][((cyc % 6) + 6) % 6]
  const climb = clamp01(p / 0.5)
  const flare = p < 0.5 ? 0 : p < 0.62 ? (p - 0.5) / 0.12 : clamp01((1 - p) / 0.38)
  const pulseY = lerp(-4, -44, clamp01(climb * 2))
  const up = clamp01(climb * 2 - 1)
  const L = LIMBS[limb]
  return (
    <g>
      <Pad lit={lit} w={56} />
      <path d="M-9 -2 Q-4 -24 -4 -44 L4 -44 Q4 -24 9 -2 Z" fill={RC.wood} />
      {LIMBS.map((m, i) => <path key={i} d={m.d} fill="none" stroke={RC.wood} strokeWidth={6} strokeLinecap="round" />)}
      {LIMBS.map((m, i) => <path key={`g${i}`} d={m.d} fill="none" stroke={RC.violet} strokeWidth={2} strokeLinecap="round" opacity={0.35 + 0.3 * lit} />)}
      {/* the light climbing: up the trunk, then along the limb (drawn as a dash that grows) */}
      {climb < 0.5 && <circle cx={0} cy={pulseY} r={6} fill={RC.violetHot} />}
      {up > 0 && <path d={L.d} fill="none" stroke={RC.violetHot} strokeWidth={3.5} strokeLinecap="round" pathLength={1} strokeDasharray={`${up} 1`} opacity={1 - flare * 0.4} />}
      {LEAVES.map((f, i) => {
        const hot = f.limb === limb ? flare : 0
        return (
          <g key={i}>
            <circle cx={f.x} cy={f.y} r={(9 + 4 * hot) * f.s} fill={RC.violet} opacity={(0.1 + 0.3 * hot) * (0.6 + 0.4 * lit)} />
            <circle cx={f.x} cy={f.y} r={4.6 * f.s} fill={hot > 0.3 ? RC.violetHot : RC.violet} opacity={0.55 + 0.25 * lit + 0.2 * hot} />
          </g>
        )
      })}
    </g>
  )
}

/** Five places on the little map, and how likely each is tonight (drawn as how much light falls there). */
const SPOTS = [[-34, -8, 1], [10, -16, 0.6], [36, 4, 0.75], [-6, 10, 0.5], [-48, 12, 0.35]] as const

/** 5. Forecast: a small map of the city; light falls on it from above and gathers in pools where a report is likely. */
export function ForecastStation({ l, lit }: StationProps) {
  const breathe = 0.85 + 0.15 * Math.sin((l / 2600) * Math.PI * 2)
  const sweep = frac(l / 4200)
  return (
    <g>
      <Pad lit={lit} w={64} />
      {/* the map, lying on the track */}
      <path d="M-64 -10 L-40 -40 L64 -40 L40 -10 Z" transform="translate(0 18) scale(1 1.25) translate(0 -2)" fill={RC.map} />
      {/* the light above it, and its fall */}
      <path d="M-10 -138 L-60 -16 L60 -16 L10 -138 Z" fill={RC.amber} opacity={0.07 + 0.08 * lit} />
      <path d="M-14 -150 Q0 -162 14 -150 L10 -136 L-10 -136 Z" fill={RC.metalDark} />
      <ellipse cy={-136} rx={11} ry={4} fill={RC.amber} opacity={0.7 + 0.3 * lit} />
      {SPOTS.map(([x, y, c], i) => {
        const near = Math.exp(-((((x / 64 + 1) / 2 - sweep) / 0.22) ** 2))
        const r = (6 + 18 * c) * breathe * (0.7 + 0.3 * lit) * (1 + 0.2 * near)
        return (
          <g key={i} transform={`translate(${x} ${y - 20})`}>
            <ellipse rx={r} ry={r * 0.42} fill={RC.amber} opacity={0.18 + 0.32 * c * lit + 0.1 * near} />
            <circle r={3.2} fill={c > 0.7 ? RC.amber : RC.cream} opacity={0.9} />
          </g>
        )
      })}
    </g>
  )
}

export const STATIONS: ((p: StationProps) => ReactElement)[] = [ReportStation, SignalsStation, HistoryStation, ModelsStation, ForecastStation]
