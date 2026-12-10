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
import { fig, say as sayIn } from '../../figs'
import { M } from './time'

/** Where the evening folds to: the hall's door. */
export const FOLD = { x: SAFE_W / 2, y: GROUND - 230 } // the card and its wooden base stay clear of the footer caption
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

/**
 * Where tonight is at t (its centre) and its size. No wait and no jump: from the moment the street has folded into its
 * window, the window shrinks into one glowing night tile while it travels on one arc, out and over, straight into the
 * ribbon at the History stop (the loop already growing behind it); a hair past its slot, then it settles in.
 * The landing is the event: the card stays large enough to read (about 150 units of glass), lifted clear of the
 * footer, dips, then flies on one arc into History's ribbon and shrinks only as it arrives.
 */
const CARD_S = 8.5
const CARD_AT = { x: 1400, y: 520 } // right of the loop (the Ring is drawn over the scene), clear of the footer
function tonightAt(t: number): { x: number; y: number; s: number } {
  const q = { ...orbitAt(NIGHTS_N), ...STACK_TOP } // onto the top of History's stack
  const s0 = WIN.w / glassW(1)
  if (t < M.foldB) return { x: FOLD.x, y: FOLD.y, s: s0 }
  if (t < M.fly) {
    const a = ph(t, M.foldB, M.born - M.foldB, CAM)
    // Held as a card, then the dip (down a little and back up) before it goes.
    const dip = 18 * Math.sin(Math.PI * ph(t, M.born + 40, M.fly - M.born - 40))
    return { x: mix(FOLD.x, CARD_AT.x, a), y: mix(FOLD.y, CARD_AT.y, a) + dip, s: Math.exp(mix(Math.log(s0), Math.log(CARD_S), a)) }
  }
  const p = ph(t, M.fly, M.landed - M.fly, CAM)
  const P = [[CARD_AT.x, CARD_AT.y], [CARD_AT.x + 60, CARD_AT.y - 130], [q.x + 170, q.y - 120], [q.x, q.y]] as const
  const u = 1 - p
  const x = u * u * u * P[0][0] + 3 * u * u * p * P[1][0] + 3 * u * p * p * P[2][0] + p * p * p * P[3][0]
  const y = u * u * u * P[0][1] + 3 * u * u * p * P[1][1] + 3 * u * p * p * P[2][1] + p * p * p * P[3][1]
  const settle = 10 * Math.sin(Math.PI * ph(t, M.landed - 40, 320))
  const swell = 1 + 0.16 * Math.sin(Math.PI * ph(t, M.landed - 100, 440))
  return { x, y: y + settle, s: Math.exp(mix(Math.log(CARD_S), Math.log(q.s), ph(t, M.fly + (M.landed - M.fly) * 0.35, (M.landed - M.fly) * 0.65, CAM))) * swell }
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
  const [bx, by] = landing(t, M.landed)
  const k = (glassW(at.s) / WIN.w) * breathe
  const W = mix(view.w * 1.3, WIN.w, close), H = mix(view.h * 1.3, WIN.h, close)
  const soft = Math.min(1, 1.6 * Math.sin(Math.PI * close)) // softest mid-fold, sharp again as the frame closes on it
  const f = WIN.w * 0.09 // ART's frame, in the picture's own units
  const x0 = FOLD.x - WIN.w / 2, y0 = FOLD.y - WIN.h / 2
  // Its light: on as it becomes one night, one pulse that ripples out, brightest once it rests.
  const pulse = Math.sin(Math.PI * ph(t, M.landed, 650))
  const glow = shrink * (0.55 + 0.35 * pulse) + 0.25 * ph(t, M.landed, 600)
  return (
    <g transform={`translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) scale(${(k * bx).toFixed(4)} ${(k * by).toFixed(4)}) translate(${-FOLD.x} ${-FOLD.y})`}>
      <defs>
        <clipPath id={`${uid}-win`}><rect x={FOLD.x - W / 2} y={FOLD.y - H / 2} width={W} height={H} /></clipPath>
        {/* List 13: as it folds, its edges dissolve into the loop's sky (a soft oval), and the frame forms once it is one night. */}
        <radialGradient id={`${uid}-feather`}><stop offset={0.5} stopColor="#fff" /><stop offset={1} stopColor="#000" /></radialGradient>
        <mask id={`${uid}-soft`} maskUnits="userSpaceOnUse" x={FOLD.x - W / 2} y={FOLD.y - H / 2} width={W} height={H}>
          <rect x={FOLD.x - W / 2} y={FOLD.y - H / 2} width={W} height={H} fill={`url(#${uid}-feather)`} />
          <rect x={FOLD.x - W / 2} y={FOLD.y - H / 2} width={W} height={H} fill="#fff" opacity={1 - soft} />
        </mask>
      </defs>
      {glow > 0.01 && <Glow x={FOLD.x} y={FOLD.y} r={WIN.w * 1.25} color={LAMP.amber} k={glow} />}
      <g opacity={close}>
        <ellipse cx={FOLD.x} cy={y0 + WIN.h + f * 2} rx={WIN.w * 0.9} ry={WIN.h * 0.4} fill={LAMP.amber} opacity={0.3 * ph(t, M.born - 100, 300)} />
        <rect x={x0 - f} y={y0 - f} width={WIN.w + 2 * f} height={WIN.h + 2 * f} rx={6} fill={WOOD.shade} />
        <rect x={x0 - f * 1.6} y={y0 + WIN.h + f * 0.6} width={WIN.w + f * 3.2} height={f * 1.1} rx={4} fill={WOOD.base} />
        <rect x={x0 - f * 1.6} y={y0 + WIN.h + f * 0.6} width={WIN.w + f * 3.2} height={f * 0.35} fill={LAMP.warm} opacity={0.7} />
      </g>
      <g clipPath={`url(#${uid}-win)`} mask={close > 0 && close < 1 ? `url(#${uid}-soft)` : undefined}>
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

/**
 * The memory is one ribbon, beat 3's, wrapped round the loop: it comes in with the loop as it grows (sweeping round from
 * the History stop), never beside a wall. BCC's thirteen event nights are larger window pictures, warm and picked out;
 * every other night is a small dim bead.
 */
const EVENT_K = 4.6
function placeOf(i: number, t: number): { x: number; y: number; s: number; o: number } {
  const q = orbitAt(i)
  const o = ph(t, M.ring + 250 + (thetaOf(i) / TAU) * 600, 260)
  return { x: q.x, y: q.y, s: NIGHTS[i].size > 0 ? q.s * EVENT_K : q.s, o }
}

/** The ribbon gains one: as tonight lands, its neighbours flick on, nearest first. */
const GAP_AT = orbitAt(NIGHTS_N)
/** The Forecast stop on LOOP's track (108 degrees on the orbit's angle; History is at -36, the stops 72 apart). */
const FC = (108 * Math.PI) / 180
const FORECAST = { x: ORBIT.cx - (ORBIT.rx - 50) * Math.sin(FC), y: ORBIT.cy - 6 + (ORBIT.ry - 36) * Math.cos(FC) - 30 }
function ripple(i: number, t: number): number {
  if (t < M.landed || t > M.landed + 900) return 0
  const r = orbitAt(i)
  const d = Math.hypot(r.x - GAP_AT.x, (r.y - GAP_AT.y) * 1.5)
  const front = (t - M.landed) * 0.9
  return Math.max(0, 1 - Math.abs(front - d) / 90) * Math.max(0, 1 - d / 520)
}

/** When the lap's front of light reaches night i (it goes once round, clockwise from tonight). */
const LAP_MS = M.figure - M.lap - 200
// One lap, eased in and out overall and at each of the loop's five stops (72 degrees apart from History): the light
// lingers at each stop and runs between them.
const STOPS = (u: number) => u + (0.7 * Math.sin(10 * Math.PI * u)) / (10 * Math.PI)
const lapAt = (i: number) => M.lap + (Math.acos(1 - 2 * STOPS(thetaOf(i) / TAU)) / Math.PI) * LAP_MS
/**
 * When the light reaches each of the Ring's stops (ms into step 1), for ENGINE's `ring.react.pops` (Report, Signals,
 * History, Models, Forecast). The angles count from History in the light's direction: Models at a fifth, Forecast two,
 * Report three, Signals four, History home at five. The same curve as the lap, so each pop lands on the light.
 */
const stopAt = (k: number) => Math.round(M.lap + (Math.acos(1 - 2 * STOPS(k / 5)) / Math.PI) * LAP_MS)
export const LAP_POPS: number[] = [stopAt(3), stopAt(4), stopAt(5), stopAt(1), stopAt(2)]

/**
 * History as a visible stack of earlier nights (small framed nights) just past its stop: tonight lands on its top with a
 * squash and settle, and History's count ticks up by one: the half year's days from figs (NIGHTS_N), then FIGS's HISTORY_NIGHTS_WITH_TONIGHT, each with its word.
 * List 13: the count large beside the stack (the number at 72, its word at 32); the new number drops in with a squash
 * and settle as the card lands; tonight settles to a layer's size, so the stack visibly gains one.
 */
const STACK = { n: 5, dx: 3, dy: -13, s: 3 }
export const STACK_TOP = { x: GAP_AT.x + STACK.n * STACK.dx, y: GAP_AT.y + STACK.n * STACK.dy, s: STACK.s * 1.12 }
function HistoryStack({ t }: { t: number }): ReactElement {
  const o = shown(t, M.ring + 500, 500), oc = shown(t, M.fly + 250, 300) // the count once the card has left its side
  const tick = ph(t, M.landed + 40, 260, CAM)
  const give = Math.sin(Math.PI * ph(t, M.landed - 30, 320)) // the stack gives a little under tonight's weight
  const cx = GAP_AT.x + 62, cy = GAP_AT.y + 12
  const [sx, sy] = landing(t, M.landed + 300) // the new number lands with a squash and settle
  const word = sayIn(6, 'nights')
  return (
    <g opacity={o}>
      {Array.from({ length: STACK.n }, (_, k) => (
        <NightWindow key={k} i={NIGHTS_N - 1 - k} x={GAP_AT.x + k * STACK.dx} y={GAP_AT.y + k * STACK.dy + (5 * give * (k + 1)) / STACK.n} s={STACK.s}
          lit={0.5} ev={0} size={0} flare={0} o={1} scene={1} halo={0.3} />
      ))}
      <g opacity={oc * (1 - tick)} transform={`translate(0 ${(-22 * tick).toFixed(1)})`}>
        <Label x={cx} y={cy} size={72} anchor="start">{String(NIGHTS_N)}</Label>
        <Label x={cx + 154} y={cy} size={32} anchor="start">{word}</Label>
      </g>
      <g opacity={tick} transform={`translate(${cx} ${(cy - 30 * (1 - tick)).toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${-cx} ${-cy})`}>
        <Label x={cx} y={cy} size={72} anchor="start" tone="amber">{fig('HISTORY_NIGHTS_WITH_TONIGHT')}</Label>
        <Label x={cx + 154} y={cy} size={32} anchor="start" tone="amber">{word}</Label>
      </g>
    </g>
  )
}

/** The memory round the loop, the lap of light, and tonight flying into it. */
export function Memory({ t, life, view, uid }: { t: number; life: number; view: View; uid: string }): ReactElement {
  const placed = NIGHTS.filter((n) => !n.tonight).map((n) => ({ n, at: placeOf(n.i, t) }))
  placed.sort((a, b) => a.at.s - b.at.s) // the event nights over the beads
  const nights = placed.map(({ n, at }) => {
    const passAt = lapAt(n.i)
    const pass = Math.max(0, 1 - Math.abs(t - passAt) / 260)
    const gold = n.size > 0
    // Each turn of the light leaves a few more beads lit (brief 1.2): about one in four once it has passed.
    const lit = gold ? 0.9 : 0.5 + 0.35 * pass // ART: the other nights at k 0.5; void after
    const flare = Math.max(ripple(n.i, t), gold ? 0.35 + pass * (n.size === 3 ? 1.3 : 0.9) : 0.4 * pass)
    const tw = gold && life > 0 && t >= M.figure ? 0.05 * sway(n.i, life, 0.6) : 0 // only the event nights twinkle (frame budget)
    return (
      <NightWindow key={n.i} i={n.i} x={at.x} y={at.y - 8 * ripple(n.i, t)} s={at.s} lit={Math.min(1, lit) + tw} ev={gold ? 1 : 0}
        size={n.size} flare={flare} o={at.o * (gold ? 1 : 0.7)} scene={gold ? 1 : 0} halo={gold ? 1 : 0.3} />
    )
  })
  const tn = tonightAt(t)
  const half = (glassW(tn.s) * 1.27) / 2
  // Its name while it is one small night waiting under the loop; gone as it flies into the memory.
  void half
  return (
    <g>
      {nights}
      <HistoryStack t={t} />
      <Tonight t={t} life={life} view={view} uid={uid} />
      {/* History pulses once as tonight lands. */}
      <Glow x={GAP_AT.x} y={GAP_AT.y} r={170} color={LAMP.amber} k={0.85 * Math.sin(Math.PI * ph(t, M.landed - 50, 750))} />
      {/* The hand-off: the lap ends with Forecast lit, the stop the next question goes to. */}
      <Glow x={FORECAST.x} y={FORECAST.y} r={110} color={LAMP.amber} k={0.7 * ph(t, M.figure + 200, 600)} />
    </g>
  )
}

/** Tonight's name: beat 3's word for it (its wall labels tonight's rows the same way). */
const TONIGHT = sayIn(3, 'tonight')
