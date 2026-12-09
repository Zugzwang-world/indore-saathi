// Beat 5 step 2's last move (S1 lists 4 to 7): what gets fixed becomes history, on screen. As each fix lands (the lamp lit,
// the bins emptied, the gate cleared) its own report card from 1.1 comes back, takes a "Fixed" stamp, and drops onto a
// stack labelled History. Then the stack's light runs to the thumbnail's History stop, lands with a beat, and goes on round
// the loop back to Report (ENGINE's ringStopOnStage). In the hold that way round stays lit.
import type { SummitReportId } from '../../data'
import { Label, REPORT_LIGHT } from '../../art'
import { Glow, lensAt, phase, type Shot } from '../../kit'
import type { View } from '../../engine/kit'
import { ringStopOnStage, type StopName } from '../../engine/stage'
import { DEPTH, onFrame } from '../b1/staging'

/** A fix: where it happened (world units on BCC's near ground), when its tick closes it and when its light goes home. */
export interface Fixed { id: SummitReportId; x: number; y: number; tick: number; go: number }
const RISE = 200
const BEAT = 260
const ARC = 500
const FLASH = 350

/** The loop's way from History round to Report (through Models and Forecast), as points on the stage (the ring's centre
 * from its five stops). */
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

/** History (S1 list 8, brief 5.2.3 and 5.2.4): each fix closes with a tick on the thing fixed; then three lights rise out
 * of BCC, one from each fix, and run the loop's last arc (Forecast round to Report) while the thumbnail answers. The hold:
 * BCC lit and calm, three ticks, the words. Frame units. */
export const CARD_AT = { x: 1330, y: 262 }
const UP = 700
const RUN = 650

export function HomeSparks({ u, life, view, shots, fixed, words }: { u: number; life: number; view: View; shots: Shot[]; fixed: Fixed[]; words: string }) {
  const lens = lensAt(u, shots, view)
  const arc = lastArc(life)
  const L0 = Math.max(...fixed.map((f) => f.go)) + 350
  const arrive = L0 + 300 + UP + RUN
  const flash = phase(u, arrive, FLASH, 'out')
  const hold = phase(u, arrive, 500, 'out')
  const loop = ((life % 2600) + 2600) % 2600 / 2600
  const run = arc.at(loop)
  let path = ''
  const lit = phase(u, L0 + 300 + UP, RUN, 'inOut')
  for (let i = 0; i <= 24; i++) { const p = arc.at((i / 24) * lit); path += `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}` }
  return (
    <g>
      {/* a tick on each thing fixed, in its report's colour */}
      {fixed.map((f) => {
        const k = phase(u, f.go, 260, 'out')
        if (k <= 0) return null
        const P = onFrame(lens, DEPTH.near, f.x, f.y)
        const y = Math.max(150, P.y - 60)
        return (
          <g key={f.id} transform={`translate(${P.x.toFixed(1)} ${y.toFixed(1)}) scale(${(0.6 + 0.4 * k).toFixed(3)})`} opacity={k}>
            <Glow x={0} y={0} r={70} color={REPORT_LIGHT[f.id]} k={0.5} />
            <circle r={26} fill={REPORT_LIGHT[f.id]} stroke="#FFF6E4" strokeWidth={3} />
            <path d="M-11 1 L-3 9 L12 -8" fill="none" stroke="#FFF6E4" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )
      })}
      {/* three lights rise out of BCC and run the loop's last arc back to Report */}
      {fixed.map((f, i) => {
        const t0 = L0 + 150 * i
        if (u < t0 || u > arrive) return null
        const P = onFrame(lens, DEPTH.near, f.x, f.y)
        const q = phase(u, t0, UP + 300 - 150 * i, 'inOut')
        const m = 1 - q, cx = (P.x + arc.from.x) / 2, cy = Math.min(P.y, arc.from.y) - 120
        let pos = { x: m * m * P.x + 2 * m * q * cx + q * q * arc.from.x, y: m * m * P.y + 2 * m * q * cy + q * q * arc.from.y }
        const r = phase(u, L0 + 300 + UP, RUN, 'inOut')
        if (r > 0) pos = arc.at(Math.max(0, r - 0.06 * i))
        return (
          <g key={f.id}>
            <Glow x={pos.x} y={pos.y} r={60} color={REPORT_LIGHT[f.id]} k={0.9} />
            <circle cx={pos.x} cy={pos.y} r={11} fill="#FFF6E4" />
          </g>
        )
      })}
      {lit > 0 && <path d={path} fill="none" stroke="#FFE9C2" strokeWidth={Math.max(3, arc.d * 0.03)} strokeLinecap="round" opacity={0.85} />}
      {flash > 0 && flash < 1 && <Glow x={arc.to.x} y={arc.to.y} r={arc.d * 0.6} color="#FFE9C2" k={1 - flash} />}
      {hold > 0 && <><Glow x={run.x} y={run.y} r={arc.d * 0.22} color="#FFE9C2" k={0.9 * hold} /><circle cx={run.x} cy={run.y} r={Math.max(4, arc.d * 0.045)} fill="#FFF6E4" opacity={hold} /></>}
      <Label x={800} y={276} text={words} size={38} anchor="middle" o={phase(u, arrive - 200, 450, 'out')} />
    </g>
  )
}
