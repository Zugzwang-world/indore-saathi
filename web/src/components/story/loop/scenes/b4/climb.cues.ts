// B18 LIST: the cue sheet of "The forecast moves the chief's list" (beat 4's second screen; docs/briefs/B18-final-polish.md,
// "The forecast moves the chief's list"; R94, R95). Written before the drawing. Four blocks, one press each (R99); every
// time is ms from the SCREEN's start; a block's motion is at most 4 s (most under 2.5 s) and the block ends within 300 ms
// of its last motion. Nothing moves between presses. The scene reads every time from here (one source).
//
// Block 1  list-arrive    0 → 1500
//   0-300    the tree screen fades (its last frame, drawn here) as 0.203 leaves its panel, unrounded
//   0-1100   0.203 travels to the equation's first place, shrinking to the equation's size              lands 1100
//   1100-1400 the equation's frame writes in around it (after it lands, so nothing crosses it): three empty
//            outlines, × × =, the four names                                                        lands 1400
// Block 2  list-severity  1500 → 3800
//   1500-2000  a branch line draws from the severity place up, along the top and down a spine beside the list
//   1600-2390  the departments write in, most severe first (icon in its colour, name, weight, weight bars;
//              Emergency's "Officials only"), 70 ms apart, 300 ms each                               lands 2390
//   2400-2700  Sanitation's row lights
//   2700-3600  its 2 leaves the row at the spine and travels back along the branch (up the spine, along
//              the top, down) into the severity place; it crosses no words                           lands 3600
// Block 3  list-priority  3800 → 5600
//   3800-4100  our report's slip comes down above the open-here place
//   4000-4600  1.2 drops from the slip into its place (it crosses no words)                          lands 4600
//   4600-5100  = 0.49 lands in its box                                                              lands 5100
//   4900-5400  the same sum before the report writes in under it, quieter: before the report: 0.180 × 2 × 1.0 = 0.36
//              (0.180 and 1.0 lit: the parts the report changed)                                     lands 5400
// Block 4  list-climb     5600 → 8300
//   5600-6000  "The chief's list" and its rows fade in with a small rise: 43 to 46, the fold, 66 to 70,
//              ours lit at 69                                                                       lands 6000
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
  treeOut: c(0, 300),
  arrive: c(0, 1100),
  frame: c(1100, 300),
  // block 2
  branch: c(1500, 500),
  rows: c(1600, 300),
  rowGap: 70,
  light: c(2400, 300),
  sevCopy: c(2700, 100),
  sevFly: c(2700, 900),
  // block 3
  slip: c(3800, 300),
  openFly: c(4000, 600),
  product: c(4600, 500),
  note: c(4900, 500),
  // block 4
  list: c(5600, 400),
  climb: c(6100, 1800),
  noteRank: c(7700, 400),
} as const

/** The blocks in order, each with its end (ms from the screen's start); the last end is the screen's len. */
export const BLOCKS: Block[] = [
  { id: 'list-arrive', end: 1500 },
  { id: 'list-severity', end: 3800 },
  { id: 'list-priority', end: 5600 },
  { id: 'list-climb', end: 8300 },
]
export const LEN = BLOCKS[BLOCKS.length - 1].end
