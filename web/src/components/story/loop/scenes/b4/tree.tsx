// Beat 4 step 1, "One tree, our row" (B15 TREE; docs/briefs/B15-loop-round-3.md, press 4; docs/loop3/lanes/TREE.md).
// Tonight's row arrives at the top as a strip; the bundle's first Sanitation tree (figs.tree.nodes) is drawn whole and
// faint, top-down; then the row walks its true path (round3.path), one question at a time: the question is written beside
// its box and stays, the row's own value moves from the strip to it, Yes or No lights, the chosen branch brightens.
// Plain: boxes, elbow lines, words (C48, C50). A picture of t.
import { memo } from 'react'
import { alpha } from '../../art'
import { layoutWords, measure } from '../../cast'
import { round3, summit } from '../../data'
import { C, clamp01, smooth } from '../../engine/kit'
import { figs, say as sayIn, type FigNode } from '../../figs'
import { Cell, PT, TONE, TenBar, Words, write } from '../../kit/plain'

/** The walk's clock (beat ms). Q: one question; LEAF: the leaf's words, then the bridge and the model's answer. */
const STEPS = round3.path.steps
export const T1 = (() => {
  const W0 = 1400, Q = 2200, leaf = W0 + (STEPS.length - 1) * Q + 1900
  const figureAt = leaf + 2500
  return { W0, Q, leaf, bridge: leaf + 700, answer: leaf + 1300, chance: leaf + 1900, figureAt, end: figureAt + 2000 }
})()
const q0 = (i: number) => T1.W0 + i * T1.Q

// ---- the layout (safe-area units, 1600 x 900) ---------------------------------------------------------------------
const TREE_X = [48, 590] as const
const LEVEL_Y = (l: number) => 196 + (l - 1) * 94
const QX = 652
const BOX = { w: 30, h: 22 }, LEAF = { w: 24, h: 10 }
const STRIP = { x: 30, y: 10, w: 1540, h: 132 }
const W7 = 700 as const

const NODES = figs.tree.nodes
const BY = new Map<number, FigNode>(NODES.map((n) => [n.id, n]))
const isLeaf = (n: FigNode) => n.yes === undefined || n.no === undefined
/** A tidy top-down tree: leaves take even slots in order, Yes on the left and No on the right; a split sits over its two. */
const POS: Map<number, { x: number; y: number }> = (() => {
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
function elbow(p: FigNode, c: FigNode) {
  const a = POS.get(p.id)!, b = POS.get(c.id)!
  const y0 = a.y + half(p), y1 = b.y - half(c), ym = (a.y + b.y) / 2
  return { d: `M${a.x.toFixed(1)} ${y0} V${ym} H${b.x.toFixed(1)} V${y1}`, len: ym - y0 + Math.abs(b.x - a.x) + (y1 - ym) }
}
const EDGES = NODES.flatMap((n) => (isLeaf(n) ? [] : [n.yes!, n.no!].map((c) => ({ p: n, c: BY.get(c)! })).filter((e) => e.c)))

/** The path: each question's node, the child it goes to, and the leaf. */
const PATH = STEPS.map((s, i) => ({ s, n: BY.get(s.node), next: BY.get(i + 1 < STEPS.length ? STEPS[i + 1].node : round3.path.leaf.node) }))
const LEAF_NODE = BY.get(round3.path.leaf.node)

/**
 * The leader from a box on the path to its words (the lead's lists 2 and 5). It leaves its own box at full amber for a
 * short run (`stub`), then goes on as a thin line (`d`). Straight when no other box stands between it and the words at
 * its level; else it slants under that level's boxes, runs to the gutter, and rises to the words' height. The leaf's
 * neighbours sit too close for a run from its side, so its leader leaves from its foot, where the path flows on.
 */
const STUB = 14
function hair(n: FigNode) {
  const p = POS.get(n.id)!, leaf = isLeaf(n), x1 = QX - 18, gx = QX - 34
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
const HAIRS = [...PATH.map(({ n }) => n), LEAF_NODE].map((n) => (n ? hair(n) : null))
/** The grey boxes a leader passes under (its level, right of the path) step back, so the leader reads as its own box's. */
const UNDER = new Set(
  [...PATH.map(({ n }) => n), LEAF_NODE].flatMap((n) => {
    if (!n) return []
    const x = POS.get(n.id)!.x
    return NODES.filter((m) => m.id !== n.id && m.level === n.level && POS.get(m.id)!.x > x).map((m) => m.id)
  }),
)

/** The strip's signals: each key the questions ask about once, in the order first asked, two to a line. */
const KEYS = STEPS.map((s) => s.key).filter((k, i, a) => a.indexOf(k) === i)
const slotOf = (k: string) => {
  const i = KEYS.indexOf(k)
  return { x: STRIP.x + 24 + (i % 2) * 760, vx: STRIP.x + 24 + (i % 2) * 760 + 690, y: STRIP.y + 82 + Math.floor(i / 2) * 38 }
}
const tonight = round3.history.tonight
const valueOf = (k: string) => STEPS.find((s) => s.key === k)?.value ?? ''
const nameOf = (k: string) => round3.names[k] ?? STEPS.find((s) => s.key === k)?.name ?? k

const safe = (fig: (k: string) => string, k: string) => { try { return fig(k) } catch { return '' } }
/** A label that may not be in loop.json yet: '' (the element is not drawn) instead of the dev page's throw. */
export function maybe(beat: number, key: string): string {
  try { return sayIn(beat, key) } catch { return '' }
}

/** The faint tree, whole: drawn once per level as it comes in, then still (memo: it never changes after). */
const FaintTree = memo(function FaintTree({ lv }: { lv: number }) {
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
      {/* The tree's grammar, once, at its root: Yes goes left, No goes right. */}
      {lv >= 2 && ROOT_SIDES.map((r) => <Words key={r.word} x={r.x} y={r.y} text={r.word} size={PT.min} weight={W7} tone="quiet" anchor="middle" />)}
    </g>
  )
})
const ROOT_SIDES = (() => {
  const r = NODES[0]
  if (!r || isLeaf(r)) return []
  const a = POS.get(r.id)!
  return ([['yes', r.yes!], ['no', r.no!]] as const).map(([k, id]) => ({ word: maybe(4, k), x: (a.x + POS.get(id)!.x) / 2, y: (a.y + POS.get(id)!.y) / 2 - 8 }))
})()

function Strip({ t, lit, fig }: { t: number; lit: (k: string) => number; fig: (k: string) => string }) {
  const y = STRIP.y + (760 - STRIP.y) * (1 - smooth(t, 0, 1000))
  const head = maybe(4, 'row')
  const hw = head ? measure(head, PT.head, 800) + 28 : 0
  // What the reports are about (the lead's list 1): the bins report's kind, so the questions' "reports" read as garbage.
  const where = [tonight.place, summit.reports[0]?.kind, tonight.day, safe(fig, 'SUMMIT_GARBAGE_SLOT')].filter(Boolean).join(', ')
  return (
    <g transform={`translate(0 ${(y - STRIP.y).toFixed(1)})`} opacity={write(t, 150, 350)}>
      <rect x={STRIP.x} y={STRIP.y} width={STRIP.w} height={STRIP.h} rx={12} fill={alpha(C.accent, 0.07)} stroke={alpha(C.accent, 0.45)} strokeWidth={2} />
      {head && <Words x={STRIP.x + 24} y={STRIP.y + 42} text={head} size={PT.head} weight={800} tone="bright" />}
      <Words x={STRIP.x + 24 + hw} y={STRIP.y + 42} text={where} size={PT.body} weight={W7} />
      {KEYS.map((k) => {
        const s = slotOf(k), l = lit(k)
        return (
          <g key={k}>
            {l > 0 && <rect x={s.x - 12} y={s.y - 30} width={s.vx - s.x + 24} height={40} rx={8} fill={alpha(C.accent, 0.2 * l)} />}
            <Words x={s.x} y={s.y} text={nameOf(k)} size={PT.body} weight={W7} />
            <Words x={s.vx} y={s.y} text={valueOf(k)} size={PT.body} weight={800} tone="bright" anchor="end" />
          </g>
        )
      })}
    </g>
  )
}

/** Words broken into lines no wider than w (Nunito's own widths). */
function wrap(text: string, size: number, w: number, weight: 700 | 800 = W7): string[] {
  const out: string[] = []
  for (const p of layoutWords(text, size, w, 1, weight)) out[p.line] = out[p.line] ? `${out[p.line]} ${p.w}` : p.w
  return out
}

/** The point at progress k (0..1) along a polyline, by length. */
function along(pts: [number, number][], k: number): [number, number, number] {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]))
  const D = k * seg.reduce((a, b) => a + b, 0)
  let d = D
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i] || i === seg.length - 1) { const u = seg[i] ? Math.min(1, d / seg[i]) : 1; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u, D] }
    d -= seg[i]
  }
  return [...pts[pts.length - 1], D]
}

/** A question's own row beside the tree: the question, the row's value for its signal, and Yes or No. */
function Question({ t, i }: { t: number; i: number }) {
  const { s, n } = PATH[i]
  const at = q0(i), y = LEVEL_Y(n?.level ?? i + 1)
  const name = `${s.name}: `, nw = measure(name, PT.min, W7)
  const vx = QX + nw, vy = y + 48
  // The value travels from the strip to its place here, then stays. Its way runs through clear ground (down beside its
  // strip column, along the gap under the strip, down the gutter between the tree and the words, then along its own empty
  // line), so it never passes over other words.
  const src = slotOf(s.key), sw = measure(s.value, PT.body, 800), gx = src.vx + 22
  const band = STRIP.y + STRIP.h + 30
  const route: [number, number][] = [[src.vx - sw, src.y], [gx, src.y], [gx, band], [QX - 36, band], [QX - 36, vy], [vx, vy]]
  const [fx, fy, d] = along(route, smooth(t, at + 550, 700))
  // It slides out from behind its own value in the strip: drawn only once clear of it.
  const fo = d >= gx - (src.vx - sw) ? 1 : clamp01((d - sw - 6) / 10)
  const ans = write(t, at + 1350, 250)
  const pick = (yes: boolean) => (s.answer === 'yes') === yes
  return (
    <g>
      <Cell t={t} at={at + 150} dur={600} x={QX} y={y + 10} text={s.q} size={PT.body} weight={W7} w={measure(s.q, PT.body, W7)} />
      <Cell t={t} at={at + 1270} dur={350} x={QX} y={vy} text={name.trim()} size={PT.min} weight={W7} tone="quiet" w={nw} />
      {t >= at + 450 && fo > 0 && <Words x={fx} y={fy} text={s.value} size={PT.body} weight={800} tone="bright" o={fo} />}
      {[true, false].map((yes) => {
        const x = QX + 640 + (yes ? 0 : 104), word = maybe(4, yes ? 'yes' : 'no'), on = pick(yes)
        const w = measure(word, PT.body, 800)
        return (
          <g key={String(yes)} opacity={write(t, at + 1150, 350)}>
            {on && ans > 0 && <rect x={x - 12} y={vy - 30} width={w + 24} height={42} rx={21} fill={alpha(C.accent, 0.16 * ans)} stroke={C.accent} strokeWidth={2.5} opacity={ans} />}
            <Words x={x} y={vy} text={word} size={PT.body} weight={800} fill={on && ans > 0 ? (ans >= 1 ? TONE.bright : TONE.plain) : alpha(C.fg, 0.38)} />
          </g>
        )
      })}
    </g>
  )
}

/** Step 1 whole, at beat ms t. `o`: the step's own fade (out as step 2 comes in). */
export function OneTree({ t, o, say, fig }: { t: number; o: number; say: (k: string) => string; fig: (k: string) => string }) {
  if (o <= 0) return null
  const lv = Math.max(0, Math.min(6, Math.floor((t - 850) / 100) + 1))
  const shownQ = STEPS.map((_, i) => t >= q0(i))
  const lit = (k: string) => STEPS.reduce((m, s, i) => (s.key === k ? Math.max(m, Math.min(write(t, q0(i) + 400, 250), 1 - write(t, q0(i) + 1800, 300))) : m), 0)
  const leafY = LEVEL_Y(LEAF_NODE?.level ?? 6)
  // The MODEL's answer, after the bridge (never the leaf's): drawn only when the chance is the file's, not a stub.
  const chance = round3.chance?.stub ? '' : maybe(4, 'chance')
  const in10 = Number(round3.chance?.in10 ?? 0)
  // The answer on one line if it fits, else broken at its colon when both halves fit, else by words.
  const ansLines = ((a: string, W: number) => {
    if (measure(a, PT.head, 800) <= W) return [a]
    const i = a.indexOf(': ')
    if (i > 0 && measure(a.slice(0, i + 1), PT.head, 800) <= W && measure(a.slice(i + 2), PT.head, 800) <= W) return [a.slice(0, i + 1), a.slice(i + 2)]
    return wrap(a, PT.head, W, 800)
  })(say('answer'), 1590 - QX)
  return (
    <g opacity={o}>
      <Strip t={t} lit={lit} fig={fig} />
      {/* The hairlines from each box on the path to its words run under the faint tree, and each meets only its own box. */}
      {HAIRS.map((h, i) => {
        const at = i < PATH.length ? q0(i) + 100 : T1.leaf, s0 = write(t, at, 150), k = write(t, at + 120, 330)
        if (!h || s0 <= 0) return null
        return (
          <g key={i}>
            <path d={h.stub} fill="none" stroke={C.accent} strokeWidth={3} strokeLinecap="round" strokeDasharray={`${STUB} ${STUB + 4}`} strokeDashoffset={STUB * (1 - s0)} />
            {k > 0 && <path d={h.d} fill="none" stroke={alpha(C.accent, 0.5)} strokeWidth={1.5} strokeLinejoin="round" strokeDasharray={`${h.len} ${h.len + 4}`} strokeDashoffset={h.len * (1 - k)} />}
          </g>
        )
      })}
      <g opacity={clamp01((t - 850) / 300)}><FaintTree lv={lv} /></g>
      {PATH.map(({ s, n, next }, i) => {
        if (!n || !shownQ[i]) return null
        const at = q0(i), p = POS.get(n.id)!, on = write(t, at, 300)
        const e = next ? elbow(n, next) : null, br = write(t, at + 1500, 400)
        return (
          <g key={i}>
            {e && br > 0 && <path d={e.d} fill="none" stroke={C.accent} strokeWidth={4} strokeLinejoin="round" strokeDasharray={`${e.len} ${e.len + 4}`} strokeDashoffset={e.len * (1 - br)} />}
            <rect x={p.x - BOX.w / 2} y={p.y - BOX.h / 2} width={BOX.w} height={BOX.h} rx={5} fill={alpha(C.accent, 0.22 * on)} stroke={C.accent} strokeWidth={3} opacity={on} />
            <Question t={t} i={i} />
          </g>
        )
      })}
      {LEAF_NODE && t >= T1.leaf - 300 && (() => {
        const p = POS.get(LEAF_NODE.id)!, k = write(t, T1.leaf - 300, 300)
        return (
          <g>
            <rect x={p.x - LEAF.w / 2 - 2} y={p.y - LEAF.h / 2 - 2} width={LEAF.w + 4} height={LEAF.h + 4} rx={3} fill={C.accent} opacity={k} />
            <Cell t={t} at={T1.leaf + 150} dur={500} x={QX} y={leafY + 10} text={say('leaf')} size={PT.body} weight={W7} />
          </g>
        )
      })()}
      <Cell t={t} at={T1.bridge} dur={600} x={QX} y={leafY + 64} text={say('bridge')} size={PT.body} weight={W7} />
      {ansLines.map((l, j) => <Cell key={j} t={t} at={T1.answer + j * 250} dur={500} x={QX} y={leafY + 120 + j * 42} text={l} size={PT.head} weight={800} tone="bright" w={measure(l, PT.head, 800)} />)}
      {chance && in10 > 0 && (() => {
        const cy = leafY + 120 + (ansLines.length - 1) * 42 + 52, cw = measure(chance, PT.body, W7)
        return (
          <g>
            <Cell t={t} at={T1.chance} dur={600} x={QX} y={cy} text={chance} size={PT.body} weight={W7} w={cw} />
            <g opacity={write(t, T1.chance + 300, 400)}><TenBar x={QX + cw + 26} y={cy - 23} w={Math.min(230, 1590 - QX - cw - 26)} h={26} n={in10} /></g>
          </g>
        )
      })()}
    </g>
  )
}
