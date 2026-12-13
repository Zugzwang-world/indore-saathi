// The loop itself (B14 LOOP; docs/briefs/B14-loop-round-2.md, "The page", "LOOP: the signature picture"). ENGINE places it
// and drives `k`; this draws it. One component for every size: k 0 is the thumbnail (a flat ring seen from above: five
// points, the travelling light, the current stop glowing), k 1 the large loop (the same ring tilted into a small round
// world: five stations standing on it, each a small living picture of its beat; the chief with his eight agents in the
// middle; the stop names; the three year marks under it). Every in-between k is one picture, so the move between the two
// sizes is smooth. A stream of light travels the ring always, on `life`. The arc from Forecast back to Report is the
// return, drawn as amber beads flowing home: what was fixed comes back as history. No figures on the loop (C45).
//
// Contract: `Ring(p: RingProps)`. `at` may be fractional (1.4: the light 40% of the way from stop 1 to stop 2), so ENGINE
// can carry the thumbnail's light between stops. Optional, LOOP's own: `lightNow` (ms) lights the newest year mark with a
// warm-up after that delay (a CSS animation, so the capture sets it to each frame's time); the closing page uses it.
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactElement } from 'react'
import { fig, say, words } from '../figs'
import { BRASS, LABEL, NIGHT, WOOD, mixLab } from '../art'
import { Glow, Lights } from '../kit'
import { ARRIVE, BOX, LAP_REST, LAP_TRAVEL, PERIOD, band, clamp01, lapDeg, lerp, lightDeg, near, ringGeom, sinceStop, smooth, stopDeg, STOPS_N, YEARS_X, YEARS_Y } from './geom'
import { Citizen, Electrician, Ladder, POSE, SanitationCrew, TrafficPolice, alive, phoneSpot, walkersAt, type Pose } from '../cast'
import { HALL } from './skyline'
import { RC } from './palette'
import { AgentFigure, Council, blink } from './council'
import { STATIONS, waitLights } from './stations'
import './ring.css'

export interface RingProps {
  /** 0 the thumbnail, 1 large: one component, so the move between the two sizes is one picture of k. */
  k: number
  /** The stop that glows: 0 none (the arrival), 1 to 5, 6 the whole loop turning. May be fractional between 1 and 5. */
  at: number
  state: 'idle' | 'playing' | 'held'
  /** ms on the life clock: the travelling light and the stops' small pictures. */
  life: number
  /** How many of 2026, 2027 and 2036 are lit. */
  years: 1 | 2 | 3
  /** A click on a stop (1 to 5), large only. */
  onStop?: (stop: number) => void
  /** LOOP's own: light the newest lit year after this many ms (a warm-up), as on the closing page. */
  lightNow?: number
  /** LOOP's own: a sunrise low behind the loop (the closing page): its light catches the ring's near side as a warm rim.
   *  `at` (ms): the rim warms in after that delay (a CSS animation, so the capture sets it); without it, it is up. */
  sun?: { at?: number }
  /** LOOP's own: the labels' floor in the ring's units (default 52, ART's 34 stage units when the ring stands large in a
   *  beat). The arrival and the closing page, where the ring is larger on screen, pass less. */
  labels?: number
  /** LOOP's own: ms since the arrival's build began (undefined: built). The loop builds in its own order over about 2.8 s:
   *  the phone lights and a report leaves it, the ring draws itself behind that report, each stop lights as the report
   *  reaches it, then the chief and his agents step in; after that the light goes round from the same clock. */
  build?: number
  /** LOOP's own: the year row under the loop: true or 1 drawn, false or 0 not, a number between is its opacity (ENGINE's
   *  fade passes through; default true; the closing page's steps carry the years). */
  yearRow?: boolean | number
  /** LOOP's own: 0 to 1, the night going out (the closing page): the history wall's windows go dark. */
  dawn?: number
  /** The arrival's older beat: three crews walking the return arc (off since list 5: they walk out to BCC). */
  lapCrews?: boolean
  /** LOOP's own: how many of the year marks are lit, fractional so the next one can light (the closing page lights
   *  2036 this way); default `years`. */
  yearsLit?: number
  /** LOOP's own: draw the chief and his agents in the ring's middle (default true; the arrival passes false). */
  council?: boolean
  /** Each stop answers as the light reaches it, every lap: it pops up with a small overshoot and its own light
   *  (Report flashes, the jar pulses, History's windows, the tree, the lamp). On by itself on the arrival. */
  react?: boolean
  /** ms since each stop was reached (0 Report .. 4 Forecast; 1e9 not yet), from a scene's own light: when given it
   *  drives the stops' answers (with `react`, their pops) in place of the Ring's own light timing, and the lap counts as 1. */
  hits?: number[]
  /** The year marks' small pictures (lamp, hall, towers) over the years (default true; the closing page passes false). */
  yearIcons?: boolean
  /** 0 to 1 (default 0): the Ring steps back so a scene's own thing can be the brightest at a hold. Dims the stop
   *  names and the year marks and lowers the stations' glow and the current stop's warm glow. */
  quiet?: number
}

/** The arrival's build, in ms from its start: the phone lights (0 to PHONE_B); the report hops out of it onto the track
 *  (to HOP_B); then each leg: TRAVEL_B fast between stops (easing out of one and into the next), HOLD_B resting at the stop
 *  while it takes the report in and answers; home at HOME_B; the light's own round starts at BUILD_END (from Report). */
const PHONE_B = 560
const HOP_B = 920
const TRAVEL_B = 200
const HOLD_B = 150
const LEG_B = TRAVEL_B + HOLD_B
const HOME_B = HOP_B + 4 * LEG_B + TRAVEL_B
export const BUILD_END = HOME_B
const COUNCIL_B = 1720
/** The year plates: last and quiet, after Forecast's first hold (the crews are out) (list 7). */
const PLATES_B = HOME_B + 6000 + 2200
/** BCC's name and its warm hall: a beat after the hook. */
export const BCC_B = 2550
const YEARS_B = 2850
/** When the arrival's hook lands (Arrival lights BCC's windows with it). */
export const HOOK_B = 3250
/** The arrival's years: just after the hook is whole, the ring's light runs onto the ground line and draws them
 *  (whole by about 5 s), before the crews go out. */
/** the crews' walk on the arrival (ms on the light's clock after Forecast is reached): each sets out CREW_GAP after the
 *  last and takes CREW_WALK */
const CREW_GAP = 600, CREW_WALK = 2400
const CREW_START = [250, 900, 1480], CREW_WALKS = [2300, 2650, 2150], CREW_STEP = [180, 215, 160], CREW_S = [1, 0.9, 1.1]
const crewIn = (j: number) => CREW_START[j] + CREW_WALKS[j]
/** the years on the arrival: quietly, in place, right after the hook (every word on the arrival is settled by about 4 s:
 *  gate M reads it at 5.5 s and again 2.5 s later, and no word may come or go between) */
const YEARS_AT = HOOK_B + 350
/** BCC on the arrival: `lit` as the crews set out (its name and its glow), and `panes` (0 to 12) of its glass front lit
 *  one by one as they arrive, four for each crew */
export function hallAt(b: number | undefined): { lit: number; panes: number } {
  if (b === undefined) return { lit: 1, panes: 12 }
  const t4 = (b - BUILD_END <= PERIOD ? b - BUILD_END : PERIOD + (b - BUILD_END - PERIOD) * 0.85) - ARRIVE[4]
  let panes = 0
  for (let k = 0; k < 12; k++) panes += smooth((t4 - (crewIn(Math.floor(k / 4)) - 250 + (k % 4) * 120)) / 160)
  return { lit: smooth((t4 - 250) / 500), panes }
}
/** The citizen at Report on the arrival: her pose at build time b (she holds her lit phone; a beat of anticipation, a
 *  small draw-back; she presses send at PHONE_B; then her small life). */
function citizenPose(b: number, life: number, look = 0, lower = 0) {
  const base = { ...POSE.phoneInDark, glow: 1 }
  // `up`: she looks up from her phone (to the hall, as the crews reach it)
  const follow = smooth((b - PHONE_B - 60) / 220) * (1 - smooth((b - HOP_B - 250) / 450))
  look = Math.max(look, 0.8 * follow)
  if (b >= PHONE_B + 110) return alive({ ...base, glow: 0.75 - 0.4 * lower, phone: 1 - 0.7 * lower, armB: 12 - 6 * lower, elbowB: 74 - 50 * lower, tilt: 8 - 16 * look + 10 * lower,
    eyesY: 0.7 - 1.4 * look + 0.5 * lower, eyes: 0.9 - 1.4 * lower, turn: -0.4 * look - 0.5 * lower, brow: 0.9 - 0.4 * look - 0.3 * lower, mouth: -0.3 + 0.6 * lower }, life, 7)
  const up = smooth(b / 380)
  const back = smooth((b - 300) / 220) * (1 - smooth((b - PHONE_B + 120) / 120))
  const press = Math.max(0, Math.sin(Math.PI * clamp01((b - PHONE_B + 110) / 220)))
  return { ...base, phone: 0.3 + 0.7 * up, glow: 0.4 + 0.6 * up + 0.6 * press, eyesY: 0.2 + 0.5 * up, lean: -3 * back + 4 * press, tilt: 2 + 6 * up + 6 * back, brow: 0.9 + 0.3 * back, elbowF: 8 + 22 * press }
}
/** The arrival's light clock: the first lap at speed, then a little slower (list 6). */
const afterFirstLap = (t: number) => (t <= PERIOD ? t : PERIOD + (t - PERIOD) * 0.85)
/** Out of the spark: grows past its size a touch and settles (no bounce back). */
const popOut = (x: number) => { const c = clamp01(x) - 1; return 1 + 2.2 * c * c * c + 1.2 * c * c }
const ease = (x: number) => { const c = clamp01(x); return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2 }
/** The build's light (degrees from Report, -90 to 270): fast between stops, easing in and out, resting at each. */
function buildDeg(b: number): number {
  if (b <= HOP_B) return -90
  const i = Math.min(4, Math.floor((b - HOP_B) / LEG_B))
  return -90 + 72 * (i + ease((b - HOP_B - i * LEG_B) / TRAVEL_B))
}
/** How far into its rest at a stop the build's light is (0 travelling, up to 1 then back: the stop takes it in). */
function buildRest(b: number): number {
  if (b <= HOP_B || b >= BUILD_END) return 0
  const s = (b - HOP_B) % LEG_B - TRAVEL_B
  return s <= 0 ? 0 : Math.sin(Math.PI * clamp01(s / HOLD_B))
}
/** When the build's light reaches stop i (Report: when the phone lights and the first report leaves). */
const reachB = (i: number) => (i === 0 ? PHONE_B : HOP_B + (i - 1) * LEG_B + TRAVEL_B)

/** A name on the loop: Nunito, cream (amber for the current stop), with a tight dark shadow under it (no soft halo). */
function Tag({ x, y, text, size, anchor, o, warm, weight = 700 }: { x: number; y: number; text: string; size: number; anchor: 'start' | 'middle' | 'end'; o: number; warm?: boolean; weight?: number }) {
  if (o <= 0.01) return null
  const common = { x, y, fontFamily: LABEL.font, fontWeight: weight, fontSize: size, textAnchor: anchor, style: { fontVariantNumeric: 'tabular-nums' as const } }
  return (
    <text {...common} opacity={o} fill={warm ? LABEL.amber : LABEL.cream} stroke={NIGHT} strokeOpacity={0.85} strokeWidth={size * 0.16}
      strokeLinejoin="round" paintOrder="stroke">{text}</text>
  )
}

/** The crews coming home on the return arc (the arrival's small life): which agents walk, in the story's order. */
const CREW = ['sanitation', 'traffic', 'streetlights'] as const
/** Where the sun is on the closing page, in the ring's units (skyline.tsx draws it there). */
export const SUN_X = 1600

const MIN_PX = 20
/** A brass part that is not lit yet: the same metal in the dusk. */
const mixDim = (c: string) => mixLab(c, '#2A2440', 0.55)
const LAMP_WIN = '#FFD98A'
/** Each stop's own answer when the light reaches it on the arrival: a lift (scale), its length, and its own light (none
 *  for History and Forecast, whose answers are their window and their lamp). */
const REACT: { lift: number; dur: number; r: number; y: number; c: 'amber' | 'cream' | 'violet'; k: number }[] = [
  { lift: 0.1, dur: 700, r: 150, y: -70, c: 'amber', k: 0.8 },
  { lift: 0.12, dur: 520, r: 100, y: -60, c: 'cream', k: 0.6 },
  { lift: 0.09, dur: 640, r: 130, y: -70, c: 'amber', k: 0.55 },
  { lift: 0.09, dur: 900, r: 160, y: -110, c: 'violet', k: 0.5 },
  { lift: 0.09, dur: 700, r: 150, y: -100, c: 'amber', k: 0.55 },
]
/** The arrival's crane: the stage's scale at build time b, 2.3 on the woman until 650 ms, then one eased pull-back of
 *  800 ms to 1 (Arrival scales its stage by it; Report's name counter-scales so it is at its final size throughout). */
export function crane(b: number | undefined): number {
  if (b === undefined) return 1
  const x = clamp01((b - 600) / 1700)
  const e = x * x * x * (x * (6 * x - 15) + 10)
  return 2.3 - 1.3 * e
}
/** A label's floor in the ring's units: 52 is 34 of the stage's units when the ring stands large in a beat (RING_STAGE's
 *  box is 648 stage units across), ART's size for these names. */
const MIN_U = 52

const W8 = words as unknown as { stops?: string[] }
const stopName = (i: number) => W8.stops?.[i] ?? ['Report', 'Signals', 'History', 'Models', 'Forecast'][i]
const yearName = (i: number) => {
  try { return say(0, `years.${i}`) || ['2026', '2027', '2036'][i] } catch { return ['2026', '2027', '2036'][i] }
}

/** px per viewBox unit, measured (0 until laid out). */
function useUnit(): [(el: SVGSVGElement | null) => void, number] {
  const [u, setU] = useState(0)
  const ro = useRef<ResizeObserver | null>(null)
  const el = useRef<SVGSVGElement | null>(null)
  const measure = () => {
    const w = el.current?.getBoundingClientRect().width ?? 0
    const v = w / (2 * BOX)
    setU((o) => (Math.abs(o - v) > 0.002 ? v : o))
  }
  useLayoutEffect(() => {
    measure()
    if (typeof ResizeObserver === 'undefined' || !el.current) return
    ro.current = new ResizeObserver(measure)
    ro.current.observe(el.current)
    return () => ro.current?.disconnect()
  }, [])
  return [(x) => { el.current = x }, u]
}

/** A station's answer to the light reaching it, by how many degrees the light is past it: a small dip as it nears
 *  (anticipation), then a lift that passes its mark and settles in two swings. */
function bump(dx: number): number {
  const x = ((dx % 360) + 540) % 360 - 180
  if (x > -10 && x < 0) return -0.022 * Math.sin((Math.PI * (x + 10)) / 10)
  if (x >= 0 && x < 60) return 0.07 * Math.exp(-x / 11) * Math.cos(x / 6.5)
  return 0
}

/** How lit each stop is now (0 to 1): the current stop, the whole loop turning, or the light passing. */
function stopLight(i: number, at: number, light: number): number {
  const pass = near(light, stopDeg(i), 26)
  if (at >= 1 && at <= 5) return Math.max(clamp01(1 - Math.abs(at - (i + 1))), 0.3 + 0.35 * pass)
  if (at >= 6) return 0.55 + 0.45 * pass
  return 0.4 + 0.6 * pass
}

/**
 * Where the arrival's three report lights are at `life` ms (the bins amber, the jam violet, the dark road rose, left to
 * right), as fractions of the ring's square box (x right, y down; r a fraction of the box's width). The arrival's last
 * frame shows them here; beat 1's first frame no longer draws them on the ring (at is 1), so the scene can pick them up
 * at exactly this place, size and colour and carry them on (STUDY 13, one carried object).
 */
export function arrivalLights(life: number): { x: number; y: number; r: number; color: string }[] {
  const g = ringGeom(1)
  const pt = g.at(stopDeg(0))
  const sc = lerp(0.95, 1.08, pt.d)
  return waitLights(life).map((w) => ({ x: (pt.x + sc * w.x + BOX) / (2 * BOX), y: (pt.y + sc * w.y + BOX) / (2 * BOX), r: (sc * w.r) / (2 * BOX), color: w.color }))
}

export function Ring(p: RingProps): ReactElement {
  const [ref, unit] = useUnit()
  const k = clamp01(p.k)
  const g = ringGeom(k)
  const big = band(k, 0.28, 0.85)
  const qz = clamp01(p.quiet ?? 0)
  // B18 CLOSE (R98, "The loop closes"): a quiet above 0.6 hides the ring altogether (gone at 1): that screen draws the
  // loop itself, large in the centre, so the frame shows one loop. No other screen sets a quiet; their rings are as before.
  const gone = smooth((qz - 0.6) / 0.4)
  const yrow = p.yearRow === false ? 0 : p.yearRow === true || p.yearRow === undefined ? 1 : Math.min(1, Math.max(0, p.yearRow))
  const say1 = band(k, 0.72, 1)
  const small = 1 - band(k, 0.15, 0.6)
  const life = p.life
  const speed = p.state === 'playing' ? 1.5 : 1
  const b = p.build
  const building = b !== undefined && b < BUILD_END
  // the light's own clock: from the build's end on the arrival, else the life clock
  const sl = b !== undefined ? afterFirstLap(b - BUILD_END) : life
  const reacts = (p.at === 0 && b !== undefined) || p.react === true
  // the arrival: after its first lap the light rests at Report, dimmed (the page holds; the press goes on)
  const rests = p.at === 0 && b !== undefined
  // B16 CLOSE: with a scene's own hits (press 8's closing lap) the light goes where the hits say, one lap, then home
  const hits = b === undefined ? p.hits : undefined
  const headAt = (ago: number) => (hits ? lapDeg(hits.map((h) => h - ago)) : b !== undefined && b - ago < BUILD_END ? buildDeg(b - ago) : rests && sl - ago >= PERIOD ? 270 : lightDeg(sl - ago, speed))
  const rested = rests ? smooth((sl - PERIOD) / 700) : 0
  const light = headAt(0)
  const drawn = building ? buildDeg(b) : 270
  const at = p.at
  const grow = (i: number) => (b === undefined ? 1 : i === 0 ? smooth((b - 200) / 420) : smooth((b - reachB(i) + 40) / 380))
  const hitOf = (i: number) => {
    if (p.hits) {
      // B16 CLOSE: Report lights again when the light comes home after Forecast (the loop closes)
      const home = i === 0 ? (p.hits[4] ?? 1e9) - LAP_REST - LAP_TRAVEL : -1
      return home >= 0 && home < 1e8 ? home : p.hits[i] ?? 1e9
    }
    const sh = sinceStop(sl, speed, i)
    if (b === undefined || (sl >= 0 && sh <= sl * speed)) return sh
    if (i === 0) return b >= HOME_B ? b - HOME_B : b - reachB(0)
    return b >= reachB(i) ? b - reachB(i) : 1e9
  }
  const lapOf = (i: number) => (p.hits ? 1 : Math.floor((sl * speed - ARRIVE[i]) / PERIOD) + 1)
  const minU = p.labels ?? MIN_U
  const fs = unit > 0 ? Math.max(minU, MIN_PX / unit) : minU

  // ---- the track: back half, then (after the council) the front half. The return arc is beads, not road.
  const RET_A = stopDeg(4), RET_B = stopDeg(5) // Forecast (198) to Report (270)
  const trackBack: [number, number][] = [[180, RET_A], [RET_B, 360]]
  const trackFront: [number, number][] = [[0, 180]]
  // unwrap to the build's frame (-90 Report, round to 270) and cut each piece where the ring has drawn to
  const cut = (r: [number, number][]) => r.map(([a, z]) => (a >= 270 ? [a - 360, z - 360] : [a, z]) as [number, number])
    .filter(([a]) => drawn > a + 0.5).map(([a, z]) => [a, Math.min(z, drawn)] as [number, number])
  const track = (r0: [number, number][]) => { const r = cut(r0); return (
    <g>
      {r.map(([a, b], i) => <path key={`b${i}`} d={g.arc(a, b)} fill="none" stroke={RC.track} strokeWidth={g.w + 10 * big} strokeLinecap="round" />)}
      {r.map(([a, b], i) => <path key={`e${i}`} d={g.arc(a, b)} fill="none" stroke={RC.trackEdge} strokeWidth={g.w * 0.55} strokeLinecap="round" opacity={0.9} />)}
      {/* the rim: the track's inner edge catches the chief's light */}
      {big > 0.01 && r.map(([a, b], i) => <path key={`r${i}`} d={g.arc(a, b, (g.w + 10 * big) * 0.42)} fill="none" stroke={RC.rim} strokeWidth={2.5} strokeLinecap="round" opacity={0.4 * big} />)}
      {r.map(([a, b], i) => <path key={`l${i}`} d={g.arc(a, b)} fill="none" stroke={RC.violet} strokeWidth={lerp(5, 2.5, g.e)} strokeLinecap="round" opacity={0.25} />)}
    </g>
  ) }
  // the return: amber dashes flowing home, Forecast to Report
  const beadN = 13
  // the arrival: the return beads wait for Forecast's lamp on the lap
  const beadsK = p.at === 0 && b !== undefined ? smooth((sl - ARRIVE[4]) / 500) : 1
  const flow = (life / 1400) % 1
  const beads = Array.from({ length: beadN }, (_, i) => {
    const u = (i + flow) / beadN
    const deg = RET_A + (RET_B - RET_A) * u
    if (deg > drawn) return null
    const fade = Math.sin(Math.PI * u)
    // B15 lead (R63 [F]): short dashes of light, not beads
    return <path key={i} d={g.arc(deg - 1.6, Math.min(deg + 1.6, drawn))} fill="none" stroke={RC.amber} strokeWidth={lerp(11, 7, g.e) * (0.7 + 0.3 * fade)} strokeLinecap="round" opacity={(0.25 + 0.6 * fade) * beadsK} />
  })

  // ---- the travelling light: a head and a tail of fading beads, amber on the return arc
  const onReturn = light >= RET_A - 360 && light <= RET_B - 360 ? 1 : light >= RET_A && light <= RET_B ? 1 : 0
  // the build: the report hops out of the phone (a small arc up from its screen and down onto the track), and each stop
  // takes it in while it rests there (it shrinks into the stop, and leaves again)
  const pt0 = g.at(-90)
  const sc0 = lerp(0.95, 1.08, pt0.d) * big
  const hop = b !== undefined && b < HOP_B ? ease((b - PHONE_B) / (HOP_B - PHONE_B)) : 1
  // the citizen at Report (the arrival only): she stands just left of the big phone, turned to it
  const cit = at === 0 && b !== undefined ? { x: pt0.x + 100 * sc0, y: pt0.y + 60, s: 0.7 * sc0, pose: citizenPose(b, life, smooth((sl - ARRIVE[4] - 3000) / 500) * (1 - smooth((sl - ARRIVE[4] - 6500) / 700)), smooth((sl - ARRIVE[4] - crewIn(0) + 200) / 600)) } : null
  const citPhone = cit ? phoneSpot({ x: cit.x, y: cit.y, s: cit.s, pose: cit.pose, flip: true }) : null
  const hopPt = (() => {
    const p2 = g.at(-84)
    const x0 = citPhone ? citPhone.x : pt0.x - 2 * sc0, y0 = citPhone ? citPhone.y : pt0.y - 62 * sc0
    const cx = (x0 + p2.x) / 2 + 20 * sc0, cy = Math.min(y0, p2.y) - 46 * sc0
    const u = hop
    return { x: (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * p2.x, y: (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * p2.y }
  })()
  const head = hop < 1 ? hopPt : g.at(light)
  const rest = b !== undefined ? buildRest(b) : 0
  const hs = 1 - 0.7 * rest
  // the tail is where the light was a moment ago, so it gathers into the head as the light rests at a stop
  const showHead = b === undefined ? 1 : smooth((b - PHONE_B) / 90)
  const showTail = b === undefined ? 1 : smooth((b - HOP_B) / 120)
  const tail = Array.from({ length: 16 }, (_, j) => {
    const pt = g.at(headAt((j + 1) * (building ? 22 : 40)))
    const f = 1 - (j + 1) / 17
    return <circle key={j} cx={pt.x} cy={pt.y} r={lerp(30, 11, g.e) * f} fill={onReturn ? RC.amber : RC.cream} opacity={0.6 * f * f * showTail} />
  })
  // the report as a small note while it hops out of her phone; it becomes the light as it lands on the track
  const note = b !== undefined && hop < 1 ? 1 - smooth((hop - 0.7) / 0.3) : 0
  // chevrons in the trail, pointing the way the light goes (only while it moves, so the loop reads one way round)
  const chevrons = [4, 9].map((j) => {
    const p1 = g.at(headAt(j * (building ? 22 : 40))), p2 = g.at(headAt((j + 2) * (building ? 22 : 40)))
    const dx = p1.x - p2.x, dy = p1.y - p2.y, d = Math.hypot(dx, dy)
    const k = smooth((d - 6) / 30) * showTail * (j === 4 ? 0.9 : 0.6)
    if (k < 0.02) return null
    const sz = lerp(1.5, 0.8, g.e)
    return (
      <path key={`c${j}`} d="M-8 -11 L5 0 L-8 11" fill="none" stroke={onReturn ? RC.amberHot : RC.cream} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round"
        opacity={k} transform={`translate(${p1.x.toFixed(1)} ${p1.y.toFixed(1)}) rotate(${((Math.atan2(dy, dx) * 180) / Math.PI).toFixed(1)}) scale(${sz.toFixed(3)})`} />
    )
  })

  // ---- the current stop (fractional at slides between stops)
  const cur = at >= 1 && at <= 5 ? g.at(stopDeg(at - 1)) : null

  // ---- stations in depth order
  const stations = Array.from({ length: STOPS_N }, (_, i) => {
    const pt = g.at(stopDeg(i))
    // one size class for all five; the current stop's a little larger (and lit, by stopLight)
    const here = at >= 1 && at <= 5 ? clamp01(1 - Math.abs(at - (i + 1))) : 0
    const sc = lerp(0.95, 1.08, pt.d) * big * (1 + 0.16 * here)
    const lit = stopLight(i, at, light)
    const ge = b === undefined ? 1 : clamp01(i === 0 ? (b - 200) / 420 : (b - reachB(i)) / 380)
    const gi = Math.min(1, ge * 3)
    const bob = i === 0 && at === 0 ? 0 : bump(light - stopDeg(i))
    const drop = i % 2 === 0 ? -46 * (1 - ge) * (1 - ge) : 0
    const hit = hitOf(i), lap = lapOf(i)
    const rx = REACT[i]
    // a quick rise past its size and an eased settle (fast attack, one overshoot, no bounce)
    const answer = reacts && rx.lift > 0 && hit < rx.dur ? (lap <= 1 || p.react ? rx.lift : rx.lift * 0.5) * Math.sin(Math.PI * Math.sqrt(clamp01(hit / rx.dur))) : 0
    return { i, pt: drop ? { ...pt, y: pt.y + drop } : pt, sc: sc * (1 + bob + answer) * (ge >= 1 ? 1 : i % 2 === 0 ? lerp(0.85, 1, popOut(ge)) : popOut(ge)), lit, here, gi, hit, lap }
  })
  const back = stations.filter((s) => s.pt.d < 0.5).sort((a, b) => a.pt.d - b.pt.d)
  const front = stations.filter((s) => s.pt.d >= 0.5).sort((a, b) => a.pt.d - b.pt.d)
  const tapSq = at === 0 && b !== undefined ? Math.sin(Math.PI * clamp01((b - PHONE_B + 40) / 260)) : 0
  const station = (s: (typeof stations)[number]) => {
    if (s.sc <= 0.01) return null
    const Pic = STATIONS[s.i]
    const click = p.onStop && k > 0.9
    const go = () => p.onStop?.(s.i + 1)
    const key = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go() } }
    return (
      <g key={s.i} className={`lr-st${click ? ' lr-click' : ''}`} opacity={s.gi < 0.999 ? s.gi : undefined} transform={`translate(${s.pt.x.toFixed(1)} ${s.pt.y.toFixed(1)}) scale(${s.sc.toFixed(3)})`}
        onClick={click ? go : undefined} onKeyDown={click ? key : undefined} role={click ? 'button' : undefined} tabIndex={click ? 0 : undefined}
        aria-label={click ? stopName(s.i) : undefined}>
        <Glow x={0} y={-62} r={150} color={s.i === 3 || s.i === 4 ? RC.violet : RC.amber} k={(0.14 + 0.46 * s.lit) * (p.sun ? 0.45 : 1) * (1 - 0.7 * qz)} />
        {reacts && REACT[s.i].k > 0 && s.hit < REACT[s.i].dur && <Glow x={0} y={REACT[s.i].y} r={REACT[s.i].r} color={REACT[s.i].c === 'violet' ? RC.violet : REACT[s.i].c === 'cream' ? RC.cream : RC.amber} k={(s.lap <= 1 || p.react ? REACT[s.i].k : 0.3 * REACT[s.i].k) * Math.sin(Math.PI * clamp01(s.hit / REACT[s.i].dur))} />}
        {p.sun && <g className={p.sun.at !== undefined ? 'lr-sunrise' : undefined} style={p.sun.at !== undefined ? { animationDelay: `${p.sun.at}ms` } : undefined}>
          <ellipse cx={14} cy={58} rx={40} ry={66} transform="skewX(-14)" fill={NIGHT} opacity={0.34} />
          <Glow x={0} y={-130} r={110} color={RC.sunrise} k={0.5} />
        </g>}
        <g className={p.sun ? (p.sun.at !== undefined ? 'lr-sunlit lr-sunlit-in' : 'lr-sunlit') : undefined} style={p.sun?.at !== undefined ? { animationDelay: `${p.sun.at}ms` } : undefined}>
        {/* her tap lands: Report's phone squashes a little on its base and springs back as the note leaves (the arrival) */}
        <g transform={s.i === 0 && tapSq > 0.001 ? `scale(${(1 + 0.07 * tapSq).toFixed(3)} ${(1 - 0.09 * tapSq).toFixed(3)})` : undefined}>
          <Pic l={life} lit={s.lit} wait={s.i === 0 && at === 0 ? big * (b === undefined ? 1 : smooth((b - YEARS_B + 300) / 500)) : 0}
            hit={s.hit} lap={s.lap} dawn={p.dawn ?? 0} />
        </g>
        </g>
        {click && <ellipse className="lr-hit" cx={0} cy={-64} rx={86} ry={92} fill="transparent" />}
      </g>
    )
  }

  const crews = () => {
    if (at !== 0 || b === undefined || building || big < 0.5 || p.lapCrews !== true) return null
    const h4 = hitOf(4), h0 = hitOf(0)
    let vis = 0, prog = 0
    if (h4 < h0) { vis = smooth((h4 - 1650) / 300); prog = clamp01((light - RET_A) / (RET_B - RET_A)) }
    else if (h0 < 420) { vis = 1 - smooth(h0 / 420); prog = 1 }
    if (vis <= 0.01) return null
    return (
      <g opacity={vis}>
        {CREW.map((id, j) => {
          // they walk a little ahead of the light, just inside the track, out of its glow; the first reaches the phone as
          // the light does, and the phone sends the next report
          const u = clamp01(prog * 0.96 + 0.2 * smooth(prog * 4) - j * 0.085)
          const q = g.at(RET_A + (RET_B - RET_A) * u)
          const pt = { x: q.x * 0.93, y: g.cy + (q.y - g.cy) * 0.9, d: q.d }
          const step = Math.sin(life / 150 + j * 1.9)
          const sc = lerp(0.95, 1.08, pt.d) * 0.42 * big
          return (
            <AgentFigure key={id} id={id} x={pt.x} y={pt.y - Math.abs(step) * 6 + 4} s={sc} look={0.8} lean={5} arm={14 + 26 * step} lit={0.9}
              rimDx={0} rimDy={-3} eyes={blink(life, j + 4)} dark={0.1} />
          )
        })}
      </g>
    )
  }

  // Forecast's answer on the arrival: its lamp's beam swings up to BCC on the horizon and holds, and three crews walk out
  // of the ring along it toward the hall, one after another, smaller as they go; then the light runs the return arc home
  const goOut = () => {
    if (at !== 0 || b === undefined || building || big < 0.5) return null
    const h4 = hitOf(4), h0 = hitOf(0)
    const swing = h4 < h0 && h4 < 2100 ? smooth(h4 / 380) * (1 - smooth((h4 - 1700) / 350)) : 0
    const hook = smooth((sl - ARRIVE[4] - 250) / 500)
    // its name lands with the hook line (a word: settled by 4 s); the light comes with the crews
    const named = smooth((b - HOOK_B + 300) / 400)
    const beam = Math.max(swing, 0.3 * hook)
    const f = stations[4]
    const lamp = { x: f.pt.x, y: f.pt.y - 128 * 0.86 * f.sc }
    const w = 84
    const t4 = sl - ARRIVE[4]
    // the road: from under Forecast's lamp, out to the left of the ring and round to the hall's door
    const A = { x: f.pt.x + 40, y: f.pt.y + 6 }, C = { x: f.pt.x + 110, y: f.pt.y - 120 }, D = { x: -150, y: -54 }
    const road = (u: number) => ({ x: (1 - u) * (1 - u) * A.x + 2 * (1 - u) * u * C.x + u * u * D.x, y: (1 - u) * (1 - u) * A.y + 2 * (1 - u) * u * C.y + u * u * D.y })
    const fs4 = f.gi * smooth(t4 / 500)
    // the walk is CAST-P's walkersAt: small clusters, each on its own pace, a step bob, a stray either side of the road, an
    // overshoot and settle at the door; LOOP draws its own crews on it
    // each walks the road nearly to the door, then steps to its own place in a row in front of the hall, with clear gaps
    const SPOTS = [{ x: -146, y: -50 }, { x: -212, y: -62 }, { x: -274, y: -34 }]
    const along = (j: number, e: number) => e < 0.8 ? road(0.85 * (e / 0.8)) : (() => {
      const q = road(0.85), f = smooth((e - 0.8) / 0.2)
      return { x: q.x + (SPOTS[j].x - q.x) * f, y: q.y + (SPOTS[j].y - q.y) * f }
    })()
    const ws = SPOTS.map((_, j) => {
      const t = t4 - CREW_START[j]
      if (t < 0) return null
      const e = clamp01(t / CREW_WALKS[j])
      const ue = e - Math.sin(2 * Math.PI * e) / (2 * Math.PI)
      const pt = along(j, ue), ahead = along(j, Math.min(1, ue + 0.02))
      const walking = e < 1
      const ph = (t / CREW_STEP[j]) * Math.PI
      return { i: j, x: pt.x, y: pt.y - (walking ? Math.abs(Math.sin(ph)) * [7, 5, 8][j] : 0), walking, flip: ahead.x < pt.x, ph }
    }).filter((a): a is NonNullable<typeof a> => a !== null).sort((a, z) => a.y - z.y)
    const dimSky = 0.24 * smooth((t4 - 250) / 1400)
    return (
      <g>
        {dimSky > 0.002 && <rect x={-3000} y={-3000} width={6000} height={3000 + HALL.y + 8} fill={NIGHT} opacity={dimSky} />}
        {fs4 > 0.01 && <path d={`M${A.x} ${A.y} Q${C.x} ${C.y} ${D.x} ${D.y}`} fill="none" stroke={RC.track} strokeWidth={22} strokeLinecap="round" opacity={0.55 * fs4} />}
        {fs4 > 0.01 && <path d={`M${A.x} ${A.y} Q${C.x} ${C.y} ${D.x} ${D.y}`} fill="none" stroke={RC.amber} strokeWidth={30} strokeLinecap="round" opacity={0.12 * fs4} />}
        {fs4 > 0.01 && <path d={`M${A.x} ${A.y} Q${C.x} ${C.y} ${D.x} ${D.y}`} fill="none" stroke={RC.amber} strokeWidth={3.5} strokeDasharray="3 13" strokeLinecap="round" opacity={0.7 * fs4} />}
        {beam > 0.01 && <path d={`M${lamp.x} ${lamp.y} L${HALL.x - w} ${HALL.y + 30} L${HALL.x + w} ${HALL.y + 30} Z`} fill={RC.amber} opacity={0.22 * beam} />}
        <Glow x={HALL.x} y={HALL.y + 10} r={180} color={RC.amber} k={0.35 + 0.45 * beam + 0.2 * ws.filter((a) => !a.walking).length} />
        {ws.map((a) => {
          // they stay at the door in its light; the first there points at the hall (the arrival beat); each later lap the
          // beam finds them and a hand goes up
          const j = a.i
          const point = j === 0 && !a.walking ? smooth((t4 - crewIn(0) - 150) / 380) : 0
          const wave = a.walking ? 0 : swing * Math.max(0, Math.sin((h4 - 300 - j * 180) / 260))
          return (
            <g key={j} opacity={smooth((t4 - CREW_START[j]) / 200)}>
              {(() => {
                const P = { x: a.x, y: a.y, s: 0.66 * big * CREW_S[j], flip: a.walking ? a.flip : false, life, seed: j + 3,
                  pose: (a.walking
                    ? { turn: 0.25, legF: [20, 16, 24][j] * Math.sin(a.ph), legB: -[20, 16, 24][j] * Math.sin(a.ph), armF: 14 - 16 * Math.sin(a.ph), armB: -8 + 14 * Math.sin(a.ph), lean: [2, 4, 1][j] }
                    : { turn: j === 0 ? 0.2 : -0.4 + 0.25 * Math.sin(life / (3100 + 400 * j) + j), armF: Math.max(72 * point, 110 * wave), tilt: 10 * point, lean: 1.5 * Math.sin(life / (2900 + 250 * j) + 2 * j) }) as Pose }
                return j === 0 ? <SanitationCrew {...P} broom bag={0} /> : j === 1 ? <g><Ladder x={a.x + (P.flip ? 46 : -46) * P.s} y={a.y} s={P.s} h={240} lean={P.flip ? 8 : -8} /><Electrician {...P} ladder={0} /></g> : <TrafficPolice {...P} />
              })()}
            </g>
          )
        })}
        {/* the hall's own name, a lit sign on its roof, from the hook on */}
        {named > 0.01 && <g transform={`translate(${HALL.x} ${HALL.y - 80}) scale(${popOut(named).toFixed(4)}) translate(${-HALL.x} ${-(HALL.y - 80)})`}>
          <Tag x={HALL.x} y={HALL.y - 80} text="BCC" size={Math.max(fs * 1.05, 40)} anchor="middle" warm o={Math.min(1, named * 1.6)} weight={800} />
        </g>}
      </g>
    )
  }

  // ---- the council: the chief, the one focal point, and his eight agents round him in depth (council.tsx)
  const cy0 = g.cy + 30
  const council = () => big <= 0.01 ? null : (
    <g transform={`translate(0 ${(g.cy * (1 - big)).toFixed(1)}) scale(${big.toFixed(3)})`} >
      <g transform={at === 0 && b !== undefined ? `translate(${(30).toFixed(1)} ${(cy0 * 0.2).toFixed(1)}) scale(0.8)` : undefined}>
      <Council cy={cy0} rx={at === 0 && b !== undefined ? 170 : 204} ry={(at === 0 && b !== undefined ? 170 : 204) * (g.ry / g.rx) * 0.84} life={life} waveDeg={lightDeg(life, 0.5)}
        lightAt={(lag) => g.at(headAt(lag))} enter={b === undefined ? undefined : b - COUNCIL_B}
        point={at === 0 && b !== undefined && !building ? (() => { const t = sl - ARRIVE[4]; return t > 0 ? smooth((t - 100) / 450) * (1 - smooth((t - 250 - 2 * CREW_GAP - 900) / 600)) : 0 })() : 0}
        sun={p.sun ? 1 : 0} sunAt={p.sun?.at} sunX={SUN_X} turn={p.dawn} />
      </g>
      {/* the arrival: the council names itself, small, under it, once it has settled */}
      {at === 0 && b !== undefined && b > COUNCIL_B + 880 && (
        <g opacity={0.85 * smooth((b - COUNCIL_B - 880) / 300)}>
          {/* two short lines, so it fits between the tree and History's windows */}
          <Tag x={30} y={cy0 * 0.2 + 0.8 * (cy0 + 96) + yfs * 0.95} text="One chief," size={yfs} anchor="middle" o={1} />
          <Tag x={30} y={cy0 * 0.2 + 0.8 * (cy0 + 96) + yfs * 2.1} text={`${fig('AGENTS_N_WORD')} AI agents`} size={yfs} anchor="middle" o={1} />
        </g>
      )}
    </g>
  )

  // ---- the year marks
  const litN = p.years === 3 && k < 0.999 ? 2 : p.years
  const yfs = unit > 0 ? Math.max(minU * 0.74, MIN_PX / unit) : minU * 0.74

  return (
    <svg ref={ref} viewBox={`${-BOX} ${-BOX} ${2 * BOX} ${2 * BOX}`} width="100%" height="100%" role="img" aria-label="The loop"
      className="lr" style={gone > 0 ? { overflow: 'visible', opacity: 1 - gone, visibility: gone >= 1 ? 'hidden' : undefined } : { overflow: 'visible' }}>
      {/* the ground under the ring, and its pool of dusk light */}
      {big > 0.01 && (
        <g opacity={big * (b === undefined ? 1 : smooth((b - 800) / 1300))}>
          <Glow x={g.cx} y={g.cy + 30} r={g.rx * 1.25} color={RC.violetDim} k={0.25} />
          <ellipse cx={g.cx} cy={g.cy + 18} rx={g.rx + 40} ry={g.ry + 30} fill={RC.night} opacity={0.28} />
        </g>
      )}
      {p.sun && big > 0.01 && (
        <g className={p.sun.at !== undefined ? 'lr-sunrise' : undefined} style={p.sun.at !== undefined ? { animationDelay: `${p.sun.at}ms` } : undefined}>
          <g transform={`translate(${(g.rx * 0.85).toFixed(1)} ${(g.cy - g.ry * 0.4).toFixed(1)}) scale(1.3 0.62)`}><Glow x={0} y={0} r={g.rx} color={RC.sunrise} k={0.45} /></g>
        </g>
      )}
      {track(trackBack)}
      <g>{beads}</g>
      {crews()}
      {goOut()}
      {back.map(station)}
      {cit && (
        <g opacity={smooth(((b ?? 1e9) + 60) / 260)}>
          <Glow x={citPhone!.x} y={citPhone!.y} r={95 * sc0} color={RC.amber} k={0.7} />
          <Citizen who="foodcourt" x={cit.x} y={cit.y} s={cit.s} pose={cit.pose} life={life} seed={7} flip />
        </g>
      )}
      {p.council !== false && council()}
      {/* the thumbnail's hub: the chief's light, small */}
      {small > 0.01 && <circle cx={g.cx} cy={g.cy} r={70} fill={RC.chief} opacity={0.5 * small} />}
      {track(trackFront)}
      {/* the sunrise: its light, low behind the loop, catches the ring's near side */}
      {p.sun && big > 0.01 && (
        <g className={p.sun.at !== undefined ? 'lr-sunrise' : undefined} style={p.sun.at !== undefined ? { animationDelay: `${p.sun.at}ms` } : undefined} opacity={big}>
          <path d={g.arc(8, 172, -(g.w + 10 * big) * 0.5)} fill="none" stroke={RC.sunrise} strokeWidth={16} strokeLinecap="round" opacity={0.22} />
          <path d={g.arc(4, 176, -(g.w + 10 * big) * 0.46)} fill="none" stroke={RC.sunrise} strokeWidth={4.5} strokeLinecap="round" opacity={0.9} />
          <path d={g.arc(30, 150, (g.w + 10 * big) * 0.1)} fill="none" stroke={RC.sunrise} strokeWidth={g.w * 0.5} strokeLinecap="round" opacity={0.18} />
        </g>
      )}
      {/* the travelling light */}
      <g>
        {tail}
        {chevrons}
        <g opacity={showHead}>
          <Glow x={head.x} y={head.y} r={lerp(140, 90, g.e) * (0.6 + 0.4 * hs)} color={onReturn ? RC.amber : RC.cream} k={0.7 * (1 - 0.65 * rested)} />
          <circle cx={head.x} cy={head.y} r={lerp(34, 13, g.e) * hs} fill={onReturn ? RC.amberHot : RC.cream} opacity={(1 - note) * (1 - 0.5 * rested)} />
          {note > 0.01 && (
            <g opacity={note} transform={`translate(${head.x.toFixed(1)} ${head.y.toFixed(1)}) rotate(${(-14 + 22 * hop).toFixed(1)}) scale(${(sc0 * (0.75 + 0.25 * Math.sin(Math.PI * hop))).toFixed(3)})`}>
              <rect x={-17} y={-21} width={34} height={42} rx={5} fill={RC.cream} />
              <path d="M-10 -10 H10 M-10 -1 H10 M-10 8 H4" stroke={RC.amber} strokeWidth={3.2} strokeLinecap="round" />
            </g>
          )}
        </g>
      </g>
      {/* bloom on the moving lights: one blurred layer */}
      <Lights blur={lerp(10, 16, g.e)} strength={0.85}>
        {tail}
        <circle cx={head.x} cy={head.y} r={lerp(40, 22, g.e) * hs} fill={onReturn ? RC.amberHot : RC.cream} opacity={showHead * (1 - note) * (1 - 0.6 * rested)} />
        {beads}
      </Lights>
      {front.map(station)}
      {/* the thumbnail's five points and the current stop's glow */}
      {small > 0.01 && (
        <g opacity={small}>
          {Array.from({ length: STOPS_N }, (_, i) => {
            const pt = g.at(stopDeg(i))
            const on = at >= 6 ? 0.5 + 0.5 * near(light, stopDeg(i), 30) : at >= 1 ? clamp01(1 - Math.abs(at - (i + 1))) : 0
            return <circle key={i} cx={pt.x} cy={pt.y} r={52 + 10 * on} fill={on > 0.5 ? RC.amberHot : RC.trackLine} opacity={0.7 + 0.3 * on} />
          })}
          {cur && <Glow x={cur.x} y={cur.y} r={190} color={RC.amber} k={0.95} />}
          {cur && <circle cx={cur.x} cy={cur.y} r={50} fill={RC.amberHot} />}
        </g>
      )}
      {/* the large loop's current stop: a warm glow on its station */}
      {cur && big > 0.01 && <Glow x={cur.x} y={cur.y - 60 * big} r={230} color={RC.amber} k={0.55 * big * (1 - 0.75 * qz)} />}
      {/* the stop names (ART's Label: at least 30 units, cream, amber for the current stop) */}
      {say1 > 0.01 && stations.map((s) => {
        const front = s.pt.d >= 0.5
        const top = [at === 0 ? 128 : 146, 112, 0, 0, 150][s.i]
        const side = Math.sign(s.pt.x)
        const leftOf = at === 0 && s.i === 4
        const y = front ? s.pt.y + 30 + fs * 0.75 : leftOf ? s.pt.y - 128 * 0.86 * s.sc - 18 : s.pt.y - top * s.sc - 10
        const x = front ? s.pt.x + side * 26 : leftOf ? s.pt.x - 12 : at === 0 && s.i === 0 && b !== undefined ? s.pt.x + 100 * s.sc : s.pt.x
        const o = say1 * (b === undefined ? 1 : s.i === 0 && at === 0 ? smooth((b - 150) / 400) : smooth((b - reachB(s.i) - 260) / 400) * (at === 0 ? smooth((1.24 - crane(b)) / 0.14) : 1))
        const z = at === 0 && s.i === 0 ? crane(b) : 1
        const tag = <Tag key={`n${s.i}`} x={x} y={y} text={stopName(s.i)} size={fs} anchor={leftOf ? 'middle' : front ? (side < 0 ? 'end' : 'start') : 'middle'}
          warm={s.here > 0.5 && qz < 0.5} o={o * (s.here > 0.5 ? 1 : 0.8) * (1 - 0.6 * qz)} />
        return z > 1.001 ? <g key={`n${s.i}`} transform={`translate(${x} ${y}) scale(${(1 / z).toFixed(4)}) translate(${-x} ${-y})`}>{tag}</g> : tag
      })}
      {/* the three year marks: 2026, 2027, 2036, on a ground line in front of the ring: a lamp, the hall, a skyline */}
      {say1 > 0.01 && yrow > 0.001 && (
        <g opacity={say1 * yrow * (b === undefined ? 0.85 : 0.7 * smooth((b - YEARS_AT) / 300)) * (1 - 0.7 * qz)}>
          {(() => {
            // on the arrival the ring's light runs onto the ground line just after the hook and draws the three marks
            // (only 2026 lit); elsewhere they stand drawn, the first `yearsLit` (or `years`) of them lit
            const gy = 338, xs = [-195, -45, 185]
            const run = b === undefined ? 1 : clamp01((b - YEARS_AT) / 1300)
            const headX = xs[0] - 90 + run * (xs[2] + 190 - xs[0])
            const past = (i: number) => (b === undefined ? 1 : smooth((headX - xs[i] + 30) / 60))
            const litN = b !== undefined ? 1 : p.yearsLit ?? p.years
            const on = (i: number) => past(i) * clamp01(litN - i)
            const ink = mixLab(NIGHT, '#3A2C52', 0.5)
            const win = (k: number) => mixLab('#3A3050', LAMP_WIN, k)
            const at = (i: number, sc: number) => `translate(${xs[i]} ${gy}) scale(${sc}) translate(${-xs[i]} ${-gy})`
            const TOWERS = [[-46, 16, 40], [-28, 14, 58], [-12, 18, 46], [8, 14, 66], [24, 18, 44], [44, 14, 54]]
            // each mark drawn twice: unlit (an outline) and lit (filled, its windows on), crossfading by on(i)
            const mark = (i: number, lit: boolean) => {
              const f = lit ? ink : 'none', st = lit ? undefined : RC.dim, w = (k: number) => (lit ? win(k) : 'none')
              if (i === 0) return (
                <>
                  <rect x={xs[0] - 1.5} y={gy - 50} width={3} height={50} fill={lit ? ink : 'none'} stroke={st} />
                  <path d={`M${xs[0]} ${gy - 48} Q${xs[0]} ${gy - 54} ${xs[0] + 8} ${gy - 54}`} stroke={lit ? ink : RC.dim} strokeWidth={2.5} fill="none" />
                  <path d={`M${xs[0] + 3} ${gy - 54} h10 l-2 7 h-6 z`} fill={w(1)} stroke={st} />
                </>
              )
              if (i === 1) return (
                <>
                  <path d={`M${xs[1] - 40} ${gy - 26} Q${xs[1]} ${gy - 42} ${xs[1] + 40} ${gy - 26} Z`} fill={f} stroke={st} />
                  <rect x={xs[1] - 36} y={gy - 27} width={72} height={27} fill={f} stroke={st} />
                  <rect x={xs[1] - 31} y={gy - 21} width={62} height={12} rx={1.5} fill={w(1)} stroke={st} opacity={lit ? 1 : 0.5} />
                </>
              )
              return TOWERS.map(([dx, tw, h], k) => (
                <g key={k}>
                  <rect x={xs[2] + dx} y={gy - h} width={tw} height={h} fill={f} stroke={st} />
                  <rect x={xs[2] + dx + 4} y={gy - h + 8} width={tw - 8} height={4} fill={w(1)} stroke={st} opacity={lit ? 1 : 0.5} />
                  <rect x={xs[2] + dx + 4} y={gy - h + 18} width={tw - 8} height={4} fill={w(1)} stroke={st} opacity={lit ? 1 : 0.5} />
                </g>
              ))
            }
            return (
              <g>
                <path d={`M${xs[0] - 90} ${gy} H${headX.toFixed(1)}`} stroke={RC.dim} strokeWidth={2} opacity={0.5} />
                {run > 0 && run < 1 && <Glow x={headX} y={gy} r={34} color={RC.cream} k={0.7} />}
                {[0, 1, 2].map((i) => (
                  <g key={i} transform={at(i, 1.15)}>
                    {p.yearIcons !== false && <Glow x={xs[i] + (i === 0 ? 6 : 0)} y={gy - (i === 0 ? 50 : 24)} r={[40, 50, 60][i]} color={RC.amber} k={0.7 * on(i)} />}
                    {i === 0 && p.yearIcons !== false && <ellipse cx={xs[0] + 6} cy={gy} rx={26} ry={4} fill={RC.amber} opacity={0.35 * on(0)} />}
                    {p.yearIcons !== false && <g strokeWidth={1.6} opacity={0.8 * past(i) * (1 - on(i))}>{mark(i, false)}</g>}
                    {p.yearIcons !== false && on(i) > 0.001 && <g opacity={on(i)}>{mark(i, true)}</g>}
                  </g>
                ))}
                {/* the nine years between 2027 and 2036: a short dotted run, so the gap reads longer than one year */}
                {[0, 1, 2, 3, 4].map((d) => (
                  <circle key={`gap${d}`} cx={xs[1] + 62 + d * ((xs[2] - xs[1] - 124 + 10) / 4)} cy={gy + 8 + yfs * 0.62} r={p.yearIcons === false ? 2.6 : 3.2}
                    fill={RC.dim} opacity={past(2) * (p.yearIcons === false ? 0.62 : 0.9)} />
                ))}
                {xs.map((x, i) => (
                  <Tag key={i} x={x + (i === 0 ? 8 : i === 2 ? 10 : 0)} y={gy + 8 + yfs * 0.95} text={yearName(i)} size={p.yearIcons === false ? Math.max(yfs * 0.8, unit > 0 ? MIN_PX / unit : 0) : yfs} anchor="middle" weight={p.yearIcons === false ? 700 : 800}
                    warm={p.yearIcons !== false && on(i) > 0.5} o={(0.5 + 0.5 * on(i)) * (p.yearIcons === false ? 0.62 : 1)} />
                ))}
              </g>
            )
          })()}
        </g>
      )}
      <title>{`The loop: ${[0, 1, 2, 3, 4].map(stopName).join(', ')}, and back`}</title>
    </svg>
  )
}

export default Ring
