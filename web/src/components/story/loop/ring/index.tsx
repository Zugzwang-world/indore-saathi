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
import type { AgentId } from '../../../../../shared/types'
import { Agent, CHIEF_COLOR, Chief } from '../cast'
import { say, words } from '../figs'
import { Glow, Lights } from '../kit'
import { BOX, band, clamp01, lerp, lightDeg, near, ringGeom, stopDeg, STOPS_N, YEARS_X, YEARS_Y } from './geom'
import { RC } from './palette'
import { STATIONS } from './stations'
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
}

const AGENTS: AgentId[] = ['sanitation', 'women_safety', 'traffic', 'emergency', 'roads', 'water', 'streetlights', 'event_ops']
const FONT = "Nunito, 'Noto Sans Devanagari', system-ui, sans-serif"
const MIN_PX = 18.5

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

export function Ring(p: RingProps): ReactElement {
  const [ref, unit] = useUnit()
  const k = clamp01(p.k)
  const g = ringGeom(k)
  const big = band(k, 0.28, 0.85)
  const say1 = band(k, 0.72, 1)
  const small = 1 - band(k, 0.15, 0.6)
  const life = p.life
  const light = lightDeg(life, p.state === 'playing' ? 1.5 : 1)
  const at = p.at
  const fs = unit > 0 ? Math.max(38, MIN_PX / unit) : 38

  // ---- the track: back half, then (after the council) the front half. The return arc is beads, not road.
  const RET_A = stopDeg(4), RET_B = stopDeg(5) // Forecast (198) to Report (270)
  const trackBack: [number, number][] = [[180, RET_A], [RET_B, 360]]
  const trackFront: [number, number][] = [[0, 180]]
  const track = (r: [number, number][]) => (
    <g>
      {r.map(([a, b], i) => <path key={`b${i}`} d={g.arc(a, b)} fill="none" stroke={RC.track} strokeWidth={g.w + 10 * big} strokeLinecap="round" />)}
      {r.map(([a, b], i) => <path key={`e${i}`} d={g.arc(a, b)} fill="none" stroke={RC.trackEdge} strokeWidth={g.w * 0.55} strokeLinecap="round" opacity={0.9} />)}
      {/* the rim: the track's inner edge catches the chief's light */}
      {big > 0.01 && r.map(([a, b], i) => <path key={`r${i}`} d={g.arc(a, b, (g.w + 10 * big) * 0.42)} fill="none" stroke={RC.rim} strokeWidth={2.5} strokeLinecap="round" opacity={0.4 * big} />)}
      {r.map(([a, b], i) => <path key={`l${i}`} d={g.arc(a, b)} fill="none" stroke={RC.trackLine} strokeWidth={lerp(5, 2.5, g.e)} strokeLinecap="round" opacity={0.45} />)}
    </g>
  )
  // the return: amber beads flowing home, Forecast to Report
  const beadN = 13
  const flow = (life / 1400) % 1
  const beads = Array.from({ length: beadN }, (_, i) => {
    const u = (i + flow) / beadN
    const deg = RET_A + (RET_B - RET_A) * u
    const pt = g.at(deg)
    const fade = Math.sin(Math.PI * u)
    return <circle key={i} cx={pt.x} cy={pt.y} r={lerp(13, 8, g.e) * (0.7 + 0.3 * fade)} fill={RC.amber} opacity={0.25 + 0.6 * fade} />
  })

  // ---- the travelling light: a head and a tail of fading beads, amber on the return arc
  const onReturn = light >= RET_A - 360 && light <= RET_B - 360 ? 1 : light >= RET_A && light <= RET_B ? 1 : 0
  const head = g.at(light)
  const tail = Array.from({ length: 16 }, (_, j) => {
    const pt = g.at(light - (j + 1) * 3.2)
    const f = 1 - (j + 1) / 17
    return <circle key={j} cx={pt.x} cy={pt.y} r={lerp(30, 11, g.e) * f} fill={onReturn ? RC.amber : RC.cream} opacity={0.6 * f * f} />
  })

  // ---- the current stop (fractional at slides between stops)
  const cur = at >= 1 && at <= 5 ? g.at(stopDeg(at - 1)) : null

  // ---- stations in depth order
  const stations = Array.from({ length: STOPS_N }, (_, i) => {
    const pt = g.at(stopDeg(i))
    const sc = lerp(0.95, 1.1, pt.d) * big
    const lit = stopLight(i, at, light)
    return { i, pt, sc: sc * (1 + bump(light - stopDeg(i))), lit }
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
      <g key={s.i} className={`lr-st${click ? ' lr-click' : ''}`} transform={`translate(${s.pt.x.toFixed(1)} ${s.pt.y.toFixed(1)}) scale(${s.sc.toFixed(3)})`}
        onClick={click ? go : undefined} onKeyDown={click ? key : undefined} role={click ? 'button' : undefined} tabIndex={click ? 0 : undefined}
        aria-label={click ? stopName(s.i) : undefined}>
        <Glow x={0} y={-70} r={170} color={s.i === 3 ? RC.violet : RC.amber} k={0.18 + 0.5 * s.lit} />
        <Pic l={life} lit={s.lit} wait={s.i === 0 && at === 0 ? big : 0} />
        {click && <ellipse className="lr-hit" cx={0} cy={-70} rx={92} ry={100} fill="transparent" />}
      </g>
    )
  }

  // ---- the council: the chief, and the eight agents round him in their own colours
  const cy0 = g.cy + 22
  const crx = 168, cry = 168 * (g.ry / g.rx) * 0.95
  const agents = AGENTS.map((id, i) => {
    const deg = 22.5 + 45 * i + 90
    const a = (deg * Math.PI) / 180
    const x = crx * Math.cos(a), y = cy0 - 10 + cry * Math.sin(a)
    const d = (Math.sin(a) + 1) / 2
    // a wave of light goes round the council, slowly: each agent brightens as it passes
    const wave = near(lightDeg(life, 0.5), deg - 90, 40)
    return { id, x, y, d, lit: 0.62 + 0.38 * wave, look: -Math.cos(a) * 0.8 }
  })
  const breathe = Math.sin((life / 3600) * Math.PI * 2)
  const council = () => big <= 0.01 ? null : (
    <g transform={`translate(0 ${(g.cy * (1 - big)).toFixed(1)}) scale(${big.toFixed(3)})`}>
      <ellipse cx={0} cy={cy0 - 6} rx={crx + 60} ry={(cry + 34)} fill={RC.floor} opacity={0.55} />
      <Glow x={0} y={cy0 - 60} r={300} color={CHIEF_COLOR} k={0.3 + 0.05 * breathe} />
      {agents.filter((a) => a.d < 0.5).map((a) => <Agent key={a.id} id={a.id} x={a.x} y={a.y} s={0.46 + 0.08 * a.d} lit={a.lit} pose={{ look: a.look }} />)}
      <Chief x={0} y={cy0 + 4} s={0.56} pose={{ glow: 0.75 + 0.2 * breathe, armF: 16 + 3 * breathe, armB: 16 + 3 * breathe }} />
      {agents.filter((a) => a.d >= 0.5).map((a) => <Agent key={a.id} id={a.id} x={a.x} y={a.y} s={0.46 + 0.08 * a.d} lit={a.lit} pose={{ look: a.look }} />)}
    </g>
  )

  // ---- the year marks
  const litN = p.years === 3 && k < 0.999 ? 2 : p.years
  const yfs = unit > 0 ? Math.max(38, MIN_PX / unit) : 38

  return (
    <svg ref={ref} viewBox={`${-BOX} ${-BOX} ${2 * BOX} ${2 * BOX}`} width="100%" height="100%" role="img" aria-label="The loop"
      className="lr" style={{ overflow: 'visible' }}>
      {/* the ground under the ring, and its pool of dusk light */}
      {big > 0.01 && (
        <g opacity={big}>
          <Glow x={g.cx} y={g.cy + 30} r={g.rx * 1.25} color={RC.violetDim} k={0.55} />
          <ellipse cx={g.cx} cy={g.cy + 18} rx={g.rx + 40} ry={g.ry + 30} fill={RC.night} opacity={0.35} />
        </g>
      )}
      {track(trackBack)}
      <g>{beads}</g>
      {back.map(station)}
      {council()}
      {/* the thumbnail's hub: the chief's light, small */}
      {small > 0.01 && <circle cx={g.cx} cy={g.cy} r={70} fill={CHIEF_COLOR} opacity={0.5 * small} />}
      {track(trackFront)}
      {/* the travelling light */}
      <g>
        {tail}
        <Glow x={head.x} y={head.y} r={lerp(170, 110, g.e)} color={onReturn ? RC.amber : RC.cream} k={0.85} />
        <circle cx={head.x} cy={head.y} r={lerp(34, 13, g.e)} fill={onReturn ? RC.amberHot : RC.cream} />
      </g>
      {/* bloom on the moving lights: one blurred layer */}
      <Lights blur={lerp(10, 16, g.e)} strength={0.85}>
        {tail}
        <circle cx={head.x} cy={head.y} r={lerp(40, 22, g.e)} fill={onReturn ? RC.amberHot : RC.cream} />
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
      {/* the stop names */}
      {say1 > 0.01 && (
        <g opacity={say1} fontFamily={FONT} fontWeight={800} fontSize={fs} textAnchor="middle" fill={RC.cream}
          style={{ paintOrder: 'stroke' }} stroke={RC.night} strokeWidth={fs * 0.16} strokeLinejoin="round">
          {stations.map((s) => {
            const top = s.i === 0
            const y = top ? s.pt.y - (at === 0 ? 186 : 150) * s.sc - 16 : s.pt.y + 22 + fs * 0.8
            const lit = at >= 1 && at <= 5 ? clamp01(1 - Math.abs(at - (s.i + 1))) : 0
            return <text key={s.i} x={s.pt.x} y={y} fill={lit > 0.5 ? RC.amberHot : RC.cream}>{stopName(s.i)}</text>
          })}
        </g>
      )}
      {/* the three year marks: 2026, 2027, 2036 */}
      {say1 > 0.01 && (
        <g opacity={say1} fontFamily={FONT} fontWeight={800} fontSize={yfs} textAnchor="middle">
          {YEARS_X.map((x, i) => {
            const lit = i < litN
            const now = lit && i === litN - 1 && p.lightNow !== undefined
            return (
              <g key={i}>
                <circle cx={x} cy={YEARS_Y} r={15} fill={RC.metalDark} />
                <text x={x} y={YEARS_Y + 30 + yfs * 0.82} fill={RC.dim}>{yearName(i)}</text>
                {lit && (
                  <g className={now ? 'lr-lightnow' : undefined} style={now ? { animationDelay: `${p.lightNow}ms` } : undefined}>
                    <Glow x={x} y={YEARS_Y} r={140} color={RC.amber} k={0.9} />
                    <circle cx={x} cy={YEARS_Y} r={15} fill={RC.amberHot} />
                    <text x={x} y={YEARS_Y + 30 + yfs * 0.82} fill={RC.cream}>{yearName(i)}</text>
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
