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
  const cy = lerp(0, -12, e)
  const rx = lerp(405, 410, e)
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

/** The travelling light's angle on the life clock: one turn every PERIOD ms, clockwise from Report. */
export const PERIOD = 9000
export const lightDeg = (life: number, speed = 1) => -90 + 360 * frac((life * speed) / PERIOD)

/** How near (0 to 1) an angle is to another, by degrees, as a soft bell `w` degrees wide. */
export function near(deg: number, to: number, w: number) {
  let d = Math.abs(((deg - to) % 360 + 540) % 360 - 180)
  d = Math.min(d, 360 - d)
  return Math.exp(-((d / w) ** 2))
}

/** The year marks' places (k 1), under the ring. */
export const YEARS_Y = 352
export const YEARS_X = [-210, 0, 210]
