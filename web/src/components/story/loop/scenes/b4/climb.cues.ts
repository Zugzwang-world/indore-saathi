// B18 LIST: the cue sheet of "The forecast moves the chief's list" (beat 4's second screen; docs/briefs/B18-final-polish.md,
// "The forecast moves the chief's list"; R94, R95). Written before the drawing. Four blocks, one press each (R99); every
// time is ms from the SCREEN's start; a block's motion is at most 4 s (most under 2.5 s) and the block ends within 300 ms
// of its last motion. Nothing moves between presses. The scene reads every time from here (one source).
//
// Block 1  list-arrive    0 → 1400
//   0        0.203 rests where the tree screen left it (TREE's ANSWER_AT), unrounded
//   0-1200   it travels to the equation's first place, shrinking to the equation's size              lands 1200
//   800-1300 the equation's frame writes in around it: three empty outlines, × × =, the four names    lands 1300
// Block 2  list-severity  1400 → 3700
//   1400-1900  a branch line draws from the severity place up and right to a spine beside the list
//   1500-2290  the eight departments write in, most severe first (icon in its colour, name, pips, weight;
//              Emergency's "Officials only"), 70 ms apart, 300 ms each                               lands 2290
//   2300-2600  Sanitation's row lights
//   2600-3500  its 2 travels into the severity place; the outline there goes                         lands 3500
// Block 3  list-priority  3700 → 5600
//   3700-4000  our report's slip rises in under "open here"
//   3900-4600  1.2 slides up from the slip into its place                                           lands 4600
//   4600-5100  = 0.49 lands in its box                                                              lands 5100
//   4900-5400  the same sum before the report writes in under it, quieter: before the report: 0.180 × 2 × 1.0 = 0.36
//              (0.180 and 1.0 lit: the parts the report changed)                                     lands 5400
// Block 4  list-climb     5600 → 8300
//   5600-6050  "The chief's list" and its rows at rest: 43 to 46, the fold, 66 to 70, ours lit at 69  lands 6050
//   6100-7900  our row climbs to 45 (the rows between slide down one each), its bar grows 0.36 → 0.49,
//              its rank ticks 69 → 45, the trail draws in the margin (no number)                    lands 7900
//   7700-8100  the note under the sums: (up 24 places, rank 69 → 45)                                lands 8100
import type { Block } from '../../engine/parts'

/** One timed piece: when it starts and how long it runs (ms from the screen's start). */
export interface Cue { at: number; dur: number }
const c = (at: number, dur: number): Cue => ({ at, dur })
export const endOf = (q: Cue) => q.at + q.dur

export const CUE = {
  // block 1
  arrive: c(0, 1200),
  frame: c(800, 500),
  // block 2
  branch: c(1400, 500),
  rows: c(1500, 300),
  rowGap: 70,
  light: c(2300, 300),
  sevFly: c(2600, 900),
  // block 3
  slip: c(3700, 300),
  openFly: c(3900, 700),
  product: c(4600, 500),
  note: c(4900, 500),
  // block 4
  list: c(5600, 450),
  climb: c(6100, 1800),
  noteRank: c(7700, 400),
} as const

/** The blocks in order, each with its end (ms from the screen's start); the last end is the screen's len. */
export const BLOCKS: Block[] = [
  { id: 'list-arrive', end: 1400 },
  { id: 'list-severity', end: 3700 },
  { id: 'list-priority', end: 5600 },
  { id: 'list-climb', end: 8300 },
]
export const LEN = BLOCKS[BLOCKS.length - 1].end
