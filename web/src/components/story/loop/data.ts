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

// ---- B15 (docs/briefs/B15-loop-round-3.md, "Data and words"): one report, shown plainly. The lead laid these down at T+0
// as typed stubs with appendix B's values, so SIG, HIST and TREE start at once; FIGS fills them from loop.figs.json
// (figs.py) and keeps these names and shapes. A field still marked `stub` is never drawn as a fact in a shipped build.

/** One row of beat 3's table: a simulated Sanitation report at the BCC Food Court, as `simulate(SEED)` wrote it. */
export interface HistRow {
  /** "2026-07-18" */
  date: string
  /** "Sat 18 Jul" */
  day: string
  /** "19:40": the report's own time inside its slot. */
  time: string
  slot: HourBand
  place_id: string
  place: string
  /** null, or the size of the event at BCC that day as a word ("small", "medium", "large"). */
  event: string | null
  /** null, or the festival's name when the date falls inside its dates. */
  festival: string | null
  monsoon: boolean
  rain_1d: boolean
  /** Its row's 7-day count (c7): reports of this kind here, in this slot, the 7 days before. */
  week: number
  /** Reports of this kind at this place in this slot that night (the row's target). null on tonight's row. */
  night: number | null
  /** Which cells are real things: 'place' | 'date' | 'festival' | 'event'. */
  real: string[]
  /** The sample words for column one (loop.json beat 3 `words_N`); the simulator stores no sentence. */
  words: string
  stub?: boolean
}
/** One question on tonight's path through the first Sanitation tree. `answer` is the row's own. */
export interface TreeStep { node: number; q: string; key: string; name: string; value: string; answer: 'yes' | 'no'; stub?: boolean }
export interface Round3 {
  /** The 18 signals' plainer names (appendix A), by key. figs.signals.names once FIGS writes them. */
  names: Record<string, string>
  /** The bins report's own chance of a garbage report here in its slot, if the room read gives it. */
  chance?: { before: number; after: number; in10: number; stub?: boolean }
  history: { samples: HistRow[]; tonight: HistRow }
  path: { steps: TreeStep[]; leaf: { node: number; value: number } }
}
const R3 = FIGS as unknown as {
  signals?: { names?: Record<string, string> }
  summit?: { reports?: { chance?: Round3['chance'] }[] }
  history?: { samples?: HistRow[]; tonight?: HistRow }
  tree?: { path?: Round3['path'] }
}
const STUB_NAMES: Record<string, string> = {
  c1: 'Reports here at this time, yesterday', c7: 'Reports here at this time, last 7 days', c14: 'Reports here at this time, last 14 days',
  c28: 'Reports here at this time, last 28 days', c7_place: 'Reports here at any hour, last 7 days', neigh_c7: 'Reports at neighbouring places, last 7 days',
  hour: 'Time slot', dow: 'Weekday', weekend: 'Weekend', festival: 'Festival day', event: 'Event at this venue', crowd: 'Expected crowd',
  monsoon: 'Monsoon season', rain_1d: 'Rain yesterday', rain_7d: 'Rainy days this week', backlog: 'Open issues here',
  verified_28d: 'Reports here that were verified, last 28 days', lights_out: 'Street lights out nearby',
}
const row = (i: number, date: string, day: string, time: string, event: string | null, festival: string | null, monsoon: boolean, rain_1d: boolean, week: number, night: number | null, words: string): HistRow => ({
  date, day, time, slot: '18-21', place_id: 'bcc-food-court', place: 'BCC Food Court', event, festival, monsoon, rain_1d, week, night,
  real: ['place', 'date', ...(festival ? ['festival'] : []), ...(event ? ['event'] : [])], words, stub: i >= 0,
})
const STUB_SAMPLES: HistRow[] = [
  row(0, '2026-06-05', 'Fri 5 Jun', '19:20', null, null, false, false, 0, 1, 'The bins at the BCC food court are overflowing.'),
  row(1, '2026-07-18', 'Sat 18 Jul', '18:40', null, null, true, true, 1, 1, 'Food court ke dustbin bhar gaye hain, kachra bahar gir raha hai.'),
  row(2, '2026-08-22', 'Sat 22 Aug', '20:10', 'medium', null, true, false, 1, 2, 'Plates and cups all over the floor near the food stalls.'),
  row(3, '2026-09-19', 'Sat 19 Sep', '19:05', 'small', 'Ganesh Chaturthi', true, false, 2, 1, 'No one has emptied the bins here since the afternoon.'),
  row(4, '2026-10-24', 'Sat 24 Oct', '18:30', 'large', null, false, false, 1, 3, 'Garbage is piling up behind the food court.'),
  row(5, '2026-11-27', 'Fri 27 Nov', '20:45', null, null, false, false, 0, 1, 'Dustbin overflow ho raha hai, bahut smell aa rahi hai.'),
]
const STUB_TONIGHT: HistRow = { ...row(6, '2026-12-14', 'Mon 14 Dec', '19:10', 'medium', null, false, false, 1, null, 'The bins at the BCC food court are overflowing.') }
const STUB_PATH: Round3['path'] = {
  steps: [
    { node: 0, q: 'More than 9 reports here at this time of day, last 7 days?', key: 'c7', name: 'last 7 days here', value: '1', answer: 'no', stub: true },
    { node: 1, q: 'More than 10 reports here at this time of day, last 28 days?', key: 'c28', name: 'last 28 days here', value: '4', answer: 'no', stub: true },
    { node: 2, q: 'More than 10 reports here at any hour, last 7 days?', key: 'c7_place', name: 'this place, all day', value: '2', answer: 'no', stub: true },
    { node: 3, q: 'More than 2 reports here at this time of day, last 28 days?', key: 'c28', name: 'last 28 days here', value: '4', answer: 'yes', stub: true },
    { node: 7, q: 'More than 4 reports here at any hour, last 7 days?', key: 'c7_place', name: 'this place, all day', value: '2', answer: 'no', stub: true },
  ],
  leaf: { node: 8, value: 0.1617 },
}
/** B15's data: FIGS's when loop.figs.json has it, else the lead's stub (appendix B). */
export const round3: Round3 = {
  // figs.signals.names still holds B14's short names until FIGS writes the plain ones; FIGS switches this line to them.
  names: STUB_NAMES,
  chance: R3.summit?.reports?.[0]?.chance ?? { before: 0.17, after: 0.18, in10: 2, stub: true },
  history: { samples: R3.history?.samples ?? STUB_SAMPLES, tonight: R3.history?.tonight ?? STUB_TONIGHT },
  path: R3.tree?.path ?? STUB_PATH,
}
