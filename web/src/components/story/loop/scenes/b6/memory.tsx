// Beat 6, step 1, "Tonight joins the memory" (B14 S4). It says: BCC's evening folds into one lit night; it takes its
// place as one more night after the half year's, a beat of stillness; then the rows lift as rows and curve round the
// loop, nearest first, into an orbit in depth (large windows at the front, small behind); the loop turns and the memory
// lights, BCC's event nights glowing among them. Timeline: docs/loop2/lanes/S4.md. The large loop itself is the stage's
// (ENGINE places LOOP's Ring over the scene from M.wrap); this file draws round it and never draws a ring.
import type { ReactElement } from 'react'
import { C, GROUND, SAFE_W } from '../../engine/kit'
import type { View } from '../../engine/kit'
import { BCC_ANCHORS, BccSet } from '../../sets'
import { CREW_COLOR, Tick } from './cast'
import { ARRIVE, CAM, SMALL, clamp01, landing, mix, ph, rand, shown, sway } from './ease'
import { Haze, LAMP, Sky, TIME } from '../../art'
import { Glow } from '../../kit'
import { Label, NIGHTS, NIGHTS_N, NightSky, NightWindow, ORBIT, ROWS, TILE, orbitAt, ribbonAt, rowOf, thetaOf } from './props'
import { say as sayIn } from '../../figs'
import { M } from './time'

/** Where the evening folds to: the hall's door. */
export const FOLD = { x: SAFE_W / 2, y: GROUND - 150 }
const TAU = Math.PI * 2

/** The three ticks over the three places (beat 5's close). */
const TICKS = [
  { at: BCC_ANCHORS.cardFood, color: CREW_COLOR.sanitation },
  { at: BCC_ANCHORS.cardGate, color: CREW_COLOR.traffic },
  { at: BCC_ANCHORS.cardRoad, color: CREW_COLOR.patrol },
]

/** Tonight's window at the moment it is born: the size NightWindow draws tonight at s 2.6 (TILE 15 x 17.6, tonight 1.4 times). */
const BORN = { w: TILE.w * 2.6 * 1.4, h: TILE.h * 2.6 * 1.4 }
/** The window the evening is seen through before it shrinks: the hall's door and Gate 2, in a window's proportions. */
const WIN = { w: 430, h: 430 * (42 / 36) }

/**
 * BCC at night, lit and calm, becoming one lit window: the dark closes in round the summit night until it is seen
 * through a window (NightTile's proportions, a soft lamp glow round it), then the window shrinks to one night's size,
 * warming to tonight's amber as it goes, and tonight's NightTile takes its place.
 */
export function Evening({ t, view, uid }: { t: number; view: View; uid: string }): ReactElement | null {
  if (t >= M.born + 40) return null
  // Beat 5's scene dims as one layer first (nothing in it moves), then folds.
  const dim = ph(t, M.antic, M.foldA - M.antic, SMALL)
  const close = ph(t, M.foldA, M.foldB - M.foldA, CAM)
  const shrink = ph(t, M.foldB, M.born - M.foldB, (u) => u * u * u)
  const W = mix(view.w * 1.2, WIN.w, close), H = mix(view.h * 1.2, WIN.h, close)
  const k = mix(1, BORN.w / WIN.w, shrink)
  const warm = Math.pow(shrink, 1.4)
  const rx = mix(0, 26, close)
  return (
    <g transform={`translate(${FOLD.x} ${FOLD.y}) scale(${k.toFixed(4)}) translate(${-FOLD.x} ${-FOLD.y})`}>
      <defs>
        <clipPath id={`${uid}-win`}><rect x={FOLD.x - W / 2} y={FOLD.y - H / 2} width={W} height={H} rx={rx} /></clipPath>
      </defs>
      {close > 0.02 && <Glow x={FOLD.x} y={FOLD.y} r={Math.max(W, H) * 0.9} color={LAMP.glass} k={0.35 * close} />}
      <g clipPath={`url(#${uid}-win)`}>
        <BccSet time="night" lamp={1} calm={1} view={view} uid={`${uid}-eve`} />
        {TICKS.map((q, i) => (
          <Tick key={i} x={q.at.x} y={q.at.y} color={q.color} o={1 - dim} />
        ))}
        <rect x={FOLD.x - W / 2} y={FOLD.y - H / 2} width={W} height={H} fill={TIME.firstLight.sky[0][1]} opacity={0.38 * dim * (1 - close)} />
        {/* The night warms to tonight's amber as the window shrinks to one night. */}
        <rect x={FOLD.x - W / 2} y={FOLD.y - H / 2} width={W} height={H} fill={LAMP.amber} opacity={warm} />
      </g>
    </g>
  )
}

/** BCC's far city, low on the page: a band of blocks with lit windows (SETS's far-city recipe, at the memory's distance). */
const CITY_Y = 836
const CITY = (() => {
  const r = rand(909)
  let d = `M-500 ${CITY_Y + 120}`, win = ''
  let x = -500
  while (x < 2100) {
    const w = 16 + r() * 46, h = 8 + r() * r() * 62
    d += `L${x.toFixed(1)} ${(CITY_Y - h).toFixed(1)}L${(x + w).toFixed(1)} ${(CITY_Y - h).toFixed(1)}`
    if (h > 18 && r() < 0.7) win += `M${(x + 3 + r() * (w - 8)).toFixed(1)} ${(CITY_Y - h + 5 + r() * (h - 10)).toFixed(1)}h2.6v3.2h-2.6z`
    x += w + r() * 5
  }
  return { d: `${d}L2100 ${CITY_Y + 120}Z`, win }
})()

/**
 * ART's blue hour (`firstLight`, the colour script's panels 12 and 13) that the memory and the question live in: the
 * sky down to BCC's far city low on the page, its windows still lit, a few last stars, haze on the skyline; step 3's
 * gold grows out of it.
 */
const STARS = (() => {
  const r = rand(616)
  return Array.from({ length: 70 }, () => ({ x: r() * 1.2 - 0.1, y: r() * 0.55, s: 0.8 + r() * 1.6, o: 0.3 + r() * 0.7 }))
})()
export function MemorySky({ view, k = 1 }: { view: View; uid: string; k?: number }): ReactElement {
  const T = TIME.firstLight
  const bottom = view.y + view.h
  return (
    <g opacity={k}>
      <Sky time="firstLight" x={view.x} y={view.y} w={view.w} h={CITY_Y + 6 - view.y} />
      <g fill="#FFF3E6" opacity={T.stars}>
        {STARS.map((st, i) => <circle key={i} cx={view.x + st.x * view.w} cy={view.y + st.y * view.h * 0.8} r={st.s} opacity={st.o} />)}
      </g>
      <Haze time="firstLight" y={CITY_Y - 150} h={220} x={view.x} w={view.w} />
      <path d={CITY.d} fill={T.far} />
      <path d={CITY.win} fill={LAMP.warm} opacity={0.6} />
      <rect x={view.x} y={CITY_Y} width={view.w} height={Math.max(0, bottom - CITY_Y)} fill={T.ground} />
    </g>
  )
}


/** Where one night is at t (step 1): its row rising, the row lifting and curving round to the orbit, nearest first. */
function placeOf(i: number, t: number): { x: number; y: number; s: number; o: number } {
  const r = ribbonAt(i)
  const row = rowOf(i)
  const rs = r.s
  // The half year comes up row by row, oldest first, a small rise each (a sweep, not a pop).
  const rise = ph(t, M.ribbonIn + row * 70, 360, ARRIVE)
  if (t < M.wrap) return { x: r.x, y: r.y + 22 * (1 - rise), s: rs, o: i >= NIGHTS_N ? 1 : rise }
  // The wrap: the bottom row (tonight's) first, the top row last. A row lifts as one, then curves round to its arc.
  const p = ph(t, M.wrap + (ROWS - 1 - row) * M.rowGap, M.rowDur)
  const m = CAM(clamp01((p - 0.12) / 0.88))
  const lift = 16 * Math.sin(Math.PI * p)
  const q = orbitAt(i)
  const dx = q.x - ORBIT.cx, dy = q.y - ORBIT.cy, d = Math.hypot(dx, dy) || 1
  const out = Math.sin(Math.PI * m) * 40
  return { x: mix(r.x, q.x, m) + (dx / d) * out, y: mix(r.y, q.y, m) + (dy / d) * out - lift, s: mix(rs, q.s, m), o: 1 }
}

/** The memory: the half year's nights, as rows and then as the orbit, and the two laps of light. Tonight is drawn last. */
export function Memory({ t, life, uid }: { t: number; life: number; uid: string }): ReactElement {
  const sky = `${uid}-nsky`
  // Lap one: a front of light, once round, clockwise from tonight (a machine: linear). Lap two, faster.
  const lap1 = ph(t, M.lap1, M.lap2 - M.lap1) * (TAU + 0.35) // past the end by its own width, so the newest nights light fully
  const lap2 = ph(t, M.lap2, M.figure - M.lap2 - 60) * (TAU + 0.12)
  const placed = NIGHTS.filter((n) => !n.tonight).map((n) => ({ n, at: placeOf(n.i, t) }))
  placed.sort((a, b) => a.at.y - b.at.y) // the back of the orbit first, the front last
  const nights = placed.map(({ n, at }) => {
    const th = thetaOf(n.i)
    // Cream before the laps, its event nights faintly forward; the laps bring every night up.
    const lit = Math.max(0.72, clamp01((lap1 - th) / 0.35))
    const ev = n.size > 0 ? Math.max(0.45, clamp01((lap2 - th) / 0.12)) : 0
    const flare = n.size > 0 && lap2 > th ? Math.max(0, 1 - (lap2 - th) / 0.9) * (n.size === 3 ? 1.4 : 0.8) : 0
    const tw = life > 0 && t >= M.figure ? 0.08 * sway(n.i, life, 0.6) : 0
    return (
      <NightWindow key={n.i} i={n.i} x={at.x} y={at.y} s={at.s} lit={Math.min(1, lit) + tw} ev={ev} size={n.size} flare={flare} o={at.o} sky={sky} />
    )
  })
  return (
    <g>
      <NightSky id={sky} />
      {nights}
      <LapFront t={t} />
      <Tonight t={t} life={life} sky={sky} />
    </g>
  )
}

/** The bright front of each lap, riding the orbit. */
function LapFront({ t }: { t: number }): ReactElement | null {
  const on1 = t >= M.lap1 && t < M.lap2, on2 = t >= M.lap2 && t < M.figure
  if (!on1 && !on2) return null
  const a = on1 ? ph(t, M.lap1, M.lap2 - M.lap1) * TAU : ph(t, M.lap2, M.figure - M.lap2 - 60) * TAU
  let i = 0
  while (i < NIGHTS_N - 1 && thetaOf(i) < a) i++
  const q = orbitAt(i)
  return (
    <g>
      <circle cx={q.x} cy={q.y} r={15 * q.s} fill={on2 ? C.kind.event : '#fff3e6'} opacity={0.22} />
      <circle cx={q.x} cy={q.y} r={4 * q.s} fill="#fff3e6" opacity={0.9} />
    </g>
  )
}

/** Tonight's night: born from the fold, flies to its slot after the last cream night, rides its row round to the front. */
function Tonight({ t, life, sky }: { t: number; life: number; sky: string }): ReactElement | null {
  if (t < M.born) return null
  const born = ph(t, M.born, 300, ARRIVE)
  const end = ribbonAt(NIGHTS_N)
  let x = FOLD.x, y = FOLD.y, s = mix(2.6, 2.1, born)
  if (t >= M.fly && t < M.wrap) {
    // One arc: a small dip first, then up and a little past the gap, then back into it.
    const p = ph(t, M.fly, M.landed - M.fly, CAM)
    const P = [[FOLD.x, FOLD.y], [FOLD.x - 70, FOLD.y + 70], [end.x - 40, end.y - 120], [end.x, end.y - 14]] as const
    const u = 1 - p
    x = u * u * u * P[0][0] + 3 * u * u * p * P[1][0] + 3 * u * p * p * P[2][0] + p * p * p * P[3][0]
    y = u * u * u * P[0][1] + 3 * u * u * p * P[1][1] + 3 * u * p * p * P[2][1] + p * p * p * P[3][1]
    s = mix(2.1, end.s, p)
    // The overshoot settles back into the gap.
    const q = ph(t, M.landed, 300, CAM)
    y += 14 * q
  } else if (t >= M.wrap) {
    const q = placeOf(NIGHTS_N, t)
    x = q.x; y = q.y; s = q.s
  }
  // One pulse once it has settled in the gap; a breath once the memory is lit.
  const pulse = 1 + 0.12 * Math.sin(Math.PI * ph(t, M.landed + 300, 360))
  const [bx, by] = landing(t, M.born)
  const breathe = life > 0 && t >= M.figure ? 1 + 0.05 * sway(99, life, 0.4) : 1
  // Its name, beat 3's word for it, where it rests: under it when born, under it in the gap through the beat of
  // stillness, over it at the front of the orbit; never while it moves.
  const half = (TILE.h * 1.4 * s) / 2
  const o = Math.max(
    shown(t, M.born + 120, 260, M.fly, 160),
    shown(t, M.landed + 400, 300, M.wrap, 160),
    shown(t, M.figure, 400),
  )
  const under = t < M.wrap
  return (
    <g>
      <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(bx * pulse).toFixed(3)} ${(by * pulse).toFixed(3)})`}>
        <NightWindow x={0} y={0} s={s * breathe} tonight sky={sky} flare={t < M.born + 300 ? 0.8 * (1 - ph(t, M.born, 300)) : 0.35 + 0.5 * (pulse - 1) / 0.12} />
      </g>
      {o > 0.01 && <Label x={x} y={under ? y + half + 40 : y - half - 18} size={32} tone="amber" o={o}>{TONIGHT}</Label>}
    </g>
  )
}

/** Tonight's name: beat 3's word for it (its wall labels tonight's rows the same way). */
const TONIGHT = sayIn(3, 'tonight')
