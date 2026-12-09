// Beat 4's props (B13, lane S3): the real first tree of the Sanitation model, laid out from loop.figs.json's `tree`,
// drawn as a pure function of the beat's time; and the tree's small mark, the miniature the forest is made of.
// Violet is the models; the rows that fall through the tree are pale strips (history, never the citizen's amber).
import type { ReactElement } from 'react'
import { C, FONT_TEXT, clamp01, ph, smooth } from '../engine/kit'
import { figs } from '../figs'

export interface TNode { id: number; level: number; q?: string; yes?: number; no?: number; leaf?: number; share?: number }

/** When each level grows (ms): the edges into it draw from here, its plates rise in 350 ms later, words 200 ms after. */
export const LEVEL_AT = (level: number) => (level <= 1 ? 150 : level === 2 ? 1600 : level === 3 ? 2200 : 2800 + (level - 4) * 300)
export const FILL_AT = 3850
export const FILL_STEP = 80
/** While the tree grows, its first question is the brightest thing on the stage; it calms once the leaves are full. */
export const ROOT_CALM = 5800
const Q_SIZE = 36
const Q_LINE = 42
/** Nunito 700's average glyph width, measured on the stage: wider than a text face's 0.5 em. */
const CH = 0.57 * Q_SIZE
const LEFT = 50
const RIGHT = 1150
const MAX_W = [0, 1000, 420, 330]
const TOP = 92
const BOTTOM = 870
const TUBE_W = 38

export interface Placed extends TNode { x: number; y: number; w: number; h: number; lines: string[]; order: number }

/** The words in n lines whose longest line is as short as it can be. */
function wrap(text: string, n: number): string[] {
  const words = text.split(' ')
  if (n <= 1 || words.length < 2) return [text]
  let best: string[] = [text]
  let bestLen = Infinity
  const cuts = (from: number, left: number, acc: string[]) => {
    if (left === 1) {
      const all = [...acc, words.slice(from).join(' ')]
      const m = Math.max(...all.map((l) => l.length))
      if (m < bestLen) { bestLen = m; best = all }
      return
    }
    for (let i = from + 1; i <= words.length - left + 1; i++) cuts(i, left - 1, [...acc, words.slice(from, i).join(' ')])
  }
  cuts(0, Math.min(n, words.length), [])
  return best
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
  for (let l = 2; l <= depth; l++) ys[l] = ys[l - 1] + tall(l - 1) / 2 + (l <= 3 ? 46 : 30) + tall(l) / 2
  const base = ys[depth] + tall(depth) / 2 + 40
  const bar = Math.max(120, Math.min(230, BOTTOM - base))
  for (const n of byId.values()) {
    if (n.leaf !== undefined) n.y = base
    else {
      n.y = ys[n.level]
      n.x = Math.max(20 + n.w / 2, Math.min(1190 - n.w / 2, n.x))
    }
  }
  // no two plates on a level touch: push apart left to right, then back from the right edge
  for (let l = 1; l <= depth; l++) {
    const row = internal.filter((n) => n.level === l).sort((a, b) => a.x - b.x)
    for (let i = 1; i < row.length; i++) row[i].x = Math.max(row[i].x, row[i - 1].x + (row[i - 1].w + row[i].w) / 2 + 16)
    for (let i = row.length - 1; i >= 0; i--) {
      const limit = i === row.length - 1 ? 1190 - row[i].w / 2 : row[i + 1].x - (row[i + 1].w + row[i].w) / 2 - 16
      row[i].x = Math.min(row[i].x, limit)
    }
  }
  return { nodes: [...byId.values()], byId, root, base, bar, leaves, cx: 600, cy: (TOP + base + bar) / 2 }
})()

const kids = (n: Placed) => (n.no !== undefined && n.yes !== undefined ? [TREE.byId.get(n.no)!, TREE.byId.get(n.yes)!] : [])
const bottom = (n: Placed) => n.y + n.h / 2
const top = (n: Placed) => (n.leaf !== undefined ? TREE.base : n.y - n.h / 2)

/** An edge: an S-curve from a parent's foot to a child's head. A long edge (down to a leaf from high up) turns within
 *  its first TURN units and then drops straight, so it passes beside the plates on the levels it crosses. */
const TURN = 64
function edgeOf(p: Placed, c: Placed) {
  const x0 = p.x, y0 = bottom(p), x1 = c.x, y1 = top(c)
  const long = y1 - y0 > 180
  const yt = long ? y0 + TURN : y1
  return { x0, y0, x1, y1, yt, a: long ? TURN / (y1 - y0) : 1 }
}
function onEdge(p: Placed, c: Placed, u: number): [number, number] {
  const { x0, y0, x1, y1, yt, a } = edgeOf(p, c)
  if (u > a) return [x1, yt + ((u - a) / (1 - a)) * (y1 - yt)]
  const w = u / a
  const v = 1 - w
  const ym = (y0 + yt) / 2
  return [v * v * v * x0 + 3 * v * v * w * x0 + 3 * v * w * w * x1 + w * w * w * x1, v * v * v * y0 + 3 * v * v * w * ym + 3 * v * w * w * ym + w * w * w * yt]
}

const edgeD = (p: Placed, c: Placed) => {
  const { x0, y0, x1, y1, yt } = edgeOf(p, c)
  const ym = (y0 + yt) / 2
  const f = (n: number) => n.toFixed(1)
  return `M${f(x0)} ${f(y0)} C${f(x0)} ${f(ym)} ${f(x1)} ${f(ym)} ${f(x1)} ${f(yt)}${yt < y1 ? ` L${f(x1)} ${f(y1)}` : ''}`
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
      const f = ph(t, FILL_AT + n.order * FILL_STEP, n.leaf >= 0.99 ? 800 : 600)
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
        {n.level === 1 && <rect x={n.x - n.w / 2} y={n.y - n.h / 2} width={n.w} height={n.h} rx={16} fill={C.model} opacity={0.42 * (1 - ph(t, ROOT_CALM, 800))} />}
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
