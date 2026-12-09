// Beat 5 step 2's last move (S1 list 4, the brief exactly): what gets fixed becomes history, on screen. Each of the three
// fixes closes with a tick where it happened (the relit lamp, the bin emptied into the cart, Gate 2 open). Then its light
// rises out of BCC, large, travels on an arc to the thumbnail's Forecast stop and along the loop's last arc back to Report
// (ENGINE's ringStopOnStage), where the thumbnail answers with a flash. In the hold the ticks stay lit and the last arc
// stays lit, a light going round it on the loop's own clock (life), so the end frame shows the light travelling home.
import type { SummitReportId } from '../../data'
import { REPORT_LIGHT } from '../../art'
import { Glow, lensAt, phase, type Shot } from '../../kit'
import type { View } from '../../engine/kit'
import { ringStopOnStage, type StopName } from '../../engine/stage'
import { DEPTH, onFrame } from '../b1/staging'

/** A fix: where it happened (world units on BCC's near ground), when its tick closes it and when its light goes home. */
export interface Fixed { id: SummitReportId; x: number; y: number; tick: number; go: number }
const RISE = 300
const FLY = 700
const ARC = 450
const FLASH = 500

/** The loop's last arc, Forecast round to Report, as points on the stage (the ring's centre from its five stops). */
function lastArc(life: number) {
  const names: StopName[] = ['Report', 'Signals', 'History', 'Models', 'Forecast']
  const st = names.map((n) => ringStopOnStage(n, life))
  const c = { x: st.reduce((m, p) => m + p.x, 0) / 5, y: st.reduce((m, p) => m + p.y, 0) / 5 }
  const ang = (p: { x: number; y: number }) => Math.atan2(p.y - c.y, p.x - c.x)
  const r = st.reduce((m, p) => m + Math.hypot(p.x - c.x, p.y - c.y), 0) / 5
  // the way round the loop: the same turn as Models to Forecast
  const wrap = (d: number) => Math.atan2(Math.sin(d), Math.cos(d))
  const dir = Math.sign(wrap(ang(st[4]) - ang(st[3]))) || 1
  const a0 = ang(st[4])
  let span = wrap(ang(st[0]) - a0)
  if (Math.sign(span) !== dir) span += 2 * Math.PI * dir
  const at = (f: number) => ({ x: c.x + r * Math.cos(a0 + span * f), y: c.y + r * Math.sin(a0 + span * f) })
  return { at, from: st[4], to: st[0], r, d: st[0].d }
}

/** A tick drawn on, in the fix's report colour on a dark halo (frame units, s 1 about 44 wide). */
function Tick({ x, y, s, p, color }: { x: number; y: number; s: number; p: number; color: string }) {
  if (p <= 0) return null
  const d = 'M-16 0 L-5 12 L18 -14'
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`}>
      <Glow x={0} y={0} r={46} color={color} k={0.55 * p} />
      <path d={d} fill="none" stroke="#0B0818" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" opacity={0.55 * p}
        strokeDasharray="60" strokeDashoffset={60 * (1 - p)} />
      <path d={d} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray="60" strokeDashoffset={60 * (1 - p)} />
    </g>
  )
}

/** The ticks and the lights going home (frame units, drawn over the street). */
export function HomeSparks({ u, life, view, shots, fixed }: { u: number; life: number; view: View; shots: Shot[]; fixed: Fixed[] }) {
  const lens = lensAt(u, shots, view)
  const arc = lastArc(life)
  const first = Math.min(...fixed.map((f) => f.go))
  const lit = phase(u, first + RISE + FLY, ARC, 'inOut')
  // the last arc as a lit path (once the first light has run it), and a light going round it in the hold
  let path = ''
  for (let i = 0; i <= 24; i++) { const p = arc.at((i / 24) * lit); path += `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}` }
  const loop = ((life % 2600) + 2600) % 2600 / 2600
  const run = arc.at(loop)
  const done = Math.max(...fixed.map((f) => f.go)) + RISE + FLY + ARC
  const hold = phase(u, done, 400, 'out')
  return (
    <g>
      {lit > 0 && <path d={path} fill="none" stroke="#FFE9C2" strokeWidth={Math.max(3, arc.d * 0.03)} strokeLinecap="round" opacity={0.85} />}
      {hold > 0 && <><Glow x={run.x} y={run.y} r={arc.d * 0.22} color="#FFE9C2" k={0.9 * hold} /><circle cx={run.x} cy={run.y} r={Math.max(4, arc.d * 0.045)} fill="#FFF6E4" opacity={hold} /></>}
      {fixed.map((f) => {
        const s0 = onFrame(lens, DEPTH.near, f.x, f.y)
        const col = REPORT_LIGHT[f.id]
        const tick = phase(u, f.tick, 380, 'out')
        const rise = phase(u, f.go, RISE, 'out')
        const fly = phase(u, f.go + RISE, FLY, 'inOut')
        const round = phase(u, f.go + RISE + FLY, ARC, 'inOut')
        const flash = phase(u, f.go + RISE + FLY + ARC, FLASH, 'out')
        const top = { x: s0.x, y: s0.y - 150 }
        let pos = { x: s0.x, y: s0.y - 150 * rise }
        if (fly > 0) {
          const m = 1 - fly, cx = (top.x + arc.from.x) / 2 + 160, cy = Math.min(top.y, arc.from.y) - 60
          pos = { x: m * m * top.x + 2 * m * fly * cx + fly * fly * arc.from.x, y: m * m * top.y + 2 * m * fly * cy + fly * fly * arc.from.y }
        }
        if (round > 0) pos = arc.at(round)
        const flying = rise > 0 && flash <= 0
        const size = 1 - 0.55 * fly
        return (
          <g key={f.id}>
            <Tick x={s0.x} y={s0.y} s={1.15} p={tick} color={col} />
            {flying && (
              <g>
                <Glow x={pos.x} y={pos.y} r={150 * size + 30} color={col} k={1} />
                <Glow x={pos.x} y={pos.y} r={60 * size + 14} color="#FFF6E4" k={0.9} />
                <circle cx={pos.x} cy={pos.y} r={24 * size + 5} fill="#FFF6E4" />
                <circle cx={pos.x} cy={pos.y} r={14 * size + 3} fill={col} opacity={0.55} />
              </g>
            )}
            {/* the thumbnail answers at Report */}
            {flash > 0 && flash < 1 && (
              <g>
                <Glow x={arc.to.x} y={arc.to.y} r={arc.d * 0.6} color={col} k={1 - flash} />
                <circle cx={arc.to.x} cy={arc.to.y} r={arc.d * (0.08 + 0.3 * flash)} fill="none" stroke="#FFF6E4" strokeWidth={3} opacity={1 - flash} />
              </g>
            )}
          </g>
        )
      })}
    </g>
  )
}
