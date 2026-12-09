// Beat 4's props (B13, lane S3): the real first tree of the Sanitation model, laid out from loop.figs.json's `tree`,
// drawn as a pure function of the beat's time; and the tree's small mark, the miniature the forest is made of.
// Violet is the models; the rows that fall through the tree are pale strips (history, never the citizen's amber).
import type { ReactElement } from 'react'
import { C, FONT_TEXT, clamp01, ph, smooth } from '../engine/kit'
import { figs } from '../figs'

export interface TNode { id: number; level: number; q?: string; yes?: number; no?: number; leaf?: number; share?: number }

/** When each level grows (ms): the edges into it draw from here, its plates rise in 350 ms later, words 200 ms after. */
export const LEVEL_AT = (level: number) => (level <= 1 ? 150 : level === 2 ? 2000 : level === 3 ? 2800 : 3600 + (level - 4) * 350)
export const FILL_AT = 4800
export const FILL_STEP = 85
const Q_SIZE = 34
const Q_LINE = 40
const CH = 0.53 * Q_SIZE
const LEFT = 70
const RIGHT = 1130
const MAX_W = [0, 1000, 540, 390]
const TOP = 92
const BOTTOM = 870
const TUBE_W = 38

export interface Placed extends TNode { x: number; y: number; w: number; h: number; lines: string[]; order: number }

function wrap(text: string, n: number): string[] {
  if (n <= 1) return [text]
  const words = text.split(' ')
  const target = text.length / n
  const out: string[] = []
  let cur = ''
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w
    if (cur && next.length > target * 1.08 && out.length < n - 1) {
      out.push(cur)
      cur = w
    } else cur = next
  }
  out.push(cur)
  return out
}

function linesFor(q: string, level: number): string[] {
  for (let n = 1; n <= 3; n++) {
    const ls = wrap(q, n)
    if (Math.max(...ls.map((l) => l.length)) * CH + 36 <= MAX_W[level]) return ls
  }
  return wrap(q, 3)
}

export interface Layout { nodes: Placed[]; byId: Map<number, Placed>; root?: Placed; base: number; bar: number; leaves: Placed[]; cx: number; cy: number }

/** The whole first tree, placed: leaves evenly on one baseline in reading order ("no" left, "yes" right). */
export const TREE: Layout = (() => {
  const raw = ((figs as unknown as { tree?: { nodes?: TNode[] } }).tree?.nodes ?? []) as TNode[]
  const byId = new Map<number, Placed>()
  if (!raw.length) return { nodes: [], byId, base: 600, bar: 200, leaves: [], cx: 600, cy: 450 }
  for (const n of raw) {
    const lines = n.q && n.level <= 3 ? linesFor(n.q, n.level) : []
    const w = lines.length ? Math.max(...lines.map((l) => l.length)) * CH + 36 : n.leaf !== undefined ? TUBE_W : 44
    const h = lines.length ? lines.length * Q_LINE + 20 : n.leaf !== undefined ? 0 : 22
    byId.set(n.id, { ...n, x: 0, y: 0, w, h, lines, order: 0 })
  }
  const root = [...byId.values()].find((n) => n.level === 1) ?? byId.get(0)!
  const leaves: Placed[] = []
  const visit = (n: Placed) => {
    if (n.leaf !== undefined || n.no === undefined || n.yes === undefined) {
      n.order = leaves.length
      leaves.push(n)
      return
    }
    visit(byId.get(n.no)!)
    visit(byId.get(n.yes)!)
  }
  visit(root)
  const step = leaves.length > 1 ? (RIGHT - LEFT) / (leaves.length - 1) : 0
  leaves.forEach((l, i) => (l.x = LEFT + i * step))
  const place = (n: Placed): number => {
    if (n.leaf !== undefined || n.no === undefined || n.yes === undefined) return n.x
    n.x = (place(byId.get(n.no)!) + place(byId.get(n.yes)!)) / 2
    return n.x
  }
  place(root)
  // the levels' heights: each level as tall as its tallest plate, a calm gap between
  const internal = [...byId.values()].filter((n) => n.leaf === undefined)
  const depth = Math.max(...internal.map((n) => n.level))
  const tall = (l: number) => Math.max(22, ...internal.filter((n) => n.level === l).map((n) => n.h))
  const ys = [0, TOP]
  for (let l = 2; l <= depth; l++) ys[l] = ys[l - 1] + tall(l - 1) / 2 + (l <= 3 ? 58 : 38) + tall(l) / 2
  const base = ys[depth] + tall(depth) / 2 + 46
  const bar = Math.max(120, Math.min(230, BOTTOM - base))
  for (const n of byId.values()) {
    if (n.leaf !== undefined) n.y = base
    else {
      n.y = ys[n.level]
      n.x = Math.max(20 + n.w / 2, Math.min(1180 - n.w / 2, n.x))
    }
  }
  return { nodes: [...byId.values()], byId, root, base, bar, leaves, cx: 600, cy: (TOP + base + bar) / 2 }
})()

const kids = (n: Placed) => (n.no !== undefined && n.yes !== undefined ? [TREE.byId.get(n.no)!, TREE.byId.get(n.yes)!] : [])
const bottom = (n: Placed) => n.y + n.h / 2
const top = (n: Placed) => (n.leaf !== undefined ? TREE.base : n.y - n.h / 2)

/** A point on the S-curve from a parent's foot to a child's head. */
function onEdge(p: Placed, c: Placed, u: number): [number, number] {
  const x0 = p.x, y0 = bottom(p), x1 = c.x, y1 = top(c), ym = (y0 + y1) / 2
  const v = 1 - u
  const x = v * v * v * x0 + 3 * v * v * u * x0 + 3 * v * u * u * x1 + u * u * u * x1
  const y = v * v * v * y0 + 3 * v * v * u * ym + 3 * v * u * u * ym + u * u * u * y1
  return [x, y]
}

const edgeD = (p: Placed, c: Placed) => {
  const x0 = p.x, y0 = bottom(p), x1 = c.x, y1 = top(c), ym = (y0 + y1) / 2
  return `M${x0.toFixed(1)} ${y0.toFixed(1)} C${x0.toFixed(1)} ${ym.toFixed(1)} ${x1.toFixed(1)} ${ym.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`
}

/** Rows falling down the edges as each level grows: a few per edge near the top, one deeper down. */
function Rows({ t }: { t: number }) {
  const out: ReactElement[] = []
  for (const p of TREE.nodes) {
    for (const c of kids(p)) {
      const all = p.level === 1 ? 8 : p.level === 2 ? 6 : p.level === 3 ? 4 : 2
      const n = Math.max(1, Math.round((all * (c.share ?? 0.5)) / Math.max(1e-6, p.share ?? 1)))
      const at = LEVEL_AT(p.level + 1)
      for (let k = 0; k < n; k++) {
        const s = at + 60 + (k * 420) / n + (c === kids(p)[1] ? 50 : 0)
        const u = smooth(t, s, 520)
        if (u <= 0 || u >= 1) continue
        const [x, y] = onEdge(p, c, u)
        out.push(<rect key={`${p.id}-${c.id}-${k}`} x={x - 13} y={y - 4} width={26} height={8} rx={3} fill={C.muted} opacity={Math.min(1, 1.6 * (1 - u) + 0.2)} />)
      }
    }
  }
  return <g>{out}</g>
}

/** The first tree at time t. `words`: the questions' opacity (they leave first when the tree shrinks). */
export function Tree({ t, words = 1, glow }: { t: number; words?: number; glow?: string }): ReactElement | null {
  if (!TREE.root) return null
  const edges: ReactElement[] = []
  const plates: ReactElement[] = []
  const leaves: ReactElement[] = []
  for (const p of TREE.nodes) {
    for (const c of kids(p)) {
      const d = ph(t, LEVEL_AT(p.level + 1), c.leaf !== undefined ? 520 : 400)
      if (d <= 0) continue
      edges.push(<path key={`e${c.id}`} d={edgeD(p, c)} fill="none" stroke={C.model} strokeWidth={2.5 + 13 * (c.share ?? 0)} strokeOpacity={0.6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />)
    }
  }
  for (const n of TREE.nodes) {
    if (n.leaf !== undefined) {
      const parent = TREE.nodes.find((p) => p.yes === n.id || p.no === n.id)
      const appear = ph(t, LEVEL_AT((parent?.level ?? 1) + 1) + 420, 300)
      if (appear <= 0) continue
      const f = ph(t, FILL_AT + n.order * FILL_STEP + (n.leaf >= 0.99 ? 200 : 0), n.leaf >= 0.99 ? 900 : 600)
      const len = Math.max(6, n.leaf * TREE.bar)
      leaves.push(
        <g key={`l${n.id}`} opacity={appear}>
          {glow && n.leaf >= 0.99 && f > 0 && <ellipse cx={n.x} cy={TREE.base + len * 0.55} rx={80} ry={len * 0.75} fill={`url(#${glow})`} opacity={f} />}
          <rect x={n.x - TUBE_W / 2} y={TREE.base} width={TUBE_W} height={TREE.bar} rx={8} fill={C.map.building} />
          {f > 0 && <rect x={n.x - TUBE_W / 2 + 5} y={TREE.base + 5} width={TUBE_W - 10} height={Math.max(0, len * f - 10)} rx={5} fill={C.model} />}
        </g>,
      )
      continue
    }
    const at = n.level <= 1 ? LEVEL_AT(1) : LEVEL_AT(n.level) + 350
    const o = ph(t, at, 400)
    if (o <= 0) continue
    const rise = (1 - o) * 12
    const w = clamp01(ph(t, at + 200, 400)) * words
    plates.push(
      <g key={`n${n.id}`} opacity={o} transform={rise ? `translate(0 ${rise.toFixed(1)})` : undefined}>
        {n.lines.length > 0 && <rect x={n.x - n.w / 2} y={n.y - n.h / 2 + 7} width={n.w} height={n.h} rx={16} fill={C.bezel} />}
        <rect x={n.x - n.w / 2} y={n.y - n.h / 2} width={n.w} height={n.h} rx={n.lines.length ? 16 : 7} fill={n.lines.length ? C.map.minor : C.model} />
        {n.lines.length > 0 && <rect x={n.x - n.w / 2 + 16} y={n.y - n.h / 2} width={n.w - 32} height={6} fill={C.model} />}
        {w > 0 && n.lines.length > 0 && (
          <text x={n.x} textAnchor="middle" fontFamily={FONT_TEXT} fontWeight={700} fontSize={Q_SIZE} fill={C.fg} opacity={w}>
            {n.lines.map((l, i) => <tspan key={i} x={n.x} y={n.y - ((n.lines.length - 1) * Q_LINE) / 2 + i * Q_LINE + Q_SIZE * 0.36}>{l}</tspan>)}
          </text>
        )}
      </g>,
    )
  }
  return (
    <g>
      {edges}
      <Rows t={t} />
      {leaves}
      {plates}
    </g>
  )
}

/** The mark: the tree in miniature (a plate, two branches, four, and leaf bars, one long), about its centre. Three
 *  variants (`v`), so a field of them reads as many trees, not one stamp. */
const MARK_LEAVES = [[4, 3, 5, 12], [5, 9, 3, 6], [3, 5, 11, 4]]
export function MarkDef({ id, v = 0 }: { id: string; v?: number }): ReactElement {
  const h = MARK_LEAVES[v % MARK_LEAVES.length]
  return (
    <g id={id}>
      <path d="M0 -14 C0 -8 -10 -9 -10 -3 M0 -14 C0 -8 10 -9 10 -3 M-10 1 L-15 9 M-10 1 L-5 9 M10 1 L5 9 M10 1 L15 9" fill="none" stroke={C.model} strokeWidth={2.4} strokeLinecap="round" />
      <rect x={-7} y={-20} width={14} height={7} rx={3} fill={C.model} />
      <rect x={-13} y={-4} width={7} height={5} rx={2} fill={C.model} />
      <rect x={6} y={-4} width={7} height={5} rx={2} fill={C.model} />
      <path d={`M-15 10 V${10 + h[0]} M-5 10 V${10 + h[1]} M5 10 V${10 + h[2]} M15 10 V${10 + h[3]}`} stroke={C.model} strokeWidth={4.5} strokeLinecap="round" />
    </g>
  )
}
