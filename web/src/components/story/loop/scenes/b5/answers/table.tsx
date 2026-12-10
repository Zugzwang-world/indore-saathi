// Press 6's eight rows, shared with press 7 (B16; the lead's contract at T+0, owned by ANSWER). CREWS imports `GEOM`,
// `ORDER` and `Row` read-only so press 7 opens on press 6's end frame exactly. ANSWER keeps these names and props stable
// and may change their values and drawing; a change CREWS must know about goes in ANSWER's hand-back.
//
// A row is one place, one department, one time slot (rule 4): the department's agent (ours: the citizen's report slip),
// the place and "department · slot", then the two answers, each a number with a bar on its column's one scale, then the
// priority: its three factors small and the product bold, with a bar. Every figure is FIGS's string (rule 5); the hours
// column takes no part in the priority (C67). Words come from loop.json beat 5 (say) and the slot from fig().
import type { ReactElement } from 'react'
import type { AgentId } from '../../../../../../../shared/types'
import { alpha } from '../../../art'
import { Agent } from '../../../cast'
import { round4, type AnswerRow } from '../../../data'
import { C, clamp01 } from '../../../engine/kit'
import { fig, say } from '../../../figs'
import { Bar, Slip as KitSlip, TreeMark } from '../../../kit/info'
import { PT, RULE, RULE_HEAD, WEIGHT, Words, est, write } from '../../../kit/plain'

/** Where the eight rows sit on press 6's end frame (safe-area units): the table's left edge `x`, its first row's TOP `y`,
 *  its width and row height; `cols` are each column's left edge from `x`, `colW` their widths; `head` the header's two
 *  baselines and size. Row i's top is `y + i * rowH` (rowTop). */
export const GEOM = {
  x: 40, y: 164, w: 1530, rowH: 78,
  cols: { fig: 0, who: 70, expected: 505, fix: 780, priority: 1020 },
  colW: { fig: 60, who: 420, expected: 260, fix: 220, priority: 510 },
  head: { y1: 98, y2: 140, size: 40, rule: 156 },
}
/** Row i's top (i from 0, press 6's order). */
export const rowTop = (i: number) => GEOM.y + i * GEOM.rowH

/** The eight rows' keys in press 6's order (the cast's department order, ours after Sanitation's). */
export const ORDER = (rows: AnswerRow[]): string[] => rows.map((r) => r.key)

/** The rows as round4 holds them (FIGS's order and values; the code wins). */
export const ANSWERS: AnswerRow[] = round4.bins.answers
/** One scale per column: the largest value of the eight (a bar is a number on its column's scale). */
export const SCALE = {
  expected: Math.max(...ANSWERS.map((r) => r.expected), 0.01),
  fix: Math.max(...ANSWERS.map((r) => r.fix_h), 0.01),
  priority: Math.max(...ANSWERS.map((r) => r.priority), 0.01),
}

/** A word from loop.json beat 5; '' when missing (never throws on screen). */
export const w5 = (k: string): string => { try { return say(5, k) } catch { return '' } }
/** A department's name, from loop.json (dept_<agent>). */
export const deptOf = (a: AgentId): string => w5(`dept_${a}`)
/** A time slot as the table writes it, from the summit's slot words (fig SUMMIT_GARBAGE_SLOT, "18:00 to 21:00") with the
 *  hours swapped and " to " as a dash, so it stays one cell: "21:00–24:00". */
export function slotWords(slot: string): string {
  const [a, b] = slot.split('-')
  let base = ''
  try { base = fig('SUMMIT_GARBAGE_SLOT') } catch { /* below */ }
  const m = base.match(/^(\d{2})(:\d{2}) to (\d{2})(:\d{2})$/)
  if (!m) return `${a}:00–${b}:00`
  return `${a}${m[2]}–${b}${m[4]}`
}

/** The strings one row draws, in order (the cue sheet counts their words, so the pacing rule reads what is drawn). */
export function rowTexts(r: AnswerRow) {
  return {
    place: r.place,
    who: `${deptOf(r.agent)} · ${slotWords(r.slot)}`,
    expected: r.s.expected,
    fix: `${r.s.fix_h} h`,
    factors: `${r.s.expected} × ${r.s.severity} × ${r.s.factor} =`,
    product: r.s.priority,
  }
}
export const wordsOf = (r: AnswerRow, parts: (keyof ReturnType<typeof rowTexts>)[]): string => {
  const x = rowTexts(r)
  return parts.map((p) => x[p]).join(' ')
}

/** The model's answers draw in its violet; the priority (the chief's sum) in cream; ours in the citizen's amber. */
export const INK = { model: C.model, sum: alpha(C.fg, 0.82), ours: C.accent }
const NUM = PT.head
const SMALL = PT.min
/** Inside a row: line 1 (place; numbers), line 2 (department · slot), the bars' centre line. */
export const LINE = { one: 34, two: 67, num: 37, bar: 59, barH: 13 }
/** The report slip, the bins card's shape small (rule 4: one slip is one report). */
/** KIT's slip, placed by its centre (KIT's Slip takes its bottom-left). */
export function Slip({ x, y, h = 46, o = 1 }: { x: number; y: number; h?: number; o?: number }): ReactElement | null {
  return <KitSlip x={x - (h * 0.72) / 2} y={y + h / 2} size={h} o={o} />
}

/** When each piece of a row lands (ms on the caller's clock), for the row that writes in piece by piece (ours on press 6).
 *  Without `land`, or with `t` undefined, the row is drawn whole (press 6's end frame, press 7's start). */
export interface RowLand {
  /** The row writes in (place, department · slot; and every piece below that has no time of its own). */
  row?: number
  /** Each answer lands (before it: "?"), and the priority sum lands. */
  expected?: number; fix?: number; priority?: number
  /** How long a write-in takes. */
  dur?: number
}

/** One row of the table as press 6's end frame draws it. `x`, `y`: the row's top-left (GEOM.x, rowTop(i)). `show` picks the
 *  columns (press 7 may hide the two answers). Optional (B16 ANSWER, round 1): `t` and `land` write it in; `lit` the
 *  agent's light (0..1); `forward` called up (0..1: a band behind, the agent a step forward and lit); `dim` steps it back
 *  (0..1); `figure` the agent or our slip at the left (default true); `slip` our slip's opacity (press 6 lifts it away). */
export function Row({ row, x, y, show = { expected: true, fix: true, priority: true }, o = 1, t, land, lit = 0.3, forward = 0, dim = 0, figure = true, slip = 1, raise = 0, figureO = 1 }: {
  row: AnswerRow; x: number; y: number; show?: { expected?: boolean; fix?: boolean; priority?: boolean }; o?: number
  t?: number; land?: RowLand; lit?: number; forward?: number; dim?: number; figure?: boolean; slip?: number
  /** The agent's front arm raised (0..1): Sanitation's lifts our slip. */
  raise?: number
  /** The figure's own opacity (press 6 shows the agents before their rows write in). */
  figureO?: number
}): ReactElement | null {
  if (o <= 0) return null
  const T = t ?? Number.POSITIVE_INFINITY
  const d = land?.dur ?? 300
  const at = (k?: number) => (t === undefined ? Number.NEGATIVE_INFINITY : (k ?? land?.row ?? Number.NEGATIVE_INFINITY))
  const kRow = t === undefined ? 1 : write(T, at(land?.row), d)
  const tone = row.ours ? 'bright' : 'plain'
  const fill = row.ours ? INK.ours : undefined
  const X = rowTexts(row)
  const cx = (c: keyof typeof GEOM.cols) => x + GEOM.cols[c]
  const bw = (c: 'expected' | 'fix' | 'priority') => GEOM.colW[c] - 30
  const f = clamp01(forward)
  const fade = 1 - 0.42 * clamp01(dim)
  // the answers and the sum: each lands at its own time (ours) or with the row
  const kE = write(T, at(land?.expected), d), kF = write(T, at(land?.fix), d), kP = write(T, at(land?.priority), d)
  const q = (k: number) => (land?.expected !== undefined || land?.fix !== undefined ? 1 - k : 0)
  const fx = cx('fig') + GEOM.colW.fig / 2
  const fy = y + GEOM.rowH - 4
  return (
    <g opacity={o * fade}>
      {f > 0 && <rect x={x - 10} y={y + 3} width={GEOM.w + 20} height={GEOM.rowH - 6} rx={10} fill={alpha(C.fg, 0.09 * f)} />}
      {f > 0 && <rect x={x - 10} y={y + 3} width={6} height={GEOM.rowH - 6} rx={3} fill={alpha(C.fg, 0.9 * f)} />}
      {figure && !row.ours && (
        <Agent x={fx - 4 * f} y={fy} s={agentScale(f)} id={row.agent} lit={clamp01(lit + f)} gear pose={{ armF: 14 + 146 * clamp01(raise) }} o={figureO * (0.55 + 0.45 * clamp01(lit * 1.5 + f))} />
      )}
      {figure && row.ours && <Slip x={fx} y={y + GEOM.rowH / 2} o={kRow * slip} />}
      <g opacity={kRow}>
        <Words x={cx('who') + 10} y={y + LINE.one} text={X.place} size={SMALL} weight={WEIGHT.head} tone={tone} pace="row" />
        <Words x={cx('who') + 10} y={y + LINE.two} text={X.who} size={SMALL} fill={row.ours ? alpha(C.accent, 0.75) : alpha(C.fg, 0.66)} pace="row" />
      </g>
      {show.expected && (
        <g>
          {q(kE) > 0 && <Words x={cx('expected') + 10} y={y + LINE.num} text="?" size={NUM} weight={WEIGHT.head} tone="bright" o={q(kE) * kRow} pace="row" />}
          <Words x={cx('expected') + 10} y={y + LINE.num} text={X.expected} size={NUM} weight={WEIGHT.head} tone={tone} fill={fill} o={kE} pace="row" />
          <Bar x={cx('expected') + 10} y={y + LINE.bar} w={bw('expected')} h={LINE.barH} value={row.expected} max={SCALE.expected} t={T} at={at(land?.expected) + d * 0.3} dur={d} color={row.ours ? INK.ours : INK.model} o={kE > 0 ? 1 : 0} />
        </g>
      )}
      {show.fix && (
        <g>
          {q(kF) > 0 && <Words x={cx('fix') + 10} y={y + LINE.num} text="?" size={NUM} weight={WEIGHT.head} tone="bright" o={q(kF) * kRow} pace="row" />}
          <Words x={cx('fix') + 10} y={y + LINE.num} text={X.fix} size={NUM} weight={WEIGHT.head} tone={tone} fill={fill} o={kF} pace="row" />
          <Bar x={cx('fix') + 10} y={y + LINE.bar} w={bw('fix')} h={LINE.barH} value={row.fix_h} max={SCALE.fix} t={T} at={at(land?.fix) + d * 0.3} dur={d} color={row.ours ? INK.ours : INK.model} o={kF > 0 ? 1 : 0} />
        </g>
      )}
      {show.priority && kP > 0 && (
        <g>
          <Words x={cx('priority') + 10} y={y + LINE.num} text={X.factors} size={SMALL} fill={row.ours ? alpha(C.accent, 0.75) : alpha(C.fg, 0.66)} o={kP} pace="row" />
          <Words x={cx('priority') + 10 + est(X.factors, SMALL) + SMALL * 0.45} y={y + LINE.num} text={X.product} size={NUM} weight={WEIGHT.big} tone={row.ours ? 'bright' : 'plain'} o={kP} pace="row" />
          <Bar x={cx('priority') + 10} y={y + LINE.bar} w={bw('priority')} h={LINE.barH} value={row.priority} max={SCALE.priority} t={T} at={at(land?.priority) + d * 0.3} dur={d} color={row.ours ? INK.ours : INK.sum} />
        </g>
      )}
    </g>
  )
}

/** The agent's size in a row (a step forward makes it 14% larger). */
export const agentScale = (forward: number) => 0.4 * (1 + 0.12 * clamp01(forward))
/** Where an agent's front hand is in row i (world units), with its arm raised `raise` (0..1) and called up `forward`: the
 *  cast's Agent puts the hand at (32 + sin a · 44, −88 + cos a · 44) in its own units. */
export function handAt(i: number, raise: number, forward: number) {
  const a = ((14 + 146 * clamp01(raise)) * Math.PI) / 180
  const s = agentScale(forward)
  const fx = GEOM.x + GEOM.cols.fig + GEOM.colW.fig / 2 - 4 * clamp01(forward)
  const fy = rowTop(i) + GEOM.rowH - 4
  return { x: fx + (32 + Math.sin(a) * 44) * s, y: fy + (-88 + Math.cos(a) * 44) * s }
}

/** Where a row's pieces sit (for a Fly to land on): the answer numbers' and the first factor's left edge and baseline. */
export const cellAt = (i: number, c: 'expected' | 'fix' | 'priority') => ({ x: GEOM.x + GEOM.cols[c] + 10, y: rowTop(i) + LINE.num })

// ---- the frame round the rows (B16 ANSWER, round 1): exported so press 7 can open on press 6's end frame exactly -------

/** The two questions, word for word as press 3 asks them (C71). */
export const Q = { reports: w5('q_reports'), fix: w5('q_fix') }
/** Each question's column: its left edge, its two lines (split at the first space), its tree mark ("the model answers"). */
export const QCOLS = ([['expected', Q.reports], ['fix', Q.fix]] as const).map(([c, q]) => {
  const sp = q.indexOf(' ')
  const x = GEOM.x + GEOM.cols[c]
  return { c, x, lines: sp > 0 ? [q.slice(0, sp), q.slice(sp + 1)] : [q], tree: { x: x + 24, y: GEOM.head.y1 - 30 } }
})
/** The priority column's text edge, and the line under the table (Emergency aside at the left, "Called up tonight"). */
export const X_PRIO = GEOM.x + GEOM.cols.priority + 10
export const EM_Y = rowTop(ANSWERS.length) + 50

/** The table's head: the two questions with their tree marks, the priority's name and its sum in words, and the rules.
 *  Without `t` it is drawn whole (the end frame). `k`: the questions and rules (0..1); `kPrio`: the third column's head;
 *  `lit`: each tree mark's lit path (expected, fix); `at`: when the tree marks draw themselves in. */
export function Head({ t, at, k = 1, kPrio = 1, lit = [0, 0], o = 1 }: { t?: number; at?: number; k?: number; kPrio?: number; lit?: [number, number]; o?: number }): ReactElement | null {
  if (o <= 0 || k <= 0) return null
  const H = GEOM.head
  return (
    <g opacity={o}>
      {QCOLS.map((q, i) => (
        <g key={q.c} opacity={k}>
          <TreeMark x={q.tree.x} y={q.tree.y} s={0.55} o={0.9} color={C.model} t={t} at={at} leaf={1} lit={lit[i]} />
          {q.lines.map((l, j) => <Words key={j} x={q.x + 60} y={j === 0 ? H.y1 : H.y2} text={l} size={H.size} weight={WEIGHT.big} tone="plain" />)}
        </g>
      ))}
      <g opacity={kPrio}>
        <Words x={X_PRIO} y={H.y1} text={w5('priority')} size={H.size} weight={WEIGHT.big} tone="plain" />
        <Words x={X_PRIO} y={H.y2} text={w5('header')} size={PT.min} fill={alpha(C.fg, 0.66)} />
      </g>
      <line x1={GEOM.x} x2={GEOM.x + GEOM.w * k} y1={H.rule} y2={H.rule} stroke={RULE_HEAD} strokeWidth={2} />
      {ANSWERS.map((_, i) => <line key={i} x1={GEOM.x} x2={GEOM.x + GEOM.w * k} y1={rowTop(i + 1)} y2={rowTop(i + 1)} stroke={RULE} strokeWidth={1.5} />)}
    </g>
  )
}

/** Emergency stands aside, dim: ranked for officials only (C68). */
export function Aside({ o = 1 }: { o?: number }): ReactElement | null {
  if (o <= 0) return null
  const name = deptOf('emergency')
  return (
    <g opacity={o}>
      <Agent x={GEOM.x + GEOM.cols.fig + GEOM.colW.fig / 2} y={EM_Y + 14} s={0.34} id="emergency" lit={0} gear o={0.45} />
      <Words x={GEOM.x + GEOM.cols.who + 10} y={EM_Y} text={name} size={PT.min} weight={WEIGHT.head} tone="quiet" />
      <Words x={GEOM.x + GEOM.cols.who + 10 + est(name, PT.min, WEIGHT.head) + 20} y={EM_Y} text={w5('aside')} size={PT.min} tone="quiet" />
    </g>
  )
}

/** "Called up tonight", with the called rows' own mark (the cream edge). */
export function CalledLabel({ o = 1 }: { o?: number }): ReactElement | null {
  if (o <= 0) return null
  return (
    <g opacity={o}>
      <rect x={X_PRIO - 14} y={EM_Y - 26} width={6} height={32} rx={3} fill={alpha(C.fg, 0.9)} />
      <Words x={X_PRIO + 6} y={EM_Y} text={w5('called')} size={PT.min} weight={WEIGHT.head} tone="plain" />
    </g>
  )
}
