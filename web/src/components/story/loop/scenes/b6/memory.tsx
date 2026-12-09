// Beat 6, step 1, "Tonight joins the memory" (B14 S4). It says: BCC's evening, the same picture, folds into one window
// and shrinks to one night; it takes its place in the gap at the front of the half year's wall of nights (the near rows
// each a small lit evening of their own, the far rows falling away small); one glow ripples out through its neighbours,
// a held beat; the camera pulls back while the loop grows (ENGINE); then the rows wrap round the loop in one move,
// tonight to the History stop, two and a half times the others and the brightest; one lap of light, and the memory rests
// dim round the loop. One move at a time. Timeline: time.ts, docs/loop2/lanes/S4.md. The large loop is the stage's
// (ENGINE places LOOP's Ring over the scene); this file draws round it and never draws a ring.
import type { ReactElement } from 'react'
import { GROUND, SAFE_W } from '../../engine/kit'
import type { View } from '../../engine/kit'
import { BCC_ANCHORS, BccSet } from '../../sets'
import { CREW_COLOR, Tick } from './cast'
import { ARRIVE, CAM, SMALL, clamp01, landing, mix, ph, rand, shown, sway } from './ease'
import { Haze, LAMP, Sky, TIME, WOOD } from '../../art'
import { Glow, hash } from '../../kit'
import { Label, NIGHTS, NIGHTS_N, NightWindow, ORBIT, REST, ROWS, TILE, orbitAt, ribbonAt, rowOf, thetaOf, wallO, isNear } from './props'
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

/** The window the evening is seen through: NightWindow's glass (30 x 38) round the hall's door and Gate 2. */
const WIN = { w: 440, h: (440 * 38) / 30 }
/** Tonight's glass width on the stage at NightWindow's s (tonight is drawn 1.4 times). */
const glassW = (s: number) => 30 * TILE.k * 1.4 * s
/** Tonight's size once it is one night: a little larger than its place in the wall's gap. */
const BORN_S = ribbonAt(NIGHTS_N).s * 1.14

/** Where tonight is at t (its centre) and its size (NightWindow's s, tonight's), and how far the fold has closed. */
function tonightAt(t: number): { x: number; y: number; s: number } {
  const gap = ribbonAt(NIGHTS_N)
  if (t < M.fly) {
    const shrink = ph(t, M.foldB, M.born - M.foldB, CAM)
    // The lift before the flight: a small dip and a swell (anticipation), then it goes.
    const lift = ph(t, M.born, M.fly - M.born)
    return { x: FOLD.x, y: FOLD.y + 12 * Math.sin(Math.PI * lift), s: mix(WIN.w / glassW(1), BORN_S, shrink) * (1 + 0.08 * ARRIVE(lift)) }
  }
  if (t < M.home) {
    // One arc: a small dip first, then up and a little past the gap, then back into it.
    const p = ph(t, M.fly, M.landed - M.fly, CAM)
    const P = [[FOLD.x, FOLD.y], [FOLD.x - 70, FOLD.y + 60], [gap.x - 40, gap.y - 110], [gap.x, gap.y - 14]] as const
    const u = 1 - p
    const x = u * u * u * P[0][0] + 3 * u * u * p * P[1][0] + 3 * u * p * p * P[2][0] + p * p * p * P[3][0]
    const y = u * u * u * P[0][1] + 3 * u * u * p * P[1][1] + 3 * u * p * p * P[2][1] + p * p * p * P[3][1]
    // Past the gap and back, a little larger as it arrives, then settled.
    const over = 1 + 0.07 * Math.sin(Math.PI * ph(t, M.landed - 120, 380))
    return { x, y: y + 14 * ph(t, M.landed, 250, CAM), s: mix(BORN_S * 1.08, gap.s, p) * over }
  }
  // The last frame home: one arc from its gap to the History stop, growing to the largest thing in the frame, a small
  // overshoot past its slot and back, then the click (the landing squash in Tonight).
  const m = CAM(ph(t, M.home, M.homeDur))
  const q = orbitAt(NIGHTS_N)
  const over = 1 + 0.06 * Math.sin(Math.PI * ph(t, M.home + M.homeDur - 160, 360))
  return { x: mix(gap.x, q.x, m), y: mix(gap.y, q.y, m) - 70 * Math.sin(Math.PI * m), s: mix(gap.s, q.s, m) * over }
}

/**
 * Tonight: one object from the first frame. BCC at night, lit and calm, dims as one layer; the dark closes round it
 * until it is seen through a window (ART's wood frame and sill come in round it); the same picture then shrinks to one
 * night's size, its panes' wood coming in, warmer as it goes; it flies to the gap, rides the pull-back and the wrap, and
 * rests at the History stop. Its glass always holds BCC's own evening.
 */
export function Tonight({ t, life, view, uid }: { t: number; life: number; view: View; uid: string }): ReactElement {
  const dim = ph(t, M.antic, M.foldA - M.antic, SMALL)
  const close = ph(t, M.foldA, M.foldB - M.foldA, CAM)
  const shrink = ph(t, M.foldB, M.born - M.foldB, CAM)
  const at = tonightAt(t)
  const breathe = life > 0 && t >= M.figure ? 1 + 0.04 * sway(99, life, 0.4) : 1
  const [ax, ay] = landing(t, M.landed), [cx2, cy2] = landing(t, M.home + M.homeDur), bx = ax * cx2, by = ay * cy2
  const k = (glassW(at.s) / WIN.w) * breathe
  const W = mix(view.w * 1.3, WIN.w, close), H = mix(view.h * 1.3, WIN.h, close)
  const f = WIN.w * 0.09 // ART's frame, in the picture's own units
  const x0 = FOLD.x - WIN.w / 2, y0 = FOLD.y - WIN.h / 2
  // Its light: on as it becomes one night, one pulse that ripples out, brightest once it rests.
  const pulse = Math.sin(Math.PI * ph(t, M.ripple, 420)) + 0.9 * Math.sin(Math.PI * ph(t, M.home + M.homeDur, 650))
  const glow = shrink * (0.55 + 0.35 * pulse) + 0.35 * ph(t, M.home + M.homeDur, 600)
  return (
    <g transform={`translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) scale(${(k * bx).toFixed(4)} ${(k * by).toFixed(4)}) translate(${-FOLD.x} ${-FOLD.y})`}>
      <defs>
        <clipPath id={`${uid}-win`}><rect x={FOLD.x - W / 2} y={FOLD.y - H / 2} width={W} height={H} /></clipPath>
      </defs>
      {glow > 0.01 && <Glow x={FOLD.x} y={FOLD.y} r={WIN.w * 1.25} color={LAMP.amber} k={glow} />}
      <g opacity={close}>
        <ellipse cx={FOLD.x} cy={y0 + WIN.h + f * 2} rx={WIN.w * 0.9} ry={WIN.h * 0.4} fill={LAMP.amber} opacity={0.3} />
        <rect x={x0 - f} y={y0 - f} width={WIN.w + 2 * f} height={WIN.h + 2 * f} rx={6} fill={WOOD.shade} />
        <rect x={x0 - f * 1.6} y={y0 + WIN.h + f * 0.6} width={WIN.w + f * 3.2} height={f * 1.1} rx={4} fill={WOOD.base} />
        <rect x={x0 - f * 1.6} y={y0 + WIN.h + f * 0.6} width={WIN.w + f * 3.2} height={f * 0.35} fill={LAMP.warm} opacity={0.7} />
      </g>
      <g clipPath={`url(#${uid}-win)`}>
        <BccSet time="night" lamp={1} calm={1} view={view} uid={`${uid}-eve`} />
        {TICKS.map((q, i) => <Tick key={i} x={q.at.x} y={q.at.y} color={q.color} o={1 - dim} />)}
        <rect x={FOLD.x - W / 2} y={FOLD.y - H / 2} width={W} height={H} fill={TIME.firstLight.sky[0][1]} opacity={0.38 * dim * (1 - close)} />
        {/* Warmer as it becomes one night: tonight's amber, never so much that the picture goes. */}
        <rect x={x0} y={y0} width={WIN.w} height={WIN.h} fill={LAMP.amber} opacity={0.16 * shrink + 0.22 * pulse} />
      </g>
      <g opacity={shrink}>
        <rect x={FOLD.x - f * 0.35} y={y0} width={f * 0.7} height={WIN.h} fill={WOOD.shade} />
        <rect x={x0} y={y0 + WIN.h * 0.45 - f * 0.35} width={WIN.w} height={f * 0.7} fill={WOOD.shade} />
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

/** Where one night is at t: its row rising, held, drawn back with the camera, then wrapped round the loop in one move. */
function placeOf(i: number, t: number): { x: number; y: number; s: number; o: number } {
  const r = ribbonAt(i, ph(t, M.fly + 80, 520, CAM)) // the near row's neighbours shuffle apart as tonight comes
  const row = rowOf(i)
  // The half year comes up row by row, the oldest (far) row first, a small rise each (a sweep, not a pop).
  const rise = ph(t, M.ribbonIn + (ROWS - 1 - row) * 60, 380, ARRIVE)
  const o0 = wallO(i)
  if (t < M.wrap) return { x: r.x, y: r.y + 22 * (1 - rise), s: r.s, o: rise * o0 }
  // A row at a time, the far rows first: each frame lifts off on its own arc (the centre of its row a little before
  // its ends), passes its place by a hair and settles back; the far rows come out of the dark as they fly.
  const start = M.wrap + (thetaOf(i) / TAU) * M.stream // one ordered stream from tonight, round the loop
  const m = CAM(ph(t, start, M.rowDur))
  const q = orbitAt(i)
  const dx = q.x - ORBIT.cx, dy = q.y - ORBIT.cy, d = Math.hypot(dx, dy) || 1
  const out = Math.sin(Math.PI * m) * 36 - 8 * Math.sin(Math.PI * ph(t, start + M.rowDur - 120, 300))
  return { x: mix(r.x, q.x, m) + (dx / d) * out, y: mix(r.y, q.y, m) + (dy / d) * out - 40 * Math.sin(Math.PI * m), s: mix(r.s, q.s, m), o: mix(o0, 1, m) }
}

/** The glow that ripples out from tonight through its neighbours once it has settled: one ring of light, fading. */
const GAP_AT = ribbonAt(NIGHTS_N)
function ripple(i: number, t: number): number {
  if (t < M.ripple || t > M.ripple + 900) return 0
  const r = ribbonAt(i)
  const d = Math.hypot(r.x - GAP_AT.x, (r.y - GAP_AT.y) * 1.5)
  const front = (t - M.ripple) * 1.15
  return Math.max(0, 1 - Math.abs(front - d) / 120) * Math.max(0, 1 - d / 760)
}

/** When the lap's front of light reaches night i (it goes once round, clockwise from tonight). */
const LAP_MS = M.figure - M.lap - 80
const lapAt = (i: number) => M.lap + (thetaOf(i) / TAU) * LAP_MS

/** The memory: the half year's nights, as the wall and then round the loop, and the lap of light. Tonight last. */
export function Memory({ t, life, view, uid }: { t: number; life: number; view: View; uid: string }): ReactElement {
  const placed = NIGHTS.filter((n) => !n.tonight).map((n) => ({ n, at: placeOf(n.i, t) }))
  placed.sort((a, b) => a.at.y - b.at.y) // the back first, the front last
  const nights = placed.map(({ n, at }) => {
    // Lit as a wall; a little lower once wrapped; the lap brings each night up as it passes, then it rests dim.
    const passAt = lapAt(n.i)
    const pass = Math.max(0, 1 - Math.abs(t - passAt) / 260)
    const rest = ph(t, passAt + 200, 500)
    // The eighteen pictures lit as a wall; the texture behind dim; once wrapped and passed by the lap, every night rests
    // dim except BCC's event nights, picked out in gold.
    const gold = n.size > 0
    const near = isNear(n.i)
    // ART round 4: tonight is the only window fully lit; the others sit at 0.4 to 0.7, the event nights a little brighter.
    const lit0 = near ? (gold ? 0.85 : 0.62 + 0.08 * hash(n.i, 9)) : 0.3 + 0.25 * hash(n.i, 9)
    const lit = mix(lit0, gold ? 0.85 : REST.lit, rest) + 0.25 * pass
    const flare = Math.max(ripple(n.i, t), n.size > 0 ? pass * (n.size === 3 ? 1.3 : 0.8) : 0.35 * pass)
    const tw = life > 0 && t >= M.figure ? 0.05 * sway(n.i, life, 0.6) : 0
    const scene = clamp01((at.s - 1.9) / 1.0)
    return (
      <NightWindow key={n.i} i={n.i} x={at.x} y={at.y} s={at.s} lit={Math.min(1, lit) + tw} ev={gold ? mix(near ? 0.5 : 0.7, 1, rest) + pass * 0.4 : 0}
        size={n.size} flare={flare} o={at.o * (gold ? 1 : mix(near ? 1 : 0.85, REST.o, rest))} scene={scene} halo={gold ? 1 : mix(1, 0.4, rest)} />
    )
  })
  const tn = tonightAt(t)
  const half = (glassW(tn.s) * 1.27) / 2
  // Its name where it rests: under it in the gap through the held beat, under it at the History stop at the end;
  // never while it moves.
  const nameO = Math.max(shown(t, M.landed + 300, 300, M.home, 200), shown(t, M.home + M.homeDur + 250, 400))
  return (
    <g>
      {nights}
      <Tonight t={t} life={life} view={view} uid={uid} />
      {nameO > 0.01 && <Label x={t >= M.home + M.homeDur ? tn.x + half * 0.95 + 80 : tn.x} y={t >= M.home + M.homeDur ? tn.y + 12 : tn.y + half + 46} size={34} tone="amber" o={nameO}>{TONIGHT}</Label>}
    </g>
  )
}

/** Tonight's name: beat 3's word for it (its wall labels tonight's rows the same way). */
const TONIGHT = sayIn(3, 'tonight')
