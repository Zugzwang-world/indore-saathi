// Beat 4, step 1, "One tree" (8 s): the step's action as times (beat ms) and what each thing does between them.
// The timeline in words is docs/loop2/lanes/S3.md. A picture of t only.
import type { Shot } from '../../kit'
import { phase, track } from '../../kit'
import { LEAVES, NODES, ROOT } from './tree'

export const S1 = {
  start: 0,
  end: 8000,
  /** The storyboard's moments: the rows leave the sheet; the root asks its question; the crown lit. */
  keys: [1300, 2500, 4400, 8000],
  figureAt: 6000,
}

/** Each level's limbs grow over [start, dur] (level of the node they lead to; 1 is the trunk up to the root's fork). */
const LEVEL: [number, number][] = [
  [0, 0],
  [1500, 450], // the trunk
  [2750, 520], // the root's split: the stream parts, most of it to "No"
  [3480, 420],
  [4120, 330],
  [4520, 270],
  [4860, 230],
]
/** The plates of the first three levels: their questions arrive as the fork forms, and are asked (a flash) after. */
const ASK: Record<number, number> = { 1: 1950, 2: 3230, 3: 3900 }

const levelOf = (id: number) => (id === -2 ? 0 : NODES.get(id)?.level ?? 6)

/** How far the limb leading to `id` has grown (the inflow along the floor is -2). */
export function grow1(t: number, id: number): number {
  if (id === -2) return phase(t, 650, 900, 'out')
  const [s, d] = LEVEL[levelOf(id)] ?? [5000, 200]
  return phase(t, s, d, 'out')
}

/** A plate's words (levels 1 to 3): in as its fork forms, and there to the end of the step. */
export function plate1(t: number, id: number): number {
  const at = ASK[levelOf(id)]
  return at === undefined ? 0 : phase(t, at, 320, 'out')
}

/** The gate's flash as its question is asked: up fast, held, down slow. */
export function ask1(t: number, id: number): number {
  const at = ASK[levelOf(id)]
  if (at === undefined) return 0
  return track(t, [[at + 250, 0], [at + 420, 1, 'out'], [at + 900, 1], [at + 1500, 0.15, 'inOut']])
}

/** A blossom's light: on when its limb arrives; the brightest one (the busiest rows, on a festival day) last, and late. */
const HOT = LEAVES.reduce((a, b) => ((b.leaf ?? 0) > (a.leaf ?? 0) ? b : a), LEAVES[0])
export function light1(t: number, id: number): number {
  if (id === HOT?.id) return phase(t, 5350, 700, 'out')
  const [s, d] = LEVEL[levelOf(id)] ?? [5000, 200]
  return phase(t, s + d, 420, 'out')
}

/** The stream's light, and the beads in it. */
export const stream1 = (t: number) => phase(t, 1500, 500, 'out')
export const beads1 = (t: number) => phase(t, 700, 500, 'out')

/** The root's queue: the rows line up under the fork while the question is asked (1,900 to 2,600), the gate opens with
 *  the split (2,750), and the stream's own beads stay on the floor until the line has gone up (3,250). */
export const queue1 = (t: number) => ({ fill: phase(t, 1900, 700, 'out'), release: t - 2750, k: 1, holding: t < 3250 })

/** The rows that leave the sheet first, one by one (a group: the first at once, the rest in a rush). */
export const LEAVING = [700, 860, 960, 1040, 1110]

/**
 * The camera's one idea: it travels with the rows, from the sheet in the history bay along the floor to the trunk, and
 * rises with the tree as it grows, landing on the whole crown (an ease out: it arrives, it does not stop dead).
 */
const R = ROOT ?? { x: 800, y: 640 }
export const SHOTS1: Shot[] = [
  { at: 0, x: -360, y: 470, zoom: 0.7 },
  { at: 700, x: -360, y: 470, zoom: 0.7 },
  { at: 2300, x: R.x + 60, y: 600, zoom: 1.12, ease: 'inOut' },
  { at: 3000, x: R.x + 40, y: 585, zoom: 1.12, ease: 'inOut' },
  { at: 5800, x: 800, y: 452, zoom: 1, ease: 'out' },
]
