// The arrival's three report lights on beat 1's stage (B14 ENGINE, list 3). LOOP's `arrivalLights(life)` gives them as
// fractions of the arrival ring's square box; the stage knows where that box stands on beat 1's first frame (the large
// ring's box: the arrival's own ring as measured, else the stage's fallback place) and how beat 1 is drawn there (its
// view). `arrivalLightsOnStage(life)` maps the lights into beat 1's safe-area units (1600x900, ground 760), so S1 can
// pick them up at exactly that place, size and colour on step 1's first frames and carry them to the three places. The
// ring stops drawing them on beat 1's first frame, so no frame shows two sets.
import type { View } from './kit'
import { SAFE_H, SAFE_W } from './kit'
import { arrivalLights } from '../ring'

/** The large ring's box on beat 1's first frame, in px of the scene box (the box beat 1 is drawn into), and that view. */
export interface ArrivalGeom { x: number; y: number; d: number; view: View; boxW: number }

let geom: ArrivalGeom | null = null

/** LoopPanel tells the engine where the ring's box and beat 1's view are (on the arrival and on beat 1's first step). */
export function setArrivalGeom(g: ArrivalGeom): void {
  if (geom && Math.abs(geom.x - g.x) < 0.5 && Math.abs(geom.y - g.y) < 0.5 && Math.abs(geom.d - g.d) < 0.5 && geom.boxW === g.boxW
    && geom.view.x === g.view.x && geom.view.y === g.view.y && geom.view.w === g.view.w) return
  geom = g
}

/** Before any stage has measured (a still, a poster): the ring's box where the large ring sits in the safe area. */
function fallback(): ArrivalGeom {
  const view = { x: 0, y: 0, w: SAFE_W, h: SAFE_H } as View
  return { x: SAFE_W / 2, y: SAFE_H * 0.47, d: SAFE_H * 0.72, view, boxW: SAFE_W }
}

export interface StageLight { x: number; y: number; r: number; color: string }

/**
 * The arrival's three report lights at `life` ms (the bins amber, the jam violet, the dark road rose, left to right), in
 * beat 1's safe-area units: centre x, y and radius r, with LOOP's colour. Pass the scene's `life`: on beat 1's first frame
 * they stand exactly where the ring drew them on the arrival's last.
 */
export function arrivalLightsOnStage(life: number): StageLight[] {
  const g = geom ?? fallback()
  const u = g.view.w / g.boxW // units per px
  const left = g.x - g.d / 2
  const top = g.y - g.d / 2
  return arrivalLights(life).map((l) => ({
    x: g.view.x + (left + l.x * g.d) * u,
    y: g.view.y + (top + l.y * g.d) * u,
    r: l.r * g.d * u,
    color: l.color,
  }))
}
