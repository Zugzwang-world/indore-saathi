// Beat 4's grove and its seventeen (B14 S3): where every tree stands, on SETS's garden floor, which recedes to a
// horizon (grovePoint: u across, d into the distance, s the size a thing standing there is drawn). Step 2: the one tree
// steps back into the garden and the Sanitation model's other trees grow around and behind it, nearest first. Step 3:
// they gather into one tree, the Sanitation model, and sixteen more stand beside it, each one tree sized by its model's
// true tree count (figs.models[].trees), in three beds as the brief names them. Pure geometry: no clock.
import type { AgentId } from '../../../../../../shared/types'
import { figs } from '../../figs'
import { hash } from '../../kit'
import { grovePoint } from '../../sets'
import { FLOOR } from './tree'

export interface Slot { x: number; y: number; s: number }

/** A grove tree is the one tree drawn narrower (its crown 0.62 as wide), so a bed of them reads as trees, not a carpet. */
export const NARROW = 0.62

/** The one tree is drawn about its foot, which stands 146 right of its crown's middle (at s 1): a slot names where the
 *  crown's middle is over the floor, and its x is moved so the crown is centred there. */
const CROWN_DX = 146
const place = (u: number, d: number, size = 1): Slot => {
  const p = grovePoint(u, d)
  const s = p.s * size
  return { x: p.x + CROWN_DX * s * NARROW, y: p.y, s }
}

/** Step 2: the one tree steps back into the garden, to the grove's front middle; the others grow after it. */
const D_FRONT = 0.42
export const GROVE_SIZE = 0.72
export const STEP_BACK: Slot = place(0, D_FRONT, GROVE_SIZE)

const N_SAN = figs.models?.find((m) => m.id === figs.tree?.model)?.trees ?? figs.models?.[0]?.trees ?? 0

/**
 * The grove runs back from the one tree to the horizon as an avenue: two trees each side of an open aisle, rows wider
 * apart in front and crowding towards the horizon as a level field does (two a side, so all of it stays inside the frame), each row filled from the aisle outwards. The
 * aisle keeps the one tree alone at its head, with nothing behind it but the horizon (a column of trees down the
 * middle drew every far trunk into one fan at the vanishing point). All the same tree at the same real size, so the
 * far ones are small by distance alone. Seeded jitter, so no row is a ruler line.
 */
const PER_SIDE = 2
const AISLE = 0.36
const GAP = 0.42
export const FIELD: Slot[] = (() => {
  const out: Slot[] = [STEP_BACK]
  const rows = Math.ceil((N_SAN - 1) / (2 * PER_SIDE))
  for (let r = 0; r < rows && out.length < N_SAN; r++) {
    const d = D_FRONT + (1 - D_FRONT) * Math.pow(r / Math.max(1, rows - 1), 0.55)
    for (let j = 0; j < 2 * PER_SIDE && out.length < N_SAN; j++) {
      const side = j % 2 ? 1 : -1
      const k = j >> 1
      const u = side * (AISLE + k * GAP + (r % 2 ? 0.14 : 0)) + (hash(r, j + 11) - 0.5) * 0.14
      const dd = Math.min(1, d + (hash(j + 5, r) - 0.5) * 0.012)
      out.push(place(u, dd, GROVE_SIZE))
    }
  }
  // Drawn far to near by the caller; kept here nearest first (the order they grow in).
  return out
})()

export type ModelKind = 'demand' | 'ttf' | 'doubt'
/** One of the seventeen: one tree, sized by its model's true tree count, standing in its bed, its lantern in its crown. */
export interface Patch {
  id: string
  kind: ModelKind
  agent: AgentId | null
  trees: number
  /** The tree's feet on the floor and its drawn scale (its size for its count times its depth's). */
  x: number
  y: number
  s: number
  /** Its depth's scale alone (for the lantern, which is the same size in every bed). */
  ds: number
  /** Its order of arrival in step 3 (0 the Sanitation model, the grove we watched grow). */
  order: number
  /** How many trees it is drawn with (one for every PER_TREE of its trees) and its width. */
  n: number
  w: number
}

const MODELS = figs.models ?? []
const ORDER_AGENT = MODELS.filter((m) => m.kind === 'demand').map((m) => m.agent)
const MOST = Math.max(1, ...MODELS.map((m) => m.trees))

/** A tree's real size for its count: its area in proportion to the count (by the square root), the smallest still a tree. */
export const sizeFor = (trees: number) => 0.1 + 0.16 * Math.sqrt(trees / MOST)

/** How many trees a model's bundle shows: its lantern tree and one more for about every 33 of its trees (1 to 8). */
export const bundleOf = (trees: number) => Math.max(1, Math.min(8, Math.round(trees / 33)))

/**
 * The garden of seventeen (list 5, size in proportion): every grove is drawn with one tree for every 20 of its model's
 * trees, all trees the same size, so a grove's size follows its tree count and the whole 1,927 stands visibly larger
 * than the 199 we watched grow (that forest shrinks into the first grove). Two terraces: "How long to fix?" behind,
 * "How many reports tonight?" in front, each a row of eight; "Is this report real?" alone at the back terrace's end.
 * Each grove is up to three rows deep (the back rows the dark tree). In the step 3 camera's units (zoom 1).
 */
export const PER_TREE = 20
export const TREE_S = 0.2
const COL = 58
const GROVE_GAP = 96
const TERRACE = { ttf: 452, demand: 724 }
const drawnOf = (trees: number) => Math.max(1, Math.round(trees / PER_TREE))
const ROWS = 5
const colsOf = (n: number) => Math.ceil(n / ROWS)
export const PATCHES: Patch[] = (() => {
  const out: Patch[] = []
  const row = (kind: 'demand' | 'ttf') => MODELS.filter((m) => m.kind === kind)
    .sort((a, b) => ORDER_AGENT.indexOf(a.agent) - ORDER_AGENT.indexOf(b.agent))
  for (const kind of ['ttf', 'demand'] as const) {
    const ms = row(kind)
    const width = ms.reduce((a, m) => a + colsOf(drawnOf(m.trees)) * COL, 0) + GROVE_GAP * (ms.length - 1)
    let x = (kind === 'ttf' ? 670 : 800) - width / 2
    for (const m of ms) {
      const n = drawnOf(m.trees), w = colsOf(n) * COL
      out.push({ id: m.id, kind, agent: m.agent, trees: m.trees, x: x + w / 2, y: TERRACE[kind], s: TREE_S, ds: 0.42, order: 0, n, w })
      x += w + GROVE_GAP
    }
  }
  const doubt = MODELS.find((m) => m.kind === 'doubt')
  if (doubt) {
    const n = drawnOf(doubt.trees)
    out.push({ id: doubt.id, kind: 'doubt', agent: null, trees: doubt.trees, x: 1444, y: TERRACE.ttf, s: TREE_S, ds: 0.42, order: 0, n, w: colsOf(n) * COL })
  }
  // Arrival: the Sanitation model first (the forest we watched grow), then the front terrace left to right, then the
  // back terrace, then the one apart, last.
  const rank = (p: Patch) => (p.id === figs.tree?.model ? 0 : p.kind === 'demand' ? 1 : p.kind === 'ttf' ? 2 : 3)
  out.sort((a, b) => rank(a) - rank(b) || a.x - b.x)
  out.forEach((p, i) => (p.order = i))
  return out
})()

export const SAN_PATCH = PATCHES.find((p) => p.id === figs.tree?.model) ?? PATCHES[0]

/** Tree j of grove p: its foot and scale (front row first; the back rows set between, a little up, smaller, dark). */
export function groveTree(p: Patch, j: number): { x: number; y: number; s: number; far: boolean } {
  const cols = Math.max(1, colsOf(p.n))
  const r = Math.floor(j / cols), c = j % cols
  const x = p.x - p.w / 2 + COL / 2 + c * COL + (r % 4 === 1 ? COL / 4 : r % 4 === 3 ? -COL / 4 : 0)
  const s = p.s * (1 - 0.06 * r)
  return { x: x + CROWN_DX * s * NARROW, y: p.y - 13 * r, s, far: r > 0 }
}

/** Where a model's lantern hangs: just over its grove's crowns, in the middle. */
export const lanternAt = (p: Patch): { x: number; y: number } => ({ x: p.x, y: p.y - 32 - 600 * p.s - 26 })

/** A terrace's name sits under its row, on the terrace's own ground. */
export const bedFront = (kind: 'demand' | 'ttf') => {
  const ps = PATCHES.filter((p) => p.kind === kind)
  const x0 = Math.min(...ps.map((p) => p.x - p.w / 2)), x1 = Math.max(...ps.map((p) => p.x + p.w / 2))
  return { x: (x0 + x1) / 2, y: TERRACE[kind] + 46, x0, x1, top: TERRACE[kind] - 600 * TREE_S - 112 }
}

/** The one tree's foot in step 1 (on the front line). */
export const TREE_FOOT = { x: 800, y: FLOOR }
