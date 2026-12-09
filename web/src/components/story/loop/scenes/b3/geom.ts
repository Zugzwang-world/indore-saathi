// Beat 3's geometry (B14 S2), in the history bay's frame (MachineSet part 'history', 1600 by 900). One source for beat 3
// and for S3's beat 4, which imports SHEET_OUT so its hand-in is exact.
//   The wall of nights: the great arch's opening, filled with 181 windows (CAST-T's NightTile), the 180 nights of the
//   history then tonight, top row first, left to right. Tonight's three rows lie on the floor below it, amber.
import { ROW } from '../b2/model'

/** The great arch's opening, as SETS draws it (sets/machine.tsx, Walls: width 960, springing at 680, rising 250 to its
 *  point, its foot on the plinth at 720). If SETS moves the arch, change these four and everything follows. */
export const ARCH_IN = { cx: 800, w: 960, spring: 680, rise: 250, foot: 720 }

/** Half the opening's width at height y (SETS's pointed head: y = spring - rise * sin(a pi/2)^0.8). */
export function halfWidthAt(y: number): number {
  if (y >= ARCH_IN.spring) return ARCH_IN.w / 2
  const q = (ARCH_IN.spring - y) / ARCH_IN.rise
  if (q >= 1) return 0
  const a = (2 / Math.PI) * Math.asin(Math.pow(q, 1 / 0.8))
  return (ARCH_IN.w / 2) * (1 - a)
}

/** A night's window: CAST-T's NightTile (36 by 42) at s 0.7, 28 apart across and 33 down. */
export const NIGHT = { pitch: 28, pitchY: 33, s: 0.7, half: 12.6, halfY: 14.7, bottom: 702, margin: 12, count: 181 }
export interface Win { i: number; x: number; y: number; row: number }

/** The 181 windows, in time order: the history's 180 nights (index 0 the first), then tonight (index 180). */
export const WINDOWS: Win[] = (() => {
  // rows from the foot up until they hold every night; the top row takes the remainder, centred
  const rows: { y: number; n: number }[] = []
  let total = 0
  for (let r = 0; total < NIGHT.count && r < 20; r++) {
    const y = NIGHT.bottom - r * NIGHT.pitchY
    const n = Math.floor((2 * (halfWidthAt(y - NIGHT.halfY) - NIGHT.margin)) / NIGHT.pitch)
    if (n <= 0) break
    const take = Math.min(n, NIGHT.count - total)
    rows.push({ y, n: take })
    total += take
  }
  rows.reverse()
  const out: Win[] = []
  rows.forEach((r, ri) => {
    for (let j = 0; j < r.n; j++) out.push({ i: out.length, x: ARCH_IN.cx + (j - (r.n - 1) / 2) * NIGHT.pitch, y: r.y, row: ri })
  })
  return out
})()
export const TONIGHT_WIN = NIGHT.count - 1

/** The wall's box (the windows' outer edges). */
export const WALL = (() => {
  const xs = WINDOWS.map((w) => w.x), ys = WINDOWS.map((w) => w.y)
  const x0 = Math.min(...xs) - NIGHT.half, x1 = Math.max(...xs) + NIGHT.half
  const y0 = Math.min(...ys) - NIGHT.halfY, y1 = Math.max(...ys) + NIGHT.halfY
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
})()

/** Tonight's three rows on the floor below the wall: the bins, the jam, the dark road (their story order, top down). */
export const TONIGHT_ROWS = { x: ARCH_IN.cx + 40, s: 0.9, y: { garbage: 790, traffic: 842, dark: 894 } as const }

/** The camera's last shot in beat 3 (safe-area units; the stage's centre is 800 by 450). */
export const B3_LAST_SHOT = { x: 800, y: 590, zoom: 1.22 }

/** For S3's beat 4: everything its first frame needs to pick up where beat 3 leaves. Rows are ROW-shaped: 18 beads at
 *  b2/model's cellDx(i) times `s`, a bead's radius 15 x ROW.bead x s, the head chip 128 by 54 at x - 466 s. */
export const SHEET_OUT = {
  frame: 'history' as const,
  wall: WALL,
  arch: ARCH_IN,
  night: { pitch: NIGHT.pitch, pitchY: NIGHT.pitchY, s: NIGHT.s, count: NIGHT.count, tonight: TONIGHT_WIN },
  windows: WINDOWS,
  rows: TONIGHT_ROWS,
  rowH: 34 * TONIGHT_ROWS.s,
  bead: ROW.bead,
  camera: B3_LAST_SHOT,
}
