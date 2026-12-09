// Beat 5 step 2's last move (S1 lists 4 to 7): what gets fixed becomes history, on screen. As each fix lands (the lamp lit,
// the bins emptied, the gate cleared) its own report card from 1.1 comes back, takes a "Fixed" stamp, and drops onto a
// stack labelled History. Then the stack's light runs to the thumbnail's History stop, lands with a beat, and goes on round
// the loop back to Report (ENGINE's ringStopOnStage). In the hold that way round stays lit.
import type { SummitReportId } from '../../data'
import { LAMP, Label, Marble, Rail, REPORT_LIGHT, type MarbleKind } from '../../art'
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

/** List 10 and the final read: the caption's claim drawn. BCC's history row is 5.1's marble rail, a marble an evening
 * (its ten evenings like this one, nine lit, one dark). Tonight is one evening, so the row gains one marble: when the lamp
 * comes on, the rail's own marble leaves the lamp on a clear eased arc, lands at the row's end with a small squash and
 * settle, then lights. The fixes keep their ticks; the marble is the one thing the eye follows. Frame units. */
const ROW = { y: 318, r: 14, pitch: 36 }
const PAST: MarbleKind[] = ['amber', 'amber', 'amber', 'amber', 'amber', 'amber', 'amber', 'amber', 'amber', 'dark']
/** The marble's flight from the lamp (ms after the lamp's fix goes), its landing squash and settle, and its lighting. */
const LEAVE = 150
const FLY = 1000
/** The lamp is above the close shot's frame when it comes on, so the marble leaves it as the pull back shows it lit. */
const SEEN_AT = 5600
const SETTLE = 260
const LIGHT = 420

export function HomeSparks({ u, life, view, shots, fixed, words }: { u: number; life: number; view: View; shots: Shot[]; fixed: Fixed[]; words: string }) {
  void life
  const lens = lensAt(u, shots, view)
  const n = PAST.length + 1
  const w = n * ROW.pitch + ROW.r * 1.2
  const x0 = 800 - w / 2 + 40
  const slot = (i: number) => ({ x: x0 + ROW.r * 0.6 + ROW.pitch * (i + 0.5), y: ROW.y })
  const show = phase(u, Math.min(...fixed.map((f) => f.go)) - 200, 450, 'out')
  const beads: (MarbleKind | null)[] = [...PAST, null]
  const E = slot(PAST.length)
  // the lamp's fix: the marble leaves from it as it comes on
  const lamp = fixed.find((f) => f.id === 'dark') ?? fixed[0]
  const t0 = Math.max(lamp.go + LEAVE, SEEN_AT), land = t0 + FLY
  const q = phase(u, t0, FLY, 'inOut')
  const P = onFrame(lens, DEPTH.near, lamp.x, lamp.y)
  const m = 1 - q, cx = (P.x + E.x) / 2, cy = Math.min(P.y, E.y) - 60
  const pos = { x: m * m * P.x + 2 * m * q * cx + q * q * E.x, y: m * m * P.y + 2 * m * q * cy + q * q * E.y }
  const sq = u >= land ? Math.sin(Math.PI * Math.min(1, (u - land) / SETTLE)) * (1 - phase(u, land, SETTLE, 'out')) : 0
  const lit = phase(u, land + SETTLE * 0.6, LIGHT, 'inOut')
  const flying = u >= t0 && u < land
  return (
    <g>
      {/* a tick on each thing fixed, in its report's colour */}
      {fixed.map((f) => {
        const k = phase(u, f.go, 260, 'out')
        if (k <= 0) return null
        const F = onFrame(lens, DEPTH.near, f.x, f.y)
        const y = Math.max(150, F.y - 60)
        return (
          <g key={f.id} transform={`translate(${F.x.toFixed(1)} ${y.toFixed(1)})`} opacity={k}>
            <path d="M-12 1 L-3 10 L14 -9" fill="none" stroke={REPORT_LIGHT[f.id]} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )
      })}
      {show > 0 && (
        <g opacity={show}>
          <Rail x={x0} y={ROW.y} beads={beads} pitch={ROW.pitch} r={ROW.r} />
          {u >= land && (
            <g transform={`translate(${E.x} ${E.y + ROW.r * 0.2 * sq}) scale(${1 + 0.18 * sq} ${1 - 0.2 * sq})`}>
              {lit > 0 && <Glow x={0} y={0} r={90} color={LAMP.warm} k={lit * (1 - 0.45 * phase(u, land + SETTLE + LIGHT, 600, 'inOut'))} />}
              <Marble x={0} y={0} r={ROW.r} kind="amber" k={0.6 + 0.4 * lit} />
            </g>
          )}
          <Label x={x0 - 18} y={ROW.y + 12} text="BCC" size={34} anchor="end" />
          <Label x={800} y={ROW.y - 52} text={words} size={40} anchor="middle" />
        </g>
      )}
      {/* the one marble: out of the lamp as it comes on, on a clear arc to tonight's place */}
      {flying && (
        <g>
          <Glow x={pos.x} y={pos.y} r={90} color={LAMP.warm} k={1} />
          <Marble x={pos.x} y={pos.y} r={ROW.r} kind="amber" k={0.85 - 0.25 * q} />
        </g>
      )}
    </g>
  )
}
