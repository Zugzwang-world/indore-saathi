// The loop's five stations (B14 LOOP): each stop is a small living picture of its beat, standing on the ring. Each is drawn
// about its base (the point where it stands on the track; up is -y), about 130 units tall at s 1, and takes `l` (the life
// clock, ms: idle motion that says nothing new) and `lit` (0 to 1: how much light is on it now). No clock of its own,
// nothing random: every seed is fixed.
import { type ReactElement } from 'react'
import { clamp01, lerp, smooth } from './geom'
import { LABEL, MODEL, NIGHT, PHONE, mixLab } from '../art'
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

/** 2. Signals (B15 lead, R63 [F]: no beads anywhere): a small board of named signals, one line of light per signal (the
 *  lines stand for the words, as on press 2); as the light arrives one more line is written, in amber: tonight's report's. */
const SIG_ROWS = [[30, 22], [22, 26], [34, 16], [26, 24]] as const
export function SignalsStation({ l, lit, hit = 1e9 }: StationProps) {
  void l
  const write = hit < 1e8 ? smooth((hit - 150) / 700) : 1
  const glow = once(hit, 0, 1600)
  const rowY = (i: number) => -100 + i * 14
  return (
    <g transform="scale(1.1)">
      <Pad lit={lit} w={50} />
      <rect x={-31} y={-34} width={5} height={34} rx={2} fill={RC.metalDark} />
      <rect x={26} y={-34} width={5} height={34} rx={2} fill={RC.metalDark} />
      <rect x={-44} y={-120} width={88} height={88} rx={6} fill={RC.wall} />
      <rect x={-44} y={-120} width={88} height={8} rx={3} fill={RC.brass} />
      <rect x={-44} y={-120} width={88} height={88} rx={6} fill={RC.amber} opacity={0.05 + 0.12 * glow} />
      {SIG_ROWS.map(([w1, w2], i) => (
        <g key={i} opacity={0.55 + 0.35 * lit}>
          <path d={`M-34 ${rowY(i)} h${w1}`} stroke={RC.cream} strokeWidth={4.5} strokeLinecap="round" opacity={0.7} />
          <path d={`M${34 - w2} ${rowY(i)} h${w2}`} stroke={RC.cream} strokeWidth={4.5} strokeLinecap="round" opacity={0.45} />
        </g>
      ))}
      {write > 0.01 && <path d={`M-34 ${rowY(4)} h${(68 * write).toFixed(1)}`} stroke={RC.amber} strokeWidth={5} strokeLinecap="round" opacity={0.75 + 0.25 * lit} />}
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

/** 4. Models (B15 lead, R63 [F]: no marbles anywhere): a small decision tree as on press 4, boxes and lines: a question at
 *  the top, two answers, four ends. As the light arrives it walks one path down, a different one each lap, and the end
 *  it reaches lights. */
const TREE_KID = [-30, 30] as const
const TREE_END = [-46, -16, 16, 46] as const
/** 4.1's ivory (LABEL.cream a touch into the night). */
const IVORY = mixLab(LABEL.cream, NIGHT, 0.12)
export function ModelsStation({ l, lit, hit = 1e9, lap = 0 }: StationProps) {
  void l
  const p = hit < 1e8 ? clamp01(hit / 1800) : 0
  const end = [2, 0, 3, 1][((lap % 4) + 4) % 4]
  const kid = end < 2 ? 0 : 1
  const s1 = clamp01(p / 0.3), s2 = clamp01((p - 0.3) / 0.3)
  const flare = p < 0.6 ? 0 : p < 0.7 ? (p - 0.6) / 0.1 : clamp01((1 - p) / 0.3)
  const box = (x: number, y: number, hot: number, k: string) => (
    <g key={k}>
      <rect x={x - 13} y={y - 7} width={26} height={14} rx={3.5} fill={IVORY} opacity={0.75 + 0.25 * lit} />
      {hot > 0.01 && <rect x={x - 13} y={y - 7} width={26} height={14} rx={3.5} fill={RC.violetHot} opacity={hot} />}
    </g>
  )
  const edge = (x0: number, y0: number, x1: number, y1: number) => `M${x0} ${y0} L${x1} ${y1}`
  return (
    <g transform="scale(0.86)">
      <Pad lit={lit} w={58} />
      <path d="M0 -6 L0 -30" stroke={RC.metalDark} strokeWidth={5} strokeLinecap="round" />
      {TREE_KID.map((x, i) => <path key={`a${i}`} d={edge(0, -112, x, -88)} stroke={IVORY} strokeWidth={3} opacity={0.7} />)}
      {TREE_END.map((x, i) => <path key={`b${i}`} d={edge(TREE_KID[i < 2 ? 0 : 1], -74, x, -50)} stroke={IVORY} strokeWidth={3} opacity={0.7} />)}
      {s1 > 0 && <path d={edge(0, -112, TREE_KID[kid], -88)} stroke={RC.violetHot} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={`${s1} 1`} />}
      {s2 > 0 && <path d={edge(TREE_KID[kid], -74, TREE_END[end], -50)} stroke={RC.violetHot} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={`${s2} 1`} />}
      {box(0, -119, p > 0 && p < 1 ? 0.5 * (1 - flare) : 0, 'r')}
      {TREE_KID.map((x, i) => box(x, -81, i === kid && s1 >= 1 && p < 1 ? 0.5 * (1 - flare) : 0, `k${i}`))}
      {TREE_END.map((x, i) => box(x, -43, i === end ? flare : 0, `e${i}`))}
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
