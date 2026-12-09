// Beat 5 step 2's last move (S1 list 2, item 2): what gets fixed becomes history. Each fixed thing (the relit lamp, the
// emptied bin in the cart, Gate 2 with the traffic flowing) sends a small spark of its report's light up out of the picture
// to the loop's History stop in the band: the light the arrival carried down in beat 1, returning home.
import type { SummitReportId } from '../../data'
import { REPORT_LIGHT, PHONE } from '../../art'
import { Glow, lensAt, phase, type Shot } from '../../kit'
import type { View } from '../../engine/kit'
import { DEPTH, onFrame } from '../b1/staging'

/**
 * The History stop of the loop's thumbnail, in the stage's safe-area units, from the view alone. It mirrors LoopPanel's
 * measures (stageMeasures, stageView: the band on top, a 44 px foot, the safe area as large as the clear part allows and
 * centred in it, the thumbnail 0.78 of the band, 18 px in) for the usual case where the height sets the safe area: then
 * the band is -view.y units, px per unit is 44 / (view.h + view.y - 900), and the rail's width falls out of view.x.
 * History is stop 2 of 5 (-90 + 72 * 2 degrees), on the ring's 428/500 of the thumbnail's radius. Unverified against a
 * rail wider than 0; ENGINE asked for an exact `ringStopOnStage(i)` (S1.md).
 */
export function historyStop(view: View): { x: number; y: number; r: number } {
  const band = -view.y
  const s = 44 / Math.max(1, view.h + view.y - 900)
  const r = 0.39 * band
  const cx = -view.x - view.w + 1600 + 6 / s + r
  const cy = view.y / 2
  const a = ((-90 + 72 * 2) * Math.PI) / 180
  const k = 428 / 500
  return { x: cx + Math.cos(a) * r * k, y: cy + Math.sin(a) * r * k, r }
}

export interface Fixed { id: SummitReportId; x: number; y: number; at: number }
const DUR = 1300

/** The sparks: each leaves its fixed thing (world units, on BCC's near ground) at `at` (step ms) and arcs up to History. */
export function HomeSparks({ u, view, shots, fixed }: { u: number; view: View; shots: Shot[]; fixed: Fixed[] }) {
  const lens = lensAt(u, shots, view)
  const home = historyStop(view)
  return (
    <g>
      {fixed.map((f, i) => {
        const p = phase(u, f.at, DUR, 'inOut')
        const leave = phase(u, f.at - 250, 250, 'out') * (1 - phase(u, f.at + 300, 500, 'in'))
        const s0 = onFrame(lens, DEPTH.near, f.x, f.y)
        const land = phase(u, f.at + DUR - 60, 60) * (1 - phase(u, f.at + DUR, 520, 'in'))
        if (u < f.at - 250 || u > f.at + DUR + 520) return null
        // A gentle bow out to the right of the straight line, each a little different, so the three are not one track.
        const mx = (s0.x + home.x) / 2 + 90 + 40 * i, my = Math.min(s0.y, home.y) + (s0.y - home.y) * 0.35
        const at = (t: number) => {
          const v = Math.max(0, Math.min(1, t)), q = 1 - v
          return { x: q * q * s0.x + 2 * q * v * mx + v * v * home.x, y: q * q * s0.y + 2 * q * v * my + v * v * home.y }
        }
        const { x, y } = at(p)
        const col = REPORT_LIGHT[f.id]
        const fly = p > 0 && p < 1
        return (
          <g key={f.id}>
            {/* The fixed thing gives up its light: a soft swell of the report's colour where it was fixed. */}
            {leave > 0 && <Glow x={s0.x} y={s0.y} r={110} color={col} k={0.85 * leave} />}
            {fly && (
              <g>
                {/* a short tail of its own light, so it reads as going somewhere */}
                {[0.05, 0.1, 0.15].map((d, j) => { const b = at(p - d); return <circle key={j} cx={b.x} cy={b.y} r={(7 - 2 * j) * (1 - 0.4 * p)} fill={col} opacity={0.45 - 0.13 * j} /> })}
                <Glow x={x} y={y} r={58 - 20 * p} color={col} k={1} />
                <circle cx={x} cy={y} r={9 - 3 * p} fill={PHONE.screen} />
              </g>
            )}
            {/* Home: a small flash on the History stop. */}
            {land > 0 && <Glow x={home.x} y={home.y} r={44} color={col} k={land} />}
          </g>
        )
      })}
    </g>
  )
}
