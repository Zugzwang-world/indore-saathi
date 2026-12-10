// Beat 3, one step: "Six months of Indore, simulated" (B15 HIST; docs/briefs/B15-loop-round-3.md, press 3: R65, R66, C46,
// C48, C49). An empty table with its headers; row 1 writes itself (the citizen's sample words, then its cells left to
// right), row 2 a little faster, rows 3 to 6 faster still: the same garbage report at the BCC Food Court on six evenings.
// Real things carry the brass mark. The first rows then fold into many thin rules (the table's length) and three counts
// land in words; last, tonight's row is written in amber with its last cell empty: "?". That cell is beat 4's hand-off.
// No metaphor objects: words, numbers, cells and lines. A picture of t; every value from a row, fig() or say().
import { LAMP, STAGE, alpha } from '../../art'
import { round3, type HistRow } from '../../data'
import { C, lin, smooth } from '../../engine/kit'
import type { SceneArgs, SceneModule } from '../../engine/types'
import { stepsOf } from '../../figs'
import { Cell, PT, RULE, RULE_HEAD, RealMark, WEIGHT, Words, write } from '../../kit/plain'
import { BODY, Header, PAD, ROW_H, Row, Rule, SIZE, W, X0, cellsOf, colW, colX, measure, plan, rowTop, type RowPlan } from './table'

const ids = stepsOf(3).map((s) => s.id)
const ROWS: HistRow[] = round3.history.samples.slice(0, 6)
const TONIGHT: HistRow = round3.history.tonight
/** The rows that stay readable on the end frame: the last two, nearest tonight. The ones before fold into the rules. */
const KEEP = Math.min(2, ROWS.length)
const FOLDED = ROWS.length - KEEP

// ---- the clock (beat ms at rate 1)
const HEAD_AT = 150
/** Row 1 slowly (about 3.5 s), row 2 a little faster, rows 3 to 6 faster still, each left to right. */
const PLANS: RowPlan[] = (() => {
  const out: RowPlan[] = []
  let at = 800
  ROWS.forEach((_, i) => {
    const p = i === 0 ? plan(at, 1400, 300, 40) : i === 1 ? plan(at, 900, 200, 30) : plan(at, 380, 70, 12)
    out.push(p)
    at = p.end + (i === 0 ? 160 : 120)
  })
  return out
})()
const WRITTEN = PLANS.length ? PLANS[PLANS.length - 1].end : 800
const FOLD_AT = WRITTEN + 200
const FOLD = 1100
const COUNT_AT = FOLD_AT + 700
const TONIGHT_AT = COUNT_AT + 640
const TONIGHT_PLAN = plan(TONIGHT_AT, 650, 120, 25)
const LAST_AT = TONIGHT_PLAN.end
const FIGURE_AT = LAST_AT + 400
const END = Math.max(16000, FIGURE_AT + 2000)

// ---- the end frame's geometry (safe-area units)
/** The block of thin rules the folded rows become, at the table's head, with a band in its middle for the counts and the
 *  line that says what the rules are (the lead's list, 17:50: a stranger took them for empty rows). */
const BLOCK_H = 290
const BAND = 124
const PITCH = 7
/** Room above tonight's row for its name, "Tonight" (the lead's list: it is the case to predict, not a past one). */
const GAP = 50
const keptTop = (k: number) => BODY + BLOCK_H + k * ROW_H
const TONIGHT_TOP = keptTop(KEEP) + GAP
const BAND_Y = BODY + (BLOCK_H - BAND) / 2
const LINES: number[] = (() => {
  const ys: number[] = []
  for (let y = BODY + PITCH; y < BAND_Y - 4; y += PITCH) ys.push(y)
  for (let y = BAND_Y + BAND + 4; y < BODY + BLOCK_H - 2; y += PITCH) ys.push(y)
  return ys
})()
const LEGEND_Y = 872

/** Where tonight's row sits on the last frame, for beat 4 (TREE): its box and each column's left edge. */
export const HIST_OUT = { x: X0, y: TONIGHT_TOP, w: W, h: ROW_H, cols: Array.from({ length: 7 }, (_, c) => ({ x: colX(c), w: colW(c) })) }

function Scene({ t, view, say: sayRaw, fig, summit, uid }: SceneArgs) {
  // Never throw on a missing word: an empty string draws nothing.
  const say = (k: string) => { try { return sayRaw(k) } catch { return '' } }
  const summitSlot = summit.reports.find((r) => r.id === 'garbage')?.slot ?? TONIGHT.slot
  const slot = (s: string) => {
    let base = ''
    try { base = fig('SUMMIT_GARBAGE_SLOT') } catch { /* fall back to the slot as stored */ }
    if (!base) return s
    const [a, b] = s.split('-'), [A, B] = summitSlot.split('-')
    return s === summitSlot ? base : base.replace(A, a).replace(B, b)
  }
  const w3 = { say, slot }
  const f = smooth(t, FOLD_AT, FOLD)
  const fade = 1 - lin(t, FOLD_AT, 380)
  const tonightK = write(t, TONIGHT_AT, 500)
  const counts = ['days', 'places', 'reports'].map(say).filter(Boolean)
  const cw = counts.map((s) => measure(s, PT.big, WEIGHT.big))
  const cgap = 90
  let cx = X0 + (W - cw.reduce((s, w) => s + w, 0) - cgap * (counts.length - 1)) / 2
  const legend = say('legend')
  const legendHead = legend.includes(':') ? legend.slice(0, legend.indexOf(':')) : ''
  const legendO = write(t, PLANS[0] ? PLANS[0].at[1] + PLANS[0].dur[1] + 300 : 2000, 500)
  const lastW = measure(say('last'), PT.body, WEIGHT.head)
  const fold = say('fold')
  const foldW = measure(fold)
  const tonight = say('tonight')
  const qx = colX(6), qw = colW(6)
  return (
    <g>
      <defs>
        <radialGradient id={`${uid}-lamp`} cx="0.5" cy="0" r="0.9">
          <stop offset="0" stopColor={LAMP.warm} stopOpacity={0.08} />
          <stop offset="1" stopColor={LAMP.warm} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* a quiet dark room: the machine's warm black, a faint warmth from above */}
      <rect x={view.x} y={view.y} width={view.w} height={view.h} fill={STAGE.machine.bg} />
      <rect x={view.x} y={view.y} width={view.w} height={view.h} fill={`url(#${uid}-lamp)`} />

      <Header t={t} at={HEAD_AT} say={say} />
      {/* the empty table: one ruled line per row to come */}
      {ROWS.map((_, r) => {
        const folded = r < FOLDED
        const top = folded ? rowTop(r) + (BODY + r * PITCH - rowTop(r)) * f : rowTop(r) + (keptTop(r - FOLDED) - rowTop(r)) * f
        return <Rule key={`r${r}`} t={t} at={HEAD_AT + 300 + r * 90} y={top + ROW_H * (folded ? 1 - f : 1)} o={folded ? 1 - f : 1} />
      })}
      {/* the history's length: the first rows fold into many thin rules, written fast, top to bottom */}
      {f > 0 && LINES.map((y, j) => <Rule key={`l${j}`} t={t} at={FOLD_AT + 220 + (j * 760) / LINES.length} y={y} sw={1.2} o={0.9} />)}
      {counts.map((text, i) => {
        const x = cx
        cx += cw[i] + cgap
        return <Cell key={text} t={t} at={COUNT_AT + i * 260} dur={450} w={cw[i]} x={x} y={BAND_Y + 50} text={text} size={PT.big} weight={WEIGHT.big} tone="plain" />
      })}
      {fold && <Cell t={t} at={COUNT_AT + counts.length * 260} dur={500} w={foldW} x={X0 + W / 2} y={BAND_Y + 102} text={fold} size={SIZE} tone="quiet" anchor="middle" />}

      {ROWS.map((row, r) => {
        const folded = r < FOLDED
        const top = folded ? rowTop(r) + (BODY + r * PITCH - rowTop(r)) * f : rowTop(r) + (keptTop(r - FOLDED) - rowTop(r)) * f
        const cells = cellsOf(row, w3, row.words || say(`words_${r + 1}`))
        return <Row key={row.date + r} t={t} cells={cells} p={PLANS[r]} top={top} o={folded ? fade : 1} />
      })}

      {/* tonight: the bins report, in the citizen's amber, its last cell empty */}
      {tonightK > 0 && (
        <g>
          <rect x={X0} y={TONIGHT_TOP} width={W} height={ROW_H} fill={alpha(C.accent, 0.07 * tonightK)} />
          <Rule t={t} at={TONIGHT_AT} y={TONIGHT_TOP} color={alpha(C.accent, 0.6)} sw={2} />
          <Rule t={t} at={TONIGHT_AT + 100} y={TONIGHT_TOP + ROW_H} color={alpha(C.accent, 0.6)} sw={2} />
        </g>
      )}
      {tonight && <Cell t={t} at={TONIGHT_AT - 150} dur={350} w={measure(tonight, PT.body, WEIGHT.head)} x={X0 + PAD} y={TONIGHT_TOP - 16} text={tonight} size={PT.body} weight={WEIGHT.head} tone="bright" />}
      <Row t={t} cells={cellsOf(TONIGHT, w3, TONIGHT.words || say('words_1'))} p={TONIGHT_PLAN} top={TONIGHT_TOP} bright />
      {t >= TONIGHT_PLAN.at[6] && (
        <rect x={qx + 6} y={TONIGHT_TOP + 8} width={qw - 12} height={ROW_H - 16} rx={10} fill="none" stroke={C.accent}
          strokeWidth={2.5} opacity={write(t, TONIGHT_PLAN.at[6], 300)} />
      )}
      <Cell t={t} at={LAST_AT} dur={400} w={lastW} x={X0 + W - PAD} y={TONIGHT_TOP + ROW_H + 46} text={say('last')} size={PT.body}
        weight={WEIGHT.head} tone="plain" anchor="end" />

      {/* one legend line, at the foot: what the brass mark means, and that the reports are simulated */}
      {legendO > 0 && (
        <g opacity={legendO}>
          {legendHead && <RealMark x={X0 + PAD} y={LEGEND_Y} w={measure(legendHead)} size={SIZE} />}
          <Words x={X0 + PAD} y={LEGEND_Y} text={legend} size={SIZE} tone="plain" />
        </g>
      )}
      {/* the head rule again over the folding rows, so the table's top edge stays crisp */}
      {f > 0 && f < 1 && <line x1={X0} x2={X0 + W} y1={BODY} y2={BODY} stroke={RULE_HEAD} strokeWidth={2} />}
      {f > 0 && <line x1={X0} x2={X0 + W} y1={BODY + BLOCK_H} y2={BODY + BLOCK_H} stroke={RULE} strokeWidth={1.5} opacity={f} />}
    </g>
  )
}

const beat: SceneModule = {
  steps: [
    { id: ids[0] ?? 'history', end: END, keys: [PLANS[0]?.end ?? 4000, WRITTEN, TONIGHT_AT, END], figureAt: Math.min(FIGURE_AT, END - 2000) },
  ],
  Scene,
  // Tonight's row on the last frame: the centre of its box (HIST_OUT), at scale 1. Beat 4 takes it from there as a strip.
  handOut: { x: X0 + W / 2, y: TONIGHT_TOP + ROW_H / 2, s: 1 },
}
export default beat
