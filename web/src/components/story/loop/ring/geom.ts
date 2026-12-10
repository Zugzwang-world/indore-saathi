// The loop's geometry as a picture of k (B14 LOOP). One drawing from the thumbnail (k 0: a flat ring seen from above, five
// points) to the large loop (k 1: the same ring tilted into a small round world, five stations standing on it, the chief
// and his eight agents in the middle, the three year marks under it). Every in-between k is one picture, so the move
// between the two sizes is one continuous move. The box is -500..500 on both axes (Ring's viewBox).

export const BOX = 500
export const STOPS_N = 5

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p
export const smooth = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c) }
/** 0 to 1 as k goes from a to b, smoothed. */
export const band = (k: number, a: number, b: number) => smooth((k - a) / (b - a))
export const frac = (x: number) => x - Math.floor(x)
const RAD = Math.PI / 180

/** The angle of stop i (0 Report at the top, clockwise: Signals, History, Models, Forecast), in degrees. */
export const stopDeg = (i: number) => -90 + 72 * i

export interface RingGeom {
  k: number
  /** the tilt eased: 0 flat (thumbnail), 1 tilted (large) */
  e: number
  cx: number
  cy: number
  rx: number
  ry: number
  /** the track's width */
  w: number
  /** a point on the ring at `deg`, with its depth (0 at the back, 1 at the front) */
  at: (deg: number) => { x: number; y: number; d: number }
  /** the ellipse arc from a to b degrees (a < b, clockwise) as a path */
  arc: (a: number, b: number, inset?: number) => string
}

export function ringGeom(k: number): RingGeom {
  const e = smooth(k)
  const cx = 0
  const cy = lerp(0, 22, e)
  const rx = lerp(428, 410, e)
  const ry = rx * lerp(1, 0.585, e)
  const w = lerp(34, 20, e)
  const at = (deg: number) => {
    const a = deg * RAD
    return { x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a), d: (Math.sin(a) + 1) / 2 }
  }
  const arc = (a: number, b: number, inset = 0) => {
    const n = Math.max(6, Math.ceil(Math.abs(b - a) / 3))
    let d = ''
    for (let i = 0; i <= n; i++) {
      const deg = (a + ((b - a) * i) / n) * RAD
      const x = cx + (rx - inset) * Math.cos(deg)
      const y = cy + (ry - inset * (ry / rx)) * Math.sin(deg)
      d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`
    }
    return d
  }
  return { k, e, cx, cy, rx, ry, w, at, arc }
}

/** The travelling light's angle on the life clock: one turn every PERIOD ms, clockwise from Report. It eases in and out
 *  of every stop and rests there a moment (DWELL of each leg at each end), so each stop has its beat. */
export const PERIOD = 7370
export const DWELL = 0.14
/** Each lap: the light rests at stop i for HOLD[i] ms (its held answer; Forecast longest, while the crews go out to
 *  BCC), then travels to the next stop in TRAVEL[i] ms, easing out and in. */
export const HOLD = [600, 500, 900, 750, 2000]
export const TRAVEL = [480, 480, 480, 480, 700]
/** When the light reaches stop i in its lap (ms). */
export const ARRIVE = [0, 1080, 2060, 3440, 4670]
const easeC = (x: number) => { const c = clamp01(x); return c < 0.5 ? 16 * c * c * c * c * c : 1 - Math.pow(-2 * c + 2, 5) / 2 }
export const lightDeg = (life: number, speed = 1) => {
  const t = frac((life * speed) / PERIOD) * PERIOD
  for (let i = 4; i >= 0; i--) {
    if (t >= ARRIVE[i]) { const x = clamp01((t - ARRIVE[i] - HOLD[i]) / TRAVEL[i]); return -90 + 72 * (i + easeC(x)) }
  }
  return -90
}
/** ms (of the light's own time) since the light last reached stop i (0 Report to 4 Forecast). */
export const sinceStop = (life: number, speed: number, i: number) => ((((life * speed) - ARRIVE[i]) % PERIOD) + PERIOD) % PERIOD

/** How near (0 to 1) an angle is to another, by degrees, as a soft bell `w` degrees wide. */
export function near(deg: number, to: number, w: number) {
  let d = Math.abs(((deg - to) % 360 + 540) % 360 - 180)
  d = Math.min(d, 360 - d)
  return Math.exp(-((d / w) ** 2))
}

/** The year marks' places (k 1), under the ring, in proportion: 2026 to 2027 is one year, 2027 to 2036 nine. */
export const YEARS_Y = 425
export const YEARS_X = [-300, -240, 300]

/** B16 CLOSE (press 8's closing lap): with `hits` (a scene's own light, the engine's ring.react.pops), the light rests at
 *  the stop it last reached for LAP_REST ms, then travels LAP_TRAVEL ms to the next, easing out and in; after Forecast it
 *  comes home to Report. A scene times its pops LAP_REST + LAP_TRAVEL apart so each stop lights as the light reaches it. */
export const LAP_REST = 140
export const LAP_TRAVEL = 500
/** The light's angle from the hits (ms since each stop was reached, 1e9 not yet): resting at Report before the lap. */
export function lapDeg(hits: number[]): number {
  let i = -1, h = Infinity
  for (let s = 0; s < STOPS_N; s++) { const v = hits[s] ?? 1e9; if (v >= 0 && v < 1e8 && v < h) { h = v; i = s } }
  if (i < 0) return -90
  const x = clamp01((h - LAP_REST) / LAP_TRAVEL)
  const e = x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
  return -90 + 72 * (i + e)
}
