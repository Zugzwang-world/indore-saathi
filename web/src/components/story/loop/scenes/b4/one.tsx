// Press 4, "One tree, read" (B16 TREE; beat 4 step 1, `one-tree`; docs/briefs/B16-loop-round-4.md, press 4). The strip:
// the place and the three counts the tree asks about, each drawn as report slips (earlier faint, tonight's bright) with its
// number and short name. The tree as drawn, whole and faint, the true path lighting box by box. On the right five gauges,
// one per check, level with its box, all on one scale: tonight's value travels from its count on the strip to the gauge,
// and the row's count name, its threshold, the value and Yes or No land as one; the branch lights to the next box. Each
// threshold is born in its box and travels to its track before the value flies. Then faint copies of the tree gather into
// a stack, "many trees, added" under it, and the expected count rises from there to its place; then tonight's report is
// taken out (the strip's bright slips dim) and the figure without it rises from the same stack. Every time is the cue
// sheet's (cues.ts). A picture of t.
import { alpha } from '../../art'
import { round4, gauges } from '../../data'
import { C, clamp01 } from '../../engine/kit'
import { Fly, Gauge, Slip, Slips, gaugeX, slipsLayout } from '../../kit/info'
import { PT, WEIGHT, Words, est, write } from '../../kit/plain'
import { CHECK, COUNTS, GATHER, ONE, STRIP_PARTS, countName, tickWords } from './cues'
import { BOX, FaintTree, GAUGE, HAIRS, LEAF, LEAF_NODE, LEVEL_Y, PATH, POS, STUB, TREE_X, elbow } from './tree'

const B = round4.bins
const say4 = (say: (k: string) => string, k: string) => { try { return say(k) } catch { return '' } }

// ---- the strip ------------------------------------------------------------------------------------------------------------
export const STRIP = { x: 30, y: 12, w: 1540, h: 176 }
const SLIP = 44
const COL_W = 510
/** Where count j sits on the strip: its slips' left edge and foot, and its number's centre (where a value leaves from). */
export function countAt(j: number) {
  const c = COUNTS[j]
  const x = STRIP.x + 34 + j * COL_W, y = STRIP.y + 112
  const L = slipsLayout({ x, y, before: c.before, after: c.after, size: SLIP })
  return { x, y, nx: L.numberX + est(String(c.after), PT.big, WEIGHT.big) / 2, ny: L.numberY }
}
const countOf = (key: string) => Math.max(0, COUNTS.findIndex((c) => c.key === key))

/** Times from the sheet. Check i starts at `check(i)` (its threshold leaves its box), its value leaves the strip at
 *  `fly(i)`, and everything of the check lands at `land(i)`. The answer: the stack gathers, then 0.20 rises; `without`:
 *  tonight's report is taken out and 0.18 rises; the slips come back `back` ms after it lands. */
const T = {
  strip: ONE.at('strip'), stripEnd: ONE.end('strip'), draw: ONE.at('draw'),
  check: (i: number) => ONE.at(`check${i}`), fly: (i: number) => ONE.at(`check${i}`) + CHECK.tick + CHECK.breath,
  land: (i: number) => ONE.end(`check${i}`),
  gather: ONE.at('answer'), gatherEnd: ONE.at('answer') + GATHER, answerEnd: ONE.end('answer'),
  without: ONE.at('without'), withoutEnd: ONE.end('without'), back: 900,
}
const N = gauges.length
/** Box i lights before its threshold leaves it: the root just before the first check, the others as the branch above
 *  arrives. */
const boxAt = (i: number) => (i === 0 ? T.check(0) - 400 : T.land(i - 1))
/** The branch below box i draws in the last 450 ms of its check, arriving as the answer lands. */
const branchAt = (i: number) => T.land(i) - 450
/** The check on screen now (the newest), or -1 before the first and from the stack on. */
const activeAt = (t: number) => {
  let a = -1
  for (let i = 0; i < N; i++) if (t >= T.check(i)) a = i
  return t >= T.gather ? -1 : a
}

/** The answer's place (level 6, on the gauges' column): the figure, then its words. */
export const ANSWER = { x: GAUGE.x - 60, y: LEVEL_Y(6) + 24 }
/** Tonight's value on a gauge: at its left end, level with the scale. */
export const valueAt = (y: number) => ({ x: GAUGE.x - 22, y: y + PT.head * 0.36 })
/** The stack of trees: "many trees, added" under it; both figures rise from just right of those words, under the tree's
 *  last level (never from the lit leaf). */
const STACK = { x: TREE_X[0], y: LEVEL_Y(6) + 58 }
const stackFrom = (say: (k: string) => string, fig: string) => ({
  x: STACK.x + est(say4(say, 'trees'), PT.head, WEIGHT.body) + 30 + est(fig, PT.head, WEIGHT.head) / 2, y: STACK.y,
})
/** Tonight's report taken out: 1 while the strip's bright slips are dimmed. */
const outAt = (t: number) => write(t, T.without, 300) * (1 - write(t, T.withoutEnd + T.back, 500))

function Strip({ t, active, bare }: { t: number; active: number; bare: boolean }) {
  const k = write(t, T.strip, 400)
  if (k <= 0) return null
  // Every word of the strip lands at once, as the slips settle: one landing.
  const kw = write(t, T.stripEnd - 350, 350)
  const used = active >= 0 ? countOf(gauges[active].key) : -1
  const out = outAt(t)
  let hx = STRIP.x + 30
  return (
    <g opacity={k}>
      <rect x={STRIP.x} y={STRIP.y} width={STRIP.w} height={STRIP.h} rx={12} fill={alpha(C.accent, 0.06)} stroke={alpha(C.accent, 0.4)} strokeWidth={2} />
      {!bare && STRIP_PARTS.map((p, i) => {
        const x = hx, w = est(p, PT.head, WEIGHT.head)
        hx += w + 44
        return (
          <g key={i}>
            {i > 0 && <line x1={x - 22} x2={x - 22} y1={STRIP.y + 24} y2={STRIP.y + 52} stroke={alpha(C.fg, 0.3)} strokeWidth={2} />}
            <Words x={x} y={STRIP.y + 50} text={p} size={PT.head} weight={WEIGHT.head} tone={i === 0 ? 'bright' : 'plain'} o={kw} />
          </g>
        )
      })}
      {COUNTS.map((c, j) => {
        const p = countAt(j), on = j === used ? 1 : 0
        return (
          <g key={c.key}>
            {on > 0 && <rect x={p.x - 16} y={p.y - SLIP - 12} width={COL_W - 30} height={SLIP + 58} rx={10} fill={alpha(C.accent, 0.12)} />}
            <Slips x={p.x} y={p.y} before={c.before} after={c.after} t={t} at={T.strip + 200} dur={ONE.cue('strip').dur - 550} size={SLIP} number={!bare} />
            {out > 0 && <Dim x={p.x} y={p.y} before={c.before} after={c.after} k={out} />}
            {!bare && <Words x={p.x} y={p.y + PT.body * 1.15} text={c.label} size={PT.body} tone="plain" o={kw} />}
          </g>
        )
      })}
    </g>
  )
}

/** Tonight's slips of a count, dimmed by `k` (a veil in the strip's own colour over each bright slip). */
function Dim({ x, y, before, after, k }: { x: number; y: number; before: number; after: number; k: number }) {
  const L = slipsLayout({ x, y, before, after, size: SLIP })
  const nb = Math.max(0, Math.min(L.n, before))
  return (
    <g opacity={0.74 * k}>
      {Array.from({ length: L.n - nb }, (_, j) => {
        const sx = x + (nb + j) * L.step
        return (
          <g key={j}>
            <rect x={sx - 6} y={y - L.h - 6} width={L.w + 12} height={L.h + 12} fill={C.bg} />
            <rect x={sx - 6} y={y - L.h - 6} width={L.w + 12} height={L.h + 12} fill={alpha(C.accent, 0.06)} />
          </g>
        )
      })}
    </g>
  )
}

/** One check's row (data-pace="row": the five gauges are one table, read row by row): the gauge, its count's name above
 *  its left end, its threshold under the tick, tonight's value at its left, all landing with Yes or No at land(i). */
function Check({ i, t, active, bare, yes, no }: { i: number; t: number; active: number; bare: boolean; yes: string; no: string }) {
  const n = PATH[i]?.n
  if (!n) return null
  const g = gauges[i], box = POS.get(n.id)!, y = box.y
  const newest = i === active, done = active < 0 ? t >= T.land(i) : i < active
  // a done check steps back, gently, as the next one starts (all of them as the stack gathers); its words stay bright
  const next = i + 1 < N ? T.check(i + 1) : T.gather
  const back = done && !newest ? 0.6 * write(t, next, 400) : 0
  const dim = 1 - 0.15 * back
  const kw = write(t, T.land(i) - 450, 450)
  // the cut-off is born in its box: it travels to its tick on the track (lit), and waits there for the check to land
  const edge = Number.isInteger(g.more_than) ? g.more_than + 0.5 : g.more_than
  const ex = gaugeX(GAUGE.x, GAUGE.w, g.scale_max, edge)
  const tw = est(tickWords(i), PT.big, WEIGHT.head)
  const tx = Math.max(GAUGE.x + tw / 2, Math.min(GAUGE.x + GAUGE.w - tw / 2, ex)), ty = y + 54
  const tk = clamp01((t - (T.check(i) + CHECK.tick * 0.8)) / (CHECK.tick * 0.2))
  const v = valueAt(y)
  const c = countAt(countOf(g.key)), vw = est(g.value, PT.head, WEIGHT.head)
  return (
    <g data-pace="row">
      <Gauge x={GAUGE.x} y={y} w={GAUGE.w} max={g.scale_max} threshold={g.more_than} thresholdLabel=""
        value={g.x} valueLabel="" valueAt="left" t={t} at={T.draw} landAt={T.land(i) - 380} answerAt={T.land(i) - 450}
        yes={bare ? '' : yes} no={bare ? '' : no} back={back} />
      {tk > 0 && <line x1={ex} x2={ex} y1={y - 22} y2={y + 22} stroke={C.accent} strokeWidth={4} strokeLinecap="round" opacity={tk * (1 - 0.5 * back)} />}
      {!bare && <Fly text={tickWords(i)} x0={box.x + BOX.w / 2 + 34} y0={y + 12} x1={tx} y1={ty} t={t} at={T.check(i)} dur={CHECK.tick} size={PT.head} size1={PT.big} weight={WEIGHT.head} arc={-24} />}
      {/* read with the check: until it lands, the cut-off waiting on its track is not yet a landing of its own */}
      {!bare && tk > 0 && <Words x={tx} y={ty} text={tickWords(i)} size={PT.big} weight={WEIGHT.head} tone="plain" anchor="middle" o={tk * dim} pace={t < T.land(i) - 100 ? 'off' : undefined} />}
      {!bare && kw > 0 && (
        <g opacity={dim}>
          <Words x={GAUGE.x} y={y - 30} text={countName(i)} size={PT.body} weight={WEIGHT.head} tone="plain" o={kw} />
          <Words x={v.x} y={v.y} text={g.value} size={PT.head} weight={WEIGHT.head} tone={newest ? 'bright' : 'plain'} anchor="end" o={write(t, T.land(i) - 300, 300)} />
        </g>
      )}
      {!bare && <Fly text={g.value} x0={c.nx} y0={c.ny} x1={v.x - vw / 2} y1={v.y} t={t} at={T.fly(i)} dur={CHECK.fly} size={PT.head} arc={30} />}
    </g>
  )
}

/** Press 4, at step ms t. `bare`: shapes only (press 5 draws it small, where words would fall under the type floor).
 *  `held`: without the answer's lines (press 5 holds them at full size and carries their figures). */
export function OneTree({ t, say, bare = false, held = false }: { t: number; say: (k: string) => string; bare?: boolean; held?: boolean }) {
  const active = activeAt(t)
  const lv = Math.max(0, Math.min(6, Math.floor((t - T.draw) / 120) + 1))
  const yes = say4(say, 'yes'), no = say4(say, 'no')
  const leaf = LEAF_NODE ? POS.get(LEAF_NODE.id)! : null
  const gather = write(t, T.gather, T.gatherEnd - T.gather)
  return (
    <g>
      <Strip t={t} active={active} bare={bare} />
      {/* Many trees: faint copies slide in and gather behind the tree, a stack. */}
      {gather > 0 && [3, 2, 1].map((c) => {
        const far = 1 - gather
        return (
          <g key={c} transform={`translate(${(-14 * c - 80 * far * c).toFixed(1)} ${(-9 * c).toFixed(1)})`} opacity={(0.42 - c * 0.1) * gather}>
            <FaintTree lv={6} />
          </g>
        )
      })}
      {/* The leaders from each box on the path to its gauge run under the faint tree. */}
      {HAIRS.map((h, i) => {
        if (i >= PATH.length) return null
        const at = boxAt(i)
        const s0 = write(t, at, 150), k = write(t, at + 120, 330)
        if (!h || s0 <= 0) return null
        return (
          <g key={i}>
            <path d={h.stub} fill="none" stroke={C.accent} strokeWidth={3} strokeLinecap="round" strokeDasharray={`${STUB} ${STUB + 4}`} strokeDashoffset={STUB * (1 - s0)} />
            {k > 0 && <path d={h.d} fill="none" stroke={alpha(C.accent, 0.5)} strokeWidth={1.5} strokeLinejoin="round" strokeDasharray={`${h.len} ${h.len + 4}`} strokeDashoffset={h.len * (1 - k)} />}
          </g>
        )
      })}
      <g opacity={clamp01((t - T.draw) / 300)}><FaintTree lv={lv} /></g>
      {PATH.map(({ n, next }, i) => {
        if (!n || t < boxAt(i)) return null
        const p = POS.get(n.id)!, on = write(t, boxAt(i), 300)
        const e = next ? elbow(n, next) : null, br = write(t, branchAt(i), 450)
        return (
          <g key={i}>
            {e && br > 0 && <path d={e.d} fill="none" stroke={C.accent} strokeWidth={4} strokeLinejoin="round" strokeDasharray={`${e.len} ${e.len + 4}`} strokeDashoffset={e.len * (1 - br)} />}
            <rect x={p.x - BOX.w / 2} y={p.y - BOX.h / 2} width={BOX.w} height={BOX.h} rx={5} fill={alpha(C.accent, 0.22 * on)} stroke={C.accent} strokeWidth={3} opacity={on} />
          </g>
        )
      })}
      {/* the leaf: one tree's small answer, lit as the path reaches it (the figure comes from the stack, not from here) */}
      {leaf && t >= T.land(PATH.length - 1) && (
        <rect x={leaf.x - LEAF.w / 2 - 2} y={leaf.y - LEAF.h / 2 - 2} width={LEAF.w + 4} height={LEAF.h + 4} rx={3} fill={C.accent} opacity={0.8 * write(t, T.land(PATH.length - 1), 250)} />
      )}
      {/* The five gauges, one per check, level with its box, all on the one scale. */}
      {gauges.map((_, i) => <Check key={i} i={i} t={t} active={active} bare={bare} yes={yes} no={no} />)}
      {!bare && <Answer t={t} say={say} held={held} />}
    </g>
  )
}

/** The answer's lines, where press 5 finds them (it carries 0.20 and 0.18 from here): the figure, its words, and the
 *  figure without tonight's report as two runs ("0.18", then its words) with tonight's bright slip after them. */
export function answerLines(say: (k: string) => string) {
  const fig = B.cell.s.expected.after, figW = est(fig, PT.title, WEIGHT.big)
  const bx = ANSWER.x + figW + 18
  const bSize = PT.head
  const b0 = B.cell.s.expected.before, b0w = est(b0, bSize, WEIGHT.head)
  const rest = say4(say, 'before_report'), rx = bx + b0w + bSize * 0.3, rw = est(rest, bSize, WEIGHT.body)
  return {
    fig, figW, figX: ANSWER.x, figY: ANSWER.y,
    label: say4(say, 'expected_here'), labelX: bx, labelY: ANSWER.y - 6,
    b0, b0X: bx, b0W: b0w, beforeY: ANSWER.y + 36, bSize,
    rest, restX: rx, slipX: rx + rw + 34, slipY: ANSWER.y + 44,
  }
}

/** The answer rises out of the stack: "many trees, added" is written under it as it gathers, and the expected count
 *  travels from beside those words to its place, landing with its words. Then tonight's report is taken out (the strip's
 *  bright slips dim) and the figure without it travels from the same place, landing with its words and tonight's slip.
 *  `held`: only "many trees, added" (press 5 draws the lines itself, at full size, and carries their figures away). */
function Answer({ t, say, held = false }: { t: number; say: (k: string) => string; held?: boolean }) {
  if (t < T.gather) return null
  const A = answerLines(say)
  const cap = write(t, T.gatherEnd - 400, 400)
  const land = write(t, T.answerEnd - 450, 450), land2 = write(t, T.withoutEnd - 450, 450)
  const f0 = stackFrom(say, A.fig), f1 = stackFrom(say, A.b0)
  return (
    <g>
      {/* the stack's words, read with the figure that rises from them */}
      <Words x={STACK.x} y={STACK.y} text={say4(say, 'trees')} size={PT.head} tone="plain" o={cap} pace={t < T.answerEnd - 100 ? 'off' : undefined} />
      {!held && (
        <>
          <Fly text={A.fig} x0={f0.x} y0={f0.y} x1={A.figX + A.figW / 2} y1={A.figY} t={t} at={T.gatherEnd} dur={T.answerEnd - T.gatherEnd} size={PT.head} size1={PT.title} weight={WEIGHT.big} arc={-28} />
          {t >= T.answerEnd && <Words x={A.figX} y={A.figY} text={A.fig} size={PT.title} weight={WEIGHT.big} tone="bright" />}
          <Words x={A.labelX} y={A.labelY} text={A.label} size={PT.head} weight={WEIGHT.head} tone="plain" o={land} />
          <Fly text={A.b0} x0={f1.x} y0={f1.y} x1={A.b0X + A.b0W / 2} y1={A.beforeY} t={t} at={T.without} dur={T.withoutEnd - T.without} size={PT.head} weight={WEIGHT.head} arc={-8} />
          {t >= T.withoutEnd && <Words x={A.b0X} y={A.beforeY} text={A.b0} size={A.bSize} weight={WEIGHT.head} tone="plain" />}
          <Words x={A.restX} y={A.beforeY} text={A.rest} size={A.bSize} tone="plain" o={land2} />
          <Slip x={A.slipX} y={A.slipY} size={42} bright o={land2} />
        </>
      )}
    </g>
  )
}

// ---- B18 (the lead's stand-in until TREE lands): the screen as a Part; b4/index.tsx imports only this. ----------------
import type { Part } from '../../engine/parts'
import type { SceneArgs } from '../../engine/types'
export const part: Part = { id: 'one-tree', len: ONE.len, Scene: ({ t, say }: SceneArgs) => <OneTree t={t} say={say} /> }
