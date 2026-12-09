// Beat 5 step 2's last move (S1 lists 2 and 3): what gets fixed becomes history, on screen. As each fix lands (the relit
// lamp, the bin emptied into the cart, Gate 2 open with the traffic flowing), a small record of it lifts off the street: a
// night tile in that report's colour. It flies, visibly, on an arc up to the loop's History stop (ENGINE's
// ringStopOnStage), settles there with a small overshoot, and stays, breathing a little, for the hold.
import type { SummitReportId } from '../../data'
import { REPORT_LIGHT, PHONE } from '../../art'
import { Glow, lensAt, phase, sway, type Shot } from '../../kit'
import type { View } from '../../engine/kit'
import { ringStopOnStage } from '../../engine/stage'
import { DEPTH, onFrame } from '../b1/staging'

export interface Fixed { id: SummitReportId; x: number; y: number; at: number }
const LIFT = 450
const DUR = 1500
const SETTLE = 500

/** A night tile: a small evening (sky in the report's colour, a lamp lit), 36 x 44 at s 1, about its centre. */
function NightTile({ x, y, s, r, color, o = 1 }: { x: number; y: number; s: number; r: number; color: string; o?: number }) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${s.toFixed(3)})`} opacity={o}>
      <rect x={-18} y={-22} width={36} height={44} rx={6} fill="#17112A" />
      <rect x={-18} y={-22} width={36} height={44} rx={6} fill={color} opacity={0.75} />
      <path d="M-5 22 V-4 Q-5 -9 0 -9 H3" stroke="#17112A" strokeWidth={2.4} fill="none" opacity={0.7} />
      <path d="M0 -9 L7 -9 L6 -1 H1 Z" fill={PHONE.screen} />
    </g>
  )
}

const backOut = (p: number) => { const c = 1.4; const q = p - 1; return 1 + (c + 1) * q * q * q + c * q * q }

/** The tiles: each lifts off its fixed thing (world units on BCC's near ground) at `at` (step ms) and flies to History. */
export function HomeSparks({ u, life, view, shots, fixed }: { u: number; life: number; view: View; shots: Shot[]; fixed: Fixed[] }) {
  const lens = lensAt(u, shots, view)
  const stop = ringStopOnStage('History', life)
  return (
    <g>
      {fixed.map((f, i) => {
        if (u < f.at) return null
        const s0 = onFrame(lens, DEPTH.near, f.x, f.y)
        // the three settle side by side on the stop, not on one another
        const home = { x: stop.x + (i - 1) * 14, y: stop.y + (i % 2) * 4 }
        const col = REPORT_LIGHT[f.id]
        // it lifts a little off the street first (a breath), then flies
        const lift = phase(u, f.at, LIFT, 'out')
        const start = { x: s0.x, y: s0.y - 40 * lift }
        const p = phase(u, f.at + LIFT, DUR, 'inOut')
        const settle = phase(u, f.at + LIFT + DUR, SETTLE, 'linear')
        const mx = (start.x + home.x) / 2 + 120 + 40 * i, my = Math.min(start.y, home.y) + (start.y - home.y) * 0.3
        const at = (t: number) => {
          const v = Math.max(0, Math.min(1, t)), q = 1 - v
          return { x: q * q * start.x + 2 * q * v * mx + v * v * home.x, y: q * q * start.y + 2 * q * v * my + v * v * home.y }
        }
        const pos = at(p)
        // the overshoot on arrival: past the stop along the last bit of the arc, and back
        const over = settle > 0 && settle < 1 ? (backOut(settle) - 1) * 18 : 0
        const dirx = home.x - mx, diry = home.y - my, dl = Math.hypot(dirx, diry) || 1
        const x = pos.x + (over * dirx) / dl, y = pos.y + (over * diry) / dl
        const s = (1 - 0.55 * p) * (1 + 0.15 * lift)
        const arrived = p >= 1
        // once home it stays, small, breathing with the loop's light (the hold's small life)
        const breathe = arrived ? 0.85 + 0.15 * sway(70 + i, life, 0.5) : 1
        const tilt = arrived ? 0 : -14 * Math.sin(Math.PI * p) * (i % 2 ? -1 : 1)
        return (
          <g key={f.id}>
            {/* the fixed thing gives up its record: a soft swell of the report's colour where it was fixed */}
            {p < 0.4 && <Glow x={s0.x} y={s0.y} r={110} color={col} k={0.8 * lift * (1 - p / 0.4)} />}
            {!arrived && [0.05, 0.1, 0.15].map((d, j) => { const b = at(p - d); return p > d ? <circle key={j} cx={b.x} cy={b.y} r={6 - 1.6 * j} fill={col} opacity={0.4 - 0.11 * j} /> : null })}
            <Glow x={x} y={y} r={(arrived ? 30 : 56) * breathe} color={col} k={arrived ? 0.7 * breathe : 1} />
            <NightTile x={x} y={y} s={s * (arrived ? 0.95 + 0.05 * breathe : 1)} r={tilt} color={col} />
          </g>
        )
      })}
    </g>
  )
}
