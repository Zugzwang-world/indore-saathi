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
import { say, words } from '../figs'
import { Label } from '../art'
import { Glow, Lights } from '../kit'
import { BOX, DWELL, PERIOD, band, clamp01, lerp, lightDeg, near, ringGeom, sinceStop, smooth, stopDeg, STOPS_N, YEARS_X, YEARS_Y } from './geom'
import { RC } from './palette'
import { Council } from './council'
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
  /** LOOP's own: draw the year row under the loop (default true; the closing page's steps carry the years). */
  yearRow?: boolean
  /** LOOP's own: 0 to 1, the night going out (the closing page): the history wall's windows go dark. */
  dawn?: number
}

/** The arrival's build, in ms from its start: the phone lights (0 to 450), the report leaves at 450 and takes LEG_B per leg
 *  (resting a moment at each stop), comes home at HOME_B, and the light's own round starts at BUILD_END (from Report). */
const PHONE_B = 380
const LEG_B = 280
const HOME_B = PHONE_B + 4.9 * LEG_B
export const BUILD_END = HOME_B + DWELL * (PERIOD / 5)
const COUNCIL_B = 1550
const YEARS_B = 2200
/** The build's light (degrees from Report, -90 to 270), easing in and out of each stop. */
function buildDeg(b: number): number {
  const t = clamp01((b - PHONE_B) / (5 * LEG_B)) * 5
  const i = Math.min(4, Math.floor(t))
  return -90 + 72 * (i + smooth((t - i - 0.1) / 0.8))
}
/** When the build's light reaches stop i. */
const reachB = (i: number) => (i === 0 ? 300 : PHONE_B + (i - 0.1) * LEG_B)

const MIN_PX = 20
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
  const say1 = band(k, 0.72, 1)
  const small = 1 - band(k, 0.15, 0.6)
  const life = p.life
  const speed = p.state === 'playing' ? 1.5 : 1
  const b = p.build
  const building = b !== undefined && b < BUILD_END
  // the light's own clock: from the build's end on the arrival, else the life clock
  const sl = b !== undefined ? b - BUILD_END : life
  const headAt = (ago: number) => (b !== undefined && b - ago < BUILD_END ? buildDeg(b - ago) : lightDeg(sl - ago, speed))
  const light = headAt(0)
  const drawn = building ? buildDeg(b) : 270
  const at = p.at
  const grow = (i: number) => (b === undefined ? 1 : i === 0 ? smooth(b / 420) : smooth((b - reachB(i) + 40) / 380))
  const hitOf = (i: number) => {
    const sh = sinceStop(sl, speed, i)
    if (b === undefined || (sl >= 0 && sh <= sl * speed)) return sh
    if (i === 0) return b >= HOME_B ? b - HOME_B : b - reachB(0)
    return b >= reachB(i) ? b - reachB(i) : 1e9
  }
  const lapOf = (i: number) => Math.floor((sl * speed - (i - DWELL) * (PERIOD / 5)) / PERIOD) + 1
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
      {r.map(([a, b], i) => <path key={`l${i}`} d={g.arc(a, b)} fill="none" stroke={RC.trackLine} strokeWidth={lerp(5, 2.5, g.e)} strokeLinecap="round" opacity={0.45} />)}
    </g>
  ) }
  // the return: amber beads flowing home, Forecast to Report
  const beadN = 13
  const flow = (life / 1400) % 1
  const beads = Array.from({ length: beadN }, (_, i) => {
    const u = (i + flow) / beadN
    const deg = RET_A + (RET_B - RET_A) * u
    if (deg > drawn) return null
    const pt = g.at(deg)
    const fade = Math.sin(Math.PI * u)
    return <circle key={i} cx={pt.x} cy={pt.y} r={lerp(13, 8, g.e) * (0.7 + 0.3 * fade)} fill={RC.amber} opacity={0.25 + 0.6 * fade} />
  })

  // ---- the travelling light: a head and a tail of fading beads, amber on the return arc
  const onReturn = light >= RET_A - 360 && light <= RET_B - 360 ? 1 : light >= RET_A && light <= RET_B ? 1 : 0
  const head = g.at(light)
  // the tail is where the light was a moment ago, so it gathers into the head as the light rests at a stop
  const showHead = b === undefined ? 1 : smooth((b - 300) / 160)
  const tail = Array.from({ length: 16 }, (_, j) => {
    const pt = g.at(headAt((j + 1) * (building ? 22 : 40)))
    const f = 1 - (j + 1) / 17
    return <circle key={j} cx={pt.x} cy={pt.y} r={lerp(30, 11, g.e) * f} fill={onReturn ? RC.amber : RC.cream} opacity={0.6 * f * f * showHead} />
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
    const gi = grow(i)
    const bob = i === 0 && at === 0 ? 0 : bump(light - stopDeg(i))
    return { i, pt, sc: sc * (1 + bob) * lerp(0.5, 1, gi), lit, here, gi, hit: hitOf(i), lap: lapOf(i) }
  })
  const back = stations.filter((s) => s.pt.d < 0.5).sort((a, b) => a.pt.d - b.pt.d)
  const front = stations.filter((s) => s.pt.d >= 0.5).sort((a, b) => a.pt.d - b.pt.d)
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
        <Glow x={0} y={-62} r={150} color={s.i === 3 || s.i === 4 ? RC.violet : RC.amber} k={0.14 + 0.46 * s.lit} />
        {p.sun && <g className={p.sun.at !== undefined ? 'lr-sunrise' : undefined} style={p.sun.at !== undefined ? { animationDelay: `${p.sun.at}ms` } : undefined}>
          <Glow x={0} y={-118} r={120} color={RC.sunrise} k={0.55} />
        </g>}
        <Pic l={life} lit={s.lit} wait={s.i === 0 && at === 0 ? big * (b === undefined ? 1 : smooth((b - YEARS_B + 300) / 500)) : 0}
          hit={s.hit} lap={s.lap} dawn={p.dawn ?? 0} />
        {click && <ellipse className="lr-hit" cx={0} cy={-64} rx={86} ry={92} fill="transparent" />}
      </g>
    )
  }

  // ---- the council: the chief, the one focal point, and his eight agents round him in depth (council.tsx)
  const cy0 = g.cy + 30
  const council = () => big <= 0.01 ? null : (
    <g transform={`translate(0 ${(g.cy * (1 - big)).toFixed(1)}) scale(${big.toFixed(3)})`}>
      <Council cy={cy0} rx={204} ry={204 * (g.ry / g.rx) * 0.84} life={life} waveDeg={lightDeg(life, 0.5)}
        lightAt={(lag) => g.at(headAt(lag))} enter={b === undefined ? undefined : b - COUNCIL_B}
        sun={p.sun ? 1 : 0} sunAt={p.sun?.at} />
    </g>
  )

  // ---- the year marks
  const litN = p.years === 3 && k < 0.999 ? 2 : p.years
  const yfs = unit > 0 ? Math.max(minU * 0.92, MIN_PX / unit) : minU * 0.92

  return (
    <svg ref={ref} viewBox={`${-BOX} ${-BOX} ${2 * BOX} ${2 * BOX}`} width="100%" height="100%" role="img" aria-label="The loop"
      className="lr" style={{ overflow: 'visible' }}>
      {/* the ground under the ring, and its pool of dusk light */}
      {big > 0.01 && (
        <g opacity={big * (b === undefined ? 1 : smooth(b / 1400))}>
          <Glow x={g.cx} y={g.cy + 30} r={g.rx * 1.25} color={RC.violetDim} k={0.55} />
          <ellipse cx={g.cx} cy={g.cy + 18} rx={g.rx + 40} ry={g.ry + 30} fill={RC.night} opacity={0.28} />
        </g>
      )}
      {track(trackBack)}
      <g>{beads}</g>
      {back.map(station)}
      {council()}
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
        <g opacity={showHead}>
          <Glow x={head.x} y={head.y} r={lerp(170, 110, g.e)} color={onReturn ? RC.amber : RC.cream} k={0.85} />
          <circle cx={head.x} cy={head.y} r={lerp(34, 13, g.e)} fill={onReturn ? RC.amberHot : RC.cream} />
        </g>
      </g>
      {/* bloom on the moving lights: one blurred layer */}
      <Lights blur={lerp(10, 16, g.e)} strength={0.85}>
        {tail}
        <circle cx={head.x} cy={head.y} r={lerp(40, 22, g.e)} fill={onReturn ? RC.amberHot : RC.cream} opacity={showHead} />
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
      {cur && big > 0.01 && <Glow x={cur.x} y={cur.y - 60 * big} r={230} color={RC.amber} k={0.55 * big} />}
      {/* the stop names (ART's Label: at least 30 units, cream, amber for the current stop) */}
      {say1 > 0.01 && stations.map((s) => {
        const front = s.pt.d >= 0.5
        const top = [at === 0 ? 166 : 146, 112, 0, 0, 150][s.i]
        const y = front ? s.pt.y + 84 + fs * 0.8 : s.pt.y - top * s.sc - 10
        const x = front ? s.pt.x + Math.sign(s.pt.x) * 36 : s.pt.x
        const o = say1 * (b === undefined ? 1 : smooth((b - reachB(s.i) - 120) / 420))
        return <Label key={`n${s.i}`} x={x} y={y} text={stopName(s.i)} size={fs} anchor="middle" weight={600}
          tone={s.here > 0.5 ? 'amber' : 'cream'} o={o * (s.here > 0.5 ? 1 : 0.74)} />
      })}
      {/* the three year marks: 2026, 2027, 2036 */}
      {say1 > 0.01 && p.yearRow !== false && (
        <g opacity={say1 * (b === undefined ? 1 : smooth((b - YEARS_B) / 500))}>
          <path d={`M${YEARS_X[0]} ${YEARS_Y} H${YEARS_X[2]}`} stroke={RC.dim} strokeWidth={3} opacity={0.55} />
          {YEARS_X.map((x, i) => {
            const lit = i < litN
            const now = lit && i === litN - 1 && p.lightNow !== undefined
            const ty = YEARS_Y + yfs * 0.34
            const lx = i === 0 ? x - 26 : x + 26
            const an = i === 0 ? 'end' : 'start'
            return (
              <g key={i}>
                <circle cx={x} cy={YEARS_Y} r={11} fill={RC.metalDark} />
                <Label x={lx} y={ty} text={yearName(i)} size={yfs} anchor={an} weight={600} o={0.42} />
                {lit && (
                  <g className={now ? 'lr-lightnow' : undefined} style={now ? { animationDelay: `${p.lightNow}ms` } : undefined}>
                    <Glow x={x} y={YEARS_Y} r={110} color={RC.amber} k={0.9} />
                    <circle cx={x} cy={YEARS_Y} r={12} fill={RC.amberHot} />
                    <Label x={lx} y={ty} text={yearName(i)} size={yfs} anchor={an} />
                  </g>
                )}
              </g>
            )
          })}
        </g>
      )}
      <title>{`The loop: ${[0, 1, 2, 3, 4].map(stopName).join(', ')}, and back`}</title>
    </svg>
  )
}

export default Ring
