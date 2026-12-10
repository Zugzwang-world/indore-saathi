// Beat 5 step 2's last move (S1 lists 4 to 7): what gets fixed becomes history, on screen. As each fix lands (the lamp lit,
// the bins emptied, the gate cleared) its own report card from 1.1 comes back, takes a "Fixed" stamp, and drops onto a
// stack labelled History. Then the stack's light runs to the thumbnail's History stop, lands with a beat, and goes on round
// the loop back to Report (ENGINE's ringStopOnStage). In the hold that way round stays lit.
import type { SummitReportId } from '../../data'
import { LAMP, Label, REPORT_LIGHT, alpha } from '../../art'
import { C } from '../../engine/kit'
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

/** B15 (R63, C54): the caption's claim drawn plainly. BCC's ten evenings like this one are 5.1's flat bar (the kit's
 * TenBar's parts: rectangles, not spheres), `past` of them filled. Tonight is one evening more, so the row gains one part:
 * as the bins are emptied (our report's fix, the thread from beat 1), a part in its colour leaves the bins on a clear eased
 * arc, lands at the row's end and fills. The fixes keep their ticks. Frame units. */
const ROW = { y: 318, h: 26, pw: 30, gap: 6 }
/** The part's flight from the bins (ms after their fix goes), its landing and its filling. */
const LEAVE = 150
const FLY = 1000
/** The bins are in the close shot's frame only as the pull back reaches the hold, so the part leaves them then. */
const SEEN_AT = 5600
const FILLS = 420

export function HomeSparks({ u, life, view, shots, fixed, words, past }: { u: number; life: number; view: View; shots: Shot[]; fixed: Fixed[]; words: string; past: number }) {
  void life
  const lens = lensAt(u, shots, view)
  const n = 11
  const w = n * ROW.pw + (n - 1) * ROW.gap
  const x0 = 800 - w / 2 + 40
  const slot = (i: number) => ({ x: x0 + i * (ROW.pw + ROW.gap), y: ROW.y - ROW.h / 2 })
  const show = phase(u, Math.min(...fixed.map((f) => f.go)) - 200, 450, 'out')
  const E = slot(n - 1)
  // the bins' fix: our report's part leaves from them
  const bins = fixed.find((f) => f.id === 'garbage') ?? fixed[0]
  const t0 = Math.max(bins.go + LEAVE, SEEN_AT), land = t0 + FLY
  const q = phase(u, t0, FLY, 'inOut')
  const P = onFrame(lens, DEPTH.near, bins.x, bins.y)
  const Ec = { x: E.x + ROW.pw / 2, y: ROW.y }
  const m = 1 - q, cx = (P.x + Ec.x) / 2, cy = Math.min(P.y, Ec.y) - 60
  const pos = { x: m * m * P.x + 2 * m * q * cx + q * q * Ec.x, y: m * m * P.y + 2 * m * q * cy + q * q * Ec.y }
  const lit = phase(u, land, FILLS, 'inOut')
  const flying = u >= t0 && u < land
  const col = REPORT_LIGHT.garbage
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
          {/* a dark ground under the row, so its parts read against the hall's lit glass */}
          <rect x={x0 - 104} y={ROW.y - ROW.h / 2 - 12} width={w + 120} height={ROW.h + 24} rx={8} fill="#0D111C" opacity={0.72} />
          {Array.from({ length: n - 1 }, (_, i) => {
            const on = i < past, p = slot(i)
            return <rect key={i} x={p.x} y={p.y} width={ROW.pw} height={ROW.h} rx={2} fill={on ? C.accent : 'none'} stroke={on ? C.accent : alpha(C.fg, 0.3)} strokeWidth={1.5} />
          })}
          {/* tonight's place at the row's end: empty until our report's part lands in it */}
          <rect x={E.x} y={E.y} width={ROW.pw} height={ROW.h} rx={2} fill={u >= land ? col : 'none'} fillOpacity={u >= land ? 0.5 + 0.5 * lit : 0}
            stroke={u >= land ? col : alpha(C.fg, 0.45)} strokeWidth={u >= land ? 1.5 : 2} strokeDasharray={u >= land ? undefined : '5 4'} />
          {u >= land && <Glow x={E.x + ROW.pw / 2} y={ROW.y} r={70} color={LAMP.warm} k={lit * (1 - 0.45 * phase(u, land + FILLS, 600, 'inOut'))} />}
          <Label x={x0 - 18} y={ROW.y + 12} text="BCC" size={34} anchor="end" />
          <Label x={800} y={ROW.y - 52} text={words} size={40} anchor="middle" />
        </g>
      )}
      {/* our report's part: out of the bins as they are emptied, on a clear arc to tonight's place */}
      {flying && (
        <g>
          <Glow x={pos.x} y={pos.y} r={70} color={LAMP.warm} k={0.9} />
          <rect x={pos.x - ROW.pw / 2} y={pos.y - ROW.h / 2} width={ROW.pw} height={ROW.h} rx={2} fill={col} />
        </g>
      )}
    </g>
  )
}
