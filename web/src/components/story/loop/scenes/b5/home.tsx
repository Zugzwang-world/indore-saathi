// Beat 5 step 2's last move (S1 lists 4 to 7): what gets fixed becomes history, on screen. As each fix lands (the lamp lit,
// the bins emptied, the gate cleared) its own report card from 1.1 comes back, takes a "Fixed" stamp, and drops onto a
// stack labelled History. Then the stack's light runs to the thumbnail's History stop, lands with a beat, and goes on round
// the loop back to Report (ENGINE's ringStopOnStage). In the hold that way round stays lit.
import type { SummitReportId } from '../../data'
import { Label, Marble, Rail, REPORT_LIGHT, type MarbleKind } from '../../art'
import { Glow, lensAt, phase, type Shot } from '../../kit'
import type { View } from '../../engine/kit'
import { ringStopOnStage, type StopName } from '../../engine/stage'
import { DEPTH, onFrame } from '../b1/staging'

/** A fix: where it happened (world units on BCC's near ground), when its tick closes it and when its light goes home. */
export interface Fixed { id: SummitReportId; x: number; y: number; tick: number; go: number }

/** The loop's way from History round to Report (through Models and Forecast), as points on the stage (the ring's centre
 * from its five stops). */
export function lastArc(life: number) {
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

export const CARD_AT = { x: 1330, y: 262 }

/** List 10: the caption's claim drawn. BCC's history row is 5.1's marble rail, a marble an evening (its ten evenings like
 * this one, nine lit, one dark). Tonight is one evening, so the row gains one marble: each fix sends a small spark of its
 * report's light from the thing fixed into tonight's place, and that one marble lights a third at a time. Frame units. */
const ROW = { y: 318, r: 14, pitch: 36 }
const PAST: MarbleKind[] = ['amber', 'amber', 'amber', 'amber', 'amber', 'amber', 'amber', 'amber', 'amber', 'dark']
const DROP = 700

export function HomeSparks({ u, life, view, shots, fixed, words }: { u: number; life: number; view: View; shots: Shot[]; fixed: Fixed[]; words: string }) {
  void life
  const lens = lensAt(u, shots, view)
  const n = PAST.length + 1
  const w = n * ROW.pitch + ROW.r * 1.2
  const x0 = 800 - w / 2 + 40
  const slot = (i: number) => ({ x: x0 + ROW.r * 0.6 + ROW.pitch * (i + 0.5), y: ROW.y })
  const show = phase(u, Math.min(...fixed.map((f) => f.go)) - 200, 450, 'out')
  const landAt = (f: Fixed) => f.go + 250 + DROP
  const beads: (MarbleKind | null)[] = [...PAST, null]
  const tonight = slot(PAST.length)
  const lit = fixed.reduce((m, f) => m + phase(u, landAt(f), 300, 'out'), 0) / fixed.length
  return (
    <g>
      {/* a tick on each thing fixed, in its report's colour */}
      {fixed.map((f) => {
        const k = phase(u, f.go, 260, 'out')
        if (k <= 0) return null
        const P = onFrame(lens, DEPTH.near, f.x, f.y)
        const y = Math.max(150, P.y - 60)
        return (
          <g key={f.id} transform={`translate(${P.x.toFixed(1)} ${y.toFixed(1)})`} opacity={k}>
            <path d="M-12 1 L-3 10 L14 -9" fill="none" stroke={REPORT_LIGHT[f.id]} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )
      })}
      {show > 0 && (
        <g opacity={show}>
          <Rail x={x0} y={ROW.y} beads={beads} pitch={ROW.pitch} r={ROW.r} />
          <Marble x={tonight.x} y={tonight.y} r={ROW.r} kind="amber" k={lit} />
          <Label x={x0 - 18} y={ROW.y + 12} text="BCC" size={34} anchor="end" />
          <Label x={800} y={ROW.y - 52} text={words} size={40} anchor="middle" />
        </g>
      )}
      {/* each fix's marble leaves the thing fixed on an arc and drops into the row */}
      {fixed.map((f, j) => {
        const t0 = f.go + 250
        if (u < t0 || u >= landAt(f)) return null
        const P = onFrame(lens, DEPTH.near, f.x, f.y)
        const E = tonight
        void j
        const q = phase(u, t0, DROP, 'inOut')
        const m = 1 - q, cx = (P.x + E.x) / 2, cy = Math.min(P.y, E.y) - 110
        const pos = { x: m * m * P.x + 2 * m * q * cx + q * q * E.x, y: m * m * P.y + 2 * m * q * cy + q * q * E.y }
        return (
          <g key={f.id}>
            <Glow x={pos.x} y={pos.y} r={46} color={REPORT_LIGHT[f.id]} k={0.8} />
            <circle cx={pos.x} cy={pos.y} r={6} fill="#FFF6E4" />
          </g>
        )
      })}
    </g>
  )
}
