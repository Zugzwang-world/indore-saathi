// Press 4, "One tree, read" (B16 TREE; beat 4 step 1, `one-tree`; docs/briefs/B16-loop-round-4.md, press 4). The strip:
// tonight's cell and the three counts the tree asks about, each drawn as report slips (earlier faint, tonight's bright)
// with its number and name. The tree as drawn, whole and faint, the true path lighting box by box. On the right five
// gauges, one per check, level with its box, all on one scale: as a box lights, tonight's value travels from its count on
// the strip to the gauge's marker, lands on its side of the tick, and Yes or No lights; then the branch lights. The leaf
// becomes the answer: faint copies of the tree gather behind it ("many trees, added") and the expected count forms, with
// the figure before the report faint beside it. Every time is the cue sheet's (cues.ts). A picture of t.
import { alpha } from '../../art'
import { round4, gauges } from '../../data'
import { C, clamp01 } from '../../engine/kit'
import { Fly, Gauge, Slips, slipsLayout } from '../../kit/info'
import { PT, WEIGHT, Words, est, write } from '../../kit/plain'
import { COUNTS, ONE, STRIP_PARTS, tickWords } from './cues'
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

/** Times from the sheet: when check i is the newest (its value leaves) and when it is done (its answer read). */
const T = {
  draw: ONE.at('draw'), strip: ONE.at('strip'), stripWords: ONE.end('strip') - 350, tree: ONE.at('tree'), treeEnd: ONE.end('tree'), box0: ONE.at('box0'),
  fly: (i: number) => ONE.at(`fly${i}`), land: (i: number) => ONE.end(`fly${i}`),
  branch: (i: number) => ONE.at(`branch${i}`), branchEnd: (i: number) => ONE.end(`branch${i}`),
  trees: ONE.at('trees'), treesEnd: ONE.end('trees'), answer: ONE.at('answer'), answerEnd: ONE.end('answer'),
}
/** Box i lights: the root at box0, the others as the branch above them arrives. */
const boxAt = (i: number) => (i === 0 ? T.box0 : T.branchEnd(i - 1) - 250)
/** The check on screen now (the newest), or -1 before the first and after the last. */
const activeAt = (t: number) => {
  let a = -1
  for (let i = 0; i < gauges.length; i++) if (t >= boxAt(i)) a = i
  return t >= T.trees ? -1 : a
}

/** The answer's place (level 6, on the gauges' column): the figure, then its words. */
export const ANSWER = { x: GAUGE.x - 60, y: LEVEL_Y(6) + 32 }
/** Tonight's value on a gauge: at its left end, level with the scale (the kit's place under the marker would crowd the
 *  next gauge's tick words). */
export const valueAt = (y: number) => ({ x: GAUGE.x - 22, y: y + PT.head * 0.36 })

function Strip({ t, active, bare }: { t: number; active: number; bare: boolean }) {
  const k = write(t, T.strip, 400)
  if (k <= 0) return null
  // Every word of the strip lands at once, as the slips settle: one landing for the probe.
  const kw = write(t, T.stripWords, 350)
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
            {!bare && <Words x={p.x} y={p.y + PT.body * 1.15} text={c.label} size={PT.body} tone="quiet" o={kw} />}
          </g>
        )
      })}
    </g>
  )
}

/** Press 4, at step ms t. `bare`: shapes only (press 5 draws it small, where words would fall under the type floor). */
export function OneTree({ t, say, bare = false }: { t: number; say: (k: string) => string; bare?: boolean }) {
  const active = activeAt(t)
  const lv = Math.max(0, Math.min(6, Math.floor((t - T.draw) / 120) + 1))
  const yes = say4(say, 'yes'), no = say4(say, 'no')
  const leaf = LEAF_NODE ? POS.get(LEAF_NODE.id)! : null
  const gather = write(t, T.trees, 1200)
  return (
    <g>
      <Strip t={t} active={active} bare={bare} />
      {/* Many trees, added: faint copies gather behind the tree once the path has ended. */}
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
        const at = i < PATH.length ? boxAt(i) : T.branchEnd(PATH.length - 1) - 250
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
        const e = next ? elbow(n, next) : null, br = write(t, T.branch(i), 600)
        return (
          <g key={i}>
            {e && br > 0 && <path d={e.d} fill="none" stroke={C.accent} strokeWidth={4} strokeLinejoin="round" strokeDasharray={`${e.len} ${e.len + 4}`} strokeDashoffset={e.len * (1 - br)} />}
            <rect x={p.x - BOX.w / 2} y={p.y - BOX.h / 2} width={BOX.w} height={BOX.h} rx={5} fill={alpha(C.accent, 0.22 * on)} stroke={C.accent} strokeWidth={3} opacity={on} />
          </g>
        )
      })}
      {leaf && t >= T.branchEnd(PATH.length - 1) - 250 && (
        <rect x={leaf.x - LEAF.w / 2 - 2} y={leaf.y - LEAF.h / 2 - 2} width={LEAF.w + 4} height={LEAF.h + 4} rx={3} fill={C.accent} opacity={write(t, T.branchEnd(PATH.length - 1) - 250, 250)} />
      )}
      {/* The five gauges, one per check, level with its box, all on the one scale. */}
      {gauges.map((g, i) => {
        const n = PATH[i]?.n
        if (!n) return null
        const y = POS.get(n.id)!.y
        const newest = i === active, done = active < 0 ? t >= T.land(i) : i < active
        return (
          <Gauge key={i} x={GAUGE.x} y={y} w={GAUGE.w} max={g.scale_max} threshold={g.more_than} thresholdLabel={bare ? '' : tickWords(i)}
            value={g.x} valueLabel="" t={t} at={T.tree} landAt={T.land(i)} answerAt={T.land(i)}
            yes={bare ? '' : yes} no={bare ? '' : no} back={done && !newest ? 0.6 : 0} />
        )
      })}
      {/* Tonight's value travels from its count on the strip to its gauge's marker. */}
      {!bare && gauges.map((g, i) => {
        const c = countAt(countOf(g.key)), n = PATH[i]?.n
        if (!n) return null
        const y = POS.get(n.id)!.y, v = valueAt(y), w = est(g.value, PT.head, WEIGHT.head)
        const land = write(t, T.land(i), 450), back = i === active ? 0 : 1
        return (
          <g key={i}>
            <Fly text={g.value} x0={c.nx} y0={c.ny} x1={v.x - w / 2} y1={v.y} t={t} at={T.fly(i)} dur={ONE.cue(`fly${i}`).dur} size={PT.head} arc={30} />
            {land > 0 && <Words x={v.x} y={v.y} text={g.value} size={PT.head} weight={WEIGHT.head} tone={back ? 'plain' : 'bright'} anchor="end" o={land} />}
          </g>
        )
      })}
      {!bare && t >= T.trees && <Words x={TREE_X[0]} y={LEVEL_Y(6) + 58} text={say4(say, 'trees')} size={PT.body} tone="quiet" o={write(t, T.treesEnd - 300, 300)} />}
      {!bare && leaf && <Answer t={t} say={say} lx={leaf.x} ly={leaf.y} />}
    </g>
  )
}

/** The leaf becomes the answer: the expected count travels from the leaf to its place and lands with its words; the
 *  figure before the report faint beside it. */
function Answer({ t, say, lx, ly }: { t: number; say: (k: string) => string; lx: number; ly: number }) {
  if (t < T.answer) return null
  const fig = B.cell.s.expected.after, figW = est(fig, PT.title, WEIGHT.big)
  const land = write(t, T.answerEnd - 150, 250)
  const label = say4(say, 'expected_here'), before = `${B.cell.s.expected.before} ${say4(say, 'before_report')}`
  return (
    <g>
      <Fly text={fig} x0={lx} y0={ly + 10} x1={ANSWER.x + figW / 2} y1={ANSWER.y} t={t} at={T.answer} dur={T.answerEnd - T.answer} size={PT.title} weight={WEIGHT.big} arc={20} />
      {t >= T.answerEnd && <Words x={ANSWER.x} y={ANSWER.y} text={fig} size={PT.title} weight={WEIGHT.big} tone="bright" />}
      <Words x={ANSWER.x + figW + 18} y={ANSWER.y} text={label} size={PT.head} weight={WEIGHT.head} tone="plain" o={land} />
      <Words x={ANSWER.x + figW + 18} y={ANSWER.y + 40} text={before} size={PT.body} tone="quiet" o={land} />
    </g>
  )
}
