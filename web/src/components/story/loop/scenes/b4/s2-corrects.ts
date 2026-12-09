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
export const back2 = (t: number) => anticipate(t, 8250, 1500, 0.05)

/** The pool: it gathers from the tree's foot, then holds its size (the first tree's error, 1 by the file's scale). */
export const pool2 = (t: number) => phase(t, 9200, 700, 'out')

/**
 * When tree i (0 the one tree) appears. The first four one at a time, each gap shorter than the last (each is its own
 * moment: its sip is large enough to see), then the rest faster and faster, the last of them at G1.
 */
const FIRST = [10000, 10640, 11160, 11560, 11880]
const G1 = 13000, POW = 1.7
const T: number[] = (() => {
  const out = [0]
  for (let i = 1; i < N_TREES; i++) {
    if (i <= FIRST.length) { out.push(FIRST[i - 1]); continue }
    const u = (i - FIRST.length) / Math.max(1, N_TREES - 1 - FIRST.length)
    const a = FIRST[FIRST.length - 1] + 220
    out.push(a + (G1 - a) * Math.pow(u, 1 / POW))
  }
  return out
})()
export const treeAt = (i: number): number => (i <= 0 ? 0 : T[Math.min(i, T.length - 1)])
/** The sip's length: a new tree's drink takes this long, and the pool follows it. */
const SIP = 320
/** How many trees stand at t (1 to N_TREES), fractional while one drinks. */
export function count2(t: number): number {
  if (t < FIRST[0] - SIP) return 1
  let n = 1
  for (let i = 1; i < T.length; i++) {
    if (t < T[i] - SIP) break
    n += phase(t, T[i] - SIP, SIP, 'inOut')
  }
  return n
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

/** The camera's one idea: down to the floor with the stepping tree, so the grove stands over its pool. */
export const SHOTS2: Shot[] = [
  { at: 8000, x: 800, y: 452, zoom: 1 },
  { at: 8250, x: 800, y: 452, zoom: 1.015, ease: 'inOut' },
  { at: 9800, x: 800, y: 640, zoom: 1.12, ease: 'inOut' },
  { at: 13200, x: 800, y: 650, zoom: 1.08, ease: 'out' },
]
