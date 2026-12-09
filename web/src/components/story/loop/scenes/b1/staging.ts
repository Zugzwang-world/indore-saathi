// Where things stand at BCC for beats 1 and 5 (S1). One staging, so beat 5 step 2 comes back to beat 1's frame exactly.
// Units: the 1600 x 900 safe area, ground at 760 (B14). The places are SETS's anchors (BCC_ANCHORS): on the near ground,
// seen from the south-east, the parking road on the left, Gate 2 in the middle, the food court on the right. So the step's
// camera runs right to left with the evening's clock (19:10, 21:40, 22:05), then pulls back to see all three.
import type { SummitReportId } from '../../data'
import { SHOT } from '../../cast'
import { BCC_ANCHORS as A } from '../../sets'
import { follow, type EaseName, type Lens, type Shot } from '../../kit'

export const W = 1600, H = 900, G = 760

/** Layer depths (0 at the lens, 0.5 the near ground where the action stands, 1 the sky). */
export const DEPTH = { near: 0.5, hall: 0.68, sky: 1 }

/** A person or thing's CAST scale at an anchor (CAST's s 1 is an adult 220 units; an anchor's s 1 is 90 units, the wide). */
export const sAt = (a: { s: number }) => SHOT.wide * a.s

/** People and places on the near ground (feet or wheels on y). */
export const SPOT = {
  woman: A.woman, womanFrom: A.womanFrom, womanTo: A.womanTo, lamp: A.deadLamp, lampHead: A.deadLampHead,
  auto: A.auto, queue: [A.queue2, A.queue0, A.queue3], gate: A.gate2, police: A.police,
  man: A.bins, manBack: A.binsMan, bins: A.bins, ladder: A.ladder, hall: A.hall, chief: A.chief,
}

/** The three cards' places above their places (SETS's card anchors), and where their threads end, all on the near ground. */
export const CARD: Record<SummitReportId, { x: number; y: number; to: [number, number]; depth: number }> = {
  garbage: { x: A.cardFood.x, y: A.cardFood.y, to: [A.bins.x, A.bins.y - 46], depth: DEPTH.near },
  traffic: { x: A.cardGate.x, y: A.cardGate.y, to: [A.auto.x, A.auto.y - 60], depth: DEPTH.near },
  dark: { x: A.cardRoad.x, y: A.cardRoad.y, to: [A.woman.x, A.woman.y - 96], depth: DEPTH.near },
}

/** The shot that puts (x, y) of the layer at `depth` in the middle of the frame, that layer seen at `zoom` (KIT's layers
 * follow the camera by their depth, so a far thing needs a longer reach to be framed). */
export function aim(at: number, x: number, y: number, depth: number, zoom: number, ease?: EaseName): Shot {
  const f = follow(depth)
  return { at, x: W / 2 + (x - W / 2) / f, y: H / 2 + (y - H / 2) / f, zoom: Math.pow(zoom, 1 / f), ease }
}

/** Where a point of the layer at `depth` shows on the frame under `lens` (for hand-offs and things that change layer). */
export function onFrame(lens: Lens, depth: number, x: number, y: number): { x: number; y: number; z: number } {
  const f = follow(depth)
  const cx = lens.ox + (lens.x - lens.ox) * f, cy = lens.oy + (lens.y - lens.oy) * f, z = Math.pow(lens.zoom, f)
  return { x: lens.ox + (x - cx) * z, y: lens.oy + (y - cy) * z, z }
}
