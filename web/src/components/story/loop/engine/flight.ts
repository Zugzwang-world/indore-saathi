// The floating Ring's path between its thumbnail and its large box (B14 ENGINE, the lead's task at 01:33). Round 2's
// critics saw it slide on a straight diagonal at an even pace. Now:
//  - a flight (the arrival to beat 1, beat 6 to the closing page, any life-clock move) bows into
//    a slight arc, upward, and eases out with a small overshoot (about 3% of the way) and a settle;
//  - a move inside a beat happens in place, never across the scene: 6.1's growth draws the thumbnail in at its corner,
//    then grows the loop at the stage's centre with the same settle (it never crosses the wall of nights); 6.2's shrink
//    back is its mirror (the loop swells a little and draws in at the centre, then the thumbnail grows back at its corner,
//    so nothing crosses the orbit). 1.1's move comes from the arrival's loop, another screen's ring, so it flies.
// Only the box moves this way. The Ring's own k (its shape, its labels) is the store's, unchanged. LoopPanel, the stage's
// ring stops (ringstop.ts) and the dev stills all place the box with ringBox, so a stop is where the drawn ring is.
import type { RingMove } from './store'

/** A box in px: centre x, y and side d. */
export interface FlightBox { x: number; y: number; d: number }

/** easeOutBack's strength: 0.9 overshoots by 3.0% of the way at 68% of the move, crosses its target at 53%, and lands
 *  at rest (zero speed) at 100%. */
export const SETTLE_C1 = 0.9
/** The arc's bow: its height at the middle, as a share of the straight way (a slight arc). */
export const ARC = 0.1
/** A growth in place: the share of the move in which the thumbnail draws in, before the loop grows at the centre. */
export const DRAW_IN = 0.2

const clamp01 = (x: number) => Math.max(0, Math.min(1, x))
/** Ease out with a small overshoot and settle (easeOutBack): 0 at 0, 1 at 1 at rest, about 1.03 at its peak. */
export function settle(p: number): number {
  const u = clamp01(p) - 1
  return 1 + (SETTLE_C1 + 1) * u * u * u + SETTLE_C1 * u * u
}
const lerpBox = (a: FlightBox, b: FlightBox, k: number): FlightBox =>
  ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, d: a.d + (b.d - a.d) * k })

/** A ring drawing in where it stands: to 40% of its side, fading out (a from 0 to 1). */
const drawIn = (at: FlightBox, a: number) => ({ x: at.x, y: at.y, d: at.d * (1 - 0.6 * a * a), o: 1 - a * a })
/** A ring growing where it stands from 40% of a thumbnail to its own side `at.d` (q the settle's progress, 0 to about
 *  1.03); it fades in over the first quarter. */
const growAt = (at: FlightBox, thumbD: number, q: number) => {
  const s0 = Math.min(thumbD, at.d) * 0.4
  return { x: at.x, y: at.y, d: s0 + (at.d - s0) * q, o: Math.min(1, Math.max(0, q) * 4) }
}

/**
 * Where the ring's box is for a move: `thumb` and `large` are its two rests, `m` the store's move (ringMove). At rest it
 * is the plain mix at k = m.to; o (0 to 1) is the box's opacity, below 1 only while the thumbnail draws in.
 */
export function ringBox(thumb: FlightBox, large: FlightBox, m: RingMove): FlightBox & { o: number } {
  if (m.p >= 1 || m.from === m.to) return { ...lerpBox(thumb, large, m.to), o: 1 }
  // A move inside a beat (6.1's growth, 6.2's shrink back): in place, never across the scene.
  if (m.place && m.to > m.from) {
    // The thumbnail draws in at its corner, then the loop grows at the stage's centre and settles.
    if (m.p < DRAW_IN) return drawIn(lerpBox(thumb, large, m.from), m.p / DRAW_IN)
    return growAt(lerpBox(thumb, large, m.to), thumb.d, settle((m.p - DRAW_IN) / (1 - DRAW_IN)))
  }
  if (m.place && m.to < m.from) {
    // The mirror: the loop swells a little, then draws in at the stage's centre; the thumbnail grows back at its corner.
    if (m.p < 1 - DRAW_IN) return growAt(lerpBox(thumb, large, m.from), thumb.d, settle(1 - m.p / (1 - DRAW_IN)))
    return growAt(lerpBox(thumb, large, m.to), thumb.d, settle((m.p - (1 - DRAW_IN)) / DRAW_IN))
  }
  // A flight: an arc that bows upward, eased out with an overshoot and a settle.
  const a = lerpBox(thumb, large, m.from)
  const b = lerpBox(thumb, large, m.to)
  const q = settle(m.p)
  const dx = b.x - a.x, dy = b.y - a.y
  const len = Math.hypot(dx, dy)
  let nx = len > 0 ? dy / len : 0, ny = len > 0 ? -dx / len : 0
  if (ny > 0 || (ny === 0 && nx < 0)) { nx = -nx; ny = -ny }
  const bow = ARC * len * Math.sin(Math.PI * clamp01(q))
  // Size: the plain mix up to the target, then a proportional overshoot of the target's own size (3% of a thumbnail is
  // 3% of a thumbnail, not 3% of the way from the large loop).
  const d = q <= 1 ? a.d + (b.d - a.d) * q : b.d * (1 + (q - 1) * (b.d >= a.d ? 1 : -1))
  return { x: a.x + dx * q + nx * bow, y: a.y + dy * q + ny * bow, d, o: 1 }
}
