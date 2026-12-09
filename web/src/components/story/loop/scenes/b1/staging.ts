// Where things stand at BCC for beats 1 and 5 (S1). One staging, so beat 5 step 2 comes back to beat 1's frame exactly.
// Units: the 1600 x 900 safe area, ground at 760 (B14). Seen from the parking road (south): the food court farthest, Gate 2
// in the middle, the parking road nearest, which is also the order of the three reports' times (bcc.json labels).
// SETS's BCC_ANCHORS take over these points once they hold the true layout; the depths are S1's until SETS gives its own.
import type { SummitReportId } from '../../data'
import { follow, type EaseName, type Lens, type Shot } from '../../kit'

export const W = 1600, H = 900, G = 760

/** Layer depths (0 at the lens, 0.5 the action, 1 the horizon). */
export const DEPTH = { road: 0.12, gate: 0.42, food: 0.6, hall: 0.7, sky: 0.97 }

/** People and places, in the frame of the wide shot (zoom 1). y is the feet. */
export const SPOT = {
  woman: { x: 390, y: 884, h: 420 },
  lamp: { x: 560, y: 892 },
  passenger: { x: 1010, y: 726, h: 130 },
  gate: { x: 1250, y: 730 },
  man: { x: 1160, y: 650, h: 96 },
  bins: { x: 1236, y: 650 },
  stalls: { x: 1400, y: 650 },
  hall: { x: 860, y: 610 },
}

/** The three cards' places on the wide frame (centres), above their places, and where their threads end. */
export const CARD: Record<SummitReportId, { x: number; y: number; to: [number, number]; depth: number }> = {
  garbage: { x: 1390, y: 380, to: [SPOT.bins.x, SPOT.bins.y - 70], depth: DEPTH.food },
  traffic: { x: 1110, y: 160, to: [SPOT.passenger.x + 20, SPOT.passenger.y - 120], depth: DEPTH.gate },
  dark: { x: 700, y: 300, to: [SPOT.woman.x + 70, SPOT.woman.y - 330], depth: DEPTH.road },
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
