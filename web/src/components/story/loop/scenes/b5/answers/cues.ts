// Press 6's cue sheet (B16 ANSWER; C79: written before the scene, and the scene reads its times from it). Every landing and
// every travel in order, at rate 1. The times are not typed: each cue lands as soon as the pacing rule lets it, the way
// KIT's paceOf and the probe read it (a cue lands at at + dur; gaps are landing to landing; after words land, their read
// time, where a word holds a letter or a digit and signs (× = · ? →) are free; a table's first row is read, later rows
// need 1.4 s; a travel carries, it starts no read time; one thing at a time: nothing starts before the landing before it
// has landed), plus a margin for the probe's 100 ms steps. So paceOf(SHEET) is [] by construction. The words are the
// strings the scene draws, signs left out.
//
// Round 1, item 1 (the lead, 00:28: press 6 at most 26 s): what belongs together lands as one.
//   open         the two questions stand large as the columns (each with its tree mark) and tonight's row (press 3's
//                call-back) rises into its slot with its two "?"; the seven department agents wait, unlit, in their rows
//   ans, ansn    our cell answers: 0.20 and 7.2 h fly together from their two tree marks (their paths light) into the
//                two "?"; "Looks real" with them, and a small tick on our slip (only if round4.bins.doubt is not null)
//   psum, psumn  our 0.20 travels into the third column (an arc over the hours: C67), and the column's head lands with
//                our sum: "Priority", "expected × severity × open here", 0.20 × 2 × 1.2 = 0.5
//   row:*        the seven departments, in the data's order: the agent lights, its two answers drop from the tree marks
//                (round 2) and its row writes in whole as they arrive (1.4 s apart; the drop starts after the row before)
//   call         the three called rows step forward, their agents lit, the rest step back; Sanitation's agent lifts our
//                report slip as it steps forward
//   calln        "Called up tonight", and Emergency aside, dim: "Officials only"
import type { Cue, CueSheet } from '../../../kit/info'
import { PACE, paceOf } from '../../../kit/info'
import { round4 } from '../../../data'
import { ANSWERS, Q, deptOf, rowTexts, w5, wordsOf } from './table'

export type NamedCue = Cue & { id: string }
interface Plan { id: string; dur: number; words: string; kind: Cue['kind']; table?: string }

/** The words a reader reads: tokens with a letter or a digit (signs are free; the probe counts the same way). */
export const spoken = (text: string): string => (text.match(/\S+/g) ?? []).filter((w) => /[\p{L}\p{N}]/u.test(w)).join(' ')
/** Read time after words land: 0.9 s + 0.3 s a word. */
const read = (text: string): number => { const n = spoken(text) ? spoken(text).split(' ').length : 0; return n ? PACE.base + PACE.perWord * n : 0 }

/** The probe steps t by 100 ms: a margin on every gap that waits for a read. */
const MARGIN = 120
/** Later rows get a little more: their 1.4 s is the floor the probe measures at 100 ms steps (round 2: a gap read 1,400). */
const ROW_MARGIN = 180
/** The rest after the last arrival before the hold (the rule: at least 2 s). */
const REST = 2100

/** Each cue lands as soon as the rule lets it after the one before. */
function schedule(start: number, plans: Plan[]): NamedCue[] {
  const out: NamedCue[] = []
  const seen = new Set<string>()
  let prevLand = -Infinity
  let need = 0
  let margin = MARGIN
  for (const p of plans) {
    const at = out.length ? Math.max(prevLand, prevLand + need - p.dur) + (need > 0 ? margin : 0) : start
    const words = spoken(p.words)
    const c: NamedCue = { id: p.id, at: Math.round(at), dur: p.dur, words, kind: p.kind, ...(p.table ? { table: p.table } : {}) }
    out.push(c)
    prevLand = c.at + c.dur
    const laterRow = p.kind === 'row' && !!p.table && seen.has(p.table)
    need = p.kind === 'travel' ? 0 : laterRow ? PACE.row : read(words)
    margin = laterRow ? ROW_MARGIN : MARGIN
    if (p.kind === 'row' && p.table) seen.add(p.table)
  }
  return out
}

const OURS_I = Math.max(0, ANSWERS.findIndex((r) => r.ours))
const ours = ANSWERS[OURS_I]
const T = rowTexts(ours)
const doubt = round4.bins.doubt
/** A flight (travel time: at least 0.9 s). */
export const FLY = 1000
/** A department row (round 2, R74): its agent lights at the cue, its two answers drop from the tree marks (`fly`, at
 *  least 0.9 s) and the row writes in whole as they arrive (`write`), landing at the cue's end: inside the 1.4 s. */
export const ROW = { dur: 1300, fly: 950, write: 250 } as const

const plans: Plan[] = [
  { id: 'open', dur: 700, words: `${Q.reports} ${Q.fix} ${wordsOf(ours, ['place', 'who'])} ? ?`, kind: 'text' },
  { id: 'ans', dur: FLY, words: '', kind: 'travel' },
  { id: 'ansn', dur: 250, words: `${T.expected} ${T.fix}${doubt ? ` ${w5('badge')}` : ''}`, kind: 'row', table: 'answers' },
  { id: 'psum', dur: FLY, words: '', kind: 'travel' },
  { id: 'psumn', dur: 300, words: `${w5('priority')} ${w5('header')} ${T.factors} ${T.product}`, kind: 'text' },
  ...ANSWERS.filter((r) => !r.ours).map((r) => ({ id: `row:${r.key}`, dur: ROW.dur, words: wordsOf(r, ['place', 'who', 'expected', 'fix', 'factors', 'product']), kind: 'row' as const, table: 'answers' })),
  { id: 'call', dur: 1100, words: '', kind: 'travel' },
  { id: 'calln', dur: 400, words: `${w5('called')} ${deptOf('emergency')} ${w5('aside')}`, kind: 'text' },
]

const CUES = schedule(300, plans)
const lastLand = CUES.reduce((m, c) => Math.max(m, c.at + c.dur), 0)
/** Press 6's cue sheet: its length (ms at rate 1) and its cues in order. */
export const SHEET: CueSheet & { cues: NamedCue[] } = { id: 'answers', len: Math.ceil((lastLand + REST) / 100) * 100, cues: CUES }
/** A cue by id (the scene's one source of times). Unknown ids sit past the end, so nothing they time draws. */
export const cue = (id: string): NamedCue => CUES.find((c) => c.id === id) ?? { id, at: SHEET.len + 1, dur: 1, words: '', kind: 'shape' }
/** When a cue has landed. */
export const landOf = (id: string): number => { const c = cue(id); return c.at + c.dur }
/** The pacing rule's verdict on this sheet ([] when it passes). */
export const PACE_PROBLEMS = paceOf(SHEET)
