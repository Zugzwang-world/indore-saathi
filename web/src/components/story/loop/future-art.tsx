// The closing page's three drawings (B14 LOOP list 3): one unit that grows. The unit is the loop itself, small (a ring of
// five stops with its light going round and its warm return), and each year counts it: 2026, one ring over one ward;
// 2027, the ring round the lit BCC hall with its crowd; 2036, many small rings lit across the city. Each returns an <svg>
// that fills its box. `u` is ms since the drawing arrived on the page (large when the page shows built): its arrival is a
// picture of u. `life` (the life clock) turns the rings. Nothing random: every seed is fixed.
import type { ReactElement, ReactNode } from 'react'
import { AGENT, IRON, LAMP, NIGHT, TIME, mixLab } from './art'
import { Citizen, Crowd, POSE, SanitationCrew, alive, phoneSpot } from './cast'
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
const SIL = mixLab(NIGHT, TIME.sunrise.sky[1][1], 0.22)
const WIN = LAMP.glass

/** The unit: the loop, small. Back half (`half` 'back') or front half ('front') so it can go round a thing; `draw` 0 to 1
 *  draws it round from Report; `on` lights it. Its light goes round on `life`, and its return arc is warm. */
function Mini({ x, y, r, life, draw = 1, on = 1, half, still }: { x: number; y: number; r: number; life: number; draw?: number; on?: number; half?: 'back' | 'front'; still?: boolean }) {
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
      {!still && draw >= 1 && inHalf(head) && (
        <g>
          <Glow x={hp[0]} y={hp[1]} r={16} color={head > 198 ? RC.amber : RC.cream} k={0.9} />
          <circle cx={hp[0]} cy={hp[1]} r={3.2} fill={head > 198 ? RC.amberHot : RC.cream} />
        </g>
      )}
    </g>
  )
}

/** The woman from the arrival, on the horizon by 2026's lamp (her time t from the press is u + 1400): her phone lit; she
 *  raises it, watches her light leave it (5.6 s), then turns to the 2036 sunrise. */
function Her({ u, life }: { u: number; life: number }) {
  const t = u + 1400
  const raise = smooth((t - 2700) / 600), watch = smooth((t - 5600) / 300), look = smooth((t - 6300) / 700)
  const pose = alive({ ...POSE.phoneInDark, phone: 0.6 + 0.4 * raise, glow: 0.7 + 0.5 * raise, armF: 6 + 110 * raise, elbowF: 8 + 14 * raise,
    tilt: 6 - 12 * watch - 8 * look, eyesY: 0.7 - 1.2 * watch - 0.4 * look, eyes: 0.9, brow: 0.9 - 0.4 * look, mouth: -0.2 + 0.5 * look }, life, 7)
  const x = 100 + 18 * smooth((u - 800) / 700), s = 0.36
  const ph = phoneSpot({ x, y: GROUND, s, pose })
  return (
    <g opacity={smooth(u / 400)}>
      <ellipse cx={x} cy={GROUND + 1} rx={14} ry={2.5} fill="#0B0818" opacity={0.5} />
      <Glow x={ph.x} y={ph.y} r={20 + 16 * raise} color={LAMP.amber} k={0.55 + 0.3 * raise} />
      <Citizen who="foodcourt" x={x} y={GROUND} s={s} pose={pose} life={life} seed={7} flip={look < 0.5} />
      <circle data-her-phone="" cx={ph.x} cy={ph.y} r={1} opacity={0} />
    </g>
  )
}

/** A block of the city with windows; `lit` 0 to 1. */
function Block({ x, w, h, n, lit, warm = 0 }: { x: number; w: number; h: number; n: number; lit: number; warm?: number }) {
  const rows = Math.max(1, Math.floor((h - 8) / 13))
  return (
    <g>
      <rect x={x} y={GROUND - h} width={w} height={h} fill={warm > 0 ? mixLab(SIL, '#D98A52', 0.7 * warm) : SIL} />
      {Array.from({ length: n * rows }, (_, j) => {
        const c = j % n, r = Math.floor(j / n)
        return (j * 5 + Math.round(x)) % 4 === 0 ? null : (
          <rect key={j} x={x + 4 + c * ((w - 8) / n)} y={GROUND - h + 6 + r * 13} width={(w - 8) / n - 3} height={6} fill={warm > 0 ? mixLab(WIN, '#FFFFFF', 0.35 * warm) : WIN} opacity={0.2 + 0.8 * lit} />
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
    <g transform={`translate(150 ${GROUND}) scale(0.92) translate(-150 ${-GROUND})`}>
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
      <Her u={u} life={life} />
      {/* the crew, sweeping in the lamp's pool */}
      <g opacity={ward}>
        <SanitationCrew x={186 - 16 * smooth((u - 800) / 700)} y={GROUND} s={0.36} flip broom={false} bag={1} life={life} seed={3}
          pose={{ armF: 150 * smooth((u - 1300) / 500) * (1 - 0.15 * Math.sin(life / 900)), elbowF: 12 }} />
      </g>
    </g>
  )
}

/** 2027: the ring round the BCC hall, lit, with its crowd in front. */
function Hall({ life, u }: ArtProps) {
  const lit = smooth((u - 200) / 700)
  const crowd = Array.from({ length: 15 }, (_, i) => ({ x: 70 + i * 11 + ((i * 7) % 5), s: 0.8 + ((i * 3) % 4) * 0.08, c: Object.values(AGENT)[i % 8] as string }))
  return (
    <g transform={`translate(150 ${GROUND}) scale(1.22) translate(-150 ${-GROUND})`}>
      <Glow x={150} y={GROUND - 40} r={130} color={RC.amber} k={0.45 * lit} />
      {/* the hall: the arrival's BCC silhouette exactly (ring/skyline's, at half size), its glass front lit */}
      <g transform={`translate(150 ${GROUND - 1}) scale(0.5) translate(-330 0)`}>
        <path d="M 170 -52 Q 330 -104 490 -52 L 490 -44 Q 330 -92 170 -44 Z" fill={SIL} />
        <rect x={186} y={-52} width={288} height={54} fill={SIL} />
        <rect x={198} y={-40} width={264} height={26} rx={3} fill={WIN} opacity={0.15 + 0.85 * lit} />
        {Array.from({ length: 11 }, (_, i) => <rect key={i} x={208 + i * 24} y={-40} width={3} height={26} fill={SIL} />)}
        <rect x={198} y={-14} width={264} height={8} fill={LAMP.amber} opacity={0.2 + 0.7 * lit} />
      </g>
      {/* the crowd, stepping in */}
      <g opacity={smooth((u - 200) / 600)}>
        <Crowd x={150} y={GROUND + 5} s={0.1} count={crowd.length} seed={6} life={life} w={1300} rows={1} light={{ time: 'sunrise', side: 1, rim: 0 }} />
      </g>
    </g>
  )
}

/** 2036: every ward on the loop. Three wards, each a cluster of blocks; one ring of the same size drops and settles
 *  round each, one after another, quickening, and the ward's windows light under it. */
const WARDS = [30, 90, 150, 210, 270]
const WARD_BLOCKS: [number, number, number][][] = [
  [[-18, 12, 66], [-5, 13, 92], [8, 11, 74]], [[-19, 12, 88], [-5, 14, 116], [9, 11, 80]], [[-20, 13, 100], [-6, 14, 128], [9, 12, 106]],
  [[-18, 12, 84], [-4, 13, 112], [9, 11, 78]], [[-17, 11, 62], [-4, 12, 86], [8, 11, 70]],
]
const WARD_R = 28
/** When ward i's ring lands (ms after the drawing arrives): one after another, quickening. */
const DROP = (i: number) => 150 + 1150 * Math.pow(i / 4, 0.75)
function Many({ life, u }: ArtProps) {
  const city = smooth(u / 500)
  const y = GROUND - 2
  // the glow along the chain: from the left (the hall's side) to the right edge, easing in and out
  const run = clamp01((u - 900) / 1500)
  const gx = -24 + 348 * (run < 0.5 ? 2 * run * run : 1 - Math.pow(-2 * run + 2, 2) / 2)
  const going = run > 0 && run < 1
  return (
    <g>
      {WARDS.map((cx, i) => {
        const rise = smooth((u - 80 * i) / 560)
        const ringIn = smooth((u - 250 - 80 * i) / 380)
        const lit = smooth((gx - (cx - WARD_R)) / (WARD_R * 1.6))
        const ring = (half: 'back' | 'front') => ringIn > 0.005 ? (
          <g opacity={ringIn}>
            <Mini x={cx} y={y} r={WARD_R} life={life + i * 977} draw={1} on={0.35 + 0.65 * lit} half={half} still />
          </g>
        ) : null
        return (
          <g key={i}>
            <Glow x={cx} y={GROUND - 50} r={70} color={RC.amber} k={0.7 * lit} />
            <Glow x={cx} y={y} r={WARD_R + 14} color={RC.amberHot} k={0.55 * lit} />
            {ring('back')}
            <g opacity={city * Math.min(1, rise * 2)}>{WARD_BLOCKS[i].map(([dx, w, h], j) => <Block key={j} x={cx + dx} w={w} h={h * (0.2 + 0.8 * rise)} n={1} lit={lit} warm={lit} />)}</g>
            {ring('front')}
          </g>
        )
      })}
      {going && <Glow x={gx} y={y} r={30} color={RC.amberHot} k={0.95} />}
      {going && <circle cx={gx} cy={y} r={3.6} fill={RC.cream} />}
    </g>
  )
}

const wrap = (Draw: (p: ArtProps) => ReactElement, vb: string) => (p: ArtProps) => <Svg id={p.id} vb={vb}><Draw {...p} /></Svg>
export const ARTS: ((p: ArtProps) => ReactElement)[] = [wrap(One, '72 0 156 150'), wrap(Hall, '40 0 220 150'), wrap(Many, '0 0 300 150')]
