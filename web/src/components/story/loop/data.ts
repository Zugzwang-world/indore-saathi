// The report that travels the loop (B13 FIGS; C16).
// His own when forecast.update exists and the source is not a fixture, as B12's gaugeOf decided it (learn/F1Yours.tsx:
// `own = Boolean(forecast?.update) && source !== 'fixture'`). Else the sample: the bins at Rajwada's food stalls, the words
// from web/content/story/cases.json's first line, the place and slot from the forecast's fixture.
// Draw what the data says: before and after only on the signals the live update names; chance and rank only from the
// update. The sample carries neither, and nothing climbs.
import type { AgentId, ForecastResponse, HourBand, RiskSlot } from '../../../../shared/types'
import { fixtureSlots } from '../../../../shared/storyFixtures'
import CASES from '../../../../content/story/cases.json'
import type { Source } from '../../../lib/api'
import type { OwnReport } from '../../../lib/story'
import FIGS from '../../../../content/story/loop.figs.json'
import { featWord } from './words'

export type BucketId = 'recent' | 'time' | 'calendar' | 'weather' | 'now'

export interface Thread {
  /** No report of his in this room: the bins at Rajwada's food stalls stand in. */
  sample: boolean
  /** His own words, cut to about 60 characters for the chip. */
  words: string
  /** Primary first. */
  agents: AgentId[]
  place: string
  /** The place's id in places.json (figs.places), so the map can light it. Added by FIGS; optional. */
  place_id?: string
  slot: HourBand
  /** All 18, in bucket order. */
  signals: { key: string; bucket: BucketId; name: string; before?: number; after?: number }[]
  chance?: { before: number; after: number }
  rank?: { before: number; after: number }
  /** Tonight's top five slots from the live forecast (beat 5's list); absent on fixtures, where beat 5 reads the fixture. */
  spots?: RiskSlot[]
}

/** The 18 signals in bucket order, from loop.figs.json (the model's own list). */
const ORDER: { key: string; bucket: BucketId }[] = (FIGS as unknown as { signals: { buckets: { id: BucketId; keys: string[] }[] } })
  .signals.buckets.flatMap((b) => b.keys.map((key) => ({ key, bucket: b.id })))

/** About 60 characters, cut at a word; a line a little longer stays whole. */
export function cut(s: string, n = 60): string {
  const t = s.replace(/\s+/g, ' ').trim()
  if (t.length <= n + 6) return t
  const head = t.slice(0, n + 1)
  const at = head.lastIndexOf(' ')
  return `${(at > n * 0.6 ? head.slice(0, at) : t.slice(0, n)).replace(/[\s,.;:–-]+$/, '')}…`
}

function sample(spots?: RiskSlot[]): Thread {
  const c = (CASES as { agent: AgentId; text: string }[])[0]
  const s = fixtureSlots[0]
  return {
    sample: true, words: cut(c.text), agents: [c.agent], place: s.place_name, place_id: s.place_id, slot: s.hour_band,
    signals: ORDER.map((o) => ({ ...o, name: featWord(o.key) })), spots,
  }
}

/** Tonight's five likeliest places for beat 5's list. The forecast names a place once per kind and hour band, so a place
 * keeps only its first (likeliest) slot: the list never shows the same place twice. */
function topPlaces(slots: RiskSlot[], n = 5): RiskSlot[] {
  const seen = new Set<string>()
  const out: RiskSlot[] = []
  for (const s of slots) {
    if (seen.has(s.place_id)) continue
    seen.add(s.place_id)
    out.push(s)
    if (out.length === n) break
  }
  return out
}

export function threadOf(mine: OwnReport[] | undefined, forecast: ForecastResponse | undefined, source: Source | undefined): Thread {
  const u = forecast?.update
  const spots = source !== 'fixture' && forecast?.slots?.length ? topPlaces(forecast.slots) : undefined
  if (!u || source === 'fixture') return sample(spots)
  const all = mine ?? []
  const r = all.find((m) => u.from_pin_id && m.pin.id === u.from_pin_id) ?? all.find((m) => m.pin.place_name === u.place_name) ?? all[all.length - 1]
  const said = r?.text?.trim() || r?.pin.summary?.trim() || ''
  const agents: AgentId[] = r?.agents?.length ? [...r.agents] : [u.agent]
  const moved = new Map(u.features.map((f) => [f.name, f]))
  const signals = ORDER.map((o) => {
    const f = moved.get(o.key)
    return f && f.before !== f.after ? { ...o, name: featWord(o.key), before: f.before, after: f.after } : { ...o, name: featWord(o.key) }
  })
  const rank = u.rank.before > 0 && u.rank.after > 0 ? { before: u.rank.before, after: u.rank.after } : undefined
  return {
    sample: false, words: cut(said || u.place_name), agents, place: u.place_name, place_id: u.place_id, slot: u.slot, signals,
    chance: { before: u.p_any.before, after: u.p_any.after }, rank, spots,
  }
}

// ---- B14 contract (the lead, 9 Dec 2026): the fixed summit story (C28), docs/briefs/B14-loop-round-2.md "The contracts".
// FIGS writes `summit` into loop.figs.json from two reads that change nothing (scripts/loop/figs.py, scripts/loop/room.mjs);
// scenes read it as SceneArgs.summit. The names and shapes below are the contract's; FIGS added the optional fields.
// `Thread` and `threadOf` above go once ENGINE no longer imports them.
export type SignalFrom = 'place' | 'time' | 'words' | 'calendar' | 'weather' | 'city'
export type SummitReportId = 'garbage' | 'traffic' | 'dark'
export interface SummitMoved { key: string; bucket: BucketId; name: string; before: number; after: number }
export interface SummitReport {
  id: SummitReportId
  text: string
  /** "19:10" */
  at: string
  place_id: string
  place: string
  /** Primary first, as the chief routes it. */
  agents: AgentId[]
  slot: HourBand
  /** The kind the understand step gives such words (set by hand: these are sample reports). */
  kind?: string
  /** That report alone in the room: the signals of the 18 it moved (the forecast's other inputs stay off the screen). */
  moved: SummitMoved[]
  /** Its place on the chief's list, before and after; `of` is the list's length (every public row). Drawn as a climb, no digits. */
  rank: { before: number; after: number; of: number }
}
export interface SummitRowCell {
  key: string; bucket: BucketId; name: string
  /** As the screen writes it: "21:00 to 24:00", "Monday", "yes", "1", "0%". */
  value: string
  /** The number the model reads. */
  x?: number
  from: SignalFrom
}
export interface SummitSpot { place_id: string; place: string; kind: string; slot: HourBand; chance: number; in10: number }
export interface SummitDecision {
  agent: AgentId; place_id: string; what: string; from: string
  /** The decision covers one of the three reports. */
  report: boolean
  place?: string
  /** The crew size the code gives it. */
  crew?: number
}
export interface Summit {
  evening: { date: string; weekday: string; now: string; event: string; place_id: string }
  /** Three, in the story's order: garbage, traffic, dark. */
  reports: SummitReport[]
  /** The dark road's own row: all 18 signals, in bucket order. */
  row: SummitRowCell[]
  tonight: {
    /** Tonight's five likeliest places with no summit on the calendar (and no report): BCC is not among them. */
    without: SummitSpot[]
    /** The same with the summit and the three reports. */
    with: SummitSpot[]
    decisions: SummitDecision[]
    /** Another dark-road report on the parking road tonight (its 21-24 slot): the chance before and after the report,
     *  and as evenings of ten. */
    road: { before: number; after: number; in10_before?: number; in10_after?: number }
  }
  plan: {
    nights: { day1: number; day90: number; day90_large: number }
    /** Each checkpoint's training days. */
    train?: { day1: { from: string; to: string }; day90: { from: string; to: string } }
    day1: { crowd: { event: number; usual: number }; garbage_times: number; light_times: number }
    day90: {
      crowd: { event: number; usual: number; times: number; from: string }
      garbage_times: number; traffic_times: number; safety_times: number; light_times: number
    }
    /** min(3, max(1, ceil(evening reports / 2))): crews_for's rule. */
    crews: Partial<Record<AgentId, number>>
    /** What clears 1.5 times, in the model's order: 'crowd' | 'garbage' | 'light' | 'traffic' | 'safety'. */
    shown: string[]
  }
  history: {
    bcc_event_days: number; small: number; medium: number; large: number
    /** BCC's event days in the half year, in order; size 1 small, 2 medium, 3 large. */
    events?: { date: string; size: number }[]
  }
}
export const EMPTY_SUMMIT: Summit = {
  evening: { date: '', weekday: '', now: '', event: '', place_id: 'bcc' },
  reports: [], row: [],
  tonight: { without: [], with: [], decisions: [], road: { before: 0, after: 0 } },
  plan: {
    nights: { day1: 0, day90: 0, day90_large: 0 },
    day1: { crowd: { event: 0, usual: 0 }, garbage_times: 0, light_times: 0 },
    day90: { crowd: { event: 0, usual: 0, times: 0, from: '' }, garbage_times: 0, traffic_times: 0, safety_times: 0, light_times: 0 },
    crews: {}, shown: [],
  },
  history: { bcc_event_days: 0, small: 0, medium: 0, large: 0 },
}
/** The fixed story every scene draws (C28): the same every time, no network. A part the file lacks (the plan, when the
 *  checkpoint read's parity failed) is EMPTY_SUMMIT's. */
export const summit: Summit = { ...EMPTY_SUMMIT, ...((FIGS as unknown as { summit?: Partial<Summit> }).summit ?? {}) }
/** The summit's report by id. */
export const reportOf = (id: SummitReportId): SummitReport | undefined => summit.reports.find((r) => r.id === id)
