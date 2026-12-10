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
import { LAMP, STAGE } from '../../../art'
import { C, clamp01, ease } from '../../../engine/kit'
import type { Part } from '../../../engine/parts'
import type { SceneArgs } from '../../../engine/types'
import { Fly } from '../../../kit/info'
import { PT, WEIGHT, est, write } from '../../../kit/plain'
import { FLY, ROW, SHEET, cue, landOf } from './cues'
import { round4 } from '../../../data'
import { ANSWERS, Aside, CalledLabel, GEOM, Head, LINE, Looked, QCOLS, Row, SLIP_H, TREE_S, Slip, cellAt, handAt, pieceAt, rowTexts, rowTop } from './table'

const OURS_I = Math.max(0, ANSWERS.findIndex((r) => r.ours))
const OURS = ANSWERS[OURS_I]
/** The row whose agent lifts our slip: Sanitation's own most urgent row (called), else any Sanitation row above ours. */
const LIFTER_I = (() => {
  const i = ANSWERS.findIndex((r) => !r.ours && r.agent === OURS.agent && r.called)
  return i >= 0 ? i : ANSWERS.findIndex((r) => !r.ours && r.agent === OURS.agent)
})()
/** A flight leaves its tree mark's lit leaf. */
const FLY_FROM = (c: 'expected' | 'fix') => { const q = QCOLS.find((k) => k.c === c)!; return { x: q.tree.x - 13 * TREE_S, y: q.tree.y + 62 * TREE_S } }
const badge = round4.bins.doubt

function Scene({ t, view }: SceneArgs): ReactElement {
  const open = cue('open'), ans = cue('ans'), ansn = cue('ansn'), psum = cue('psum'), psumn = cue('psumn')
  const call = cue('call'), calln = cue('calln')
  const kOpen = write(t, open.at, open.dur)
  // the priority's head fades in as our 0.20 travels to it, and is whole when the sum lands (one landing)
  const kPrio = write(t, psumn.at - 150, psumn.dur + 150)
  const kCall = write(t, call.at, call.dur)
  // the tree marks light their paths while the answers fly, then rest
  const X = rowTexts(OURS)
  // the department rows' cues, in the table's order; a row's agent is brightest while its row is the newest (rule 1)
  const rowCue = ANSWERS.map((r) => (r.ours ? null : cue(`row:${r.key}`)))
  // ... and again, briefly, as each department's answers drop from them
  const rowPulse = rowCue.reduce((m, c) => {
    if (!c) return m
    const at = c.at + ROW.dur - ROW.write - ROW.fly + 150
    return Math.max(m, 0.8 * write(t, at - 100, 200) * (1 - write(t, at + ROW.fly - 300, 300)))
  }, 0)
  const treeLit = Math.max(write(t, ans.at, 250) * (1 - 0.75 * write(t, ansn.at + ansn.dur + 600, 600)), rowPulse)
  const nextAt = (i: number) => {
    for (let j = i + 1; j < ANSWERS.length; j++) { const c = rowCue[j]; if (c) return c.at }
    return call.at
  }
  const litOf = (i: number) => {
    const c = rowCue[i]
    if (!c) return 0
    const on = write(t, c.at, 250)
    const off = write(t, nextAt(i), 500)
    return on * (1 - 0.7 * off)
  }
  // our row rises into its place with the questions (press 3's call-back): small, with its two "?"
  const kOurs = ease(clamp01((t - open.at) / Math.max(1, open.dur - 250)))
  const oursDy = 150 * (1 - kOurs)
  // the travels: our two answers together from their tree marks; our first answer into the priority (over the hours)
  const e0 = FLY_FROM('expected'), f0 = FLY_FROM('fix')
  const ce = cellAt(OURS_I, 'expected'), cf = cellAt(OURS_I, 'fix'), cp = cellAt(OURS_I, 'priority')
  // called up: Sanitation's agent steps forward and lifts our slip from our row up into its raised hand, in one move
  const raise = LIFTER_I >= 0 ? write(t, call.at + 150, 700) : 0
  const lifterFwd = LIFTER_I >= 0 && ANSWERS[LIFTER_I].called ? kCall : 0
  const hand = LIFTER_I >= 0 ? handAt(LIFTER_I, raise, lifterFwd) : { x: 0, y: 0 }
  // our row's pieces: its open slip (our report) and its severity chip, the sum's origins
  const P = pieceAt(OURS, GEOM.x, rowTop(OURS_I))
  const slipC = { x: P.slips[0].x + SLIP_H * 0.36, y: P.slips[0].y - SLIP_H / 2 }
  const chip = { x: P.chip.x + P.chip.w / 2 + 6, y: rowTop(OURS_I) + LINE.two }
  const sevX = cp.x + est(`${X.expected} × `, PT.min)
  const facX = cp.x + est(`${X.expected} × ${OURS.s.severity} × `, PT.min)
  const slip0 = slipC
  const slip1 = { x: hand.x + 6, y: hand.y - 20 }
  const kl = ease(clamp01((t - call.at - 150) / (call.dur - 150)))
  const lifting = t >= call.at
  const slipNow = lifting ? { x: slip0.x + (slip1.x - slip0.x) * kl, y: slip0.y + (slip1.y - slip0.y) * kl - Math.sin(kl * Math.PI) * 80 } : slip0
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

      {/* the two questions, large, as the columns, each with its tree mark; the priority's head; the rules */}
      <Head t={t} at={open.at} k={kOpen} kPrio={kPrio} lit={[treeLit, treeLit]} />

      {/* the rows: the seven departments (their agents wait, unlit, from the start) and ours */}
      {ANSWERS.map((r, i) => {
        if (r.ours) {
          if (t < open.at) return null
          return (
            <Row key={r.key} row={r} x={GEOM.x} y={rowTop(i) + oursDy} o={kOpen} t={t}
              land={{ row: open.at, expected: ansn.at, fix: ansn.at, priority: psumn.at, dur: 250 }}
              slip={lifting ? 0 : 1} badge={badge ? write(t, ansn.at, ansn.dur) : 0} />
          )
        }
        const c = rowCue[i]!
        const fwd = r.called ? kCall : 0
        const dim = r.called ? 0 : kCall
        if (t < c.at) {
          return kOpen > 0 ? <Row key={r.key} row={r} x={GEOM.x} y={rowTop(i)} t={t} land={{ row: c.at + ROW.dur - ROW.write, dur: ROW.write }} lit={0} figureO={0.55 * kOpen} /> : null
        }
        return (
          <Row key={r.key} row={r} x={GEOM.x} y={rowTop(i)} t={t} land={{ row: c.at + ROW.dur - ROW.write, dur: ROW.write }}
            lit={Math.max(litOf(i), 0.3 * write(t, c.at, 250))} forward={fwd} dim={dim} raise={i === LIFTER_I ? raise : 0} />
        )
      })}

      {/* our answers arrive from the tree marks; our first answer travels into the priority (an arc over the hours) */}
      <Fly text={X.expected} x0={e0.x} y0={e0.y} x1={ce.x + est(X.expected, PT.head, WEIGHT.head) / 2} y1={ce.y} t={t} at={ans.at} dur={FLY} size={PT.head} tone="bright" arc={30} />
      <Fly text={X.fix} x0={f0.x} y0={f0.y} x1={cf.x + est(X.fix, PT.head, WEIGHT.head) / 2} y1={cf.y} t={t} at={ans.at} dur={FLY} size={PT.head} tone="bright" arc={30} />
      {/* each department's two answers drop from the same tree marks as its row lands (R74: the same move as ours, faster) */}
      {ANSWERS.map((r, i) => {
        const c = rowCue[i]
        if (!c) return null
        const at = c.at + ROW.dur - ROW.write - ROW.fly + 150
        if (t < at || t >= at + ROW.fly) return null
        const T2 = rowTexts(r), de = cellAt(i, 'expected'), df = cellAt(i, 'fix')
        return (
          <g key={`fly:${r.key}`}>
            <Fly text={T2.expected} x0={e0.x} y0={e0.y} x1={de.x + est(T2.expected, PT.head, WEIGHT.head) / 2} y1={de.y} t={t} at={at} dur={ROW.fly} size={PT.head} tone="plain" arc={30} trail={false} />
            <Fly text={T2.fix} x0={f0.x} y0={f0.y} x1={df.x + est(T2.fix, PT.head, WEIGHT.head) / 2} y1={df.y} t={t} at={at} dur={ROW.fly} size={PT.head} tone="plain" arc={30} trail={false} />
          </g>
        )
      })}
      {/* our sum assembles from its three origins at once: the first answer, Sanitation's severity chip, our open slip */}
      <Fly text={X.expected} x0={ce.x + est(X.expected, PT.head, WEIGHT.head) / 2} y0={ce.y} x1={cp.x + est(X.expected, PT.min) / 2} y1={cp.y} t={t} at={psum.at} dur={FLY} size={PT.head} size1={PT.min} tone="bright" arc={80} />
      <Fly text={OURS.s.severity} x0={chip.x} y0={chip.y} x1={sevX + est(OURS.s.severity, PT.min) / 2} y1={cp.y} t={t} at={psum.at} dur={FLY} size={PT.min} tone="bright" arc={60} />
      <Fly text={OURS.s.factor} x0={slipC.x} y0={slipC.y} x1={facX + est(OURS.s.factor, PT.min) / 2} y1={cp.y} t={t} at={psum.at} dur={FLY} size={PT.min} tone="bright" arc={110} />

      {/* the one label for the called rows, and Emergency aside, dim: ranked for officials only (one landing) */}
      {t >= calln.at && <CalledLabel o={write(t, calln.at, calln.dur)} />}
      <Aside o={write(t, calln.at, calln.dur)} />

      {/* our report slip, lifted by Sanitation's agent as it steps forward: a citizen's report is on tonight's plan too */}
      {lifting && <Slip x={slipNow.x} y={slipNow.y} h={SLIP_H + 8 * kl} />}
      {/* the doubt check's mark (a magnifier, not a tick: a tick means fixed) rides on our slip, wherever it is */}
      {badge && lifting && <Looked x={slipNow.x} y={slipNow.y} s={1 + (8 * kl) / SLIP_H} />}
    </g>
  )
}

const lastRow = [...ANSWERS].reverse().find((r) => !r.ours)
export const part: Part = {
  id: 'answers',
  len: SHEET.len,
  keys: [landOf('ansn'), landOf('psumn'), lastRow ? landOf(`row:${lastRow.key}`) : landOf('psumn'), SHEET.len],
  figureAt: landOf('calln'),
  Scene,
}
