// The loop's fixed story (B14 FIGS; C28): the summit night at BCC, read from loop.figs.json's `summit`, which
// scripts/loop/figs.py writes from two reads that change nothing (scripts/loop/room.mjs, the site's own forecast offline;
// and the checkpoint models asked about the evening). Round 1's thread (his own report or the Rajwada sample) is gone.
import type { AgentId, HourBand } from '../../../../shared/types'
import FIGS from '../../../../content/story/loop.figs.json'

export type BucketId = 'recent' | 'time' | 'calendar' | 'weather' | 'now'

// ---- B14 contract (the lead, 9 Dec 2026): docs/briefs/B14-loop-round-2.md "The contracts".
// Scenes read it as SceneArgs.summit. The names and shapes below are the contract's; FIGS added the optional fields.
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
  /** The agent whose row `row` is (the update's agent: sanitation, traffic, women_safety). */
  row_agent?: AgentId
  /** All 18 signals of this report's own row (its agent, place and time slot), in bucket order, as the room computes them:
   *  `x` with this report alone in the room and the summit on the calendar, `before` the same room with no report. */
  row?: SummitRowCell[]
  /** The same 18 as two arrays, in the order of figs.signals.names (bucket order). */
  values?: { before: number[]; after: number[] }
}
export interface SummitRowCell {
  key: string; bucket: BucketId; name: string
  /** As the screen writes it: "21:00 to 24:00", "Monday", "yes", "1", "0%" (after the report). */
  value: string
  /** The number the model reads (after the report). */
  x?: number
  /** The number before the report (each report's own row only). */
  before?: number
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
    /** Day 90: min(3, max(1, ceil(evening reports / 2))), model/write_decisions.py crews_for, on the evening's expected
     *  reports at BCC's four places. */
    crews: Partial<Record<AgentId, number>>
    /** Day 1, by the same rule on day 1's evening. */
    crews_day1?: Partial<Record<AgentId, number>>
    crews_rule?: string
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
