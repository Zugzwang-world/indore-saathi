// Beat 3's geometry (B14 S2), in the history bay's frame (MachineSet part 'history', 1600 by 900). One source for beat 3
// and for S3's beat 4, which imports SHEET_OUT so its hand-in is exact.
//   The wall of nights: SETS's SHEET_BOX inside the great arch, a calendar of 180 windows (CAST-T's NightTile), one a
//   night, top row first, left to right, and tonight's window after the last. Tonight's three rows lie on the floor below.
import { SHEET_BOX } from '../../sets'
import { ROW } from '../b2/model'
import { LIFTED_ROW } from './row'

/** The great arch's opening, as SETS draws it (sets/machine.tsx, GREAT: width 1100, springing at 340, rising 220 to its
 *  point at 120, its foot on the plinth at 720). If SETS moves the arch, change these and everything follows. */
export const ARCH_IN = { cx: 800, w: 1100, spring: 340, rise: 220, foot: 720 }

/** Half the opening's width at height y (SETS's pointed head: y = spring - rise * sin(a pi/2)^0.8). */
export function halfWidthAt(y: number): number {
  if (y >= ARCH_IN.spring) return ARCH_IN.w / 2
  const q = (ARCH_IN.spring - y) / ARCH_IN.rise
  if (q >= 1) return 0
  const a = (2 / Math.PI) * Math.asin(Math.pow(q, 1 / 0.8))
  return (ARCH_IN.w / 2) * (1 - a)
}

/** A night's window: CAST-T's NightTile (36 by 42) at s 0.88, in a calendar of 20 across and 9 down that fills SETS's
 *  SHEET_BOX (780 by 380), 39 apart across and 42 down. Tonight is the 181st: the next window after the last row's end. */
export const NIGHT = { cols: 20, rows: 9, pitch: 39, pitchY: 42, s: 0.88, half: 15.9, halfY: 18.5, count: 181 }
const GRID = {
  x0: SHEET_BOX.x + SHEET_BOX.w / 2 - ((NIGHT.cols - 1) / 2) * NIGHT.pitch,
  y0: SHEET_BOX.y + (SHEET_BOX.h - (NIGHT.rows - 1) * NIGHT.pitchY) / 2,
}
export interface Win { i: number; x: number; y: number; row: number }

/** The 181 windows, in time order: the history's 180 nights (index 0 the first, top left, read like a calendar), then
 *  tonight (index 180), one window past the last night. */
export const WINDOWS: Win[] = Array.from({ length: NIGHT.count }, (_, i) => {
  const row = Math.min(NIGHT.rows - 1, Math.floor(i / NIGHT.cols))
  const col = i - row * NIGHT.cols
  return { i, x: GRID.x0 + col * NIGHT.pitch, y: GRID.y0 + row * NIGHT.pitchY, row }
})
export const TONIGHT_WIN = NIGHT.count - 1

/** The wall's box (the windows' outer edges). */
export const WALL = (() => {
  const xs = WINDOWS.map((w) => w.x), ys = WINDOWS.map((w) => w.y)
  const x0 = Math.min(...xs) - NIGHT.half, x1 = Math.max(...xs) + NIGHT.half
  const y0 = Math.min(...ys) - NIGHT.halfY, y1 = Math.max(...ys) + NIGHT.halfY
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
})()

/** Tonight's three rows on the floor below the wall: the bins, the jam, the dark road (their story order, top down). */
export const TONIGHT_ROWS = { x: ARCH_IN.cx + 40, s: 0.9, y: { garbage: 786, traffic: 834, dark: 882 } as const }

/** The camera's last shot in beat 3 (safe-area units; the stage's centre is 800 by 450): the counts in the arch's head
 *  down to tonight's last row, inside the safe area. */
export const B3_LAST_SHOT = { x: 800, y: 510, zoom: 0.92 }

/** For S3's beat 4: everything its first frame needs to pick up where beat 3 leaves. Rows are ROW-shaped: 18 beads at
 *  b2/model's cellDx(i) times `s`, a bead's radius 15 x ROW.bead x s, the head chip 128 by 54 at x - 466 s. */
export const SHEET_OUT = {
  frame: 'history' as const,
  wall: WALL,
  arch: ARCH_IN,
  night: { cols: NIGHT.cols, rows: NIGHT.rows, pitch: NIGHT.pitch, pitchY: NIGHT.pitchY, s: NIGHT.s, count: NIGHT.count, tonight: TONIGHT_WIN },
  sheet: SHEET_BOX,
  windows: WINDOWS,
  rows: TONIGHT_ROWS,
  rowH: 34 * TONIGHT_ROWS.s,
  bead: ROW.bead,
  camera: B3_LAST_SHOT,
  /** The one row, lifted out of its night's window, large and named: beat 3's last picture; S3 lifts on from it. */
  lifted: LIFTED_ROW,
}
