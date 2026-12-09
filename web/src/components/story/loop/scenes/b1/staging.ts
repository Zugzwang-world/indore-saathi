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

/** The stage cheat: the woman is drawn 1.4 times true size, so she is the warm focal point at the near road in the wide
 * hold (about 170 units there) and a true close shot in hers. The patrol beside her in beat 5 is cheated the same. */
export const CHEAT = 1.4

/** The woman walks the footpath's front edge (by the kerb, 778, not SETS's 764), so in the hold she is the nearest person
 * as well as the largest and warmest; the dead lamp still stands above her (S1 list 2). */
const FRONT = (a: { x: number; y: number; s: number }) => ({ x: a.x, y: 778, s: 1.04 })

/** People and places on the near ground (feet or wheels on y). Gate 2's queue: the auto and two cars (the third car,
 * queue2, would stand in the woman's close shot, so it is left out). */
export const SPOT = {
  woman: FRONT(A.woman), womanFrom: FRONT(A.womanFrom), womanTo: FRONT(A.womanTo), lamp: A.deadLamp, lampHead: A.deadLampHead,
  auto: A.auto, queue: [A.queue0, A.queue3], gate: A.gate2, police: A.police,
  man: A.bins, manBack: A.binsMan, bins: A.bins, ladder: A.ladder, hall: A.hall, chief: A.chief,
  /** The food court's four stalls (each with its vendor), the people queueing on foot for Gate 2 on the footpath left of
   * its mouth (a little back, so she stays the focal point), and the volunteer just inside the gate's mouth, guiding them in. */
  stalls: [A.stall0, A.stall1, A.stall2, A.stall3],
  crowd: { x: 640, y: 750, s: 0.98 },
  volunteer: { x: 884, y: 772, s: 1.03 },
}

/** Beat 1's four framings (beat 5 comes back through the last two): the food court, Gate 2, close on the woman, the hold. */
export const FRAME = {
  food: { x: 1170, y: 640, zoom: 2.2 },
  // wide enough for Gate 2's arch over the jam (list 3)
  gate: { x: 900, y: 625, zoom: 1.75 },
  close: { x: 420, y: 704, zoom: 3.4 },
  // S1 list 6 (M7 dry run): closer, so the three who report read as people and each problem as a thing
  hold: { x: 782, y: 625, zoom: 1.85 },
  /** S1 list 9: beat 1's hold, a little wider and higher, so she stands in from the edge and the three places read apart. */
  hold1: { x: 752, y: 600, zoom: 1.62 },
}
const toWorld = (f: { x: number; y: number; zoom: number }, sx: number, sy: number) => ({ x: f.x + (sx - W / 2) / f.zoom, y: f.y + (sy - H / 2) / f.zoom })

/** Each report's phone (where its light leaves, near ground), where its card opens in its own shot (`near`, readable beside
 * the one who wrote it) and where it hangs in the hold (`x`, `y`), with its size on the frame there (`s`). In the hold each
 * is a small message of light (about 60% of round 1's) held close above the one who wrote it and tied to the phone by its
 * thread, so the people and the places stay the picture: the dark road's a little larger and to the left of her, clear of
 * the dead lamp above her; the jam's over the auto; the bins' over the man. */
export const CARD: Record<SummitReportId, { x: number; y: number; s: number; near: { x: number; y: number; s: number }; phone: [number, number]; depth: number }> = {
  garbage: { ...toWorld(FRAME.hold, 1405, 410), s: 1, near: { ...toWorld(FRAME.food, 1180, 400), s: 1.55 }, phone: [A.binsMan.x + 9, A.binsMan.y - 62], depth: DEPTH.near },
  traffic: { ...toWorld(FRAME.hold, 905, 500), s: 1, near: { ...toWorld(FRAME.gate, 1120, 240), s: 1.1 }, phone: [A.auto.x - 30, A.auto.y - 70], depth: DEPTH.near },
  dark: { ...toWorld(FRAME.hold, 290, 398), s: 1, near: { ...toWorld(FRAME.close, 1110, 270), s: 1.15 }, phone: [A.woman.x + 12 * CHEAT, 778 - 72 * CHEAT], depth: DEPTH.near },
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
