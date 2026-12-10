// The closing page's three drawings (B14 LOOP list 3; B15 for 2036): one unit that grows. The unit is the loop itself,
// small (a ring of five stops with its light going round and its warm return): 2026, one ring over one street; 2027, the
// ring round the lit BCC hall with its crowd; 2036 (R71, C55), Indore's ring at the front and many cities' lights coming
// on after it, to the horizon (no map, no border, no other city named). Each returns an <svg>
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

/** 2036 (B15, R71, C55): all of India on the loop, on Indore's example. No map, no border, no city named: Indore's own
 *  lit blocks at the front with the loop round them, and from it the loop's light hops city to city along the horizon,
 *  each city's lights coming on as it lands, smaller and hazier with distance, until they are a line of specks reaching
 *  the horizon's end. A picture of u (ms since it arrived); `life` only twinkles the far lights. Every seed is fixed. */
const INDORE = { x: 40, r: 30 }
/** Indore's blocks: [dx, w, h] round its centre. */
const INDORE_BLOCKS: [number, number, number][] = [[-24, 13, 70], [-10, 15, 104], [6, 12, 84], [19, 11, 60]]
/** The cities after Indore: each nearer the horizon's end, smaller and closer to the next. */
const CITY_N = 14
const hash = (k: number) => { const v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }
const CITIES = Array.from({ length: CITY_N }, (_, j) => {
  const i = j + 1
  const f = (1 - Math.pow(0.84, i)) / (1 - Math.pow(0.84, CITY_N))
  const s = 0.72 * Math.pow(0.86, j)
  const n = 2 + Math.round(hash(i) * 2)
  const blocks = Array.from({ length: n }, (_, k) => ({ dx: (k - (n - 1) / 2) * 13 * s, w: (9 + 4 * hash(i * 7 + k)) * s, h: (40 + 62 * hash(i * 13 + k)) * s }))
  return { x: INDORE.x + 52 + 214 * f, s, blocks }
})
/** The far line of lights: specks along the horizon past the last city, to the drawing's end. */
const SPECKS = Array.from({ length: 26 }, (_, k) => {
  const f = k / 25
  return { x: CITIES[CITY_N - 1].x + 6 + (304 - CITIES[CITY_N - 1].x) * (1 - Math.pow(1 - f, 1.6)), y: GROUND - 1 - 4 * hash(k + 40) * (1 - f), r: 0.9 + 0.7 * (1 - f) * hash(k + 90) }
})
/** When the light leaves Indore and when it lands on city j (quick at first, then faster: they come on by the dozen). */
const HOP0 = 700
const landAt = (j: number) => HOP0 + 1500 * Math.pow((j + 1) / CITY_N, 0.7)
function CityLights({ x, s, blocks, lit }: { x: number; s: number; blocks: { dx: number; w: number; h: number }[]; lit: number }) {
  const haze = mixLab(SIL, TIME.sunrise.sky[2][1], 0.35 * (1 - s))
  return (
    <g>
      {blocks.map((b, k) => {
        const rows = Math.max(1, Math.floor((b.h - 4 * s) / (9 * s)))
        return (
          <g key={k}>
            <rect x={x + b.dx - b.w / 2} y={GROUND - b.h} width={b.w} height={b.h} fill={lit > 0 ? mixLab(haze, '#D98A52', 0.45 * lit) : haze} />
            {s > 0.3 && Array.from({ length: rows }, (_, r) => (
              <rect key={r} x={x + b.dx - b.w / 2 + 2 * s} y={GROUND - b.h + 4 * s + r * 9 * s} width={b.w - 4 * s} height={3.4 * s} fill={WIN} opacity={(0.15 + 0.85 * lit) * (((r + k) % 3) === 1 ? 0.45 : 1)} />
            ))}
          </g>
        )
      })}
    </g>
  )
}
function Many({ life, u }: ArtProps) {
  const city = smooth(u / 500)
  const y = GROUND - 2
  const indore = smooth((u - 150) / 500)
  // the one light hopping from city to city: where it is now
  const k = CITIES.findIndex((_, j) => u < landAt(j))
  const going = u >= HOP0 && k >= 0
  let hop: [number, number] | null = null
  if (going) {
    const a = k === 0 ? INDORE.x : CITIES[k - 1].x, b = CITIES[k].x
    const t0 = k === 0 ? HOP0 : landAt(k - 1), t1 = landAt(k)
    const f = clamp01((u - t0) / Math.max(1, t1 - t0))
    const lift = 18 * (k === 0 ? 1 : CITIES[k].s + 0.2)
    hop = [a + (b - a) * f, y - 26 * CITIES[k].s - lift * Math.sin(Math.PI * f)]
  }
  const speck = smooth((u - landAt(CITY_N - 1)) / 700)
  return (
    <g opacity={city}>
      {/* the far lights first: specks along the horizon to its end, twinkling a little */}
      {SPECKS.map((p, j) => {
        const on = speck * clamp01((speck * 26 - j) / 3)
        return on > 0 ? <circle key={j} cx={p.x} cy={p.y} r={p.r} fill={RC.amberHot} opacity={on * (0.55 + 0.35 * Math.sin(life / 700 + j * 1.7))} /> : null
      })}
      {/* the cities, farthest first, each lit as the light lands */}
      {[...CITIES].reverse().map((c) => {
        const j = CITIES.indexOf(c)
        const lit = smooth((u - landAt(j)) / 300)
        const rise = smooth((u - 100 - 40 * j) / 500)
        return (
          <g key={j} opacity={rise}>
            <Glow x={c.x} y={GROUND - 30 * c.s} r={46 * c.s + 6} color={RC.amber} k={0.6 * lit} />
            <CityLights x={c.x} s={c.s} blocks={c.blocks} lit={lit} />
          </g>
        )
      })}
      {/* Indore, at the front: its blocks lit, the loop round them (the unit, as in 2026 and 2027) */}
      <g opacity={indore}>
        <Glow x={INDORE.x} y={GROUND - 50} r={74} color={RC.amber} k={0.75} />
        <Glow x={INDORE.x} y={y} r={INDORE.r + 14} color={RC.amberHot} k={0.55} />
        <Mini x={INDORE.x} y={y} r={INDORE.r} life={life} draw={1} on={1} half="back" />
        {INDORE_BLOCKS.map(([dx, w, h], j) => <Block key={j} x={INDORE.x + dx} w={w} h={h} n={1} lit={1} warm={1} />)}
        <Mini x={INDORE.x} y={y} r={INDORE.r} life={life} draw={1} on={1} half="front" />
      </g>
      {hop && <Glow x={hop[0]} y={hop[1]} r={14} color={RC.amberHot} k={0.95} />}
      {hop && <circle cx={hop[0]} cy={hop[1]} r={2.6} fill={RC.cream} />}
    </g>
  )
}

const wrap = (Draw: (p: ArtProps) => ReactElement, vb: string) => (p: ArtProps) => <Svg id={p.id} vb={vb}><Draw {...p} /></Svg>
export const ARTS: ((p: ArtProps) => ReactElement)[] = [wrap(One, '72 0 156 150'), wrap(Hall, '40 0 220 150'), wrap(Many, '0 0 300 150')]
