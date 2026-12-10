// Press 6's cue sheet (B16 ANSWER; C79: written before the scene, and the scene reads its times from it). Every landing and
// every travel in order, at rate 1. The times are not typed: each cue starts when the pacing rule lets it (the read time of
// what landed before it, 1.4 s between rows of the table, a travel at least 0.9 s, one thing at a time), plus a small
// margin for the probe's 100 ms steps, so paceOf(SHEET) is [] by construction. The words are the strings the scene draws.
//
//   head     the two questions stand large as the columns (each with its small tree mark); the table's faint rules; the
//            seven department agents, unlit, in their rows
//   ours     tonight's row (press 3's call-back) rises into its place, small, with its two "?"
//   a1, a2   our two answers, each flying from its question's tree mark into our "?" (and its bar)
//   badge    "Looks real" with a tick on our slip, only if round4.bins.doubt is not null (C61)
//   prio     the third column: "Priority", and its sum in words (expected × severity × open here)
//   psum     our first answer travels into the priority column and the sum resolves (its bar); the hours stay put (C67)
//   row:*    the seven departments, in the data's order: the agent lights, its row writes in whole
//   emerg    Emergency stands aside, dim: "Officials only"
//   call     the three called rows step forward, their agents lit; "Called up tonight"
//   lift     Sanitation's agent lifts our report slip
import type { Cue, CueSheet } from '../../../kit/info'
import { paceOf, readMs } from '../../../kit/info'
import { round4 } from '../../../data'
import { ANSWERS, deptOf, rowTexts, w5, wordsOf } from './table'

export type NamedCue = Cue & { id: string }

interface Plan { id: string; dur: number; words: string; kind: Cue['kind']; table?: string }

/** The probe steps t by 100 ms: a margin on every gap. */
const MARGIN = 150
/** The rest after the last arrival before the hold (the rule: at least 2 s). */
const REST = 2300

/** Each cue starts as soon as the rule lets it after the one before. */
function schedule(start: number, plans: Plan[]): NamedCue[] {
  const out: NamedCue[] = []
  let prev: NamedCue | null = null
  for (const p of plans) {
    let at = start
    if (prev) {
      const end = prev.at + prev.dur
      const sameTable = prev.kind === 'row' && p.kind === 'row' && !!prev.table && prev.table === p.table
      const need = prev.words ? (sameTable ? 1400 : readMs(prev.words)) : 0
      at = end + need + MARGIN
    }
    const c: NamedCue = { id: p.id, at, dur: p.dur, words: p.words, kind: p.kind, ...(p.table ? { table: p.table } : {}) }
    out.push(c)
    prev = c
  }
  return out
}

const OURS_I = Math.max(0, ANSWERS.findIndex((r) => r.ours))
const ours = ANSWERS[OURS_I]
const T = rowTexts(ours)
/** The two questions, word for word as press 3 asks them (C71). */
export const Q = { reports: w5('q_reports'), fix: w5('q_fix') }
const doubt = round4.bins.doubt

const plans: Plan[] = [
  { id: 'head', dur: 700, words: `${Q.reports} ${Q.fix}`, kind: 'text' },
  { id: 'ours', dur: 1000, words: wordsOf(ours, ['place', 'who']) + ' ? ?', kind: 'travel' },
  { id: 'a1', dur: 1400, words: T.expected, kind: 'travel' },
  { id: 'a2', dur: 1400, words: T.fix, kind: 'travel' },
  ...(doubt ? [{ id: 'badge', dur: 500, words: w5('badge'), kind: 'text' as const }] : []),
  { id: 'prio', dur: 600, words: `${w5('priority')} ${w5('header')}`, kind: 'text' },
  { id: 'psum', dur: 1500, words: `${T.factors} ${T.product}`, kind: 'travel' },
  ...ANSWERS.filter((r) => !r.ours).map((r) => ({ id: `row:${r.key}`, dur: 550, words: wordsOf(r, ['place', 'who', 'expected', 'fix', 'factors', 'product']), kind: 'row' as const, table: 'answers' })),
  { id: 'emerg', dur: 500, words: `${deptOf('emergency')} ${w5('aside')}`, kind: 'text' },
  { id: 'call', dur: 1000, words: w5('called'), kind: 'travel' },
  { id: 'lift', dur: 1100, words: '', kind: 'travel' },
]

const CUES = schedule(400, plans)
const lastEnd = CUES.reduce((m, c) => Math.max(m, c.at + c.dur), 0)
/** Press 6's cue sheet: its length (ms at rate 1) and its cues in order. */
export const SHEET: CueSheet & { cues: NamedCue[] } = { id: 'answers', len: Math.ceil((lastEnd + REST) / 100) * 100, cues: CUES }
/** A cue by id (the scene's one source of times). Unknown ids sit past the end, so nothing they time draws. */
export const cue = (id: string): NamedCue => CUES.find((c) => c.id === id) ?? { id, at: SHEET.len + 1, dur: 1, words: '', kind: 'shape' }
/** The pacing rule's verdict on this sheet ([] when it passes). */
export const PACE = paceOf(SHEET)
