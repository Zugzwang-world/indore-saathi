// Beat 4, step 3, "17 models" (7 s): the grove gathers into one tree, the Sanitation model, and its lantern lights; the
// other sixteen grow beside it one at a time, as a group: the rest of "How many reports tonight?" in the left bed, "How
// long to fix?" in the right, and "Is this report real?" last and set apart in front. Each tree's size is its model's
// true tree count. The tree count settles on 1,927 and the model count on 17.
import type { Shot } from '../../kit'
import { hash, phase, rush } from '../../kit'
import { PATCHES, type Patch } from './grove'

export const S3 = {
  start: 15000,
  end: 22000,
  keys: [16500, 18300, 22000],
  figureAt: 20000,
}

/** The pool and step 2's words leave first. */
export const leave3 = (t: number) => phase(t, 15000, 380, 'out')

/**
 * Tree i of the grove gathering into the Sanitation model's one tree: in small groups (three rows of the avenue, 18
 * trees, the nearest first) 65 ms apart, each tree a little after its neighbours, so they overlap and never all move
 * at once. Each flies on an arc (ARC3 units high at the front, less far back).
 */
/** Patch p growing (its trees from the middle out), and its lantern forming after. */
const P0 = 16400, SPREAD = 2500
export function patchStart(p: Patch): number {
  if (p.order === 0) return 15250
  return P0 + rush(p.order - 1, PATCHES.length - 1, SPREAD, 5) + (p.kind === 'doubt' ? 250 : 0)
}

/**
 * The forest gathers into the seventeen groves, never empties (list 3, the board critic): the grove's trees are dealt
 * out to the seventeen in turn ("Together they make 17 models"), and each tree stays standing until its grove is about
 * to land, then flies into it on an arc, so the stage is never bare.
 */
const BY_ORDER = [...PATCHES].sort((a, b) => a.order - b.order)
export const gatherTo = (i: number): Patch => BY_ORDER[Math.max(0, i) % BY_ORDER.length] ?? PATCHES[0]
export const gather3 = (t: number, i: number, _n: number) => {
  if (i <= 0) return phase(t, 15250, 850, 'inOut')
  const p = gatherTo(i)
  const at = p.order === 0 ? 15250 + hash(i, 7) * 300 : patchStart(p) - 650 + hash(i, 7) * 180
  return phase(t, at, 800, 'inOut')
}
export const ARC3 = 90
export const patch3 = (t: number, p: Patch) => (p.order === 0 ? phase(t, 15250, 1500, 'inOut') : phase(t, patchStart(p), 650, 'out'))
export const lantern3 = (t: number, p: Patch) => phase(t, patchStart(p) + (p.order === 0 ? 1300 : 450), 520, 'out')

/** The groups' names, as each group is mostly there. */
export const groupLabel3 = (t: number, kind: Patch['kind']) => phase(t, kind === 'demand' ? 17300 : kind === 'ttf' ? 18500 : 19250, 420, 'out')

/** The count line counts as the patches arrive, and lands on the files' figures; then LightGBM and "Trained once". */
// It appears when the second model has landed, so it never reads "1 models".
const SECOND = PATCHES.find((p) => p.order === 1)
const TOTAL_AT = SECOND ? patchStart(SECOND) + 650 : 16600
export const total3 = (t: number) => phase(t, TOTAL_AT, 320, 'out')
export const lgbm3 = (t: number) => phase(t, 19500, 400, 'out')
export const once3 = (t: number) => phase(t, 19750, 450, 'out')

/** The camera's one idea: it settles over the three beds, the lanterns at the frame's middle. */
export const SHOTS3: Shot[] = [
  { at: 15000, x: 800, y: 504, zoom: 1.13 },
  { at: 17600, x: 800, y: 686, zoom: 1.1, ease: 'inOut' },
  { at: 19600, x: 800, y: 690, zoom: 1.1, ease: 'out' },
]
