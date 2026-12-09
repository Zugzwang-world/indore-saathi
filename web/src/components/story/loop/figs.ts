// fig() and say() for the loop (B13 FIGS; B14 FIGS adds the steps and the summit).
// fig(key): a figure as the screen writes it: numbers.json first, then loop.figs.json's `keys` (written by
//   `uv run scripts/loop/figs.py`; no key there repeats one in numbers.json). In dev a missing key throws; in production it
//   returns '' and the beat does not draw that element.
// say(beat, key): a label from loop.json, every {{KEY}} written by fig(). Beat 1..6: that beat's `labels`, then its own
//   fields (title, says). 7: the closing page (`future`), dotted paths allowed ("steps.0.year"). 0: the chapter's own
//   `labels`, then the arrival (`arrival`, dotted: "hook", "years.2").
// stepsOf(beat), lineOf(beat, step), rateOf(beat, step), holdOf(beat, step), nameOf(beat, step): each beat's steps (C35).
// figs: everything in loop.figs.json, typed; figs.summit is also loop/data.ts's `summit`.
//
// The labels each beat's scene calls through say() (B14, appendix A; the words are in web/content/story/loop.json):
//   0 (chapter):  sample, start, simulated; arrival: hook, years.0, years.1, years.2
//   1 summit:     place, date, chief, sample                     (the reports' words and times: summit.reports; agent names: agentName())
//   2 signals:    reads, recent, time, calendar, weather, now, from_report, from_city, signals, sample
//   3 history:    places_real, festivals, monsoon, events, behaves, people, days, places, reports, col, tonight, label
//   4 trees:      corrects, wrong, demand, ttf, doubt, total, lgbm, once, yes, no
//   5 forecast:   legend, summit_tonight, crews, fixed, label   (the decisions' words: summit.tonight.decisions[].what)
//   6 next:       question, day1, guesses, day90, seen1, seen90, crowd1, garbage1, light1, crowd90, crowd, garbage, light,
//                 traffic, safety, prepare, next_summit, honest, proof
//   7 (closing):  title, steps.N.year, steps.N.head, steps.N.line (N 0..2), hook.0, hook.1, name, tagline
// The fig() keys B14 adds (loop.figs.json `keys`): SUMMIT_DATE, SUMMIT_DAY, SUMMIT_WEEKDAY, SUMMIT_NOW, SUMMIT_GARBAGE_AT,
//   SUMMIT_TRAFFIC_AT, SUMMIT_DARK_AT, SUMMIT_REPORTS_N, SUMMIT_AGENTS_N, YEAR_NOW, YEAR_NEXT, YEAR_HORIZON, EVENINGS_N,
//   TONIGHT_TOP_IN10, TONIGHT_TOP_IN10_WORD, ROAD_BEFORE_IN10, ROAD_AFTER_IN10, BCC_EVENT_DAYS, PLAN_DAY1, PLAN_DAY90,
//   PLAN_DAY1_NIGHTS, PLAN_DAY90_NIGHTS, PLAN_DAY90_LARGE_NIGHTS, PLAN_DAY1_CROWD, PLAN_DAY90_CROWD, PLAN_DAY90_CROWD_USUAL,
//   PLAN_DAY90_CROWD_TIMES, PLAN_DAY90_CROWD_FROM, PLAN_DAY90_GARBAGE_TIMES, PLAN_DAY90_LIGHT_TIMES, PLAN_DAY90_TRAFFIC_TIMES,
//   PLAN_DAY90_SAFETY_TIMES, PLAN_DAY1_GARBAGE_TIMES, PLAN_DAY1_LIGHT_TIMES. Round 1's stay: SIGNALS_N (18), MODELS_N (17),
//   TREES_TOTAL (1,927), REPORTS_N (20,155), HISTORY_*, TREE_*, MODELS_*_N; numbers.json holds MODEL_HISTORY_DAYS (180),
//   MODEL_PLACES_N (56), MODEL_TEST_DAYS (28), MODEL_LABEL.
import NUMBERS from '../../../../content/numbers.json'
import FIGS from '../../../../content/story/loop.figs.json'
import WORDS from '../../../../content/story/loop.json'
import type { AgentId, HourBand } from '../../../../shared/types'
import type { BucketId, Summit } from './data'

export interface FigPlace {
  id: string; name: string
  /** Inside round 1's 1200 x 900 safe area, from lat and lon (north up, east right, one scale on both axes). */
  x: number; y: number
  /** The same point as 0..1 across the places' own bounding box, for a scene that fits the map into its own box. */
  u: number; v: number
  named: boolean
  /** The short name drawn on the map, on the four named places only. */
  label?: string
  area: string; type: string
}
export interface FigNode {
  id: number
  /** 1 is the root. */
  level: number
  /** A leaf's size: exp(its value) against the largest leaf's (the model counts reports on a log scale). */
  leaf?: number
  /** A split: go to `yes` when the signal is above `at`, else `no`. */
  yes?: number; no?: number; signal?: string; name?: string; at?: number
  /** The question in plain words, on levels 1 to 3 only. */
  q?: string
  /** A split on the time slot: the slots on each side. */
  slots?: { yes: HourBand[]; no: HourBand[] }
  /** The share of the history's sanitation rows (60,480) that reach this node (the root 1.0; a split's two sides sum to it):
   *  how the rows fall, true. Most rows are quiet and go "no" at the root. Absent if the simulator could not run. */
  share?: number
  days?: { yes: string[]; no: string[] }
}
export interface FigRow { place: string; place_id: string; agent: AgentId; slot: HourBand; x: number[]; y: number | null }
export interface LoopFigs {
  made_at: string
  from: string[]
  keys: Record<string, string>
  signals: { buckets: { id: BucketId; name: string; keys: string[] }[]; names: Record<string, string> }
  places: FigPlace[]
  history: {
    from: string; to: string; days: number; places: number; reports: number; slots: number; rows_per_agent: number
    test: { from: string; to: string; days: number }
    calendar_source: string
    festivals: { name: string; from: string; to: string }[]
    monsoon: { from: string; to: string }
    /** 180 days, in order. */
    calendar: { date: string; monsoon: boolean; festival: string | null }[]
    /** About 24 rows; x in `columns` order (the 18 signals); y is "reports that night" when known, else null. */
    rows: FigRow[]
    columns: string[]
    rows_source?: string
  }
  tree: {
    model: string; index: number; nodes: FigNode[]
    /** Beat 4's "Still wrong", true: the model's Poisson deviance on all its history rows after each of its trees,
     *  against the first tree's (1.0 down to about 0.58). One value per tree; absent if the simulator could not run. */
    still_wrong?: number[]
    still_wrong_source?: string
  }
  models: { id: string; agent: AgentId | null; kind: 'demand' | 'ttf' | 'doubt'; trees: number }[]
  trees_total: number
  curve: { day: number; hits: number; of: number; rule: number; train: { from: string; to: string; days: number }; test: { from: string; to: string; days: number } }[]
  /** Round 1's Rang Panchami (beat 6 of B13). Off the screen in B14 (C34); it stays in the file only while round 1's
   *  scenes/b6-ninety.tsx is on the branch, and goes with it. */
  rang?: {
    question: string; date: string
    day1: { day: string; times_usual: string; word: string }
    day90: { day: string; times_usual: string; reports: string; usual: string; crews: string; slot: string }
    seen: string[]
    in_test: string[]
    train: { from: string; to: string; days: number }
  }
  /** B14: the summit night at BCC (C28, C29): written by figs.py from scripts/loop/room.mjs and the checkpoint read.
   *  `plan` is absent if the checkpoint read's parity failed. */
  summit?: Summit
  agents?: AgentId[]
}

const N = NUMBERS as unknown as Record<string, string | number>
export const figs = FIGS as unknown as LoopFigs
const K = figs.keys ?? {}

export function fig(key: string): string {
  const v = N[key] ?? K[key]
  if (v === undefined || v === null || v === '') {
    if (import.meta.env.DEV) throw new Error(`fig: no figure for ${key}`)
    return ''
  }
  return String(v)
}

/** Every {{KEY}} in a string written by fig(). In production a missing figure empties the whole string, never half a label. */
export function fill(s: string): string {
  let gone = false
  const out = s.replace(/\{\{(\w+)\}\}/g, (_, k: string) => {
    const v = fig(k)
    if (v === '') gone = true
    return v
  })
  return gone ? '' : out
}

export interface StepWords { id: string; name: string; line: string; rate: number; hold: boolean }
interface BeatWords { id: string; stop: number; title: string; says: string; labels: Record<string, string>; steps: StepWords[] }
interface Words {
  stops: string[]
  beats: BeatWords[]
  arrival: { hook: string; years: string[] }
  future: { title: string; steps: { year: string; head: string; line: string }[]; hook: string[]; name: string; tagline: string }
  labels: Record<string, string>
}
const W = WORDS as unknown as Words
const pick = (o: unknown, path: string): unknown => path.split('.').reduce<unknown>((a, k) => (a && typeof a === 'object' ? (a as Record<string, unknown>)[k] : undefined), o)

// Round 1's labels (B13), read only by round 1's scenes and Dial.tsx while they are on the branch (ENGINE and LOOP delete
// them; the brief's freeze list). Never drawn by a B14 scene. FIGS removes this block once nothing imports them.
const R1: { beats: Record<string, string>[]; labels: Record<string, string> } = {
  beats: [
    { citizens: 'Citizens', agents: '{{MODEL_AGENTS_N}} AI agents', sample: 'Sample report' },
    { reads: 'Claude reads it', sample: 'Sample report' },
    { row: 'One row: a place, a time slot, a night', rules: "The world's rules, hidden from the models", test: '{{MODEL_TEST_DAYS}} nights kept for the test', from: '{{HISTORY_FROM_SHORT}}', to: '{{HISTORY_TO_SHORT}}', from_year: '{{HISTORY_FROM}}', to_year: '{{HISTORY_TO}}' },
    { models: '{{MODELS_N}} models', trees: '{{TREES_TOTAL}} decision trees' },
    { fcfs: 'First come, first served', chief: 'Placed by the chief', nights: '{{REPLAY_TEST_DAYS}} simulated nights, the same {{REPLAY_CREWS_N}} crews.', ttf: 'Time to fix', fcfs_h: '{{REPLAY_DAY90_FCFS_TTF_H}} h', chief_h: '{{REPLAY_DAY90_CHIEF_TTF_H}} h', tonight: 'Tonight', sample: 'Sample report' },
    { days: '{{RANG_DAY90}} days', rule: 'the simple rule', meter: 'Each night it names the {{MODEL_TOP_K}} likeliest spots. Right picks over {{MODEL_TEST_DAYS}} hidden nights.', seen: 'It has never seen a Rang Panchami. It learned from {{RANG_SEEN}}.', date: '{{RANG_DATE}}', times1: 'Garbage at {{RANG_DAY1_TIMES}} times a usual weekend', times90: 'Garbage at {{RANG_DAY90_TIMES}} times a usual weekend', reports90: '{{RANG_DAY90_REPORTS}} reports round Rajwada, against a usual {{RANG_DAY90_USUAL}}', score: '{{MODEL_DAY90_HITS_N}} of {{MODEL_DAY90_HITS_M}}, the simple rule {{MODEL_DAY90_BASELINE_HITS_N}}', line: 'Day {{RANG_DAY1}} on the left, day {{RANG_DAY90}} on the right.' },
  ],
  labels: {
    dial_signals: '{{SIGNALS_N}}', dial_history: '{{MODEL_HISTORY_DAYS}} days', dial_models: '{{MODELS_N}}', dial_forecast: '{{REPLAY_DAY90_CHIEF_TTF_H}} h',
    dial_signals_words: 'signals in each report', dial_history_words: 'of simulated Indore', dial_models_words: 'models, trained once', dial_forecast_words: 'to fix, simulated replay',
    dial_centre: '{{MODEL_DAY90_HITS_N}} of {{MODEL_DAY90_HITS_M}}', dial_centre_words: 'right picks by day {{RANG_DAY90}}',
  },
}

export function say(beat: number, key: string): string {
  let s: unknown
  if (beat >= 1 && beat <= 6) {
    const b = W.beats[beat - 1]
    s = b?.labels?.[key] ?? (b ? (b as unknown as Record<string, unknown>)[key] : undefined) ?? R1.beats[beat - 1]?.[key]
  } else if (beat === 7) {
    s = pick(W.future, key)
  } else {
    s = W.labels[key] ?? pick(W.arrival, key) ?? R1.labels[key]
  }
  if (typeof s !== 'string') {
    if (import.meta.env.DEV) throw new Error(`say: no label ${key} for beat ${beat}`)
    return ''
  }
  return fill(s)
}

/** A beat's steps (1..6), each with its words filled: id, name, line, rate (C26: on stage a step lasts its length / rate)
 *  and hold (C35: false plays on into the next step). [] outside 1..6. */
export function stepsOf(beat: number): StepWords[] {
  const b = W.beats[beat - 1]
  if (!b) return []
  return b.steps.map((s) => ({ id: s.id, name: fill(s.name ?? ''), line: fill(s.line ?? ''), rate: s.rate > 0 ? s.rate : 1, hold: s.hold !== false }))
}
const stepAt = (beat: number, step: number) => W.beats[beat - 1]?.steps?.[step]
/** The step's line, filled ('' when there is no such step). */
export const lineOf = (beat: number, step: number): string => fill(stepAt(beat, step)?.line ?? '')
/** The step's name, filled ('' when there is no such step). */
export const nameOf = (beat: number, step: number): string => fill(stepAt(beat, step)?.name ?? '')
/** The step's rate: on stage it lasts its length / rate. 1 when unset. */
export const rateOf = (beat: number, step = 0): number => {
  const r = Number(stepAt(beat, step)?.rate ?? 1)
  return r > 0 ? r : 1
}
/** Does the clock stop at this step's end? false: it plays on into the next step (C35). */
export const holdOf = (beat: number, step: number): boolean => stepAt(beat, step)?.hold !== false
/** The beat's title, filled. */
export const titleOf = (beat: number): string => fill(W.beats[beat - 1]?.title ?? '')

export const words = WORDS
