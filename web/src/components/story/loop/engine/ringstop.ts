// Where a stop of the one floating Ring stands on a beat's stage (B14 ENGINE, the lead's task at 00:49). The stage places
// the Ring's square box between its thumbnail box and its large box by k (LoopPanel's FloatingRing); LOOP's ring draws
// stop i at ringGeom(k).at(stopDeg(i)) in its viewBox (-BOX..BOX). `ringStopOnStage(stop, life?)` maps that point into the
// beat's safe-area units (1600x900, ground 760) at the size the stage is actually laid out, rail included, so a scene can
// send something to a stop (beat 5 step 2: a spark from each fixed thing up to History).
import type { View } from './kit'
import { SAFE_H, SAFE_W } from './kit'
import { BOX, ringGeom, stopDeg } from '../ring/geom'
import { lifeNow, loopSnap, ringK, ringMove, ringScale } from './store'
import { ringBox } from './flight'
import { RING_STAGE } from './types'

/** A box in px of the stage's root: centre x, y and side d. */
export interface RingBox { x: number; y: number; d: number }
/** The stage as LoopPanel lays it out: the ring's thumbnail and large boxes (root px), how far the scene box reaches
 *  back under the rail (railL px), and the view the beat is drawn with into that box (boxW px wide). */
export interface StageGeom { thumb: RingBox; large: RingBox; railL: number; view: View; boxW: number }

let geom: StageGeom | null = null

/** LoopPanel tells the engine where the ring's boxes and the beat's view are, each time it lays the stage out. */
export function setStageGeom(g: StageGeom): void {
  const o = geom
  if (o && o.railL === g.railL && o.boxW === g.boxW && o.view.x === g.view.x && o.view.y === g.view.y && o.view.w === g.view.w
    && o.thumb.x === g.thumb.x && o.thumb.y === g.thumb.y && o.thumb.d === g.thumb.d
    && o.large.x === g.large.x && o.large.y === g.large.y && o.large.d === g.large.d) return
  geom = g
}

/** Before a stage has laid out (the board's 1280x720 stills, a poster): the stage's own layout at 1280x720, no rail. */
function fallback(): StageGeom {
  const W = 1280, H = 720
  const band = Math.round(Math.min(H / 7, 140)), thumb = Math.round(band * 0.78), foot = 44
  const l = 12, rw = W - l, rh = H - band - foot
  const s = Math.min(rw / SAFE_W, rh / SAFE_H)
  const px0 = l + (rw - SAFE_W * s) / 2, py0 = band + (rh - SAFE_H * s) / 2
  const view = { x: -px0 / s, y: -py0 / s, w: W / s, h: H / s } as View
  const large = { x: (RING_STAGE.x - view.x) * s, y: (RING_STAGE.y - view.y) * s, d: 2 * RING_STAGE.r * s }
  return { thumb: { x: 18 + thumb / 2, y: band / 2, d: thumb }, large, railL: 0, view, boxW: W }
}

/**
 * Where the story's rail ends, in the beat's safe-area units (x): left of it the rail covers the stage (the site's
 * --s-rail, 148 px wide at 768 px and over), so a scene keeps its words right of it, while its art may run on under the
 * rail to the window's edge (R53). From the stage as LoopPanel last laid it out (no rail: the scene box's left edge).
 * Add your own margin.
 */
export function railEdgeOnStage(): number {
  const g = geom ?? fallback()
  return g.view.x + (g.railL * g.view.w) / g.boxW
}

export type StopName = 'Report' | 'Signals' | 'History' | 'Models' | 'Forecast'
const STOP_IX: Record<string, number> = { report: 0, signals: 1, history: 2, models: 3, forecast: 4 }

/**
 * Where ring stop `stop` (a name, or 0 Report, 1 Signals, 2 History, 3 Models, 4 Forecast) stands now, in the beat's
 * safe-area units: x, y, and `d`, the ring's whole box side in units (to size a target). The ring's k is the stage's for
 * the screen on show (a picture of t inside a beat; on the arrival and the closing page it eases on `life`, default now).
 */
export function ringStopOnStage(stop: StopName | number, life?: number): { x: number; y: number; d: number; k: number } {
  const i = typeof stop === 'number' ? stop : STOP_IX[String(stop).toLowerCase()] ?? 0
  const g = geom ?? fallback()
  const s = loopSnap(), l = life ?? lifeNow()
  const k = ringK(s, l)
  // The box where the stage draws it: on the flight path (flight.ts), not a straight mix.
  const sc = ringScale(s)
  const box = ringBox(g.thumb, sc === 1 ? g.large : { ...g.large, d: g.large.d * sc }, ringMove(s, l))
  const pt = ringGeom(k).at(stopDeg(i))
  // Root px, then the scene box's px (it starts railL to the left), then units.
  const px = box.x - box.d / 2 + ((pt.x + BOX) / (2 * BOX)) * box.d + g.railL
  const py = box.y - box.d / 2 + ((pt.y + BOX) / (2 * BOX)) * box.d
  const u = g.view.w / g.boxW
  return { x: g.view.x + px * u, y: g.view.y + py * u, d: box.d * u, k }
}
