// Beat 4, step 3, "17 models" (7 s): the grove gathers into one tree, the Sanitation model, and its lantern lights; the
// other sixteen grow beside it one at a time, as a group: the rest of "How many reports tonight?" in the left bed, "How
// long to fix?" in the right, and "Is this report real?" last and set apart in front. Each tree's size is its model's
// true tree count. The tree count settles on 1,927 and the model count on 17.
import type { Shot } from '../../kit'
import { hash, phase, rush } from '../../kit'
import { COL0, COLW, FIELD, PATCHES, lanternAt, type Patch } from './grove'

export const S3 = {
  start: 15000,
  end: 22000,
  keys: [16500, 18300, 22000],
  figureAt: 20000,
}

/** The pool and step 2's words leave first. */
export const leave3 = (t: number) => phase(t, 15150, 800, 'inOut')
/** List 5: the forest is the first grove: it shrinks as one into the Sanitation grove's place while the camera pulls
 *  back, then hands over to that grove drawn as the others are (one tree for every 20). */
export const shrink3 = (t: number) => phase(t, 16050, 550, 'inOut')
/** List 7: the forest compresses as one into one large model in the centre of the light (it then holds, 15.9 to 16.55 s). */
export const gatherMid3 = (t: number) => phase(t, 15100, 800, 'inOut')
export const swap3 = (t: number) => phase(t, 16550, 100, 'inOut')

/**
 * Tree i of the grove gathering into the Sanitation model's one tree: in small groups (three rows of the avenue, 18
 * trees, the nearest first) 65 ms apart, each tree a little after its neighbours, so they overlap and never all move
 * at once. Each flies on an arc (ARC3 units high at the front, less far back).
 */
/** Patch p growing (its trees from the middle out), and its lantern forming after. */
const P0 = 16650, SPREAD = 2200
export function patchStart(p: Patch): number {
  if (p.order === 0) return 16550
  // List 10: a wave along each row, left to right, the two rows together (the back row a beat behind), the one apart last.
  if (p.kind === 'doubt') return P0 + 7 * 170 + 400
  return P0 + Math.round((p.x - COL0) / COLW) * 170 + (p.kind === 'ttf' ? 90 : 0)
}

/**
 * The forest gathers into the seventeen groves, never empties (list 3, the board critic): the grove's trees are dealt
 * out to the seventeen in turn ("Together they make 17 models"), and each tree stays standing until its grove is about
 * to land, then flies into it on an arc, so the stage is never bare.
 */
const BY_ORDER = [...PATCHES].sort((a, b) => a.order - b.order)
/** List 4: the forest itself breaks apart into the seventeen, nothing left over: the avenue is cut into seventeen runs
 *  of neighbouring trees (nearest first), and each run flies together on its arc to its grove's place. */
export const gatherTo = (i: number): Patch => {
  const n = Math.max(2, FIELD.length)
  const c = Math.min(BY_ORDER.length - 1, Math.floor((Math.max(1, i) - 1) * BY_ORDER.length / (n - 1)))
  return BY_ORDER[c] ?? PATCHES[0]
}
/** List 5: the forest no longer flies apart (it shrinks as one, shrink3); kept at 0 for the grove's drawing. */
export const gather3 = (_t: number, _i: number, _n: number) => 0
void hash; void rush
export const ARC3 = 90
export const patch3 = (t: number, p: Patch) => (p.order === 0 ? swap3(t) : phase(t, patchStart(p), 520, "out"))
/** List 6: the moment a grove lands (it is all but grown): the models count ticks then, with a small drop. */
export const landAt = (p: Patch) => (p.order === 0 ? 16600 : patchStart(p) + 60)
export const lantern3 = (t: number, p: Patch) => patch3(t, p)
/** "Trained once" (list 5): all seventeen lanterns light in one sweep, left to right, and stay lit (no band of light). */
// Round 6: one bright sweep along the strip (RUN0 to RUN1), then all seventeen light at the same moment and lock.
export const RUN0 = 19300, RUN1 = 20400
export const litAt = (_p: Patch) => RUN1 + 60
export const lit3 = (t: number, p: Patch) => phase(t, litAt(p), 520, "out")
/** List 6: the sweep is brighter: each lantern flares as the light reaches it, then locks on at its steady glow. */
// Light pass (critic A, 4.3): one clear flare as the sweep ends, all seventeen at once: up in about 100 ms,
// bright for about 300 ms, then settling over about half a second to the end glow. Timing of the step unchanged.
export const flare3 = (t: number, p: Patch) => phase(t, litAt(p) - 40, 110, "out") * (1 - phase(t, litAt(p) + 300, 480, "inOut"))

/** The groups' names, as each group is mostly there. */
/** List 4: a group's name arrives at full strength only once its group is complete (its last grove has landed). */
export const groupDone = (kind: Patch["kind"]) => Math.max(...PATCHES.filter((p) => p.kind === kind).map((p) => landAt(p)))
export const groupLabel3 = (t: number, kind: Patch['kind']) => phase(t, groupDone(kind), 380, 'out')
/** A group's patch of ground, laid as its first grove lands. */
export const ground3 = (t: number, kind: Patch['kind']) => phase(t, Math.min(...PATCHES.filter((p) => p.kind === kind).map((p) => patchStart(p))) - 200, 500, 'out')
/** "Trained once" as a picture (list 4): one pass of light rises through all seventeen at the same moment, then goes. */
export const pass3 = (t: number) => phase(t, 19650, 1000, 'inOut')

/** The count line counts as the patches arrive, and lands on the files' figures; then LightGBM and "Trained once". */
// It appears when the second model has landed, so it never reads "1 models".
const SECOND = PATCHES.find((p) => p.order === 1)
const TOTAL_AT = SECOND ? landAt(SECOND) : 16600
export const total3 = (t: number) => phase(t, TOTAL_AT, 320, 'out')
export const lgbm3 = (t: number) => phase(t, 19500, 400, 'out')
export const once3 = (t: number) => phase(t, 20650, 450, 'out')

/** The camera's one idea: it settles over the three beds, the lanterns at the frame's middle. */
// List 5: 4.2's hold stays still to its end (no reframe at 7 s); then one pull back, as the forest shrinks into its grove.
export const SHOTS3: Shot[] = [
  { at: 15000, x: 798, y: 631, zoom: 1.53 },
  { at: 15250, x: 798, y: 631, zoom: 1.53 },
  { at: 16100, x: 800, y: 427, zoom: 1, ease: 'inOut' },
]
