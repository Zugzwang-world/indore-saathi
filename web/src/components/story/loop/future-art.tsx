// The closing page's three drawings (B14 LOOP list 3): one unit that grows. The unit is the loop itself, small (a ring of
// five stops with its light going round and its warm return), and each year counts it: 2026, one ring over one ward;
// 2027, the ring round the lit BCC hall with its crowd; 2036, many small rings lit across the city. Each returns an <svg>
// that fills its box. `u` is ms since the drawing arrived on the page (large when the page shows built): its arrival is a
// picture of u. `life` (the life clock) turns the rings. Nothing random: every seed is fixed.
import type { ReactElement, ReactNode } from 'react'
import { AGENT, IRON, LAMP, NIGHT, TIME, mixLab } from './art'
import { SanitationCrew } from './cast'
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

/** 2026: the loop's first night, built and working. One street lamp in a ward; the loop's light flies in and lights it
 *  (at 640 ms), its pool spreads on the street, and a sanitation crew is at work under it. */
function One({ life, u }: ArtProps) {
  const ward = smooth(u / 500)
  const on = smooth((u - 620) / 260)
  const flare = Math.max(0, Math.sin(Math.PI * clamp01((u - 620) / 500)))
  const houses: [number, number, number, number][] = [[80, 26, 34, 2], [108, 22, 48, 1], [196, 28, 40, 2]]
  return (
    <g>
      <g opacity={ward} transform={`translate(0 ${((1 - ward) * 8).toFixed(1)})`}>
        {houses.map(([x, w, h, n], i) => <Block key={i} x={x} w={w} h={h} n={n} lit={on * 0.6} />)}
      </g>
      {/* the pool of light on the street */}
      <ellipse cx={150} cy={GROUND + 2} rx={20 + 46 * on} ry={4 + 6 * on} fill={LAMP.amber} opacity={0.32 * on} />
      <Glow x={150} y={32} r={44 + 30 * flare} color={LAMP.amber} k={0.75 * on + 0.3 * flare} />
      {/* the lamp: an iron post and arm, its lantern */}
      <g opacity={ward}>
        <rect x={146.5} y={30} width={4} height={GROUND - 30} fill={IRON.base} />
        <rect x={143} y={GROUND - 4} width={11} height={4} rx={1} fill={IRON.base} />
        <path d={`M148.5 32 Q148.5 24 156 24`} stroke={IRON.base} strokeWidth={2.5} fill="none" />
        <path d="M142 28 L156 28 L153 37 L145 37 Z" fill={on > 0.05 ? mixLab(LAMP.glass, '#FFFFFF', 0.3 * flare) : SIL} opacity={0.25 + 0.75 * on} />
        <path d="M141 28 L157 28 L154 25 L144 25 Z" fill={IRON.base} />
      </g>
      {/* the crew, sweeping in the lamp's pool */}
      <g opacity={ward}>
        <SanitationCrew x={172} y={GROUND} s={0.36} flip broom={false} bag={1} life={life} seed={3} />
      </g>
    </g>
  )
}

/** 2027: the ring round the BCC hall, lit, with its crowd in front. */
function Hall({ life, u }: ArtProps) {
  const lit = smooth(u / 600)
  const draw = u >= 730 ? 1 : 0
  const crowd = Array.from({ length: 15 }, (_, i) => ({ x: 70 + i * 11 + ((i * 7) % 5), s: 0.8 + ((i * 3) % 4) * 0.08, c: Object.values(AGENT)[i % 8] as string }))
  return (
    <g>
      <Glow x={150} y={GROUND - 40} r={130} color={RC.amber} k={0.45 * lit} />
      {draw > 0 && <Mini x={150} y={GROUND - 34} r={124} life={life} draw={1} half="back" />}
      {/* the hall under its curved roof, its glass front lit */}
      <path d={`M 84 ${GROUND - 50} Q 150 ${GROUND - 78} 216 ${GROUND - 50} L 216 ${GROUND - 45} Q 150 ${GROUND - 70} 84 ${GROUND - 45} Z`} fill={SIL} />
      <rect x={92} y={GROUND - 50} width={116} height={50} fill={SIL} />
      <rect x={98} y={GROUND - 40} width={104} height={22} rx={2} fill={WIN} opacity={0.15 + 0.85 * lit} />
      {Array.from({ length: 7 }, (_, i) => <rect key={i} x={110 + i * 13} y={GROUND - 40} width={2} height={22} fill={SIL} />)}
      {/* the crowd, stepping in */}
      {crowd.map((p, i) => {
        const e = smooth((u - 300 - (i % 8) * 70) / 700)
        if (e <= 0) return null
        const y = GROUND + 6
        const from = i < 7 ? -60 : 60
        const bob = e < 1 ? Math.abs(Math.sin(life / 120 + i)) * 2 : 0
        return (
          <g key={i} opacity={Math.min(1, e * 3)} transform={`translate(${(p.x + from * (1 - e)).toFixed(1)} ${(y - bob).toFixed(1)}) scale(${p.s})`}>
            <path d="M-4.5 0 Q-5 -9 -3 -13 L3 -13 Q5 -9 4.5 0 Z" fill={mixLab(p.c, NIGHT, 0.45)} />
            <circle cy={-16} r={3.4} fill={mixLab(p.c, NIGHT, 0.2)} />
            <path d="M-3 -18.5 Q0 -20.5 3 -18.5" stroke={RC.sunrise} strokeWidth={1.2} fill="none" />
          </g>
        )
      })}
      {draw > 0 && <Mini x={150} y={GROUND - 34} r={124} life={life} draw={1} half="front" />}
    </g>
  )
}

/** 2036: every ward on the loop. Three wards, each a cluster of blocks; one ring of the same size drops and settles
 *  round each, one after another, quickening, and the ward's windows light under it. */
const WARDS = [26, 85, 144]
const WARD_BLOCKS: [number, number, number][][] = [
  [[-19, 12, 44], [-6, 13, 66], [8, 11, 50]], [[-18, 13, 58], [-4, 12, 80], [9, 11, 46]], [[-19, 12, 52], [-6, 14, 70], [9, 11, 40]],
]
const WARD_R = 27
/** When ward i's ring lands (ms after the drawing arrives): one after another, quickening. */
const DROP = (i: number) => 150 + 800 * Math.pow(i / 2, 0.6)
function Many({ life, u }: ArtProps) {
  const city = smooth(u / 500)
  const y = GROUND - 2
  return (
    <g>
      {WARDS.map((cx, i) => {
        const e = clamp01((u - DROP(i) + 300) / 300)
        const lit = smooth((u - DROP(i) - 60) / 300)
        const dy = -46 * (1 - e) * (1 - e) * (1 - e)
        const ring = (half: 'back' | 'front') => e > 0 ? (
          <g opacity={Math.min(1, e * 2.5)} transform={`translate(0 ${dy.toFixed(1)})`}>
            <Mini x={cx} y={y} r={WARD_R} life={life + i * 977} draw={1} on={1} half={half} />
          </g>
        ) : null
        return (
          <g key={i}>
            <Glow x={cx} y={GROUND - 30} r={46} color={RC.amber} k={0.35 * lit} />
            {ring('back')}
            <g opacity={city}>{WARD_BLOCKS[i].map(([dx, w, h], j) => <Block key={j} x={cx + dx} w={w} h={h} n={1} lit={lit} />)}</g>
            {ring('front')}
          </g>
        )
      })}
    </g>
  )
}

const wrap = (Draw: (p: ArtProps) => ReactElement, vb: string) => (p: ArtProps) => <Svg id={p.id} vb={vb}><Draw {...p} /></Svg>
export const ARTS: ((p: ArtProps) => ReactElement)[] = [wrap(One, '72 0 156 150'), wrap(Hall, '0 0 300 150'), wrap(Many, '-4 0 178 150')]
