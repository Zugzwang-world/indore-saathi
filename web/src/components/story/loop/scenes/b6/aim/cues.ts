// "By 2036" (B18 ECON; beat 6's third screen; docs/briefs/B18-final-polish.md, "By 2036"). The cue sheet: three blocks,
// one press each (R99), every time in ms from the screen's start; words and layout as round 4.
//
//   1 aim-1  0 .. 1500     the economics end frame lets go, the street comes up behind, the panel; "Our aim"; 2026 and
//                          2036 (2036 lights, and the loop's year row lights 2036 with it); the first pair
//   2 aim-2  1500 .. 2200  the second pair: its arrow draws, both sides write in
//   3 aim-3  2200 .. 2900  the third pair
import type { Block } from '../../../engine/parts'
import { fig, say } from '../../../figs'

const safe = (f: () => string) => { try { return f() } catch { return '' } }
const s6 = (k: string) => safe(() => say(6, k))

/** The two column heads: this year and the horizon, the same figures as the loop's year row (2026, 2036). */
export const NOW = safe(() => fig('YEAR_NOW'))
export const THEN = safe(() => fig('YEAR_HORIZON'))

/** The three pairs, today → 2036 (loop.json beat 6 pair1_now .. pair3_then; C77: 2036 is an aim in words, no number). */
export const PAIRS: [string, string][] = [
  [s6('pair1_now'), s6('pair1_then')],
  [s6('pair2_now'), s6('pair2_then')],
  [s6('pair3_now'), s6('pair3_then')],
]

/** Block 1's landings. */
export const OPEN = {
  /** the economics end frame is gone by 250 ms, before any of the panel's words (the lead's press read, 00:01) */
  out: 250,
  /** the street and the panel come up, 150 to 500 ms */
  inAt: 150, inDur: 350,
  headAt: 300, headDur: 450,
  yearsAt: 550, yearsDur: 450,
  /** 2036 lights (and the ring's year row with it) */
  litAt: 800, litDur: 500,
}
/** A pair, from its block's start: the arrow draws, both sides write in. */
export const PAIR = { arrowAt: 0, arrowDur: 450, wordsAt: 50, wordsDur: 450 }
/** Each pair's start (pair 1 lands inside block 1). */
export const PAIR_AT = [800, 1500, 2200]

export const BLOCKS: Block[] = [
  { id: 'aim-1', end: 1500 },
  { id: 'aim-2', end: 2200 },
  { id: 'aim-3', end: 2900 },
]
export const LEN = BLOCKS[BLOCKS.length - 1].end
