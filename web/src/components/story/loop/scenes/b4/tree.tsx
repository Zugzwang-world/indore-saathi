// Beat 4's tree, as drawn (B15 TREE, kept by B16: "The tree stays as drawn: whole and faint, the true path lighting box by
// box"). The bundle's first Sanitation tree (figs.tree.nodes, 29 nodes) laid out top-down: leaves in order, Yes on the
// left and No on the right, a split over its two children; boxes for questions, flat bars for leaves, elbow lines. B16
// moves it down under the taller strip and spaces the levels so each check's gauge sits level with its box.
// Geometry only, and the faint tree; press 4 (one.tsx) lights the path. A picture of t.
import { memo } from 'react'
import { alpha } from '../../art'
import { round3 } from '../../data'
import { C } from '../../engine/kit'
import { figs, type FigNode } from '../../figs'

// ---- the layout (safe-area units, 1600 x 900) ---------------------------------------------------------------------
export const TREE_X = [48, 560] as const
/** Level l's centre line: the strip above, five check levels 122 apart (a gauge's tick words above and its value under
 *  never meet the next gauge's), the leaf level (6) closer, at the foot. */
export const LEVEL_Y = (l: number) => (l <= 5 ? 248 + (l - 1) * 122 : 248 + 4 * 122 + 78)
/** The gauges' column: each check's gauge on its box's line. */
export const GAUGE = { x: 720, w: 600 } as const
/** Where a leader from a box on the path ends: just short of its gauge's value, which sits at the gauge's left end. */
export const QX = GAUGE.x - 74
export const BOX = { w: 30, h: 22 }, LEAF = { w: 24, h: 10 }

export const NODES = figs.tree.nodes
const BY = new Map<number, FigNode>(NODES.map((n) => [n.id, n]))
export const isLeaf = (n: FigNode) => n.yes === undefined || n.no === undefined
/** A tidy top-down tree: leaves take even slots in order, Yes on the left and No on the right; a split sits over its two. */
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
  for (const n of NODES) out.set(n.id, { x: TREE_X[0] + ((slot.get(n.id) ?? 0) / span) * (TREE_X[1] - TREE_X[0]), y: LEVEL_Y(n.level) })
  return out
})()
const half = (n?: FigNode) => (n && isLeaf(n) ? LEAF.h / 2 : BOX.h / 2)
/** The elbow from a split to one child, and its length (for drawing it in). */
export function elbow(p: FigNode, c: FigNode) {
  const a = POS.get(p.id)!, b = POS.get(c.id)!
  const y0 = a.y + half(p), y1 = b.y - half(c), ym = (a.y + b.y) / 2
  return { d: `M${a.x.toFixed(1)} ${y0} V${ym} H${b.x.toFixed(1)} V${y1}`, len: ym - y0 + Math.abs(b.x - a.x) + (y1 - ym) }
}
const EDGES = NODES.flatMap((n) => (isLeaf(n) ? [] : [n.yes!, n.no!].map((c) => ({ p: n, c: BY.get(c)! })).filter((e) => e.c)))

/** The true path: each check's node and the node it goes to; then the leaf. */
const STEPS = round3.path.steps
export const PATH = STEPS.map((s, i) => ({ s, n: BY.get(s.node), next: BY.get(i + 1 < STEPS.length ? STEPS[i + 1].node : round3.path.leaf.node) }))
export const LEAF_NODE = BY.get(round3.path.leaf.node)

/**
 * The leader from a box on the path to its gauge. It leaves its own box at full amber for a short run (`stub`), then goes
 * on as a thin line (`d`). Straight when no other box stands between it and the gauge at its level; else it slants under
 * that level's boxes, runs to the gutter, and rises to the box's height. The leaf's neighbours sit too close for a run
 * from its side, so its leader leaves from its foot.
 */
export const STUB = 14
function hair(n: FigNode) {
  const p = POS.get(n.id)!, leaf = isLeaf(n), x1 = QX, gx = QX - 34
  const blocked = NODES.some((m) => m.id !== n.id && m.level === n.level && POS.get(m.id)!.x > p.x)
  if (leaf && blocked) {
    const y0 = p.y + LEAF.h / 2, y1 = y0 + STUB + 6
    return { stub: `M${p.x} ${y0} V${y0 + STUB}`, d: `M${p.x} ${y0 + STUB} V${y1} H${gx - 18} L${gx} ${p.y} H${x1}`, len: 6 + (gx - 18 - p.x) + Math.hypot(18, y1 - p.y) + (x1 - gx) }
  }
  const x0 = p.x + (leaf ? LEAF.w : BOX.w) / 2 + 1.5, xs = x0 + STUB
  if (!blocked) return { stub: `M${x0} ${p.y} H${xs}`, d: `M${xs} ${p.y} H${x1}`, len: x1 - xs }
  const dy = 30, run = 12
  return { stub: `M${x0} ${p.y} H${xs}`, d: `M${xs} ${p.y} L${xs + run} ${p.y + dy} H${gx - 18} L${gx} ${p.y} H${x1}`, len: Math.hypot(run, dy) + (gx - 18 - xs - run) + Math.hypot(18, dy) + (x1 - gx) }
}
/** One leader per check, then the leaf's. */
export const HAIRS = [...PATH.map(({ n }) => n), LEAF_NODE].map((n) => (n ? hair(n) : null))
/** The grey boxes a leader passes under (its level, right of the path) step back, so the leader reads as its own box's. */
const UNDER = new Set(
  [...PATH.map(({ n }) => n), LEAF_NODE].flatMap((n) => {
    if (!n) return []
    const x = POS.get(n.id)!.x
    return NODES.filter((m) => m.id !== n.id && m.level === n.level && POS.get(m.id)!.x > x).map((m) => m.id)
  }),
)

/** The faint tree, whole: drawn level by level up to `lv`, then still (memo: it never changes after). */
export const FaintTree = memo(function FaintTree({ lv }: { lv: number }) {
  return (
    <g>
      {EDGES.map(({ p, c }) => (c.level <= lv ? <path key={`${p.id}-${c.id}`} d={elbow(p, c).d} fill="none" stroke={alpha(C.fg, 0.2)} strokeWidth={2} /> : null))}
      {NODES.map((n) => {
        if (n.level > lv) return null
        const q = POS.get(n.id)!, dim = UNDER.has(n.id) ? 0.4 : 1
        return isLeaf(n)
          ? <rect key={n.id} x={q.x - LEAF.w / 2} y={q.y - LEAF.h / 2} width={LEAF.w} height={LEAF.h} rx={2} fill={alpha(C.fg, 0.22 * dim)} />
          : <rect key={n.id} x={q.x - BOX.w / 2} y={q.y - BOX.h / 2} width={BOX.w} height={BOX.h} rx={5} fill="#141017" stroke={alpha(C.fg, 0.3 * dim)} strokeWidth={2} />
      })}
    </g>
  )
})
