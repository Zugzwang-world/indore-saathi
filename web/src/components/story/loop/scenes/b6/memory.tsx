// Beat 6, step 1, "Tonight joins the memory" (B14 S4). It says: BCC's evening folds into one lit night, joins the ribbon
// of nights, and the ribbon wraps round the loop as it grows; the loop turns and the memory lights, BCC's event nights
// glowing among them. Timeline: docs/loop2/lanes/S4.md. The large loop itself is the stage's (ENGINE places LOOP's Ring
// over the scene from M.wrap); this file draws round it and never draws a ring.
import type { ReactElement } from 'react'
import { C, GROUND, SAFE_W } from '../../engine/kit'
import type { View } from '../../engine/kit'
import { BCC_ANCHORS, BccSet } from '../../sets'
import { CREW_COLOR, Tick } from './cast'
import { ARRIVE, CAM, LEAVE, SMALL, arcAt, clamp01, landing, mix, ph, rand, shown, sway } from './ease'
import { Haze, LAMP, Sky, TIME } from '../../art'
import { Glow } from '../../kit'
import { Label, NIGHTS, NIGHTS_N, NightWindow, ORBIT, TILE, orbitAt, ribbonAt, thetaOf } from './props'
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
const BORN = { w: 15 * 2.6 * 1.4, h: 17.6 * 2.6 * 1.4 }
/** The window the evening is seen through before it shrinks: the hall's door and Gate 2, in a window's proportions. */
const WIN = { w: 430, h: 430 * (42 / 36) }

/**
 * BCC at night, lit and calm, becoming one lit window: the dark closes in round the summit night until it is seen
 * through a window (NightTile's proportions, a soft lamp glow round it), then the window shrinks to one night's size,
 * warming to tonight's amber as it goes, and tonight's NightTile takes its place.
 */
export function Evening({ t, view, uid }: { t: number; view: View; uid: string }): ReactElement | null {
  if (t >= M.born + 40) return null
  const antic = ph(t, M.antic, M.foldA - M.antic, SMALL)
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
          <Tick key={i} x={q.at.x} y={q.at.y - 6 * antic} color={q.color} o={1 - close} />
        ))}
        {/* The night warms to tonight's amber as the window shrinks to one night. */}
        <rect x={FOLD.x - W / 2} y={FOLD.y - H / 2} width={W} height={H} fill={LAMP.amber} opacity={warm} />
      </g>
    </g>
  )
}

/** ART's blue hour (`firstLight`) the memory lives in, steps 1 and 2: the sky, a few last stars, haze low down. */
const STARS = (() => {
  const r = rand(616)
  return Array.from({ length: 70 }, () => ({ x: r() * 1.2 - 0.1, y: r() * 0.55, s: 0.8 + r() * 1.6, o: 0.3 + r() * 0.7 }))
})()
export function MemorySky({ view, k = 1 }: { view: View; uid: string; k?: number }): ReactElement {
  const T = TIME.firstLight
  return (
    <g opacity={k}>
      <Sky time="firstLight" x={view.x} y={view.y} w={view.w} h={view.h} />
      <g fill="#FFF3E6" opacity={T.stars}>
        {STARS.map((st, i) => <circle key={i} cx={view.x + st.x * view.w} cy={view.y + st.y * view.h} r={st.s} opacity={st.o} />)}
      </g>
      <Haze time="firstLight" y={view.y + view.h * 0.9} h={view.h * 0.35} x={view.x} w={view.w} />
    </g>
  )
}

/** Where one night is at t (step 1): rising ribbon, then the wrap to the orbit. */
function placeOf(i: number, t: number): { x: number; y: number; s: number; o: number } {
  const r = ribbonAt(i)
  // The half year comes up row by row, oldest first, a small rise each (a sweep, not a pop).
  const rise = ph(t, M.ribbonIn + Math.min(1, i / NIGHTS_N) * 520, 360, ARRIVE)
  if (t < M.wrap) return { x: r.x, y: r.y + 22 * (1 - rise), s: r.s, o: rise }
  // The wrap: tonight first, the newest next, the oldest last; each 700 ms, spread over 400.
  const order = i === NIGHTS_N ? 0 : (NIGHTS_N - i) / NIGHTS_N
  const p = ph(t, M.wrap + 400 * Math.pow(order, 0.8), M.wrapDur - 400, ARRIVE)
  const q = orbitAt(i)
  // Out from the loop's centre on the way (an arc, never a straight slide), clear of the growing Ring.
  const dx = q.x - ORBIT.cx, dy = q.y - ORBIT.cy, d = Math.hypot(dx, dy) || 1
  const out = Math.sin(Math.PI * p) * 70
  return { x: mix(r.x, q.x, p) + (dx / d) * out, y: mix(r.y, q.y, p) + (dy / d) * out, s: mix(r.s, q.s, p), o: 1 }
}

/** The memory: tonight's night, the ribbon, the orbit, the two laps of light. */
export function Memory({ t, life }: { t: number; life: number }): ReactElement {
  // Lap one: a front of light, once round, clockwise from tonight (a machine: linear). Lap two, faster.
  const lap1 = ph(t, M.lap1, M.lap2 - M.lap1) * (TAU + 0.35) // past the end by its own width, so the newest nights light fully
  const lap2 = ph(t, M.lap2, M.figure - M.lap2 - 60) * (TAU + 0.12)
  const ripple = t >= M.ripple && t < M.ripple + 800 ? (t - M.ripple) / 600 : -1
  const nights = NIGHTS.map((n) => {
    if (n.tonight) return null
    const at = placeOf(n.i, t)
    const th = thetaOf(n.i)
    // Before the laps the half year is softly lit, its event nights faintly in their colour; the laps bring it all up.
    const lit = Math.max(0.5, clamp01((lap1 - th) / 0.35))
    const ev = n.size > 0 ? Math.max(0.45, clamp01((lap2 - th) / 0.12)) : 0
    const flare = n.size > 0 && lap2 > th ? Math.max(0, 1 - (lap2 - th) / 0.9) * (n.size === 3 ? 1.4 : 0.8) : 0
    const rip = ripple >= 0 ? Math.max(0, 1 - Math.abs(ripple - (NIGHTS_N - n.i) / NIGHTS_N) * 8) : 0
    const tw = life > 0 && t >= M.figure ? 0.08 * sway(n.i, life, 0.6) : 0
    return (
      <NightWindow key={n.i} i={n.i} x={at.x} y={at.y} s={at.s} lit={Math.min(1, lit + 0.5 * rip) + tw} ev={ev} size={n.size} flare={flare} o={at.o} />
    )
  })
  return (
    <g>
      {nights}
      <LapFront t={t} />
      <Tonight t={t} life={life} />
    </g>
  )
}

/** The bright front of each lap, riding the orbit. */
function LapFront({ t }: { t: number }): ReactElement | null {
  const on1 = t >= M.lap1 && t < M.lap2, on2 = t >= M.lap2 && t < M.figure
  if (!on1 && !on2) return null
  const a = on1 ? ph(t, M.lap1, M.lap2 - M.lap1) * TAU : ph(t, M.lap2, M.figure - M.lap2 - 60) * TAU
  const i = Math.round((a / TAU) * (NIGHTS_N + 1)) - 1
  const q = orbitAt(Math.max(0, Math.min(NIGHTS_N - 1, i)))
  return (
    <g>
      <circle cx={q.x} cy={q.y} r={34 * q.s} fill={on2 ? C.kind.event : '#fff3e6'} opacity={0.22} />
      <circle cx={q.x} cy={q.y} r={9 * q.s} fill="#fff3e6" opacity={0.9} />
    </g>
  )
}

/** Tonight's night: born from the fold, flies to the ribbon's end, rides the wrap to the front of the orbit. */
function Tonight({ t, life }: { t: number; life: number }): ReactElement | null {
  if (t < M.born) return null
  const born = ph(t, M.born, 300, ARRIVE)
  const end = ribbonAt(NIGHTS_N)
  let x = FOLD.x, y = FOLD.y, s = mix(2.6, 1.9, born), r = 0
  if (t >= M.fly && t < M.wrap) {
    const p = ph(t, M.fly, M.landed - M.fly, (u) => u * u * (1.6 - 0.6 * u)) // slow up, fast down
    const a = arcAt([FOLD.x, FOLD.y], [end.x, end.y], p, 0.28)
    x = a.x; y = a.y; r = Math.max(-8, Math.min(8, a.angle * 0.3)) * (1 - p) * (p > 0 ? 1 : 0)
    s = mix(1.9, end.s, p)
  } else if (t >= M.wrap) {
    const q = placeOf(NIGHTS_N, t)
    x = q.x; y = q.y; s = q.s
  }
  const [sx, sy] = landing(t, M.landed)
  const [bx, by] = landing(t, M.born)
  const breathe = life > 0 && t >= M.figure ? 1 + 0.05 * sway(99, life, 0.4) : 1
  // Its name, beat 3's word for it, wherever it rests: under it when born (the ribbon is above), beside it at the ribbon's end, over it at the
  // front of the orbit; never while it flies.
  const half = (TILE.h * 1.4 * s) / 2
  const o = Math.max(
    shown(t, M.born + 120, 260, M.fly, 160),
    shown(t, M.landed + 220, 260, M.wrap, 160),
    shown(t, M.figure, 400),
  )
  const inRow = t >= M.landed && t < M.wrap + 200
  return (
    <g>
      <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${(sx * bx).toFixed(3)} ${(sy * by).toFixed(3)})`}>
        <NightWindow x={0} y={0} s={s * breathe} tonight flare={t < M.born + 300 ? 0.8 * (1 - ph(t, M.born, 300)) : 0.2} />
      </g>
      {o > 0.01 && (inRow
        ? <Label x={x + 34} y={y + 11} size={30} tone="amber" anchor="start" o={o}>{TONIGHT}</Label>
        : <Label x={x} y={t < M.fly ? y + half + 40 : y - half - 18} size={30} tone="amber" o={o}>{TONIGHT}</Label>)}
    </g>
  )
}

/** Tonight's name: beat 3's word for it (its wall labels tonight's rows the same way). */
const TONIGHT = sayIn(3, 'tonight')
