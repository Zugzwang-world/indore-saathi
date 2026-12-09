// Beat 5 step 2's last move (S1 lists 4 to 6): what gets fixed becomes history, on screen. Each fix's light lifts off the
// thing fixed (the relit lamp, the emptied bin, the cleared gate) and drops into one record in the picture, tonight's night
// card, as a mark. When the last has landed the card's light runs to the thumbnail's History stop, lands with a beat, and
// goes on round the loop back to Report (ENGINE's ringStopOnStage). In the hold that way round stays lit.
import type { SummitReportId } from '../../data'
import { REPORT_LIGHT } from '../../art'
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

/** Tonight's night card (frame units): the one record in the picture, a paper card that grows a mark per fix (beat 6 opens
 * on night cards). */
export const CARD_AT = { x: 1330, y: 214 }
function NightCard({ marks, o, glow }: { marks: { col: string; k: number }[]; o: number; glow: number }) {
  if (o <= 0) return null
  const W = 190, H = 120
  return (
    <g transform={`translate(${CARD_AT.x} ${CARD_AT.y})`} opacity={o}>
      <Glow x={0} y={0} r={170} color="#FFE9C2" k={0.35 + 0.5 * glow} />
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={10} fill="#F4E6CC" stroke="#9C8668" strokeWidth={3} />
      <path d={`M${-W / 2 + 18} ${-H / 2 + 26} H${W / 2 - 18}`} stroke="#9C8668" strokeWidth={4} strokeLinecap="round" opacity={0.6} />
      {marks.map((m, i) => m.k > 0 && (
        <g key={i} transform={`translate(${-50 + i * 50} 14) scale(${(0.6 + 0.4 * m.k).toFixed(3)})`}>
          <circle cx={0} cy={0} r={17} fill={m.col} opacity={m.k} />
          <circle cx={0} cy={0} r={7} fill="#FFF6E4" opacity={m.k} />
        </g>
      ))}
    </g>
  )
}

const TO_CARD = 520
const OUT = 450

/** Each fix's light lifts off the thing fixed and drops into tonight's night card (a mark each); when the last has landed,
 * the card's light runs to the ring's History stop, lands with a beat, and goes on round to Report (frame units). */
export function HomeSparks({ u, life, view, shots, fixed }: { u: number; life: number; view: View; shots: Shot[]; fixed: Fixed[] }) {
  const lens = lensAt(u, shots, view)
  const arc = lastArc(life)
  const landAt = (f: Fixed) => f.go + RISE + TO_CARD
  const last = Math.max(...fixed.map(landAt))
  const leave = last + 200
  const atHist = leave + OUT
  const lit = phase(u, atHist + BEAT, ARC, 'inOut')
  let path = ''
  for (let i = 0; i <= 24; i++) { const p = arc.at((i / 24) * lit); path += `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}` }
  const loop = ((life % 2600) + 2600) % 2600 / 2600
  const run = arc.at(loop)
  const hold = phase(u, atHist + BEAT + ARC, 400, 'out')
  const cardO = phase(u, Math.min(...fixed.map((f) => f.go)), 300, 'out')
  const marks = fixed.map((f) => ({ col: REPORT_LIGHT[f.id], k: phase(u, landAt(f), 260, 'out') }))
  const glow = Math.max(0, ...fixed.map((f) => { const k = phase(u, landAt(f), 400, 'out'); return k > 0 && k < 1 ? 1 - k : 0 }))
  // the card's light: out of the card to History, a beat, then round to Report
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
  return (
    <g>
      <NightCard marks={marks} o={cardO} glow={glow} />
      {lit > 0 && <path d={path} fill="none" stroke="#FFE9C2" strokeWidth={Math.max(3, arc.d * 0.03)} strokeLinecap="round" opacity={0.85} />}
      {hold > 0 && <><Glow x={run.x} y={run.y} r={arc.d * 0.22} color="#FFE9C2" k={0.9 * hold} /><circle cx={run.x} cy={run.y} r={Math.max(4, arc.d * 0.045)} fill="#FFF6E4" opacity={hold} /></>}
      {fixed.map((f) => {
        const s0 = onFrame(lens, DEPTH.near, f.x, f.y)
        const col = REPORT_LIGHT[f.id]
        const rise = phase(u, f.go, RISE, 'out')
        const fly = phase(u, f.go + RISE, TO_CARD, 'inOut')
        if (rise <= 0 || fly >= 1) return null
        // it lifts off the thing fixed, then drops on an arc into the card
        const top = { x: s0.x, y: s0.y - 90 * rise }
        const m = 1 - fly, cx = (top.x + CARD_AT.x) / 2, cy = Math.min(top.y, CARD_AT.y) - 120
        const pos = { x: m * m * top.x + 2 * m * fly * cx + fly * fly * CARD_AT.x, y: m * m * top.y + 2 * m * fly * cy + fly * fly * CARD_AT.y }
        const size = 1 - 0.5 * fly
        return (
          <g key={f.id}>
            <Glow x={pos.x} y={pos.y} r={90 * size + 20} color={col} k={0.9} />
            <circle cx={pos.x} cy={pos.y} r={18 * size + 4} fill="#FFF6E4" />
            <circle cx={pos.x} cy={pos.y} r={10 * size + 3} fill={col} opacity={0.6} />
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
