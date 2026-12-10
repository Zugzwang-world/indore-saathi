// Press 6's cue sheet (B16 ANSWER; C79: written before the scene, and the scene reads its times from it). Every landing and
// every travel in order, at rate 1. The times are not typed: each cue lands as soon as the pacing rule lets it, the way
// KIT's paceOf and the probe read it (a cue lands at at + dur; gaps are landing to landing; after words land, their read
// time; the table's first row is read, later rows 1.4 s; a travel carries, it starts no read time; one thing at a time:
// nothing starts before the landing before it has landed), plus a margin for the probe's 100 ms steps. So paceOf(SHEET) is
// [] by construction. The words are the strings the scene draws.
//
//   head        the two questions stand large as the columns (each with its small tree mark); the table's faint rules; the
//               seven department agents, unlit, in their rows
//   ours        tonight's row (press 3's call-back) rises into its place, small, with its two "?": the table's first row
//   a1, a1n     our first answer flies from its question's tree mark (which lights its path) and lands in our "?"
//   a2, a2n     the same for the second answer
//   badge       "Looks real" beside our place, a small tick on our slip: only if round4.bins.doubt is not null (C61)
//   prio        the third column: "Priority", and its sum in words (expected × severity × open here)
//   psum, psumn our first answer travels into the priority column (an arc over the hours: C67) and the sum resolves
//   row:*       the seven departments, in the data's order: the agent lights, its row writes in whole
//   emerg       Emergency stands aside, dim: "Officials only"
//   call, calln the three called rows step forward, their agents lit; then "Called up tonight"
//   lift        Sanitation's agent lifts our report slip
import type { Cue, CueSheet } from '../../../kit/info'
import { PACE, paceOf, readMs } from '../../../kit/info'
import { round4 } from '../../../data'
import { ANSWERS, deptOf, rowTexts, w5, wordsOf } from './table'

export type NamedCue = Cue & { id: string }
interface Plan { id: string; dur: number; words: string; kind: Cue['kind']; table?: string }

/** The probe steps t by 100 ms: a margin on every gap. */
const MARGIN = 200
/** The rest after the last arrival before the hold (the rule: at least 2 s). */
const REST = 2400

/** Each cue lands as soon as the rule lets it after the one before. */
function schedule(start: number, plans: Plan[]): NamedCue[] {
  const out: NamedCue[] = []
  const seen = new Set<string>()
  let prevLand = -Infinity
  let need = 0
  for (const p of plans) {
    const at = out.length ? Math.max(prevLand, prevLand + need - p.dur) + (need > 0 ? MARGIN : 0) : start
    const c: NamedCue = { id: p.id, at: Math.round(at), dur: p.dur, words: p.words, kind: p.kind, ...(p.table ? { table: p.table } : {}) }
    out.push(c)
    prevLand = c.at + c.dur
    const laterRow = p.kind === 'row' && !!p.table && seen.has(p.table)
    need = p.kind === 'travel' ? 0 : laterRow ? PACE.row : readMs(p.words)
    if (p.kind === 'row' && p.table) seen.add(p.table)
  }
  return out
}

const OURS_I = Math.max(0, ANSWERS.findIndex((r) => r.ours))
const ours = ANSWERS[OURS_I]
const T = rowTexts(ours)
/** The two questions, word for word as press 3 asks them (C71). */
export const Q = { reports: w5('q_reports'), fix: w5('q_fix') }
const doubt = round4.bins.doubt
/** A flight (travel time: at least 0.9 s). */
export const FLY = 1000

const plans: Plan[] = [
  { id: 'head', dur: 700, words: `${Q.reports} ${Q.fix}`, kind: 'text' },
  { id: 'ours', dur: 1000, words: `${wordsOf(ours, ['place', 'who'])} ? ?`, kind: 'row', table: 'answers' },
  { id: 'a1', dur: FLY, words: '', kind: 'travel' },
  { id: 'a1n', dur: 250, words: T.expected, kind: 'number' },
  { id: 'a2', dur: FLY, words: '', kind: 'travel' },
  { id: 'a2n', dur: 250, words: T.fix, kind: 'number' },
  ...(doubt ? [{ id: 'badge', dur: 500, words: w5('badge'), kind: 'text' as const }] : []),
  { id: 'prio', dur: 600, words: `${w5('priority')} ${w5('header')}`, kind: 'text' },
  { id: 'psum', dur: FLY, words: '', kind: 'travel' },
  { id: 'psumn', dur: 300, words: `${T.factors} ${T.product}`, kind: 'number' },
  ...ANSWERS.filter((r) => !r.ours).map((r) => ({ id: `row:${r.key}`, dur: 550, words: wordsOf(r, ['place', 'who', 'expected', 'fix', 'factors', 'product']), kind: 'row' as const, table: 'answers' })),
  { id: 'emerg', dur: 500, words: `${deptOf('emergency')} ${w5('aside')}`, kind: 'text' },
  { id: 'call', dur: FLY, words: '', kind: 'travel' },
  { id: 'calln', dur: 300, words: w5('called'), kind: 'text' },
  { id: 'lift', dur: 1100, words: '', kind: 'travel' },
]

const CUES = schedule(400, plans)
const lastLand = CUES.reduce((m, c) => Math.max(m, c.at + c.dur), 0)
/** Press 6's cue sheet: its length (ms at rate 1) and its cues in order. */
export const SHEET: CueSheet & { cues: NamedCue[] } = { id: 'answers', len: Math.ceil((lastLand + REST) / 100) * 100, cues: CUES }
/** A cue by id (the scene's one source of times). Unknown ids sit past the end, so nothing they time draws. */
export const cue = (id: string): NamedCue => CUES.find((c) => c.id === id) ?? { id, at: SHEET.len + 1, dur: 1, words: '', kind: 'shape' }
/** When a cue has landed. */
export const landOf = (id: string): number => { const c = cue(id); return c.at + c.dur }
/** The pacing rule's verdict on this sheet ([] when it passes). */
export const PACE_PROBLEMS = paceOf(SHEET)
