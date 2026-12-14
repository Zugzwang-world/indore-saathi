// "The economics of the model" (B18 ECON; beat 6's second screen; docs/briefs/B18-final-polish.md, "The economics of the
// model", R100). The cue sheet, written before the scene: four blocks, one press each (R99), every time in ms from the
// screen's start. The scene reads every time from here (one source); the lane file (docs/polish/lanes/ECON.md) prints it.
//
//   1 econ-figure  0 .. 1700     the figure: "₹X" rises in at the centre, "per query" under it, then the small print
//                                (what it is, what it was measured on) and the sum (U USD × R ₹ per USD (13 Dec))
//   2 econ-hears   1700 .. 3950  the Hears part comes on large at the centre, holds, goes back to its place on the left,
//                                and a thin line joins it to the figure
//   3 econ-thinks  .. 6200       the same, "Understands and replies", to its place above the figure
//   4 econ-speaks  .. 8450       the same, "Speaks", to its place on the right
import type { Block } from '../../../engine/parts'

/** Block 1's landings (ms from the screen's start). */
export const FIGURE = {
  /** the figure rises 14 units and fades in */
  at: 400, dur: 700,
  /** "per query" writes in under it */
  perAt: 800, perDur: 450,
  /** the small print and the sum write in together */
  smallAt: 1100, smallDur: 450,
  end: 1700,
}

/** One part's block, in ms from the block's start: it comes on large (in), is held, goes back to its place (back), and
 *  its line to the figure draws (line). The block ends 100 ms after the line lands. */
export const PART = {
  in: 450,
  backAt: 1400, backDur: 650,
  lineAt: 1850, lineDur: 300,
  len: 2250,
}

/** The three parts in the order they land, each with its block id (loop.json) and its block's start. */
export const PART_IDS = ['hear', 'think', 'speak'] as const
export type PartId = (typeof PART_IDS)[number]
export const BLOCK_OF: Record<PartId, string> = { hear: 'econ-hears', think: 'econ-thinks', speak: 'econ-speaks' }
export const START: Record<PartId, number> = {
  hear: FIGURE.end,
  think: FIGURE.end + PART.len,
  speak: FIGURE.end + 2 * PART.len,
}

export const BLOCKS: Block[] = [
  { id: 'econ-figure', end: FIGURE.end },
  ...PART_IDS.map((p) => ({ id: BLOCK_OF[p], end: START[p] + PART.len })),
]
export const LEN = BLOCKS[BLOCKS.length - 1].end
