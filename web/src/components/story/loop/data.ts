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
  /** B15: the chance of at least one report of its kind here in its slot tonight, before and after this report (the
   *  demand model's own prediction, forecast.ts pAny), and `in10`, evenings in ten after it. */
  chance?: { before: number; after: number; in10: number }
}
export interface SummitRowCell {
  key: string; bucket: BucketId; name: string
  /** As the screen writes it: "21:00 to 24:00", "Monday", "yes", "1", "0%" (after the report). The crowd is a level written
   *  as a word (B15): "none", "small", "medium", "large"; `x` keeps its number (0 to 3). */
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
  /** size (B15): the summit's size at its venue as live.ts takes it (3), and as a word ("large"). */
  evening: { date: string; weekday: string; now: string; event: string; place_id: string; size?: number; size_word?: string }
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
// as typed stubs; FIGS (10 Dec 2026, 17:40 IST) fills them from loop.figs.json, which scripts/loop/figs.py writes from the
// files (the simulator's run, the bundle's first Sanitation tree, the room read). Names and shapes are the lead's; FIGS
// added only optional fields. Nothing here is a stub any more: a field is the file's or it is absent.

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
  /** null, or the size of the event at BCC that day as a word ("small", "medium", "large"). The venue is real; the event on
   *  that night is the simulator's (tonight's is the summit). */
  event: string | null
  /** null, or the festival's name when the date falls inside its dates. */
  festival: string | null
  monsoon: boolean
  rain_1d: boolean
  /** Its row's 7-day count (c7): reports of this kind here, in this slot, the 7 days before. Tonight's: before the report
   *  (0), so the header holds on every row; after it, web/server/model/live.ts adds the report itself (press 2's 0 -> 1). */
  week: number
  /** Reports of this kind at this place in this slot that night (the row's target). null on tonight's row. */
  night: number | null
  /** Which cells are real things: 'place' | 'date' | 'festival' | 'venue'. 'venue' (FIGS, 17:40, the lead's call): on an
   *  event night only the venue's name ("BCC" in "Event at BCC") is real; the event itself is the simulator's draw, so its
   *  size is never highlighted. */
  real: string[]
  /** The sample words for column one (loop.json beat 3 `words_N`; tonight's: the bins report's own); the simulator
   *  stores no sentence. */
  words: string
  /** The simulator's report index (the first report of that night and slot there). Not for the screen. */
  report?: number
  stub?: boolean
}
/** One question on tonight's path through the first Sanitation tree. `answer` is the row's own. */
export interface TreeStep {
  node: number; q: string; key: string; name: string
  /** As the screen writes it ("1", "4"). */
  value: string
  answer: 'yes' | 'no'
  /** The number the tree reads, and the node's threshold (yes when x > at). Not for the screen. */
  x?: number; at?: number
  stub?: boolean
}
export interface Round3 {
  /** The 18 signals' plain names (appendix A, checked against model/features.py), by key: figs.signals.names. */
  names: Record<string, string>
  /** The bins report's own chance of at least one garbage report at the food court in its slot tonight, before and after
   *  it: the demand model's own prediction (forecast.ts pAny = 1 - exp(-expected)). in10: evenings in ten, after. */
  chance?: { before: number; after: number; in10: number; stub?: boolean }
  history: { samples: HistRow[]; tonight: HistRow }
  /** `leaf.value` is the leaf's size against the tree's largest (as tree.nodes' `leaf`); `raw` is its value in the model's
   *  own log units. */
  path: { steps: TreeStep[]; leaf: { node: number; value: number; raw?: number } }
}
const R3 = FIGS as unknown as {
  signals: { names: Record<string, string> }
  summit: { reports: { id: string; chance?: Round3['chance'] }[] }
  history: { samples: HistRow[]; tonight: HistRow }
  tree: { path: Round3['path'] }
}
/** B15's data, from loop.figs.json (figs.py). */
export const round3: Round3 = {
  names: R3.signals.names,
  chance: R3.summit.reports.find((r) => r.id === 'garbage')?.chance,
  history: { samples: R3.history.samples, tonight: R3.history.tonight },
  path: R3.tree.path,
}
