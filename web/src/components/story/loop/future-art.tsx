// The closing page's three drawings (B14 LOOP list 3): one unit that grows. The unit is the loop itself, small (a ring of
// five stops with its light going round and its warm return), and each year counts it: 2026, one ring over one ward;
// 2027, the ring round the lit BCC hall with its crowd; 2036, many small rings lit across the city. Each returns an <svg>
// that fills its box. `u` is ms since the drawing arrived on the page (large when the page shows built): its arrival is a
// picture of u. `life` (the life clock) turns the rings. Nothing random: every seed is fixed.
import type { ReactElement, ReactNode } from 'react'
import { AGENT, LAMP, NIGHT, TIME, mixLab } from './art'
import { Glow } from './kit'
import { clamp01, lightDeg, smooth } from './ring/geom'
import { RC } from './ring/palette'

export interface ArtProps { life: number; u: number; id: string }

const Svg = ({ children, id, vb }: { children: ReactNode; id: string; vb: string }) => (
  <svg className="lp-f-svg" id={id} viewBox={vb} preserveAspectRatio="xMidYMax meet">{children}</svg>
)
/** A pop: up past its size and back, once (the ring arriving). */
const pop = (e: number) => { const c = clamp01(e) - 1; return 1 + 2.4 * c * c * c + 1.4 * c * c }
const GROUND = 140
const SIL = mixLab(TIME.sunrise.sky[1][1], NIGHT, 0.35)
const WIN = LAMP.glass

/** The unit: the loop, small. Back half (`half` 'back') or front half ('front') so it can go round a thing; `draw` 0 to 1
 *  draws it round from Report; `on` lights it. Its light goes round on `life`, and its return arc is warm. */
function Mini({ x, y, r, life, draw = 1, on = 1, half }: { x: number; y: number; r: number; life: number; draw?: number; on?: number; half?: 'back' | 'front' }) {
  const ry = r * 0.4
  const pt = (deg: number) => { const a = (deg * Math.PI) / 180; return [x + r * Math.cos(a), y + ry * Math.sin(a)] as const }
  const arc = (a: number, b: number) => {
    const n = Math.max(2, Math.ceil((b - a) / 8))
    return Array.from({ length: n + 1 }, (_, i) => pt(a + ((b - a) * i) / n)).map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`).join('')
  }
  const end = -90 + 360 * draw
  const inHalf = (deg: number) => { const s = Math.sin((deg * Math.PI) / 180); return !half || (half === 'back' ? s < 0 : s >= 0) }
  const seg = (a: number, b: number) => {
    const out: [number, number][] = []
    const a1 = a, b1 = Math.min(b, end)
    if (b1 <= a1) return out
    // split at the halves (0 and 180 degrees, unwrapped from -90)
    const cuts = [a1, ...[0, 180].filter((c) => c > a1 && c < b1), b1]
    for (let i = 0; i < cuts.length - 1; i++) if (inHalf((cuts[i] + cuts[i + 1]) / 2)) out.push([cuts[i], cuts[i + 1]])
    return out
  }
  const head = lightDeg(life, 1.4)
  const hp = pt(head)
  const stops = [0, 1, 2, 3, 4].map((i) => -90 + 72 * i)
  return (
    <g opacity={on}>
      {seg(-90, 198).map(([a, b], i) => <path key={i} d={arc(a, b)} fill="none" stroke={RC.trackLine} strokeWidth={3.2} strokeLinecap="round" opacity={0.85} />)}
      {seg(198, 270).map(([a, b], i) => <path key={`r${i}`} d={arc(a, b)} fill="none" stroke={RC.amber} strokeWidth={3} strokeDasharray="1 6" strokeLinecap="round" />)}
      {stops.filter((d) => d <= end && inHalf(d)).map((d, i) => { const [sx, sy] = pt(d); return <circle key={i} cx={sx} cy={sy} r={3.4} fill={RC.amberHot} /> })}
      {draw >= 1 && inHalf(head) && (
        <g>
          <Glow x={hp[0]} y={hp[1]} r={16} color={head > 198 ? RC.amber : RC.cream} k={0.9} />
          <circle cx={hp[0]} cy={hp[1]} r={3.2} fill={head > 198 ? RC.amberHot : RC.cream} />
        </g>
      )}
    </g>
  )
}

/** A block of the city with windows; `lit` 0 to 1. */
function Block({ x, w, h, n, lit }: { x: number; w: number; h: number; n: number; lit: number }) {
  const rows = Math.max(1, Math.floor((h - 8) / 13))
  return (
    <g>
      <rect x={x} y={GROUND - h} width={w} height={h} fill={SIL} />
      {Array.from({ length: n * rows }, (_, j) => {
        const c = j % n, r = Math.floor(j / n)
        return (j * 5 + Math.round(x)) % 4 === 0 ? null : (
          <rect key={j} x={x + 4 + c * ((w - 8) / n)} y={GROUND - h + 6 + r * 13} width={(w - 8) / n - 3} height={6} fill={WIN} opacity={0.2 + 0.7 * lit} />
        )
      })}
    </g>
  )
}

/** 2026: one ring over one ward. The ward's houses, its lamps; the loop hovers over it and its light pools on the street. */
function One({ life, u }: ArtProps) {
  const ward = smooth(u / 500)
  const draw = smooth((u - 250) / 700)
  const houses: [number, number, number, number][] = [[92, 26, 30, 2], [122, 30, 44, 2], [156, 24, 26, 2], [184, 28, 38, 2]]
  return (
    <g>
      <Glow x={150} y={GROUND} r={110 * (0.6 + 0.4 * draw)} color={RC.amber} k={0.35 * draw} />
      <g opacity={ward} transform={`translate(0 ${((1 - ward) * 8).toFixed(1)})`}>
        <rect x={70} y={GROUND} width={160} height={3} fill={SIL} />
        {houses.map(([x, w, h, n], i) => <Block key={i} x={x} w={w} h={h} n={n} lit={draw} />)}
      </g>
      <g transform={`translate(150 58) scale(${pop(smooth((u - 200) / 500)).toFixed(3)}) translate(-150 -58)`}>
        <Mini x={150} y={58} r={58} life={life} draw={draw} on={smooth(u / 300)} />
      </g>
    </g>
  )
}

/** 2027: the ring round the BCC hall, lit, with its crowd in front. */
function Hall({ life, u }: ArtProps) {
  const lit = smooth(u / 600)
  const draw = smooth((u - 200) / 700)
  const crowd = Array.from({ length: 15 }, (_, i) => ({ x: 70 + i * 11 + ((i * 7) % 5), s: 0.8 + ((i * 3) % 4) * 0.08, c: Object.values(AGENT)[i % 8] as string }))
  return (
    <g>
      <Glow x={150} y={GROUND - 40} r={130} color={RC.amber} k={0.45 * lit} />
      <Mini x={150} y={GROUND - 34} r={124} life={life} draw={draw} half="back" />
      {/* the hall under its curved roof, its glass front lit */}
      <path d={`M 84 ${GROUND - 50} Q 150 ${GROUND - 78} 216 ${GROUND - 50} L 216 ${GROUND - 45} Q 150 ${GROUND - 70} 84 ${GROUND - 45} Z`} fill={SIL} />
      <rect x={92} y={GROUND - 50} width={116} height={50} fill={SIL} />
      <rect x={98} y={GROUND - 40} width={104} height={22} rx={2} fill={WIN} opacity={0.15 + 0.85 * lit} />
      {Array.from({ length: 7 }, (_, i) => <rect key={i} x={110 + i * 13} y={GROUND - 40} width={2} height={22} fill={SIL} />)}
      {/* the crowd, stepping in */}
      {crowd.map((p, i) => {
        const e = smooth((u - 400 - i * 45) / 350)
        if (e <= 0) return null
        const y = GROUND + 6
        return (
          <g key={i} opacity={e} transform={`translate(${p.x} ${(y + (1 - e) * 6).toFixed(1)}) scale(${p.s})`}>
            <path d="M-4.5 0 Q-5 -9 -3 -13 L3 -13 Q5 -9 4.5 0 Z" fill={mixLab(p.c, NIGHT, 0.45)} />
            <circle cy={-16} r={3.4} fill={mixLab(p.c, NIGHT, 0.2)} />
            <path d="M-3 -18.5 Q0 -20.5 3 -18.5" stroke={RC.sunrise} strokeWidth={1.2} fill="none" />
          </g>
        )
      })}
      <Mini x={150} y={GROUND - 34} r={124} life={life} draw={draw} half="front" />
    </g>
  )
}

/** 2036: a dozen small rings lit across the city, one after another, each popping in. */
const CITY: [number, number, number, number][] = [
  [2, 24, 40, 2], [28, 20, 62, 1], [50, 28, 34, 2], [80, 20, 54, 1], [102, 28, 44, 2], [132, 18, 70, 1], [152, 26, 38, 2],
]
const RINGS: [number, number, number][] = [
  [18, 84, 12], [50, 92, 11], [90, 78, 12], [122, 88, 11], [156, 80, 12],
  [32, 56, 11], [70, 48, 12], [108, 54, 11], [146, 46, 12],
  [16, 26, 10], [56, 20, 10], [128, 18, 10],
]
function Many({ life, u }: ArtProps) {
  const city = smooth(u / 500)
  return (
    <g>
      <g opacity={city}>
        {CITY.map(([x, w, h, n], i) => <Block key={i} x={x} w={w} h={h} n={n} lit={smooth((u - 300 - i * 90) / 400)} />)}
      </g>
      {RINGS.map(([x, y, r], i) => {
        const e = smooth((u - 250 - i * 85) / 320)
        return e > 0 ? (
          <g key={i} transform={`translate(${x} ${y}) scale(${pop(e).toFixed(3)}) translate(${-x} ${-y})`}>
            <Glow x={x} y={y} r={r * 1.9} color={RC.amber} k={0.45 * e} />
            <Mini x={x} y={y} r={r} life={life + i * 977} draw={1} on={clamp01(e * 1.5)} />
          </g>
        ) : null
      })}
    </g>
  )
}

const wrap = (Draw: (p: ArtProps) => ReactElement, vb: string) => (p: ArtProps) => <Svg id={p.id} vb={vb}><Draw {...p} /></Svg>
export const ARTS: ((p: ArtProps) => ReactElement)[] = [wrap(One, '72 0 156 150'), wrap(Hall, '0 0 300 150'), wrap(Many, '-4 0 178 150')]
