// Press 4, "One tree, read" (B16 TREE; beat 4 step 1, `one-tree`; docs/briefs/B16-loop-round-4.md, press 4). The strip:
// the place and the three counts the tree asks about, each drawn as report slips (earlier faint, tonight's bright) with its
// number and short name. The tree as drawn, whole and faint, the true path lighting box by box. On the right five gauges,
// one per check, level with its box, all on one scale: tonight's value travels from its count on the strip to the gauge,
// and the row's count name, its threshold, the value and Yes or No land as one; the branch lights to the next box. Then
// faint copies of the tree gather into a stack, and the expected count rises out of the stack ("many trees, added") to its
// place, with the figure without tonight's report beside it. Every time is the cue sheet's (cues.ts). A picture of t.
import { alpha } from '../../art'
import { round4, gauges } from '../../data'
import { C, clamp01 } from '../../engine/kit'
import { Fly, Gauge, Slip, Slips, gaugeX, slipsLayout } from '../../kit/info'
import { PT, WEIGHT, Words, est, write } from '../../kit/plain'
import { COUNTS, ONE, STRIP_PARTS, countName, tickWords } from './cues'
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

/** Times from the sheet. Check i: its value leaves the strip at `fly(i)` and everything of the check lands at `land(i)`. */
const T = {
  strip: ONE.at('strip'), stripEnd: ONE.end('strip'), draw: ONE.at('draw'),
  fly: (i: number) => ONE.at(`check${i}`), land: (i: number) => ONE.end(`check${i}`),
  gather: ONE.at('gather'), gatherEnd: ONE.end('gather'), answer: ONE.at('answer'), answerEnd: ONE.end('answer'),
}
const N = gauges.length
/** Box i lights as its value leaves the strip (the root) or as the branch above it arrives (the others). */
const boxAt = (i: number) => (i === 0 ? T.fly(0) : T.land(i - 1))
/** The branch below box i draws in the last 450 ms of its check, arriving as the answer lands. */
const branchAt = (i: number) => T.land(i) - 450
/** The check on screen now (the newest), or -1 before the first and from the stack on. */
const activeAt = (t: number) => {
  let a = -1
  for (let i = 0; i < N; i++) if (t >= T.fly(i)) a = i
  return t >= T.gather ? -1 : a
}

/** The answer's place (level 6, on the gauges' column): the figure, then its words. */
export const ANSWER = { x: GAUGE.x - 60, y: LEVEL_Y(6) + 32 }
/** Tonight's value on a gauge: at its left end, level with the scale. */
export const valueAt = (y: number) => ({ x: GAUGE.x - 22, y: y + PT.head * 0.36 })
/** The stack of trees: "many trees, added" under it, where the expected count rises from. */
const STACK = { x: TREE_X[0], y: LEVEL_Y(6) + 58 }

function Strip({ t, active, bare }: { t: number; active: number; bare: boolean }) {
  const k = write(t, T.strip, 400)
  if (k <= 0) return null
  // Every word of the strip lands at once, as the slips settle: one landing.
  const kw = write(t, T.stripEnd - 350, 350)
  const used = active >= 0 ? countOf(gauges[active].key) : -1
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
            {!bare && <Words x={p.x} y={p.y + PT.body * 1.15} text={c.label} size={PT.body} tone="plain" o={kw} />}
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
  const g = gauges[i], y = POS.get(n.id)!.y
  const newest = i === active, done = active < 0 ? t >= T.land(i) : i < active
  // a done check steps back, gently, as the next one starts (all of them as the stack gathers)
  const next = i + 1 < N ? T.fly(i + 1) : T.gather
  const back = done && !newest ? 0.6 * write(t, next, 400) : 0
  const dim = 1 - 0.4 * back
  const kw = write(t, T.land(i) - 450, 450)
  const tw = est(tickWords(i), PT.head, WEIGHT.body)
  const tx = Math.max(GAUGE.x + tw / 2, Math.min(GAUGE.x + GAUGE.w - tw / 2, gaugeX(GAUGE.x, GAUGE.w, g.scale_max, g.more_than + 0.5)))
  const v = valueAt(y)
  const c = countAt(countOf(g.key)), vw = est(g.value, PT.head, WEIGHT.head)
  return (
    <g data-pace="row">
      <Gauge x={GAUGE.x} y={y} w={GAUGE.w} max={g.scale_max} threshold={g.more_than} thresholdLabel=""
        value={g.x} valueLabel="" valueAt="left" t={t} at={T.draw} landAt={T.land(i) - 380} answerAt={T.land(i) - 450}
        yes={bare ? '' : yes} no={bare ? '' : no} back={back} />
      {!bare && kw > 0 && (
        <g opacity={dim}>
          <Words x={GAUGE.x} y={y - 30} text={countName(i)} size={PT.body} tone="plain" o={kw} />
          <Words x={tx} y={y + 54} text={tickWords(i)} size={PT.head} tone="plain" anchor="middle" o={kw} />
          <Words x={v.x} y={v.y} text={g.value} size={PT.head} weight={WEIGHT.head} tone={newest ? 'bright' : 'plain'} anchor="end" o={write(t, T.land(i) - 300, 300)} />
        </g>
      )}
      {!bare && <Fly text={g.value} x0={c.nx} y0={c.ny} x1={v.x - vw / 2} y1={v.y} t={t} at={T.fly(i)} dur={T.land(i) - T.fly(i)} size={PT.head} arc={30} />}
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
        const at = i < PATH.length ? boxAt(i) : T.land(PATH.length - 1)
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
  const b0 = B.cell.s.expected.before, b0w = est(b0, PT.body, WEIGHT.body)
  const rest = say4(say, 'before_report'), rx = bx + b0w + PT.body * 0.3, rw = est(rest, PT.body, WEIGHT.body)
  return {
    fig, figW, figX: ANSWER.x, figY: ANSWER.y,
    label: say4(say, 'expected_here'), labelX: bx, labelY: ANSWER.y - 6,
    b0, b0X: bx, b0W: b0w, beforeY: ANSWER.y + 34,
    rest, restX: rx, slipX: rx + rw + 34, slipY: ANSWER.y + 42,
  }
}

/** The answer rises out of the stack: "many trees, added" written there, the expected count travelling from it to its
 *  place, its words and the figure without tonight's report (with tonight's bright slip) landing with it, as one.
 *  `held`: only "many trees, added" (press 5 draws the lines itself, at full size, and carries their figures away). */
function Answer({ t, say, held = false }: { t: number; say: (k: string) => string; held?: boolean }) {
  if (t < T.answer) return null
  const A = answerLines(say)
  const land = write(t, T.answerEnd - 450, 450)
  const trees = say4(say, 'trees'), tw = est(trees, PT.body, WEIGHT.body)
  return (
    <g>
      <Words x={STACK.x} y={STACK.y} text={trees} size={PT.body} tone="plain" o={land} />
      {!held && (
        <>
          <Fly text={A.fig} x0={STACK.x + tw / 2} y0={STACK.y - 44} x1={A.figX + A.figW / 2} y1={A.figY} t={t} at={T.answer} dur={T.answerEnd - T.answer} size={PT.head} size1={PT.title} weight={WEIGHT.big} arc={40} />
          {t >= T.answerEnd && <Words x={A.figX} y={A.figY} text={A.fig} size={PT.title} weight={WEIGHT.big} tone="bright" />}
          <Words x={A.labelX} y={A.labelY} text={A.label} size={PT.head} weight={WEIGHT.head} tone="plain" o={land} />
          <Words x={A.b0X} y={A.beforeY} text={A.b0} size={PT.body} tone="plain" o={land} />
          <Words x={A.restX} y={A.beforeY} text={A.rest} size={PT.body} tone="plain" o={land} />
          <Slip x={A.slipX} y={A.slipY} size={42} bright o={land} />
        </>
      )}
    </g>
  )
}
