// fig() and say() for the loop (B13 FIGS).
// fig(key): a figure as the screen writes it: numbers.json first, then loop.figs.json's `keys` (written by
//   `uv run scripts/loop/figs.py`; no key there repeats one in numbers.json). In dev a missing key throws; in production it
//   returns '' and the beat does not draw that element.
// say(beat, key): a label from loop.json (beat 1..6: that beat's labels, then its own title, line and says; 7: the future
//   page, dotted paths allowed, "steps.0.head"; 0: the chapter's own labels), every {{KEY}} written by fig().
// figs: everything in loop.figs.json, typed. Every digit on the loop's screens comes through here or through the thread.
import NUMBERS from '../../../../content/numbers.json'
import FIGS from '../../../../content/story/loop.figs.json'
import WORDS from '../../../../content/story/loop.json'
import type { AgentId, HourBand } from '../../../../shared/types'
import type { BucketId } from './data'

export interface FigPlace {
  id: string; name: string
  /** Inside the 1200 x 900 safe area, from lat and lon (north up, east right, one scale on both axes). */
  x: number; y: number
  /** The same point as 0..1 across the places' own bounding box, for a scene that fits the map into a smaller box. */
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
    /** Beat 4's "Still wrong" bar, true: the model's Poisson deviance on all its history rows after each of its trees,
     *  against the first tree's (1.0 down to about 0.58). One value per tree; absent if the simulator could not run. */
    still_wrong?: number[]
    still_wrong_source?: string
  }
  models: { id: string; agent: AgentId | null; kind: 'demand' | 'ttf' | 'doubt'; trees: number }[]
  trees_total: number
  curve: { day: number; hits: number; of: number; rule: number; train: { from: string; to: string; days: number }; test: { from: string; to: string; days: number } }[]
  rang: {
    question: string; date: string
    day1: { day: string; times_usual: string; word: string }
    day90: { day: string; times_usual: string; reports: string; usual: string; crews: string; slot: string }
    /** The festivals inside the day-90 model's training days, by the simulator's calendar. */
    seen: string[]
    in_test: string[]
    train: { from: string; to: string; days: number }
  }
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

type Words = typeof WORDS
type Beat = Words['beats'][number]
const pick = (o: unknown, path: string): unknown => path.split('.').reduce<unknown>((a, k) => (a && typeof a === 'object' ? (a as Record<string, unknown>)[k] : undefined), o)

export function say(beat: number, key: string): string {
  let s: unknown
  if (beat >= 1 && beat <= 6) {
    const b = WORDS.beats[beat - 1] as Beat | undefined
    s = (b?.labels as Record<string, string> | undefined)?.[key] ?? (b ? (b as unknown as Record<string, unknown>)[key] : undefined)
  } else if (beat === 7) {
    s = pick(WORDS.future, key)
  } else {
    s = (WORDS.labels as Record<string, string>)[key]
  }
  if (typeof s !== 'string') {
    if (import.meta.env.DEV) throw new Error(`say: no label ${key} for beat ${beat}`)
    return ''
  }
  return fill(s)
}

/** A beat's rate (C26): on stage a beat lasts duration / rate. */
export const rateOf = (beat: number): number => {
  const r = WORDS.beats[beat - 1]?.rate
  return typeof r === 'number' && r > 0 ? r : 1
}

export const words = WORDS
