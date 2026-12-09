// Beat 5 step 2's last move (S1 lists 4 to 7): what gets fixed becomes history, on screen. As each fix lands (the lamp lit,
// the bins emptied, the gate cleared) its own report card from 1.1 comes back, takes a "Fixed" stamp, and drops onto a
// stack labelled History. Then the stack's light runs to the thumbnail's History stop, lands with a beat, and goes on round
// the loop back to Report (ENGINE's ringStopOnStage). In the hold that way round stays lit.
import type { SummitReportId } from '../../data'
import { Label, REPORT_LIGHT } from '../../art'
import { ReportCard } from '../../cast'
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
  const a0 = ang(st[2])
  let span = wrap(ang(st[0]) - a0)
  if (Math.sign(span) !== dir) span += 2 * Math.PI * dir
  const at = (f: number) => ({ x: c.x + r * Math.cos(a0 + span * f), y: c.y + r * Math.sin(a0 + span * f) })
  return { at, from: st[2], to: st[0], r, d: st[0].d }
}

/** History (S1 list 7, both critics): a stack in the picture. As each fix lands, its own report card from 1.1 comes back
 * (same paper, same words), takes a "Fixed" stamp, and drops onto the stack; then the stack's light runs to the ring's
 * History stop (frame units). */
export const CARD_AT = { x: 1330, y: 262 }
const BACK_IN = 160
const STAMP = 330
const STAY = 600
const DROP = 300
const EACH = BACK_IN + STAY + DROP

function Slip({ x, y, r, col, stamp }: { x: number; y: number; r: number; col: string; stamp: number }) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(2)})`}>
      <rect x={-75} y={-40} width={150} height={80} rx={9} fill="#F4E6CC" stroke="#9C8668" strokeWidth={3} />
      <path d="M-52 -14 H52 M-52 4 H40 M-52 22 H18" stroke="#9C8668" strokeWidth={5} strokeLinecap="round" opacity={0.6} />
      {stamp > 0 && <rect x={20} y={-4} width={44} height={30} rx={5} fill="none" stroke={col} strokeWidth={4} opacity={stamp} transform="rotate(-12 42 11)" />}
    </g>
  )
}

const OUT = 450

export function HomeSparks({ u, life, view, shots, fixed, words }: { u: number; life: number; view: View; shots: Shot[]; fixed: Fixed[]; words: string }) {
  const lens = lensAt(u, shots, view)
  const arc = lastArc(life)
  const landAt = (f: Fixed) => f.go + EACH
  const last = Math.max(...fixed.map(landAt))
  const leave = last + 150
  const atHist = leave + OUT
  const lit = phase(u, atHist + BEAT, ARC, 'inOut')
  let path = ''
  for (let i = 0; i <= 24; i++) { const p = arc.at((i / 24) * lit); path += `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}` }
  const loop = ((life % 2600) + 2600) % 2600 / 2600
  const run = arc.at(loop)
  const hold = phase(u, atHist + BEAT + ARC, 400, 'out')
  const stackO = phase(u, Math.min(...fixed.map((f) => f.go)) + BACK_IN, 300, 'out')
  const out = phase(u, leave, OUT, 'inOut')
  const beat = phase(u, atHist, BEAT, 'out')
  const round = phase(u, atHist + BEAT, ARC, 'inOut')
  const flash = phase(u, atHist + BEAT + ARC, FLASH, 'out')
  let pos = { x: CARD_AT.x, y: CARD_AT.y }
  if (out > 0) {
    const m = 1 - out, cx = (CARD_AT.x + arc.from.x) / 2, cy = Math.min(CARD_AT.y, arc.from.y) - 80
    pos = { x: m * m * CARD_AT.x + 2 * m * out * cx + out * out * arc.from.x, y: m * m * CARD_AT.y + 2 * m * out * cy + out * out * arc.from.y }
  }
  if (round > 0) pos = arc.at(round)
  const travelling = out > 0 && flash <= 0 && !(beat > 0 && round <= 0)
  const glow = Math.max(0, ...fixed.map((f) => { const k = phase(u, landAt(f), 400, 'out'); return k > 0 && k < 1 ? 1 - k : 0 }))
  return (
    <g>
      {/* the stack: what got fixed tonight, now history */}
      {stackO > 0 && (
        <g opacity={stackO}>
          <Glow x={CARD_AT.x} y={CARD_AT.y} r={170} color="#FFE9C2" k={0.3 + 0.5 * glow + 0.4 * (1 - out) * phase(u, leave - 300, 300, 'out')} />
          <Label x={CARD_AT.x} y={CARD_AT.y - 62} text={words} size={34} anchor="middle" />
          {fixed.map((f, i) => u >= landAt(f) && (
            <Slip key={f.id} x={CARD_AT.x - 4 * i} y={CARD_AT.y - 9 * i} r={[-4, 3, -2][i] ?? 0} col={REPORT_LIGHT[f.id]} stamp={1} />
          ))}
        </g>
      )}
      {lit > 0 && <path d={path} fill="none" stroke="#FFE9C2" strokeWidth={Math.max(3, arc.d * 0.03)} strokeLinecap="round" opacity={0.85} />}
      {hold > 0 && <><Glow x={run.x} y={run.y} r={arc.d * 0.22} color="#FFE9C2" k={0.9 * hold} /><circle cx={run.x} cy={run.y} r={Math.max(4, arc.d * 0.045)} fill="#FFF6E4" opacity={hold} /></>}
      {/* each fix's own report card comes back over the thing fixed, is stamped, and drops onto the stack */}
      {fixed.map((f, i) => {
        const t0 = f.go
        if (u < t0 || u >= landAt(f)) return null
        const s0 = onFrame(lens, DEPTH.near, f.x, f.y)
        const col = REPORT_LIGHT[f.id]
        const inK = phase(u, t0, BACK_IN, 'out')
        const stamp = phase(u, t0 + STAMP, 140, 'out')
        const thump = 1 + 0.06 * Math.sin(Math.PI * phase(u, t0 + STAMP, 200, 'out'))
        const drop = phase(u, t0 + BACK_IN + STAY, DROP, 'inOut')
        const A = { x: Math.max(260, Math.min(1340, s0.x)), y: Math.max(260, Math.min(560, s0.y - 190)) }
        const B = { x: CARD_AT.x - 4 * i, y: CARD_AT.y - 9 * i }
        const m = 1 - drop, cx = (A.x + B.x) / 2, cy = Math.min(A.y, B.y) - 90
        const x = m * m * A.x + 2 * m * drop * cx + drop * drop * B.x, y = m * m * A.y + 2 * m * drop * cy + drop * drop * B.y
        const sc = (0.3 + 0.75 * inK) * (1 - 0.66 * drop)
        return (
          <g key={f.id}>
            {drop < 0.5 ? (
              <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(sc * thump).toFixed(3)})`}>
                <Glow x={0} y={0} r={260} color={col} k={0.45 * inK} />
                <ReportCard id={f.id} x={0} y={0} s={1} o={inK} />
                {stamp > 0 && (
                  <g opacity={stamp} transform={`translate(120 50) rotate(-12) scale(${(1.4 - 0.4 * stamp).toFixed(3)})`}>
                    <rect x={-74} y={-30} width={148} height={60} rx={8} fill="#FFF6E4" fillOpacity={0.6} stroke={col} strokeWidth={6} />
                    <text x={0} y={14} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={800} fontSize={40} fill={col}>Fixed</text>
                  </g>
                )}
              </g>
            ) : (
              <Slip x={x} y={y} r={0} col={col} stamp={1} />
            )}
          </g>
        )
      })}
      {travelling && (
        <g>
          <Glow x={pos.x} y={pos.y} r={110} color="#FFE9C2" k={1} />
          <circle cx={pos.x} cy={pos.y} r={20} fill="#FFF6E4" />
        </g>
      )}
      {/* the beat at History: it lands, the stop flares, it is history now */}
      {beat > 0 && beat < 1 && round <= 0 && (
        <g>
          <Glow x={arc.from.x} y={arc.from.y} r={arc.d * 0.7} color="#FFE9C2" k={1 - 0.6 * beat} />
          <circle cx={arc.from.x} cy={arc.from.y} r={arc.d * (0.1 + 0.32 * beat)} fill="none" stroke="#FFF6E4" strokeWidth={3} opacity={1 - beat} />
        </g>
      )}
      {flash > 0 && flash < 1 && <Glow x={arc.to.x} y={arc.to.y} r={arc.d * 0.6} color="#FFE9C2" k={1 - flash} />}
    </g>
  )
}
