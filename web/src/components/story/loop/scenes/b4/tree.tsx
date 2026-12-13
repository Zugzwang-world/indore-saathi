// Beat 4's tree, B18 (TREE; docs/briefs/B18-final-polish.md, the tree screen, R93, C109): tree 0 of the Sanitation model
// (figs.tree.nodes, 29 boxes), whole, tidy and quiet. Laid out so nothing reads as placed at random: six levels at one equal
// pitch; every leaf on the last level, evenly spaced, in order (Yes on the left, No on the right); every question box
// centred over its two children, so each fork is symmetric; every fork's bar on one line per level. No number, no
// threshold, no word inside it. Geometry and the quiet tree only; one.tsx lights tonight's path. A picture of t.
import { memo } from 'react'
import { alpha } from '../../art'
import { round5 } from '../../data'
import { C } from '../../engine/kit'
import { figs, type FigNode } from '../../figs'

// ---- the layout (safe-area units, 1600 x 900) ----------------------------------------------------------------------------
export const TREE = { x0: 50, x1: 750, y0: 80, pitch: 150 } as const
/** Level l's centre line (1 = the root, 6 = the leaves). */
export const LEVEL_Y = (l: number) => TREE.y0 + (l - 1) * TREE.pitch
export const LEAF_LEVEL = 6
/** A question box, and a leaf (the end of a path). */
export const BOX = { w: 46, h: 34, r: 8 } as const
export const LEAF = { w: 22, h: 14, r: 5 } as const

export const NODES = figs.tree.nodes
const BY = new Map<number, FigNode>(NODES.map((n) => [n.id, n]))
export const nodeOf = (id: number) => BY.get(id)
export const isLeaf = (n: FigNode) => n.yes === undefined || n.no === undefined

/** Leaves take even slots in order (Yes before No); a box sits at the middle of its two children. */
export const POS: Map<number, { x: number; y: number }> = (() => {
  const slot = new Map<number, number>()
  let k = 0
  const walk = (id: number): number => {
    const n = BY.get(id)
    if (!n) return 0
    if (isLeaf(n)) { slot.set(id, k++); return slot.get(id)! }
    const s = (walk(n.yes!) + walk(n.no!)) / 2
    slot.set(id, s)
    return s
  }
  walk(NODES[0]?.id ?? 0)
  const span = Math.max(1, k - 1), out = new Map<number, { x: number; y: number }>()
  for (const n of NODES) {
    const level = isLeaf(n) ? LEAF_LEVEL : n.level
    out.set(n.id, { x: TREE.x0 + ((slot.get(n.id) ?? 0) / span) * (TREE.x1 - TREE.x0), y: LEVEL_Y(level) })
  }
  return out
})()
export const at = (id: number) => POS.get(id) ?? { x: 0, y: 0 }

/** The bar under a box: half a pitch below its centre. */
const barY = (p: FigNode) => at(p.id).y + TREE.pitch / 2
const topOf = (n: FigNode) => at(n.id).y - (isLeaf(n) ? LEAF.h : BOX.h) / 2

/** The taken branch from box p to its child c: down the stem, along the bar, down to c; and its length. */
export function branch(p: FigNode, c: FigNode) {
  const a = at(p.id), b = at(c.id)
  const y0 = a.y + BOX.h / 2, ym = barY(p), y1 = topOf(c)
  return { d: `M${a.x.toFixed(1)} ${y0} V${ym} H${b.x.toFixed(1)} V${y1}`, len: ym - y0 + Math.abs(b.x - a.x) + (y1 - ym), side: b.x >= a.x ? 1 : -1, stemX: a.x, barY: ym }
}

/** Tonight's path (round5.tree.path: the five question boxes, then the leaf). */
export const PATH_IDS = round5.tree.path
export const PATH = PATH_IDS.map((id) => BY.get(id)).filter((n): n is FigNode => !!n)
export const LEAF_ID = round5.tree.leaf

/** The quiet tree, whole: drawn in level by level as `lv` (0..6, fractional) grows, then still. */
export const QuietTree = memo(function QuietTree({ lv }: { lv: number }) {
  const stroke = alpha(C.fg, 0.24)
  return (
    <g>
      {NODES.map((n) => {
        if (isLeaf(n)) return null
        const y = yes(n), no = nope(n)
        if (!y || !no) return null
        const k = Math.max(0, Math.min(1, lv - n.level + 0.5))
        if (k <= 0) return null
        const a = at(n.id), ay = at(y.id), an = at(no.id), ym = barY(n)
        const d = `M${a.x.toFixed(1)} ${a.y + BOX.h / 2} V${ym} M${ay.x.toFixed(1)} ${ym} H${an.x.toFixed(1)} M${ay.x.toFixed(1)} ${ym} V${topOf(y)} M${an.x.toFixed(1)} ${ym} V${topOf(no)}`
        return <path key={n.id} d={d} fill="none" stroke={stroke} strokeWidth={2.5} strokeLinecap="round" opacity={k} />
      })}
      {NODES.map((n) => {
        const level = isLeaf(n) ? LEAF_LEVEL : n.level
        const k = Math.max(0, Math.min(1, lv - level + 1))
        if (k <= 0) return null
        const q = at(n.id)
        return isLeaf(n)
          ? <rect key={n.id} x={q.x - LEAF.w / 2} y={q.y - LEAF.h / 2} width={LEAF.w} height={LEAF.h} rx={LEAF.r} fill={alpha(C.fg, 0.26)} opacity={k} />
          : <rect key={n.id} x={q.x - BOX.w / 2} y={q.y - BOX.h / 2} width={BOX.w} height={BOX.h} rx={BOX.r} fill="#1E1733" stroke={alpha(C.fg, 0.36)} strokeWidth={2} opacity={k} />
      })}
    </g>
  )
})
function yes(n: FigNode) { return n.yes === undefined ? undefined : BY.get(n.yes) }
function nope(n: FigNode) { return n.no === undefined ? undefined : BY.get(n.no) }
