// Press 6, "The answer" (B16 ANSWER; beat 5 step 1, `answers`; docs/briefs/B16-loop-round-4.md, press 6: R75, R76, C61,
// C65, C67, C68, C71). It replaces the 17 models table: the two questions press 3 asked stand large as the table's two
// columns; tonight's row comes back with its two "?"; our cell answers first, each answer flying from its question's small
// tree mark ("the model answered"); the third column, the priority, grows from the first answer only (its three factors
// small, the product bold, a bar), taught once on our row; then the seven department agents light one after another and
// each writes its most urgent cell this evening as one row, in the data's order (not sorted: press 7 sorts); Emergency
// stands aside, dim, "Officials only"; last, the three called rows step forward with their agents, and Sanitation's agent
// lifts our report slip. Every time comes from cues.ts (one source); every figure is FIGS's string; words come from
// loop.json beat 5. A picture of t.
import type { ReactElement } from 'react'
import { LAMP, STAGE, alpha } from '../../../art'
import { Agent } from '../../../cast'
import { C, clamp01, ease } from '../../../engine/kit'
import type { Part } from '../../../engine/parts'
import type { SceneArgs } from '../../../engine/types'
import { Fly, Tick, TreeMark } from '../../../kit/info'
import { PT, RULE, RULE_HEAD, WEIGHT, Words, est, write } from '../../../kit/plain'
import { FLY, SHEET, Q, cue, landOf } from './cues'
import { round4 } from '../../../data'
import { ANSWERS, GEOM, LINE, Row, Slip, cellAt, deptOf, handAt, rowTexts, rowTop, w5 } from './table'

const OURS_I = Math.max(0, ANSWERS.findIndex((r) => r.ours))
const OURS = ANSWERS[OURS_I]
/** The row whose agent lifts our slip: Sanitation's own most urgent row (called), else any Sanitation row above ours. */
const LIFTER_I = (() => {
  const i = ANSWERS.findIndex((r) => !r.ours && r.agent === OURS.agent && r.called)
  return i >= 0 ? i : ANSWERS.findIndex((r) => !r.ours && r.agent === OURS.agent)
})()
const H = GEOM.head
/** Each question's column, its two lines (split at the first space) and its tree mark. */
const QCOLS = ([['expected', Q.reports], ['fix', Q.fix]] as const).map(([c, q]) => {
  const sp = q.indexOf(' ')
  const x = GEOM.x + GEOM.cols[c]
  return { c, x, lines: sp > 0 ? [q.slice(0, sp), q.slice(sp + 1)] : [q], tree: { x: x + 24, y: H.y1 - 30 } }
})
/** A flight leaves its tree mark's lit leaf. */
const FLY_FROM = (c: 'expected' | 'fix') => { const q = QCOLS.find((k) => k.c === c)!; return { x: q.tree.x - 7, y: q.tree.y + 44 } }
/** The line under the table: Emergency aside at the left, "Called up tonight" under the priority. */
const EM_Y = rowTop(ANSWERS.length) + 50
const X_PRIO = GEOM.x + GEOM.cols.priority + 10
const badge = round4.bins.doubt

function Scene({ t, view }: SceneArgs): ReactElement {
  const head = cue('head'), oc = cue('ours'), a1 = cue('a1'), a2 = cue('a2'), prio = cue('prio'), psum = cue('psum')
  const a1n = cue('a1n'), a2n = cue('a2n'), psumn = cue('psumn'), calln = cue('calln')
  const emerg = cue('emerg'), call = cue('call'), lift = cue('lift'), bc = cue('badge')
  const kHead = write(t, head.at, head.dur)
  const kPrio = write(t, prio.at, prio.dur)
  const kCall = write(t, call.at, call.dur)
  // a tree mark lights its path while its answer flies, then rests
  const treeLit = (fly: typeof a1, n: typeof a1) => write(t, fly.at, 250) * (1 - 0.75 * write(t, n.at + n.dur + 500, 600))
  const kLift = clamp01((t - lift.at) / lift.dur)
  const X = rowTexts(OURS)
  // the department rows' cues, in the table's order; a row's agent is brightest while its row is the newest (rule 1)
  const rowCue = ANSWERS.map((r) => (r.ours ? null : cue(`row:${r.key}`)))
  const nextAt = (i: number) => {
    for (let j = i + 1; j < ANSWERS.length; j++) { const c = rowCue[j]; if (c) return c.at }
    return emerg.at
  }
  const litOf = (i: number) => {
    const c = rowCue[i]
    if (!c) return 0
    const on = write(t, c.at, 250)
    const off = write(t, nextAt(i), 500)
    return on * (1 - 0.7 * off)
  }
  // our row rises into its place (press 3's call-back): small, with its two "?"
  const kOurs = ease(clamp01((t - oc.at) / oc.dur))
  const oursDy = 150 * (1 - kOurs)
  // the travels: our answers from their tree marks; our first answer into the priority column (an arc over the hours)
  const e0 = FLY_FROM('expected'), f0 = FLY_FROM('fix')
  const ce = cellAt(OURS_I, 'expected'), cf = cellAt(OURS_I, 'fix'), cp = cellAt(OURS_I, 'priority')
  // the slip's lift: from our row's figure up into the raised hand of Sanitation's agent
  const raise = LIFTER_I >= 0 ? write(t, lift.at, lift.dur * 0.7) : 0
  const lifterFwd = LIFTER_I >= 0 && ANSWERS[LIFTER_I].called ? kCall : 0
  const hand = LIFTER_I >= 0 ? handAt(LIFTER_I, raise, lifterFwd) : { x: 0, y: 0 }
  const slip0 = { x: GEOM.x + GEOM.cols.fig + GEOM.colW.fig / 2, y: rowTop(OURS_I) + GEOM.rowH / 2 }
  const slip1 = { x: hand.x + 6, y: hand.y - 20 }
  const kl = ease(kLift)
  const slipNow = { x: slip0.x + (slip1.x - slip0.x) * kl, y: slip0.y + (slip1.y - slip0.y) * kl - Math.sin(kl * Math.PI) * 24 }
  const kEm = write(t, emerg.at, emerg.dur)
  const emY = EM_Y
  return (
    <g>
      <defs>
        <radialGradient id="answers-lamp" cx="0.5" cy="0" r="0.9">
          <stop offset="0" stopColor={LAMP.warm} stopOpacity={0.08} />
          <stop offset="1" stopColor={LAMP.warm} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={view.x} y={view.y} width={view.w} height={view.h} fill={STAGE.machine.bg} />
      <rect x={view.x} y={view.y} width={view.w} height={view.h} fill="url(#answers-lamp)" />

      {/* the two questions, large, as the columns; each with its small tree mark: the model that answers it */}
      {QCOLS.map((q) => (
        <g key={q.c} opacity={kHead}>
          <TreeMark x={q.tree.x} y={q.tree.y} s={0.55} o={0.9} color={C.model} t={t} at={head.at} leaf={1} lit={q.c === 'expected' ? treeLit(a1, a1n) : treeLit(a2, a2n)} />
          {q.lines.map((l, j) => <Words key={j} x={q.x + 60} y={j === 0 ? H.y1 : H.y2} text={l} size={H.size} weight={WEIGHT.big} tone="plain" />)}
        </g>
      ))}
      {/* the third column: the priority, and its sum in words (the chief's score, C65) */}
      <g opacity={kPrio}>
        <Words x={X_PRIO} y={H.y1} text={w5('priority')} size={H.size} weight={WEIGHT.big} tone="plain" />
        <Words x={X_PRIO} y={H.y2} text={w5('header')} size={PT.min} tone="quiet" />
      </g>
      {/* the table's rules */}
      <line x1={GEOM.x} x2={GEOM.x + GEOM.w * kHead} y1={H.rule} y2={H.rule} stroke={RULE_HEAD} strokeWidth={2} />
      {ANSWERS.map((_, i) => <line key={i} x1={GEOM.x} x2={GEOM.x + GEOM.w * kHead} y1={rowTop(i + 1)} y2={rowTop(i + 1)} stroke={RULE} strokeWidth={1.5} />)}

      {/* the rows: the seven departments (their agents wait, unlit, from the start) and ours */}
      {ANSWERS.map((r, i) => {
        if (r.ours) {
          if (t < oc.at) return null
          return (
            <Row key={r.key} row={r} x={GEOM.x} y={rowTop(i) + oursDy} o={clamp01(kOurs * 1.6)} t={t}
              land={{ row: oc.at, expected: a1n.at, fix: a2n.at, priority: psumn.at, dur: 250 }}
              slip={t < lift.at ? 1 : 0} />
          )
        }
        const c = rowCue[i]!
        const fwd = r.called ? kCall : 0
        const dim = r.called ? 0 : kCall
        if (t < c.at) {
          return kHead > 0 ? <Row key={r.key} row={r} x={GEOM.x} y={rowTop(i)} t={t} land={{ row: c.at + 150, dur: 300 }} lit={0} figureO={0.55 * kHead} /> : null
        }
        return (
          <Row key={r.key} row={r} x={GEOM.x} y={rowTop(i)} t={t} land={{ row: c.at + 150, dur: 300 }}
            lit={Math.max(litOf(i), 0.3 * write(t, c.at, 250))} forward={fwd} dim={dim} raise={i === LIFTER_I ? raise : 0} />
        )
      })}

      {/* our answers arrive from the tree marks; our first answer travels into the priority (an arc over the hours) */}
      <Fly text={X.expected} x0={e0.x} y0={e0.y} x1={ce.x + est(X.expected, PT.head, WEIGHT.head) / 2} y1={ce.y} t={t} at={a1.at} dur={FLY} size={PT.head} tone="bright" arc={30} />
      <Fly text={X.fix} x0={f0.x} y0={f0.y} x1={cf.x + est(X.fix, PT.head, WEIGHT.head) / 2} y1={cf.y} t={t} at={a2.at} dur={FLY} size={PT.head} tone="bright" arc={30} />
      <Fly text={X.expected} x0={ce.x + est(X.expected, PT.head, WEIGHT.head) / 2} y0={ce.y} x1={cp.x + est(X.expected, PT.min) / 2} y1={cp.y} t={t} at={psum.at} dur={FLY} size={PT.head} size1={PT.min} tone="bright" arc={80} />

      {/* the badge (C61): only when FIGS has the doubt model's read of this report */}
      {badge && t >= bc.at && (
        <g opacity={write(t, bc.at, bc.dur)}>
          <Words x={GEOM.x + GEOM.cols.who + 10 + est(OURS.place, PT.min, WEIGHT.head) + 22} y={rowTop(OURS_I) + LINE.one} text={w5('badge')} size={PT.min} tone="quiet" />
        </g>
      )}

      {/* Emergency stands aside, dim: ranked for officials only */}
      {kEm > 0 && (
        <g opacity={kEm}>
          <Agent x={GEOM.x + GEOM.cols.fig + GEOM.colW.fig / 2} y={emY + 14} s={0.34} id="emergency" lit={0} gear o={0.45} />
          <Words x={GEOM.x + GEOM.cols.who + 10} y={emY} text={deptOf('emergency')} size={PT.min} weight={WEIGHT.head} tone="quiet" />
          <Words x={GEOM.x + GEOM.cols.who + 10 + est(deptOf('emergency'), PT.min, WEIGHT.head) + 20} y={emY} text={w5('aside')} size={PT.min} tone="quiet" />
        </g>
      )}

      {/* called up: one label, with the called rows' own mark */}
      {t >= calln.at && (
        <g opacity={write(t, calln.at, calln.dur)}>
          <rect x={X_PRIO - 14} y={emY - 26} width={6} height={32} rx={3} fill={alpha(C.fg, 0.9)} />
          <Words x={X_PRIO + 6} y={emY} text={w5('called')} size={PT.min} weight={WEIGHT.head} tone="plain" />
        </g>
      )}

      {/* Sanitation's agent lifts our report slip: a citizen's report is on tonight's plan too */}
      {t >= lift.at && <Slip x={slipNow.x} y={slipNow.y} h={46 - 8 * kl} />}
      {/* the badge's tick rides on our slip, wherever it is */}
      {badge && t >= bc.at && <Tick x={(t >= lift.at ? slipNow.x : slip0.x) + 20} y={(t >= lift.at ? slipNow.y : slip0.y) - 22} s={0.5} t={t} at={bc.at} color={C.accent} />}
    </g>
  )
}

const lastRow = [...ANSWERS].reverse().find((r) => !r.ours)
export const part: Part = {
  id: 'answers',
  len: SHEET.len,
  keys: [landOf('a2n'), landOf('psumn'), lastRow ? landOf(`row:${lastRow.key}`) : landOf('psumn'), SHEET.len],
  figureAt: landOf('lift'),
  Scene,
}
