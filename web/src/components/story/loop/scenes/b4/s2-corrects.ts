// Beat 4, step 2, "Each new tree corrects the last" (7 s): the one tree steps back; what it still gets wrong gathers as
// a dark pool at its foot; each new tree grows beside it and drinks from the pool its true share of what is left
// (figs.tree.still_wrong), big sips first, tiny ones later; the pool settles at the file's last value and never runs dry.
import type { Shot } from '../../kit'
import { anticipate, phase } from '../../kit'
import { figs } from '../../figs'
import { FIELD } from './grove'

export const S2 = {
  start: 8000,
  end: 15000,
  keys: [9600, 11000, 13200, 15000],
  figureAt: 13000,
}

/** The true series: what is still wrong after each tree, against the first tree's. */
export const STILL = figs.tree?.still_wrong ?? []
export const N_TREES = Math.max(1, STILL.length || FIELD.length)

/** The one tree stepping back: 0 where it grew, 1 at its place in the grove (a small lean forward first). */
export const back2 = (t: number) => anticipate(t, 8150, 1350, 0.06)

/** The pool: it gathers from the tree's foot, then holds its size (the first tree's error, 1 by the file's scale). */
export const pool2 = (t: number) => phase(t, 9150, 650, 'out')

/** When tree i (0 the one tree) appears: one at a time at first, then faster and faster: i trees by T(i). */
const G0 = 9900, G1 = 13000, POW = 2.5
export function treeAt(i: number): number {
  if (i <= 0) return 0
  const u = Math.pow(i / Math.max(1, N_TREES - 1), 1 / POW)
  return G0 + (G1 - G0) * u
}
/** How many trees stand at t (1 to N_TREES), fractional for the one growing. */
export function count2(t: number): number {
  if (t < G0) return 1
  if (t >= G1) return N_TREES
  const u = (t - G0) / (G1 - G0)
  return 1 + (N_TREES - 1) * Math.pow(u, POW)
}
/** What is still wrong at t: the series at the trees standing, between two trees eased along the sip. */
export function still2(t: number): number {
  if (!STILL.length) return 1
  const n = count2(t)
  const i = Math.min(STILL.length - 1, Math.floor(n) - 1)
  const j = Math.min(STILL.length - 1, i + 1)
  const k = n - Math.floor(n)
  return STILL[i] + (STILL[j] - STILL[i]) * k
}
/** A tree's sip: the drop it makes, as a share of the first tree's error. */
export const drop = (i: number) => (i <= 0 || i >= STILL.length ? 0 : STILL[i - 1] - STILL[i])

/** "Each new tree corrects the last", once, as the second tree drinks; "Still wrong" with the pool. */
export const label2 = (t: number) => phase(t, 10150, 420, 'out')
export const wrongLabel2 = (t: number) => phase(t, 9500, 400, 'out')

/** The camera's one idea: a pull back, so the one tree becomes the first of many. */
export const SHOTS2: Shot[] = [
  { at: 8000, x: 800, y: 452, zoom: 1 },
  { at: 8250, x: 800, y: 452, zoom: 1.015, ease: 'inOut' },
  { at: 10400, x: 800, y: 470, zoom: 0.94, ease: 'inOut' },
  { at: 13200, x: 812, y: 466, zoom: 0.92, ease: 'out' },
]
