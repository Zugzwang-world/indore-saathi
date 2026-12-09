// The loop's five stations (B14 LOOP): each stop is a small living picture of its beat, standing on the ring. Each is drawn
// about its base (the point where it stands on the track; up is -y), about 130 units tall at s 1, and takes `l` (the life
// clock, ms: idle motion that says nothing new) and `lit` (0 to 1: how much light is on it now). No clock of its own,
// nothing random: every seed is fixed.
import type { ReactElement } from 'react'
import { clamp01, frac, lerp, smooth } from './geom'
import { RC } from './palette'

interface StationProps { l: number; lit: number }




/** A pad of light on the track where a station stands. */
function Pad({ lit, w = 70 }: { lit: number; w?: number }) {
  return (
    <g>
      <ellipse rx={w} ry={w * 0.26} fill={RC.pad} opacity={0.9} />
      <ellipse rx={w * 0.8} ry={w * 0.2} fill={RC.cream} opacity={0.06 + 0.16 * lit} />
    </g>
  )
}

/** 1. Report: a phone standing on the track, its screen lit, and a report rising from it as a small card, over and over. */
export function ReportStation({ l, lit }: StationProps) {
  const p = frac(l / 2800)
  const rise = smooth(p / 0.8)
  const op = p < 0.12 ? p / 0.12 : p > 0.72 ? clamp01((1 - p) / 0.28) : 1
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
        <rect x={-14} y={-88} width={28} height={5} rx={2.5} fill={RC.paper} opacity={0.75} />
        <rect x={-14} y={-78} width={20} height={5} rx={2.5} fill={RC.paper} opacity={0.55} />
        <circle cy={-13} r={2.6} fill={RC.ink} />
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
    </g>
  )
}

/** 2. Signals: beads of light dropping into a bucket, one after another. */
export function SignalsStation({ l, lit }: StationProps) {
  const beads = [0, 1, 2].map((i) => {
    const p = frac(l / 2400 + i / 3)
    const fall = clamp01(p / 0.55)
    const y = lerp(-168, -66, fall * fall)
    const x = [-16, 6, 18][i] * (1 - fall * 0.6)
    const op = p < 0.55 ? clamp01(p / 0.1) : 0
    return { x, y, op, i, landed: p >= 0.55 ? 1 - clamp01((p - 0.55) / 0.3) : 0 }
  })
  const flash = Math.max(...beads.map((b) => b.landed))
  const cols = [RC.amber, RC.cream, RC.violet]
  return (
    <g>
      <Pad lit={lit} w={58} />
      {/* back rim, the beads inside, the bucket's body, the front rim */}
      <ellipse cy={-70} rx={40} ry={11} fill={RC.metalDark} />
      <ellipse cy={-70} rx={33} ry={7} fill={RC.amber} opacity={0.15 + 0.5 * flash * (0.5 + lit / 2)} />
      {beads.map((b) => b.op > 0 && <circle key={b.i} cx={b.x} cy={b.y} r={8.5} fill={cols[b.i]} opacity={b.op} />)}
      <path d="M-40 -70 L-30 -4 Q0 6 30 -4 L40 -70 Q0 -56 -40 -70 Z" fill={RC.metal} />
      <path d="M-35 -48 Q0 -36 35 -48" fill="none" opacity={0.5} />
      <path d="M-32 -26 Q0 -15 32 -26" fill="none" opacity={0.5} />
      {[-14, 0, 14].map((dx, i) => <circle key={i} cx={dx} cy={-63 + Math.abs(dx) * 0.12} r={6} fill={cols[i]} opacity={0.75} />)}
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
