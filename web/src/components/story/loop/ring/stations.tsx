// The loop's five stations (B14 LOOP): each stop is a small living picture of its beat, standing on the ring. Each is drawn
// about its base (the point where it stands on the track; up is -y), about 130 units tall at s 1, and takes `l` (the life
// clock, ms: idle motion that says nothing new) and `lit` (0 to 1: how much light is on it now). No clock of its own,
// nothing random: every seed is fixed.
import { useId, type ReactElement } from 'react'
import { clamp01, lerp, smooth } from './geom'
import { BEAD, GLASS, LABEL, MODEL, NIGHT, PHONE, mixLab } from '../art'
import { Glow } from '../kit'
import { RC } from './palette'

/** `hit`: ms since the travelling light last reached this stop (each stop does one small thing as it arrives); `lap`, how
 *  many times round (which window, which limb); `dawn` 0 to 1, the night going out (the closing page). */
interface StationProps { l: number; lit: number; wait?: number; hit?: number; lap?: number; dawn?: number }
/** A once-only rise and fall over `ms`, from the light's arrival. */
const once = (hit: number, a: number, b: number) => (hit < a || hit > b ? 0 : Math.sin((Math.PI * (hit - a)) / (b - a)))


/** A pad of light on the track where a station stands. */
function Pad({ lit, w = 70 }: { lit: number; w?: number }) {
  return (
    <g>
      <ellipse rx={w} ry={w * 0.26} fill={RC.pad} opacity={0.9} />
      <ellipse rx={w * 0.8} ry={w * 0.2} fill={RC.cream} opacity={0.06 + 0.16 * lit} />
    </g>
  )
}

/** A spark: a report as light in its agent's colour, with a white-hot core (ART: LIGHT.glow.spark). */
function Spark({ x, y, c, o = 1, r = 8 }: { x: number; y: number; c: string; o?: number; r?: number }) {
  if (o <= 0.01) return null
  return (
    <g opacity={o}>
      <Glow x={x} y={y} r={r * 3.4} color={c} k={0.9} />
      <circle cx={x} cy={y} r={r} fill={c} />
      <circle cx={x - r * 0.15} cy={y - r * 0.15} r={r * 0.42} fill="#FFFFFF" />
    </g>
  )
}

/** Tonight's three reports waiting over Report on the arrival, in Report's own units (about its base): the bins, the jam,
 *  the dark road, left to right in the story's order, the middle one a little higher; each bobs on its own breath. */
export function waitLights(l: number): { x: number; y: number; r: number; color: string }[] {
  return RC.three.map((color, i) => ({ x: (i - 1) * 30, y: -128 - (i === 1 ? 12 : 0) + 5 * Math.sin((l / 1700 + i * 0.37) * Math.PI * 2), r: 8.5, color }))
}

/** 1. Report: a phone standing on the track, its warm screen lit, and a report rising from it as a spark in its agent's
 *  colour (the bins, the jam, the dark road in turn). `wait` (the arrival): tonight's three reports hover over it as
 *  three sparks in the story's order, about to go round. */
export function ReportStation({ l, lit, wait = 0, hit = 1e9, lap = 0 }: StationProps) {
  // the light comes home: the screen flares and the next report rises from it, once a lap, in the next agent's colour
  const p = clamp01(hit / 1500)
  const rise = smooth(p / 0.8)
  const op = (p <= 0 || p >= 1 ? 0 : p < 0.12 ? p / 0.12 : p > 0.7 ? clamp01((1 - p) / 0.3) : 1) * (1 - wait)
  const c = RC.three[((lap % 3) + 3) % 3]
  const flare = once(hit, 0, 700)
  const sx = lerp(-2, 20, rise) + Math.sin(rise * Math.PI) * 10
  const sy = lerp(-60, -132, rise)
  const glow = Math.min(1, 0.55 + 0.45 * lit + 0.5 * flare)
  return (
    <g>
      <Pad lit={lit} w={54} />
      {flare > 0.01 && <Glow x={0} y={-52} r={90} color={RC.amber} k={0.7 * flare} />}
      <g transform="rotate(-7)">
        <rect x={-25} y={-94} width={50} height={88} rx={10} fill={PHONE.body} />
        <rect x={-19} y={-87} width={38} height={70} rx={5} fill={PHONE.screen} opacity={0.4 + 0.55 * glow} />
        <rect x={-13} y={-78} width={26} height={5} rx={2.5} fill={RC.amberDeep} opacity={0.6} />
        <rect x={-13} y={-68} width={18} height={5} rx={2.5} fill={RC.amberDeep} opacity={0.4} />
        <path d="M-25 -84 Q-25 -94 -15 -94 L15 -94" fill="none" stroke={RC.rim} strokeWidth={2.5} strokeLinecap="round" opacity={0.6} />
      </g>
      {/* the spark it sends, and its short trail */}
      {[0.1, 0.18, 0.26].map((d, i) => {
        const q = clamp01(rise - d)
        return q > 0 ? <circle key={i} cx={lerp(-2, 20, q) + Math.sin(q * Math.PI) * 10} cy={lerp(-60, -132, q)} r={3.4 - i} fill={c} opacity={op * (0.6 - i * 0.18)} /> : null
      })}
      <Spark x={sx} y={sy} c={c} o={op} r={6.5} />
      {/* tonight's three, waiting: each bobs on its own breath */}
      {wait > 0 && waitLights(l).map((w, i) => <Spark key={i} x={w.x} y={w.y} c={w.color} o={wait} r={w.r} />)}
    </g>
  )
}

/** 2. Signals: a glass jar of beads of light (ART's beads: pale as they are, amber where a report moved them); more beads
 *  drop into it, one after another, and it brightens as each lands. */
export function SignalsStation({ l, lit, hit = 1e9 }: StationProps) {
  const id = useId().replace(/:/g, '')
  void l
  // the light arrives and the jar takes one bead: it drops in through the neck and the heap flares as it lands
  const beads = [0].map((i) => {
    const p = clamp01(hit / 1100)
    const fall = clamp01(p / 0.5)
    const y = lerp(-150, -46, fall * fall)
    const x = 4 * (1 - fall)
    const op = hit > 0 && hit < 1e8 ? (p < 0.5 ? clamp01(p / 0.08) : 1) : 0
    return { x, y, op, i: 1, landed: p >= 0.5 && p < 1 ? 1 - clamp01((p - 0.5) / 0.5) : 0 }
  })
  const flash = Math.max(...beads.map((b) => b.landed))
  // the beads already inside: a fixed heap; one in four is amber (a report moved it)
  const heap = Array.from({ length: 17 }, (_, i) => {
    const row = i < 6 ? 0 : i < 11 ? 1 : i < 15 ? 2 : 3
    const inRow = [6, 5, 4, 2][row]
    const j = i - [0, 6, 11, 15][row]
    return { x: (j - (inRow - 1) / 2) * 10 + (row % 2) * 2, y: -14 - row * 9.2, amber: (i * 7) % 4 === 1 }
  })
  const jar = 'M-30 -7 Q-37 -37 -23 -62 L-18 -71 L18 -71 L23 -62 Q37 -37 30 -7 Q0 2 -30 -7 Z'
  const grad = (k: string, g: readonly string[]) => (
    <radialGradient id={`${k}${id}`} cx="0.4" cy="0.38" r="0.62">
      <stop offset="0" stopColor={g[0]} /><stop offset="0.38" stopColor={g[1]} /><stop offset="1" stopColor={g[2]} />
    </radialGradient>
  )
  return (
    <g transform="scale(1.24)">
      <defs>{grad('bp', BEAD.pale)}{grad('ba', BEAD.amber)}</defs>
      <Pad lit={lit} w={46} />
      <path d={jar} fill={GLASS.dark} opacity={0.55} />
      <ellipse cy={-28} rx={27} ry={23} fill={RC.amber} opacity={0.06 + 0.22 * flash * (0.5 + lit / 2)} />
      {heap.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={4.6} fill={`url(#${b.amber ? 'ba' : 'bp'}${id})`} opacity={0.6 + 0.4 * lit} />)}
      {beads.map((b) => b.op > 0 && <circle key={`f${b.i}`} cx={b.x} cy={b.y} r={5.6} fill={`url(#${b.i === 1 ? 'ba' : 'bp'}${id})`} opacity={b.op} />)}
      <path d={jar} fill={GLASS.clear} opacity={GLASS.clearO * 0.6} />
      <path d="M-26 -12 Q-33 -37 -20 -58" fill="none" stroke={GLASS.edge} strokeWidth={2.6} strokeLinecap="round" opacity={0.5} />
      <path d="M26 -12 Q32 -32 25 -50" fill="none" stroke={RC.rim} strokeWidth={1.8} strokeLinecap="round" opacity={0.45} />
      <rect x={-20} y={-78} width={40} height={9} rx={3.5} fill={RC.brass} />
      <rect x={-20} y={-78} width={40} height={2.6} rx={1.3} fill={RC.rim} opacity={0.6} />
    </g>
  )
}

/** A fixed pattern of nights: which windows were lit (a seed, the same every time). */
const NIGHTS = Array.from({ length: 24 }, (_, i) => ((i * 37 + 11) % 10) / 10)

/** 3. History: a wall of lit nights; a wave of light runs along it. */
export function HistoryStation({ l, lit, hit = 1e9, lap = 0, dawn = 0 }: StationProps) {
  void l
  // the light arrives: one more window lights (tonight, a new one each lap) and a wave of light runs along the wall once
  const wave = clamp01(hit / 1400) * 1.4
  const fresh = (((lap * 7 + 3) % 24) + 24) % 24
  const on1 = smooth((hit - 150) / 350)
  const out = 1 - 0.85 * dawn
  return (
    <g transform="scale(0.84)">
      <Pad lit={lit} w={66} />
      <rect x={-62} y={-128} width={124} height={120} rx={8} fill={RC.wall} />
      <path d="M-62 -128 L0 -146 L62 -128" fill={RC.metalDark} />
      {NIGHTS.map((n, i) => {
        const c = i % 6, r = Math.floor(i / 6)
        const x = -52 + c * 17.6, y = -118 + r * 26
        const w = Math.exp(-(((c / 5 - wave * 1.6 + 0.3) / 0.16) ** 2))
        const on = clamp01(0.25 + n * 0.55 + w * 0.6) * (0.55 + 0.45 * lit)
        const tonight = i === fresh
        return <rect key={i} x={x} y={y} width={13} height={18} rx={2.5} fill={tonight ? RC.amber : RC.window}
          opacity={(tonight ? 0.08 + 0.92 * on1 : on) * out} />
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
/** 4.1's ivory (LABEL.cream a touch into the night, as S3's limbs read under the lantern). */
const IVORY = mixLab(LABEL.cream, NIGHT, 0.12)
export function ModelsStation({ l, lit, hit = 1e9, lap = 0 }: StationProps) {
  void l
  // the light arrives: it climbs the trunk and one limb (a different one each lap), the leaves there flare, and a new leaf
  // grows at the limb's end and stays for the lap
  const cyc = lap
  const p = clamp01(hit / 1800)
  const leaf = smooth((hit - 800) / 500)
  const limb = [1, 0, 2, 1, 2, 0][((cyc % 6) + 6) % 6]
  const climb = clamp01(p / 0.5)
  const flare = p < 0.5 ? 0 : p < 0.62 ? (p - 0.5) / 0.12 : clamp01((1 - p) / 0.38)
  const pulseY = lerp(-4, -44, clamp01(climb * 2))
  const up = clamp01(climb * 2 - 1)
  const L = LIMBS[limb]
  return (
    <g transform="scale(0.82)">
      <Pad lit={lit} w={56} />
      {/* 4.1's tree (S3's): ivory limbs, violet nodes */}
      <path d="M-9 -2 Q-4 -24 -4 -44 L4 -44 Q4 -24 9 -2 Z" fill={IVORY} />
      {LIMBS.map((m, i) => <path key={i} d={m.d} fill="none" stroke={IVORY} strokeWidth={6} strokeLinecap="round" />)}
      {/* the light climbing: up the trunk, then along the limb (drawn as a dash that grows) */}
      {climb < 0.5 && <circle cx={0} cy={pulseY} r={6} fill={RC.violetHot} />}
      {up > 0 && <path d={L.d} fill="none" stroke={RC.violetHot} strokeWidth={3.5} strokeLinecap="round" pathLength={1} strokeDasharray={`${up} 1`} opacity={1 - flare * 0.4} />}
      {leaf > 0 && (
        <g transform={`translate(${L.end[0] * 1.12} ${L.end[1] - 10}) scale(${leaf.toFixed(3)}) rotate(${L.end[0] < 0 ? -30 : L.end[0] > 0 ? 30 : 0})`}>
          <path d="M0 4 C-10 -2 -9 -16 0 -22 C9 -16 10 -2 0 4 Z" fill={RC.violetHot} opacity={0.9} />
          <path d="M0 2 L0 -16" stroke={RC.violet} strokeWidth={1.6} />
        </g>
      )}
      {LEAVES.map((f, i) => {
        const hot = f.limb === limb ? flare : 0
        return (
          <g key={i}>
            <circle cx={f.x} cy={f.y} r={(9 + 4 * hot) * f.s} fill={MODEL.glow} opacity={(0.12 + 0.3 * hot) * (0.6 + 0.4 * lit)} />
            <circle cx={f.x} cy={f.y} r={5.2 * f.s} fill={hot > 0.3 ? MODEL.core : MODEL.glow} />
          </g>
        )
      })}
    </g>
  )
}

/** Five places on the little map, and how likely each is tonight (drawn as how much light falls there). */
const SPOTS = [[-34, -8, 1], [10, -16, 0.6], [36, 4, 0.75], [-6, 10, 0.5], [-48, 12, 0.35]] as const

/** 5. Forecast: a small map of the city; the models' light falls on it from a lantern above and gathers in pools where a
 *  report is likely (violet-white, ART's forecast); one pool is amber, where tonight's reports changed it. */
export function ForecastStation({ l, lit, hit = 1e9 }: StationProps) {
  const breathe = 0.85 + 0.15 * Math.sin((l / 2600) * Math.PI * 2)
  // the light arrives: the lantern's beam sweeps the map once, left to right, and the pools brighten as it passes
  const sweep = smooth(hit / 1100)
  const swing = hit < 1400 ? lerp(-26, 26, sweep) : lerp(26, 0, smooth((hit - 1400) / 900))
  const on = hit < 1e8 ? smooth(hit / 500) : 0
  return (
    <g transform="scale(0.86)">
      <Pad lit={lit} w={64} />
      {/* the map, lying on the track */}
      <path d="M-64 -10 L-40 -40 L64 -40 L40 -10 Z" transform="translate(0 18) scale(1 1.25) translate(0 -2)" fill={RC.map} />
      {/* the lantern above it, and its light's fall */}
      <path d="M-10 -128 L-60 -16 L60 -16 L10 -128 Z" transform={`rotate(${swing.toFixed(1)} 0 -128)`} fill={MODEL.glow} opacity={0.08 + 0.08 * lit + 0.12 * on + 0.1 * once(hit, 0, 1400)} />
      <path d="M-14 -142 Q0 -154 14 -142 L10 -128 L-10 -128 Z" fill={RC.metalDark} />
      <ellipse cy={-128} rx={11 + 3 * on} ry={4 + on} fill={MODEL.core} opacity={0.7 + 0.3 * Math.max(lit, on)} />
      {SPOTS.map(([x, y, c], i) => {
        const near = hit < 1400 ? Math.exp(-((((x / 64 + 1) / 2 - sweep) / 0.2) ** 2)) : 0
        const r = (6 + 18 * c) * breathe * (0.7 + 0.3 * lit) * (1 + 0.2 * near)
        const changed = i === 0
        return (
          <g key={i} transform={`translate(${x} ${y - 20})`}>
            <ellipse rx={r} ry={r * 0.42} fill={changed ? RC.amber : MODEL.glow} opacity={0.2 + 0.32 * c * lit + 0.3 * near} />
            <circle r={3.2} fill={changed ? RC.amber : MODEL.core} opacity={0.9} />
          </g>
        )
      })}
    </g>
  )
}

export const STATIONS: ((p: StationProps) => ReactElement)[] = [ReportStation, SignalsStation, HistoryStation, ModelsStation, ForecastStation]
