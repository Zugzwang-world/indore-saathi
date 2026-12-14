// Beat 4's first screen, "Decision trees learn the patterns" (B18 TREE; docs/briefs/B18-final-polish.md, the tree screen,
// R93, R94, C109; docs/polish/lanes/TREE.md). THE CUE SHEET, written before the drawing: six blocks, one press each (R99).
// Every time is ms from the screen's start; one.tsx reads every time from here (one source).
//
//   block        end     what lands, in order (ms from the block's start)
//   tree-q1      2400    0-800 the tree draws, quiet, level by level; 600-900 box 1 lights with its badge; 800-1200
//                        question 1 writes in on the right, bright; 1300-1600 "Tonight: 1"; 1700-2000 its answer, No, and
//                        1700-2200 the taken branch draws to box 2 with a small "No" on it
//   tree-q2..q5  +1700   each: 0-400 the line before dims and box k lights with its badge; 200-600 question k writes in;
//                        600-900 "Tonight: N"; 1000-1300 Yes or No, and 1000-1500 the taken branch with its small Yes or No
//                        (block 5's branch reaches the leaf, unlit)
//   tree-answer  +2000   0-400 the five lines dim; 0-300 the leaf lights (the path's end); 300-700 the answer panel; 500-1100
//                        0.203, large and bold; 900-1300 "reports expected tonight"; 1100-1500 what it is the answer for;
//                        1400-1800 "0.180 without tonight's report"
//
// Each block ends 200 ms after its last motion; nothing moves between presses.
import { round5 } from '../../data'

/** One question block's inner times (ms from its start). Block 1 also draws the tree first, so its times are later. */
export interface QTimes { box: number; q: number; tonight: number; answer: number; branch: number; label: number; dim: number; end: number }
const Q1: QTimes = { dim: 0, box: 600, q: 800, tonight: 1300, answer: 1700, branch: 1700, label: 1900, end: 2400 }
const QK: QTimes = { dim: 0, box: 0, q: 200, tonight: 600, answer: 1000, branch: 1000, label: 1200, end: 1700 }
/** How long each kind of landing takes. */
export const DUR = { draw: 800, box: 300, q: 400, tonight: 300, answer: 300, branch: 500, label: 300, dim: 400 } as const
/** The answer block's inner times (ms from its start). */
export const A_IN = { dim: 0, leaf: 0, panel: 300, fig: 500, figDur: 600, words: 900, meaning: 1100, before: 1400, end: 2000 } as const

export const NQ = round5.tree.questions.length
/** Where block k (0..NQ) starts, and its question times as absolute ms from the screen's start. */
const starts: number[] = []
{
  let s = 0
  for (let k = 0; k < NQ; k++) { starts.push(s); s += (k === 0 ? Q1 : QK).end }
  starts.push(s)
}
export const blockStart = (k: number) => starts[Math.max(0, Math.min(NQ, k))]
/** Question k's times (0-based), absolute. */
export const qAt = (k: number): QTimes => {
  const b = k === 0 ? Q1 : QK, s = blockStart(k)
  return { dim: s + b.dim, box: s + b.box, q: s + b.q, tonight: s + b.tonight, answer: s + b.answer, branch: s + b.branch, label: s + b.label, end: s + b.end }
}
/** The answer block, absolute. */
export const ansAt = (() => {
  const s = blockStart(NQ)
  return { start: s, dim: s + A_IN.dim, leaf: s + A_IN.leaf, panel: s + A_IN.panel, fig: s + A_IN.fig, figEnd: s + A_IN.fig + A_IN.figDur, words: s + A_IN.words, meaning: s + A_IN.meaning, before: s + A_IN.before, end: s + A_IN.end }
})()
/** The six blocks, loop.json's ids, each with its end. */
const IDS = [...round5.tree.questions.map((_, k) => `tree-q${k + 1}`), 'tree-answer']
export const TREE_BLOCKS = IDS.map((id, k) => ({ id, end: k < NQ ? qAt(k).end : ansAt.end }))
export const TREE_LEN = ansAt.end

// ---- the layout both one.tsx and LIST read (scene units, the 1600 x 900 safe area) ----------------------------------------

/** The walk: one numbered line a question, on the right half; each line is a badge, the question on two lines, and
 *  "Tonight: N" over Yes or No at the right edge. */
export const WALK = { x: 800, right: 1576, top: 74, pitch: 104, lead: 40, badge: { w: 46, h: 34 } } as const
/** The answer panel, lower right: 0.203 on its left edge, its words under it, then the figure without tonight's report. */
export const PANEL = { x: 800, y: 594, w: 776, h: 290, pad: 44, size: 132 } as const
const FIG_X = PANEL.x + PANEL.pad
export const FIG_Y = 726
/** 0.203's drawn width at PANEL.size in Nunito 800, measured (getBBox on the end frame at 1920x1080, 13 Dec 23:20 IST:
 *  351.05 units; est() said 358). */
const FIG_W = 351

/** B18 (the lead's seam, kept by TREE): where 0.203 rests at the end of the tree screen, in the scene's 1600x900 units: the
 *  centre of the figure's baseline and its font size (measured: x 844 + 351 / 2, baseline 726, size 132). LIST starts its
 *  figure here and imports nothing else from this file. */
export const ANSWER_AT = { x: FIG_X + FIG_W / 2, y: FIG_Y, size: PANEL.size }
export const ANSWER_LEFT = FIG_X
