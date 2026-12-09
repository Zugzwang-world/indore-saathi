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
}

const MODELS = figs.models ?? []
const ORDER_AGENT = MODELS.filter((m) => m.kind === 'demand').map((m) => m.agent)
const MOST = Math.max(1, ...MODELS.map((m) => m.trees))

/** A tree's real size for its count: its area in proportion to the count (by the square root), the smallest still a tree. */
export const sizeFor = (trees: number) => 0.1 + 0.16 * Math.sqrt(trees / MOST)

/** How many trees a model's bundle shows: its lantern tree and one more for about every 33 of its trees (1 to 8). */
export const bundleOf = (trees: number) => Math.max(1, Math.min(8, Math.round(trees / 33)))

/**
 * The garden of seventeen (list 3: countable, spaced, no overlap): three groups under their questions, "How many
 * reports tonight?" on the left and "How long to fix?" on the right, each two rows of four (the back row set between
 * the front row's gaps), the same agent at the same place in each; "Is this report real?" alone in front, between them.
 */
export const BED = {
  rows: [0, 0.48],
  cols: [[0.28, 0.46, 0.64, 0.82], [0.37, 0.55, 0.73, 0.91]],
  // List 4: the one apart stands in its own place between the two groups, a little back, with its name under it and
  // above the floor's line (never under the baseline).
  doubt: { u: 0, d: 0.3 },
}
export const PATCHES: Patch[] = (() => {
  const out: Patch[] = []
  MODELS.forEach((m) => {
    if (m.kind === 'doubt') {
      const p = place(BED.doubt.u, BED.doubt.d, sizeFor(m.trees))
      out.push({ id: m.id, kind: m.kind, agent: null, trees: m.trees, ...p, ds: grovePoint(BED.doubt.u, BED.doubt.d).s, order: 0 })
      return
    }
    const side = m.kind === 'demand' ? -1 : 1
    const i = Math.max(0, ORDER_AGENT.indexOf(m.agent))
    const row = Math.min(1, Math.floor(i / 4))
    const d = BED.rows[row] ?? 0.48
    const u = side * (BED.cols[row]?.[i % 4] ?? 0.5)
    const p = place(u, d, sizeFor(m.trees))
    out.push({ id: m.id, kind: m.kind, agent: m.agent, trees: m.trees, ...p, ds: grovePoint(u, d).s, order: 0 })
  })
  // Arrival: the Sanitation model first (it is the grove we watched grow), then its bed from the front back, then the
  // other bed, then the one set apart, last.
  const rank = (p: Patch) => (p.id === figs.tree?.model ? 0 : p.kind === 'demand' ? 1 : p.kind === 'ttf' ? 2 : 3)
  out.sort((a, b) => rank(a) - rank(b) || b.y - a.y || a.x - b.x)
  out.forEach((p, i) => (p.order = i))
  return out
})()

export const SAN_PATCH = PATCHES.find((p) => p.id === figs.tree?.model) ?? PATCHES[0]

/** Where a model's lantern hangs: in the middle of its tree's crown, so a model reads as one thing, its trees and its
 *  light (the crown's middle is 300 above the foot at s 1). */
export const lanternAt = (p: Patch): { x: number; y: number } => ({ x: p.x - CROWN_DX * p.s * NARROW, y: p.y - 380 * p.s })

/** The group's name sits on the floor in front of its front row, clear of the floor's channel (y 816). */
export const bedFront = (kind: 'demand' | 'ttf') => {
  const p = grovePoint((kind === 'demand' ? -1 : 1) * 0.55, 0)
  return { x: p.x, y: p.y + 26 }
}

/** The one tree's foot in step 1 (on the front line). */
export const TREE_FOOT = { x: 800, y: FLOOR }
