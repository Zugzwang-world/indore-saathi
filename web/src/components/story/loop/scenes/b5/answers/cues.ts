// "Two answers for every place tonight" (B18 SORT; docs/briefs/B18-final-polish.md, R96, C100, C112, C113, C114): the cue
// sheet, written before the scene. One screen, four blocks, one press each (R99). Times are ms from the SCREEN's start at
// rate 1; a block's motion stays under 2,500 ms and the block ends within 300 ms of its last motion (rule 1).
//
//   answers-reports   the table's top rule and "Reports tonight?" draw; the ten rows write in top to bottom in
//                     round5.rows' order (department order, a centre row under its department's top row): the agent, the
//                     department with its ×severity chip and slot, the place (a centre row: "Brilliant Convention Centre",
//                     its part beneath, smaller); each row's reports expected (three decimals) lands with its violet bar.
//                     Emergency, "Officials only", lands under the last row. No row highlighted.
//   answers-fix       "Hours to fix?" draws; each row's hours land with their bars, top to bottom. No row highlighted.
//   answers-priority  "Priority" and "expected × severity × open here" draw; each row's sum as written
//                     (a × b × c = p) writes in with its cream bar, top to bottom. No row highlighted.
//   answers-sort      the rows fly into round5.sorted's order one after another, top place first (each flies up to its
//                     place while the rows it passes step down to make way; 170 ms apart, 820 ms each), each keeping its
//                     bars; when the last has landed the four
//                     centre rows (centre: true) turn red: a band, an edge, the place's name (C112: Emergency's red).
// The crews screen (../cover/) opens on this screen's end frame: same table, same geometry (./table.tsx).
import type { Block } from '../../../engine/parts'
import { round5 } from '../../../data'

const N = round5.rows.length

/** Block 1: the head and rule, the rows writing in, their first answer. */
export const HEAD1 = { at: 0, dur: 400 }
/** Row i (round5.rows' order) writes in at ROWS.at + i * ROWS.step over ROWS.dur. */
export const ROWS = { at: 100, step: 80, dur: 350 }
/** Its reports expected lands `lag` after the row, and its bar grows over `bar` from `lag + 100`. */
export const ANS = { lag: 150, dur: 300, bar: 400 }
/** Emergency aside lands under the last row. */
export const EM = { at: ROWS.at + N * ROWS.step, dur: 350 }
const last1 = Math.max(ROWS.at + (N - 1) * ROWS.step + ANS.lag + 100 + ANS.bar, EM.at + EM.dur)
export const E1 = last1 + 200

/** Block 2: "Hours to fix?" and each row's hours (row i at FIX.at + i * FIX.step). */
export const HEAD2 = { at: E1, dur: 350 }
export const FIX = { at: E1 + 150, step: 60, dur: 300, bar: 400 }
export const E2 = FIX.at + (N - 1) * FIX.step + 100 + FIX.bar + 200

/** Block 3: "Priority", its formula, and each row's sum (factors and product write in; the bar grows after). */
export const HEAD3 = { at: E2, dur: 400 }
export const SUM = { at: E2 + 250, step: 70, dur: 400, bar: 450, barLag: 150 }
export const E3 = SUM.at + (N - 1) * SUM.step + SUM.barLag + SUM.bar + 200

/** Block 4: the sort as an insertion, top place first (the lead's round 2 list, item 1): for each place in round5.sorted,
 *  the row that belongs there flies up to it while the rows it passes step down one place to make way; a move that is
 *  already in place is skipped. Each flight is `dur` on a clean ease, `step` after the one before, so the eye can follow
 *  each; the red comes on after the last row has landed. */
export interface Move { row: number; from: number; to: number; between: number[] }
export const MOVES: Move[] = (() => {
  const seq = round5.rows.map((_, i) => i)
  const out: Move[] = []
  round5.sorted.forEach((r, p) => {
    const c = seq.indexOf(r)
    if (c < 0 || c === p) return
    const lo = Math.min(p, c), hi = Math.max(p, c)
    out.push({ row: r, from: c, to: p, between: seq.slice(c > p ? lo : lo + 1, c > p ? hi : hi + 1) })
    seq.splice(c, 1)
    seq.splice(p, 0, r)
  })
  return out
})()
export const SORT = { at: E3 + 100, step: 170, dur: 820 }
export const SORT_END = SORT.at + Math.max(0, MOVES.length - 1) * SORT.step + SORT.dur
/** The red starts as the last row lands (its last 150 ms; the press read): the sort's end, not a step of its own. */
export const RED = { at: SORT_END - 150, dur: 450 }
export const E4 = RED.at + RED.dur + 200

/** The screen's blocks: loop.json's ids, each block's end (ms from the screen's start). */
export const BLOCKS: Block[] = [
  { id: 'answers-reports', end: E1 },
  { id: 'answers-fix', end: E2 },
  { id: 'answers-priority', end: E3 },
  { id: 'answers-sort', end: E4 },
]
export const LEN = E4
