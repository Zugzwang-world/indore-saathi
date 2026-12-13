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
  /** B16: the simulator's own hours from this report to its fix (its issue's finish − open, model/features.py's ttf), and
   *  as the screen writes it ("5.6"). null on tonight's row (press 3's question) and on a false report (no fix). */
  fix_h?: number | null
  fix_s?: string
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
  /** B16 (figs.py): the count before the report, the whole number the question names, one scale for all five gauges. */
  before?: number; more_than?: number; scale_max?: number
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


// ---- B16 (docs/briefs/B16-loop-round-4.md, "Data and words"): one room for presses 4 to 7 (C64), the curve and the result.
// The lead laid these down at T+0 as typed stubs with appendix B's values (`stub: true`); FIGS fills them from
// loop.figs.json (figs.py, room.mjs) by T+40 and keeps the names and shapes, adding only optional fields. Every figure is
// also written as the string the screen shows (rule 5: `s`), so a sum on screen multiplies out exactly as shown.

/** A value before and after the bins report. */
export interface BA<T> { before: T; after: T }
/** Our cell (Sanitation, BCC Food Court, 18:00 to 21:00) on the chief's list, before and after the bins report. */
export interface BinsCell {
  agent: AgentId; place_id: string; place: string; slot: HourBand
  expected: BA<number>; fix_h: BA<number>; severity: number
  open: BA<number>; factor: BA<number>; priority: BA<number>; rank: BA<number>
  /** As presses 4 and 6 write them: the expected count to two decimals ("0.18" → "0.20"), hours to fix to one ("5.8" →
   *  "7.2"), the priority to two ("0.36" → "0.49"). Press 5's sums use `sums` (three decimals on the expected count). */
  s: { expected: BA<string>; fix_h: BA<string>; priority: BA<string>; factor?: BA<string>; open?: BA<string>; severity?: string }
}
/** One sum as the screen writes it: expected × severity × factor = priority, each a string that multiplies out as shown. */
export interface SumWords { expected: string; severity: string; factor: string; priority: string }
/** One of the tree's three counts (the strip's report slips): its key, its short name, before and after the report. */
export interface BinsCount { key: string; name: string; before: number; after: number }
/** One real row of the chief's list (press 5's slice). `ours` marks our cell. */
export interface ListRow { rank: number; agent: AgentId; place: string; slot: HourBand; priority: number; s: string; ours?: boolean; key: string }
/** FIGS: one row of the list between 43rd and 70th, before and after the report, so the climb can slide it (RankList). Every
 *  row between 45th and 68th before slides exactly one place down; ours goes 69 → 45; the rest stay. */
export interface ClimbMove {
  key: string; agent: AgentId; place: string; slot: HourBand
  rank: BA<number>; priority: BA<number>; s: BA<string>; ours?: boolean
}
/** One row of press 6 (and press 7): a public department's most urgent evening cell, or ours. */
export interface AnswerRow {
  key: string; agent: AgentId; place_id: string; place: string; slot: HourBand
  expected: number; fix_h: number; severity: number; open: number; factor: number; priority: number; rank: number
  /** As the screen writes them (one decimal on the priority, rule 5). */
  s: { expected: string; fix_h: string; severity: string; factor: string; priority: string; open?: string }
  ours?: boolean
  /** One of the three highest priorities: "Called up tonight". */
  called?: boolean
}
/** One of the chief's four decisions for this room, in computeForecast's order (C69). */
export interface CrewRow {
  agent: AgentId; place_id: string; place: string
  /** The time slot of the decision's row (FIGS). */
  slot?: HourBand
  /** The decision's words (what_en), and the task in three words ("extra bin, sweep"). */
  what: string; short: string
  /** "18:00" */
  from: string
  crew: number; unit: string
  /** The decision counts the citizen's report in (includes_your_issue). */
  yours: boolean
  /** Its row's place on the chief's list, and its hours to fix (the second answer: the crew's tag, never the rank). */
  rank: number | null; fix_h: number | null; fix_s: string
}
export interface Bins {
  /** 56 places × 7 departments × 6 time slots = 2,352 rows (Emergency is ranked for officials only). */
  list_of: { places: number; departments: number; slots: number; rows: number
    /** FIGS: as press 5 writes the origin: "56" × "7" × "6" = "2,352" (rule 5: multiplies out). */
    s?: { places: string; departments: string; slots: string; rows: string } }
  cell: BinsCell
  /** Press 5's two sums (three decimals on the expected count, so both multiply out). */
  sums: BA<SumWords>
  /** The tree's three counts, in the order the strip draws them. */
  counts: BinsCount[]
  /** The real rows around 69th before (66 to 70) and around 45th after (43 to 47). */
  climb: BA<ListRow[]> & { moves?: ClimbMove[] }
  /** Eight rows: the seven public departments' most urgent evening cells (18-21, 21-24) in the cast's department order,
   *  and ours. */
  answers: AnswerRow[]
  emergency: 'officials only'
  /** Each public department's severity (STATE.severity), for press 5's "severity" origin row, in the cast's order. */
  severity_of: { agent: AgentId; severity: number }[]
  crews: CrewRow[]
  /** The doubt model's read of the bins report, if FIGS can compute it offline; else null (then no badge). */
  doubt: { real: boolean; p?: number; p_false?: number; features?: Record<string, number> } | null
  /** FIGS: the decimals each screen's sums use (rule 5), and the two parity checks' figures. */
  precision?: { press5: { expected: number; priority: number }; press6: { expected: number; priority: number } }
  parity?: { rank: { list: BA<number>; forecast: BA<number> | null }; fourth_crew_yours: boolean }
  stub?: boolean
}
/** One point of the learning curve: the same model trained on `day` days named `hits` of `of` trouble spots. */
export interface CurvePoint { day: number; hits: number; of: number }
export interface ResultTile {
  id: 'pin' | 'named' | 'fix'
  /** numbers.json's keys behind the figure. */
  keys: string[]
  /** As the screen writes it: "2.6 s"; or a pair, left and right ("222", "174"; "4.41 h", "4.01 h"). */
  figure: string; pair?: [string, string]
  /** The two sides' numbers, for bars in proportion. */
  values?: [number, number]
  label: string; origin: string; mark: 'Measured' | 'Simulated'
}
export interface ResultCost {
  per_report_usd: number; n_reports: number; rate: number; rate_date: string; per_report_inr: number
  volume: number; monthly_inr: number
  /** What the cost counts: speech to text, Claude, voice. */
  includes: string[]
  /** per_report_usd × n_reports, derived (not stored); the lead may leave it off the screen. */
  total_usd_about?: number
  /** total_usd_about is derived (per_report_usd × n_reports), not stored by the bench. */
  total_derived?: boolean
  /** numbers.json's keys behind the sum. */
  keys?: string[]
  /** As the screen writes each. */
  s: { per_report_usd: string; n_reports: string; rate: string; per_report_inr: string; volume: string; monthly_inr: string; total_usd_about?: string }
}
export interface Round4 {
  bins: Bins
  curve: CurvePoint[]
  /** The best simple rule at day 90, of the same 560. */
  curve_baseline?: { hits: number; of: number; name: string }
  result: { tiles: ResultTile[]; basis: { days: number; places: number; reports: number }; cost: ResultCost }
  stub?: boolean
}

const SLOT_STUB = (s: string) => s as HourBand
/** Appendix B, as typed stubs (the lead, T+0). FIGS replaces every value from the files. */
const ROUND4_STUB: Round4 = {
  stub: true,
  bins: {
    stub: true,
    list_of: { places: 56, departments: 7, slots: 6, rows: 2352 },
    cell: {
      agent: 'sanitation', place_id: 'bcc-food-court', place: 'BCC Food Court', slot: SLOT_STUB('18-21'),
      expected: { before: 0.18, after: 0.203 }, fix_h: { before: 5.78, after: 7.24 }, severity: 2,
      open: { before: 0, after: 1 }, factor: { before: 1, after: 1.2 }, priority: { before: 0.361, after: 0.486 }, rank: { before: 69, after: 45 },
      s: { expected: { before: '0.18', after: '0.20' }, fix_h: { before: '5.8', after: '7.2' }, priority: { before: '0.36', after: '0.49' } },
    },
    sums: {
      before: { expected: '0.180', severity: '2', factor: '1.0', priority: '0.36' },
      after: { expected: '0.203', severity: '2', factor: '1.2', priority: '0.49' },
    },
    counts: [
      { key: 'c7', name: 'Here, this time, 7 days', before: 0, after: 1 },
      { key: 'c28', name: 'Here, this time, 28 days', before: 3, after: 4 },
      { key: 'c7_place', name: 'Here, any hour, 7 days', before: 1, after: 2 },
    ],
    climb: {
      before: [
        { rank: 66, agent: 'roads', place: 'Super Corridor', slot: SLOT_STUB('18-21'), priority: 0.363, s: '0.36', key: 'roads|super-corridor|18-21' },
        { rank: 67, agent: 'streetlights', place: 'Tilak Nagar', slot: SLOT_STUB('21-24'), priority: 0.362, s: '0.36', key: 'streetlights|tilak-nagar|21-24' },
        { rank: 68, agent: 'traffic', place: 'Rajwada food stalls', slot: SLOT_STUB('18-21'), priority: 0.362, s: '0.36', key: 'traffic|rajwada-food-stalls|18-21' },
        { rank: 69, agent: 'sanitation', place: 'BCC Food Court', slot: SLOT_STUB('18-21'), priority: 0.361, s: '0.36', ours: true, key: 'sanitation|bcc-food-court|18-21' },
        { rank: 70, agent: 'traffic', place: 'BCC Parking Road', slot: SLOT_STUB('06-10'), priority: 0.345, s: '0.35', key: 'traffic|bcc-parking-road|06-10' },
      ],
      after: [
        { rank: 43, agent: 'traffic', place: 'Yashwant Niwas Road', slot: SLOT_STUB('06-10'), priority: 0.498, s: '0.50', key: 'traffic|yashwant-niwas-road|06-10' },
        { rank: 44, agent: 'roads', place: 'BCC Parking Road', slot: SLOT_STUB('10-14'), priority: 0.496, s: '0.50', key: 'roads|bcc-parking-road|10-14' },
        { rank: 45, agent: 'sanitation', place: 'BCC Food Court', slot: SLOT_STUB('18-21'), priority: 0.486, s: '0.49', ours: true, key: 'sanitation|bcc-food-court|18-21' },
        { rank: 46, agent: 'streetlights', place: 'Yashwant Niwas Road', slot: SLOT_STUB('21-24'), priority: 0.481, s: '0.48', key: 'streetlights|yashwant-niwas-road|21-24' },
        { rank: 47, agent: 'women_safety', place: 'Tilak Nagar', slot: SLOT_STUB('21-24'), priority: 0.477, s: '0.48', key: 'women_safety|tilak-nagar|21-24' },
      ],
    },
    answers: [
      { key: 'sanitation|rajwada-food-stalls|21-24', agent: 'sanitation', place_id: 'rajwada-food-stalls', place: 'Rajwada food stalls', slot: SLOT_STUB('21-24'), expected: 1.85, fix_h: 7.2, severity: 2, open: 1, factor: 1.2, priority: 4.45, rank: 4, called: true, s: { expected: '1.85', fix_h: '7.2', severity: '2', factor: '1.2', priority: '4.4' } },
      { key: 'sanitation|bcc-food-court|18-21', agent: 'sanitation', place_id: 'bcc-food-court', place: 'BCC Food Court', slot: SLOT_STUB('18-21'), expected: 0.203, fix_h: 7.24, severity: 2, open: 1, factor: 1.2, priority: 0.486, rank: 45, ours: true, s: { expected: '0.20', fix_h: '7.2', severity: '2', factor: '1.2', priority: '0.5' } },
      { key: 'women_safety|yashwant-niwas-road|21-24', agent: 'women_safety', place_id: 'yashwant-niwas-road', place: 'Yashwant Niwas Road', slot: SLOT_STUB('21-24'), expected: 0.28, fix_h: 2.1, severity: 4, open: 0, factor: 1, priority: 1.11, rank: 24, s: { expected: '0.28', fix_h: '2.1', severity: '4', factor: '1.0', priority: '1.1' } },
      { key: 'traffic|rajendra-nagar|18-21', agent: 'traffic', place_id: 'rajendra-nagar', place: 'Rajendra Nagar', slot: SLOT_STUB('18-21'), expected: 1.58, fix_h: 2.2, severity: 3, open: 0, factor: 1, priority: 4.73, rank: 1, called: true, s: { expected: '1.58', fix_h: '2.2', severity: '3', factor: '1.0', priority: '4.7' } },
      { key: 'roads|super-corridor|18-21', agent: 'roads', place_id: 'super-corridor', place: 'Super Corridor', slot: SLOT_STUB('18-21'), expected: 0.18, fix_h: 7.5, severity: 2, open: 0, factor: 1, priority: 0.36, rank: 67, s: { expected: '0.18', fix_h: '7.5', severity: '2', factor: '1.0', priority: '0.4' } },
      { key: 'water|chhatri-bagh|18-21', agent: 'water', place_id: 'chhatri-bagh', place: 'Chhatri Bagh', slot: SLOT_STUB('18-21'), expected: 0.22, fix_h: 4.1, severity: 3, open: 0, factor: 1, priority: 0.67, rank: 36, s: { expected: '0.22', fix_h: '4.1', severity: '3', factor: '1.0', priority: '0.7' } },
      { key: 'streetlights|bengali-square|21-24', agent: 'streetlights', place_id: 'bengali-square', place: 'Bengali Square', slot: SLOT_STUB('21-24'), expected: 1.29, fix_h: 8.3, severity: 2, open: 1, factor: 1.2, priority: 3.09, rank: 7, s: { expected: '1.29', fix_h: '8.3', severity: '2', factor: '1.2', priority: '3.1' } },
      { key: 'event_ops|bcc|18-21', agent: 'event_ops', place_id: 'bcc', place: 'Brilliant Convention Centre', slot: SLOT_STUB('18-21'), expected: 2.33, fix_h: 2.9, severity: 2, open: 0, factor: 1, priority: 4.66, rank: 2, called: true, s: { expected: '2.33', fix_h: '2.9', severity: '2', factor: '1.0', priority: '4.7' } },
    ],
    emergency: 'officials only',
    severity_of: [
      { agent: 'sanitation', severity: 2 }, { agent: 'women_safety', severity: 4 }, { agent: 'traffic', severity: 3 }, { agent: 'roads', severity: 2 },
      { agent: 'water', severity: 3 }, { agent: 'streetlights', severity: 2 }, { agent: 'event_ops', severity: 2 },
    ],
    crews: [
      { agent: 'traffic', place_id: 'rajendra-nagar', place: 'Rajendra Nagar', what: 'Marshals at Rajendra Nagar', short: 'marshals', from: '18:00', crew: 1, unit: 'marshal', yours: false, rank: 1, fix_h: 2.2, fix_s: '2.2' },
      { agent: 'event_ops', place_id: 'bcc', place: 'Brilliant Convention Centre', what: 'Volunteers at Brilliant Convention Centre for the crowd', short: 'volunteers for the crowd', from: '18:00', crew: 2, unit: 'volunteers', yours: false, rank: 2, fix_h: 2.9, fix_s: '2.9' },
      { agent: 'sanitation', place_id: 'rajwada-food-stalls', place: 'Rajwada food stalls', what: 'An extra bin and a sweep at Rajwada food stalls', short: 'extra bin, sweep', from: '21:00', crew: 1, unit: 'sweeper', yours: false, rank: 4, fix_h: 7.2, fix_s: '7.2' },
      { agent: 'sanitation', place_id: 'bcc-food-court', place: 'BCC Food Court', what: 'An extra bin and a sweep at BCC Food Court', short: 'extra bin, sweep', from: '18:00', crew: 1, unit: 'sweeper', yours: true, rank: 45, fix_h: 7.24, fix_s: '7.2' },
    ],
    doubt: null,
  },
  curve: [
    { day: 1, hits: 23, of: 560 }, { day: 7, hits: 161, of: 560 }, { day: 30, hits: 196, of: 560 },
    { day: 60, hits: 214, of: 560 }, { day: 90, hits: 222, of: 560 },
  ],
  curve_baseline: { hits: 174, of: 560, name: 'average' },
  result: {
    tiles: [
      { id: 'pin', keys: ['TIME_TO_PIN_MEDIAN_S'], figure: '2.6 s', label: 'voice note to map pin', origin: 'median of 30 test reports', mark: 'Measured' },
      { id: 'named', keys: ['MODEL_DAY90_HITS_N', 'MODEL_DAY90_BASELINE_HITS_N', 'MODEL_DAY90_HITS_M', 'MODEL_TEST_DAYS'], figure: '222 against 174', pair: ['222', '174'], values: [222, 174], label: 'trouble spots named ahead', origin: 'of 560, on 28 held-back nights', mark: 'Simulated' },
      { id: 'fix', keys: ['REPLAY_DAY90_FCFS_TTF_H', 'REPLAY_DAY90_CHIEF_TTF_H', 'REPLAY_TEST_DAYS', 'REPLAY_CREWS_N'], figure: '4.41 h → 4.01 h', pair: ['4.41 h', '4.01 h'], values: [4.41, 4.01], label: 'report to fix', origin: '28 nights, 24 crews', mark: 'Simulated' },
    ],
    basis: { days: 180, places: 56, reports: 20155 },
    cost: {
      per_report_usd: 0.0132, n_reports: 30, rate: 92.4799, rate_date: '26 Nov 2026', per_report_inr: 1.22, volume: 100000, monthly_inr: 122000,
      includes: ['speech to text', 'Claude', 'voice'], total_usd_about: 0.396,
      s: { per_report_usd: '0.0132', n_reports: '30', rate: '92.48', per_report_inr: '1.22', volume: '1,00,000', monthly_inr: '1,22,000', total_usd_about: '0.40' },
    },
  },
}
const R4 = FIGS as unknown as { round4?: Partial<Round4> }
/** B16's data: loop.figs.json's `round4` (figs.py, 11 Dec 2026). The stub stays only as the fallback should the file lack it. */
export const round4: Round4 = (R4.round4 as Round4 | undefined) ?? ROUND4_STUB
/** B16: tree.path.steps[i] gains `before` (the count before the report), `more_than` (the whole number the question
 *  names) and `scale_max` (one scale for all five gauges). FIGS writes them; until then, appendix B's. */
export interface GaugeStep { key: string; name: string; value: string; x: number; before: number; more_than: number; scale_max: number; answer: 'yes' | 'no' }
/** Press 4's five gauges, from round3.path.steps and the B16 fields figs.py writes on each step. */
export const gauges: GaugeStep[] = round3.path.steps.map((s) => {
  const e = s as TreeStep & { before?: number; more_than?: number; scale_max?: number }
  return {
    key: s.key, name: s.name, value: s.value, x: Number(s.x ?? s.value), answer: s.answer,
    before: e.before ?? 0, more_than: e.more_than ?? Math.floor(s.at ?? 0), scale_max: e.scale_max ?? 12,
  }
})

// ---- B18: round 5 (the lead's typed stubs, T+10; docs/briefs/B18-final-polish.md, "Data and words" and appendix B) ------
// FIGS fills these from loop.figs.json's `round5` (figs.py, room.mjs) by T+35, keeping the names and shapes and adding only
// optional fields. Every figure is a STRING in its one written form (C101): reports expected three decimals, priority two,
// open-here one, hours to fix one, rupees two. A scene draws the string and never formats a number; the plain numbers
// (`p`, `rank`, `weight_n`) are only for lengths and order, never drawn.

/** A sum as the screen writes it: expected × severity × open here = priority. */
export interface R5Sum { expected: string; severity: string; open: string; priority: string }
export interface R5Row {
  /** agent:place:slot, unique. */
  key: string
  agent: AgentId
  /** The department's name as the screens write it. */
  dept: string
  /** C114: "Brilliant Convention Centre" for a centre row (its part on `part`), else the place's own name. */
  place: string
  /** C114: the centre row's part on a second, smaller line ("food court", "parking road"). */
  part?: string
  slot: string
  reports: string
  fix: string
  priority: string
  sum: R5Sum
  /** The priority as a number: a bar's length only. */
  p: number
  rank: number
  rank_s: string
  /** A row at the Brilliant Convention Centre: red after the sort (C112). */
  centre: boolean
  /** Our cell: the bins at the food court, 18:00 to 21:00. */
  ours: boolean
  /** FIGS (optional): places.json's id and name ("BCC Food Court"), the model's slot id ("18-21"), the row's place after the
   *  sort (0 is the top; `sorted` says the same). */
  place_id?: string; place_name?: string; slot_id?: string; at?: number
}
export interface R5Severity { agent: AgentId; name: string; weight: string; weight_n: number; icon: string; color: string; officials_only: boolean; /** FIGS: Sanitation, our report's department. */ ours?: boolean }
export interface R5Crew {
  agent: AgentId; place: string; part?: string; what: string; from: string; fix: string; row: number; citizen: boolean
  /** FIGS (optional): the decision's own words (computeForecast's what_en), its row's rank, the crew's size and unit. */
  what_en?: string; rank?: number; rank_s?: string; crew?: number; unit?: string
}
/** One question on tonight's path through tree 0 (C109): plain words, tonight's value, the answer. */
export interface R5TreeQ { n: number; q: string; value: string; yes: boolean; node: number }
export interface R5Recap {
  report: { time: string; words: string }
  signals: { where: string; when: string; what: string }
  history: string[]
  models: string
  /** Indexes into `rows`: the top three after the sort, then ours. */
  forecast: number[]
}
export interface R5CostPart { id: 'hear' | 'think' | 'speak'; tech: string; rupees: string | null; /** /api/health's model id. */ model?: string }
export interface R5Cost {
  /** true: the measurement of tonight gave every figure; false: C106's fallback (₹1.22, the parts named, no amounts). */
  ok: boolean
  figure: string
  usd: string
  rate: string
  rate_date: string
  n: string
  parts: R5CostPart[]
  to_pin: string
  /** Why the fallback (C106), when `ok` is false. Never drawn. */
  why?: string
}
/** FIGS (optional): the history table's three examples (R92) and tonight's row. `words` is the Report cell (loop.json beat 3
 *  `ex_<n>`, at most six words); `words_key` names it. */
export interface R5Example extends Omit<HistRow, 'words'> { sample: number; words: string; words_key: string }
export interface Round5 {
  bins: {
    after: string; before: string; p_after: string; p_before: string; severity: string; open_after: string; open_before: string
    rank_before: string; rank_after: string; up: string; fix_before: string; fix_after: string; slot: string; place: string
    /** C109: what 0.203 is the answer for, e.g. "bins · BCC Food Court · 18:00 to 21:00". */
    meaning: string
    /** How many trees the model adds up (199): for the narration, not drawn as "many trees, added". */
    trees: string
    /** FIGS (optional): the list's size ("2,352"), our cell's two sums as written ("0.203 × 2 × 1.2 = 0.49"). */
    of?: string; sum_before?: string; sum_after?: string
  }
  /** Before the sort: department order, a centre row under its department's own top row. */
  rows: R5Row[]
  /** Indexes into `rows`, in priority order (after the sort). */
  sorted: number[]
  /** Most severe first: all eight (C103); `officials_only` on Emergency. */
  severity: R5Severity[]
  /** computeForecast's four decisions, in the order they go out (the citizen's last). */
  crews: R5Crew[]
  tree: { questions: R5TreeQ[]; path: number[]; leaf: number }
  recap: R5Recap
  cost: R5Cost
  /** FIGS (optional): the switches as built (loop.json bcc_rows, severity_show), the written forms (decimals), the note's
   *  parts for loop.json's note_before and note_rank ({priority_before}, {places_up}, {rank_before}, {rank_after}: fill with
   *  sayWith), the history's examples, and the parity read. */
  bcc_rows?: 'model_top' | 'three_queries'
  severity_show?: 'all' | 'public'
  forms?: Record<string, number>
  note?: { priority_before: string; rank_before: string; rank_after: string; places_up: string }
  history?: { examples: R5Example[]; tonight: Partial<HistRow> }
  parity?: { rank: { list: BA<number>; forecast: BA<number> | null }; fourth_crew_citizen: boolean; crews_what: string[] }
  /** FIGS (optional, the lead 23:15): the chief's list for LIST's climb, from the same read as `rows` (parity: our row
   *  69 → 45). `before`: the rows shown around our row before the report (ranks 66 to 70); `after`: around it after (43 to
   *  47); `moves`: every row whose place lies in that window before or after, with both ranks and both priorities. Names
   *  follow C114 (`place` "Brilliant Convention Centre", `part` "food court"). `p` is a bar's length only, never drawn. */
  climb?: { before: R5ClimbRow[]; after: R5ClimbRow[]; moves: R5ClimbMove[] }
}
export interface R5ClimbRow {
  key: string; rank: number; rank_s: string; agent: AgentId; dept: string; place: string; part?: string; centre: boolean
  slot: string; priority: string; p: number; ours: boolean
}
export interface R5ClimbMove {
  key: string; agent: AgentId; dept: string; place: string; part?: string; centre: boolean; slot: string
  rank: BA<number>; rank_s: BA<string>; priority: BA<string>; p: BA<number>; ours: boolean
}

const r5row = (agent: AgentId, dept: string, place: string, part: string | undefined, slot: string, reports: string, fix: string, sev: string, open: string, priority: string, rank: number, centre = false, ours = false): R5Row => ({
  key: `${agent}:${place}${part ? `:${part}` : ''}:${slot}`, agent, dept, place, ...(part ? { part } : {}), slot, reports, fix, priority,
  sum: { expected: reports, severity: sev, open, priority }, p: Number(priority), rank, rank_s: String(rank), centre, ours,
})
const E = '18:00 to 21:00', L9 = '21:00 to 24:00', BCC = 'Brilliant Convention Centre'
export const ROUND5_STUB: Round5 = {
  bins: { after: '0.203', before: '0.180', p_after: '0.49', p_before: '0.36', severity: '2', open_after: '1.2', open_before: '1.0', rank_before: '69', rank_after: '45', up: '24', fix_before: '5.8', fix_after: '7.2', slot: E, place: 'BCC Food Court', meaning: `bins · BCC Food Court · ${E}`, trees: '199' },
  rows: [
    r5row('traffic', 'Traffic', 'Rajendra Nagar', undefined, E, '1.578', '2.1', '3', '1.0', '4.73', 1),
    r5row('traffic', 'Traffic', BCC, 'parking road', E, '0.113', '2.1', '3', '1.0', '0.34', 73, true),
    r5row('event_ops', 'Event ops', BCC, undefined, E, '2.331', '2.9', '2', '1.0', '4.66', 2, true),
    r5row('sanitation', 'Sanitation', 'Rajwada food stalls', undefined, L9, '1.853', '7.2', '2', '1.2', '4.45', 4),
    r5row('sanitation', 'Sanitation', BCC, 'food court', E, '0.203', '7.2', '2', '1.2', '0.49', 45, true, true),
    r5row('streetlights', 'Streetlights', 'Bengali Square', undefined, L9, '1.285', '8.2', '2', '1.2', '3.08', 7),
    r5row('women_safety', 'Women safety', 'Yashwant Niwas Road', undefined, L9, '0.277', '2.1', '4', '1.0', '1.11', 24),
    r5row('women_safety', 'Women safety', BCC, 'food court', E, '0.105', '2.1', '4', '1.0', '0.42', 52, true),
    r5row('water', 'Water', 'Chhatri Bagh', undefined, E, '0.223', '4.1', '3', '1.0', '0.67', 36),
    r5row('roads', 'Roads', 'Super Corridor', undefined, E, '0.181', '7.5', '2', '1.0', '0.36', 67),
  ],
  sorted: [0, 2, 3, 5, 6, 8, 4, 7, 9, 1],
  severity: [
    { agent: 'emergency', name: 'Emergency', weight: '5', weight_n: 5, icon: '', color: '#FF5A47', officials_only: true },
    { agent: 'women_safety', name: 'Women safety', weight: '4', weight_n: 4, icon: '', color: '#FF7B8C', officials_only: false },
    { agent: 'traffic', name: 'Traffic', weight: '3', weight_n: 3, icon: '', color: '#B89CFF', officials_only: false },
    { agent: 'water', name: 'Water', weight: '3', weight_n: 3, icon: '', color: '#5EC4F2', officials_only: false },
    { agent: 'sanitation', name: 'Sanitation', weight: '2', weight_n: 2, icon: '', color: '#FFB547', officials_only: false },
    { agent: 'roads', name: 'Roads', weight: '2', weight_n: 2, icon: '', color: '#A9B6CC', officials_only: false },
    { agent: 'streetlights', name: 'Streetlights', weight: '2', weight_n: 2, icon: '', color: '#F2E27A', officials_only: false },
    { agent: 'event_ops', name: 'Event ops', weight: '2', weight_n: 2, icon: '', color: '#F58BD0', officials_only: false },
  ],
  crews: [
    { agent: 'traffic', place: 'Rajendra Nagar', what: 'marshals', from: '18:00', fix: '2.1', row: 0, citizen: false },
    { agent: 'event_ops', place: BCC, what: 'volunteers for the crowd', from: '18:00', fix: '2.9', row: 2, citizen: false },
    { agent: 'sanitation', place: 'Rajwada food stalls', what: 'an extra bin and a sweep', from: '21:00', fix: '7.2', row: 3, citizen: false },
    { agent: 'sanitation', place: BCC, part: 'food court', what: 'an extra bin and a sweep', from: '18:00', fix: '7.2', row: 4, citizen: true },
  ],
  tree: {
    questions: [
      { n: 1, q: 'More than 9 reports here at this time of day, last 7 days?', value: '1', yes: false, node: 0 },
      { n: 2, q: 'More than 10 reports here at this time of day, last 28 days?', value: '4', yes: false, node: 1 },
      { n: 3, q: 'More than 10 reports here at any hour, last 7 days?', value: '2', yes: false, node: 2 },
      { n: 4, q: 'More than 2 reports here at this time of day, last 28 days?', value: '4', yes: true, node: 3 },
      { n: 5, q: 'More than 4 reports here at any hour, last 7 days?', value: '2', yes: false, node: 7 },
    ],
    path: [0, 1, 2, 3, 7, 8],
    leaf: 8,
  },
  recap: {
    report: { time: '19:10', words: 'The bins at the BCC food court are overflowing.' },
    signals: { where: 'BCC Food Court', when: '18:00 to 21:00, Monday', what: 'Bins overflowing' },
    history: ['Bins overflowing', 'Jam at Gate 2', 'Dark road'],
    models: '0.203',
    forecast: [0, 2, 3, 4],
  },
  cost: { ok: false, figure: '1.22', usd: '0.0132', rate: '92.70', rate_date: '13 Dec', n: '30', to_pin: '2.6', parts: [{ id: 'hear', tech: 'Scribe v2', rupees: null }, { id: 'think', tech: 'Claude Sonnet 5.5', rupees: null }, { id: 'speak', tech: 'Eleven v4 Turbo', rupees: null }] },
}
const R5 = FIGS as unknown as { round5?: Partial<Round5> }
/** B18's data: loop.figs.json's `round5` (figs.py). The stub stays only as the fallback should the file lack it. */
export const round5: Round5 = (R5.round5 as Round5 | undefined) ?? ROUND5_STUB
