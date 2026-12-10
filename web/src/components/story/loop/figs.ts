// fig() and say() for the loop (B13 FIGS; B14 FIGS adds the steps and the summit).
// fig(key): a figure as the screen writes it: numbers.json first, then loop.figs.json's `keys` (written by
//   `uv run scripts/loop/figs.py`; no key there repeats one in numbers.json). In dev a missing key throws; in production it
//   returns '' and the beat does not draw that element.
// say(beat, key): a label from loop.json, every {{KEY}} written by fig(). Beat 1..6: that beat's `labels`, then its own
//   fields (title, says). 7: the closing page (`future`), dotted paths allowed ("steps.0.year"). 0: the chapter's own
//   `labels`, then the arrival (`arrival`, dotted: "hook", "years.2").
// stepsOf(beat), lineOf(beat, step), rateOf(beat, step), holdOf(beat, step), nameOf(beat, step): each beat's steps (C35);
//   `step` counts from 0, as LoopSnap.step does (the dev page's ?step=K counts from 1).
// figs: everything in loop.figs.json, typed; figs.summit is also loop/data.ts's `summit`.
//
// The labels each beat's scene calls through say() (B15, after the cleanup of 10 Dec 2026; the words are in
// web/content/story/loop.json, and FIGS removes a label once nothing reads it):
//   0 (chapter):  start; arrival: hook, years.0, years.1, years.2
//   1 summit:     place, date, chief, sample, agents_line, follow, agent_<id> (the eight agents' short names; agentName() is
//                 agents.json's long one); the reports' words and times: summit.reports
//   2 signals:    reads, where, when, what, sample, recent, time, calendar, weather, now (the groups; bucketWord()),
//                 why_<group>, legend, end
//   3 history:    h_report, h_where, h_when, h_on, h_weather, h_week, h_night, words_1..6, event_at, no_event, monsoon_w,
//                 rain, dry, days, places, reports, legend, last, fold, tonight
//   4 trees:      one-tree: yes, no, row, leaf, bridge, answer, chance; seventeen: demand, ttf, doubt, trained_<kind>,
//                 one_model, all_departments, ours, footer
//   5 forecast:   legend, summit_tonight, fixed, label, ours, nextN_place and nextN_in10 (N 1..4: tonight's list after
//                 the top place)   (the decisions' words: summit.tonight.decisions[].what)
//   6 next:       nights; question, day1, day90, seen1, seen90, garbage_lead (garbage its fallback), garbage1, light,
//                 light1, day1_answer, day90_answer; crowd, prepare, next_summit, honest, proof, <bins|light|traffic|safety>_name
//                 and _x
//   7 (closing):  title, steps.N.year, steps.N.head, steps.N.line (N 0..2), hook.0, hook.1, name, tagline
// B15's fig() keys: SUMMIT_GARBAGE_RANK_BEFORE_TH, SUMMIT_GARBAGE_RANK_AFTER_TH, SUMMIT_RANK_OF, SUMMIT_GARBAGE_SLOT,
//   SUMMIT_GARBAGE_IN10, TREE_PATH_N.
// The fig() keys B14 adds (loop.figs.json `keys`): SUMMIT_DATE, SUMMIT_DAY, SUMMIT_WEEKDAY, SUMMIT_NOW, SUMMIT_GARBAGE_AT,
//   SUMMIT_TRAFFIC_AT, SUMMIT_DARK_AT, SUMMIT_REPORTS_N, SUMMIT_AGENTS_N, YEAR_NOW, YEAR_NEXT, YEAR_HORIZON, EVENINGS_N,
//   TONIGHT_TOP_IN10, TONIGHT_TOP_IN10_WORD, ROAD_BEFORE_IN10, ROAD_AFTER_IN10, BCC_EVENT_DAYS, PLAN_DAY1, PLAN_DAY90,
//   PLAN_DAY1_NIGHTS, PLAN_DAY90_NIGHTS, PLAN_DAY90_LARGE_NIGHTS, PLAN_DAY1_CROWD, PLAN_DAY90_CROWD, PLAN_DAY90_CROWD_USUAL,
//   PLAN_DAY90_CROWD_TIMES, PLAN_DAY90_CROWD_FROM, PLAN_DAY90_GARBAGE_TIMES, PLAN_DAY90_LIGHT_TIMES, PLAN_DAY90_TRAFFIC_TIMES,
//   PLAN_DAY90_SAFETY_TIMES, PLAN_DAY1_GARBAGE_TIMES, PLAN_DAY1_LIGHT_TIMES, PLAN_DAY1_CROWD_CREWS, PLAN_DAY90_CROWD_CREWS, AGENTS_N_WORD(_CAP),
//   SUMMIT_AGENTS_N_WORD(_CAP), TONIGHT_N_PLACE and TONIGHT_N_IN10 (N 2..5), TREE_WRONG_FIRST_PCT, TREE_WRONG_LAST_PCT. Round 1's stay: SIGNALS_N (18), MODELS_N (17),
//   TREES_TOTAL (1,927), REPORTS_N (20,155), HISTORY_*, TREE_*, MODELS_*_N; numbers.json holds MODEL_HISTORY_DAYS (180),
//   MODEL_PLACES_N (56), MODEL_TEST_DAYS (28), MODEL_LABEL.
import NUMBERS from '../../../../content/numbers.json'
import FIGS from '../../../../content/story/loop.figs.json'
import WORDS from '../../../../content/story/loop.json'
import type { AgentId, HourBand } from '../../../../shared/types'
import type { BucketId, HistRow, Round3, Summit } from './data'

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
  /** The question in plain words, on every split (B15; B14 had levels 1 to 3 only). */
  q?: string
  /** For a report count's question, `q` in two parts: the short lead ("More than 9 reports here") and the part that tells
   *  the counts apart ("at this time of day, last 7 days?", "at any hour, last 7 days?"), to be set large; q is
   *  `${q_lead} ${q_diff}`. */
  q_lead?: string; q_diff?: string
  /** A split on the time slot: the slots on each side. */
  slots?: { yes: HourBand[]; no: HourBand[] }
  /** The share of the history's sanitation rows (60,480) that reach this node (the root 1.0; a split's two sides sum to it):
   *  how the rows fall, true. Most rows are quiet and go "no" at the root. Absent if the simulator could not run. */
  share?: number
  days?: { yes: string[]; no: string[] }
}
export interface FigRow {
  place: string; place_id: string; agent: AgentId; slot: HourBand
  /** The night, "2026-08-14". */
  date: string
  x: number[]; y: number | null
}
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
    festivals: { name: string; from: string; to: string; day: string }[]
    monsoon: { from: string; to: string }
    /** 180 days, in order. */
    calendar: { date: string; monsoon: boolean; festival: string | null }[]
    /** About 24 rows; x in `columns` order (the 18 signals); y is "reports that night" when known, else null. */
    rows: FigRow[]
    columns: string[]
    rows_source?: string
    /** B15: six simulated Sanitation reports at the BCC Food Court, by figs.py's fixed rule, and tonight's row (round3). */
    samples?: HistRow[]
    samples_source?: string
    tonight?: HistRow
  }
  tree: {
    model: string; index: number; nodes: FigNode[]
    /** B15: tonight's row's walk down this tree (round3.path). */
    path?: Round3['path']
    /** Beat 4's "Still wrong", true: the model's Poisson deviance on all its history rows after each of its trees,
     *  against the first tree's (1.0 down to about 0.58). One value per tree; absent if the simulator could not run. */
    still_wrong?: number[]
    still_wrong_source?: string
  }
  /** trained_for (B15): what the model is trained for and learned from, loop.json beat 4 `trained_<kind>`. */
  models: { id: string; agent: AgentId | null; kind: 'demand' | 'ttf' | 'doubt'; trees: number; trained_for?: string }[]
  trees_total: number
  curve: { day: number; hits: number; of: number; rule: number; train: { from: string; to: string; days: number }; test: { from: string; to: string; days: number } }[]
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

export function say(beat: number, key: string): string {
  let s: unknown
  if (beat >= 1 && beat <= 6) {
    const b = W.beats[beat - 1]
    s = b?.labels?.[key] ?? (b ? (b as unknown as Record<string, unknown>)[key] : undefined)
  } else if (beat === 7) {
    s = pick(W.future, key)
  } else {
    s = W.labels[key] ?? pick(W.arrival, key)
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
