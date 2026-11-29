// B8 MODEL: GET /api/model/forecast (ForecastResponse; contract/README.md, Story, The model). Code only, no AI spend.
// The base is the pre-aggregated SIMULATED history (web/content/model/history.json, scripts/model/). Learning is live
// and stateless: every request reads the room's own reports (never seeds) and closes and counts them on top of the
// base, so the forecast changes the moment a report or a close lands; `learned` is base-only against base plus room.
//   - A report made today counts toward tonight, spread over the day's bands as the spot's history spreads its reports
//     (the bins are already full today); an older one counts in its own slot (its band, its day's type).
//   - A close adds its fix time (close minus report, in hours) to its area and kind.
// The three decision cards appear on any day: the lane near Sarafa (dark spot and women's safety), the Rajwada food
// stalls after 22:00 (holding the visitor's issue once the room has a live garbage report there), and the next event's
// plan at BCC from similar past event nights, which extends the memory's counted plan (its counts stay counted).
import historyJson from '../../content/model/history.json' with { type: 'json' }
import backtestJson from '../../content/model/backtest.json' with { type: 'json' }
import type {
  AgentId, BacktestSummary, CityEvent, DayType, Decision, ForecastResponse, HourBand, Kind, LearnedDelta, Pin, Report, RiskSlot, Task, TtfRow,
} from '../../shared/types.js'
import { PLACE_BY_ID, SEEDS } from '../content.js'
import { haversineM } from '../merge.js'
import { countedPlan, pickEvents } from '../memory/plan.js'
import { MIN_SIGNAL, RULES, type RuledItem } from '../memory/rules.js'
import { istHour } from '../memory/time.js'
import { routePlanItem } from '../ops/route.js'
import { hash32, istDate } from '../util.js'
import {
  BANDS, bandOf, bandShares, busiestWindow, type BaseFile, type EventSize, LABEL, loadBase, MODEL_KINDS, NIGHT_BANDS, posterior,
  similarEvents, slotKey, slowAreas, type SpotDef, ttfStats,
} from './core.js'
import { becauseEvent, becauseLane, becauseStalls, dayWords, eventWhat, extensionWhat } from './words.js'

// ---- the base, once per instance; the Rajwada food stalls follow places.json once its row exists ----
const FILE = historyJson as unknown as BaseFile
function withPlaces(spots: SpotDef[]): SpotDef[] {
  return spots.map((s) => {
    const p = PLACE_BY_ID.get(s.id)
    return p ? { ...s, name: p.name_en, name_hi: p.name_hi || s.name_hi, lat: p.lat, lon: p.lon } : s
  })
}
export const BASE = loadBase({ ...FILE, spots: withPlaces(FILE.spots) })
export const BACKTEST = backtestJson as unknown as BacktestSummary
export const STORY_SPOT = 'rajwada-stalls'
export const LANE_SPOT = 'sarafa-lane'

const r1 = (x: number) => Math.round(x * 10) / 10
const r2 = (x: number) => Math.round(x * 100) / 100

// ---- tonight's day type, from the IST date ----

/** 'YYYY-MM-DD' in Indore of an ISO time. */
const istDay = (iso: string) => istDate(new Date(iso))
/** The day type of an IST date: an event night when one of the room's events starts that day, else weekend or weekday.
 *  (The simulated history has festival nights; real festival dates are not looked up, so tonight is never one.) */
export function dayTypeOf(date: string, events: CityEvent[]): DayType {
  if (events.some((e) => istDay(e.starts_at) === date)) return 'event_night'
  const dow = new Date(`${date}T12:00:00Z`).getUTCDay()
  return dow === 0 || dow === 6 ? 'weekend' : 'weekday'
}

// ---- live reports and closes ----

const MAX_SPOT_M = 250
/** The model's spot for a room report: its hinted or listed place when that spot has history for the kind, else the
 *  spot within 250 m with the most history for the kind (a garbage report at Rajwada lands on the food stalls). */
export function spotFor(r: Pick<Report, 'kind' | 'lat' | 'lon' | 'place_id' | 'place_hint'>): SpotDef | undefined {
  const known = (s: SpotDef) => BASE.spotKindN.get(`${s.id}|${r.kind}`) ?? 0
  for (const id of [r.place_hint, r.place_id]) {
    const s = id ? BASE.spotById.get(id) : undefined
    if (s && known(s) >= 10) return s
  }
  const near = BASE.spots
    .map((s) => ({ s, d: haversineM(r.lat, r.lon, s.lat, s.lon) }))
    .filter((x) => x.d <= MAX_SPOT_M)
    .sort((a, b) => known(b.s) - known(a.s) || a.d - b.d)
  return near[0]?.s
}

const isLive = (r: Report) => r.channel !== 'seed' && !r.simulated && MODEL_KINDS.includes(r.kind)

export interface RoomInput {
  reports: Report[]
  pins: Pin[]
  events: CityEvent[]
  tasks: Task[]
}

interface Live {
  counts: Map<string, number>
  /** The latest live pin counted into each slot. */
  pinOf: Map<string, string>
  ttf: Map<string, number[]>
  /** Live reports by spot|kind (the visitor's issue). */
  bySpotKind: Map<string, Report[]>
}

function liveOf(d: RoomInput, tonight: string, dt: DayType): Live {
  const counts = new Map<string, number>()
  const pinOf = new Map<string, string>()
  const bySpotKind = new Map<string, Report[]>()
  const add = (k: string, v: number, pin: string) => {
    counts.set(k, (counts.get(k) ?? 0) + v)
    pinOf.set(k, pin)
  }
  const reports = d.reports.filter(isLive).sort((a, b) => a.at.localeCompare(b.at))
  const spotOf = new Map<string, SpotDef>()
  for (const r of reports) {
    const s = spotFor(r)
    if (!s) continue
    spotOf.set(r.id, s)
    bySpotKind.set(`${s.id}|${r.kind}`, [...(bySpotKind.get(`${s.id}|${r.kind}`) ?? []), r])
    const day = istDay(r.at)
    if (day === tonight) {
      const shares = bandShares(BASE, s.id, r.kind, dt)
      for (const b of BANDS) if (shares[b] > 0) add(slotKey(s.id, r.kind, b, dt), shares[b], r.pin_id)
    } else {
      add(slotKey(s.id, r.kind, bandOf(istHour(r.at)), dayTypeOf(day, d.events)), 1, r.pin_id)
    }
  }
  const ttf = new Map<string, number[]>()
  const byId = new Map(reports.map((r) => [r.id, r]))
  for (const p of d.pins) {
    if (p.simulated || p.status !== 'closed' || !p.closed_at) continue
    for (const id of p.report_ids) {
      const r = byId.get(id)
      const s = r ? spotOf.get(r.id) : undefined
      if (!r || !s) continue
      const h = (Date.parse(p.closed_at) - Date.parse(r.at)) / 3_600_000
      if (h >= 0) ttf.set(`${s.area}|${r.kind}`, [...(ttf.get(`${s.area}|${r.kind}`) ?? []), h])
    }
  }
  return { counts, pinOf, ttf, bySpotKind }
}

// ---- slots ----

function riskSlot(spot: SpotDef, kind: Kind, band: HourBand, dt: DayType, live: Live): RiskSlot {
  const key = slotKey(spot.id, kind, band, dt)
  const l = live.counts.get(key) ?? 0
  const b = posterior(BASE, spot.id, kind, band, dt)
  const p = l ? posterior(BASE, spot.id, kind, band, dt, l) : b
  const s: RiskSlot = {
    key,
    place_id: spot.id,
    place_name: spot.name,
    area: spot.area,
    lat: spot.lat,
    lon: spot.lon,
    kind,
    hour_band: band,
    day_type: dt,
    expected: r2(p.expected),
    p_any: r2(p.p_any),
    lo: r2(p.lo),
    hi: r2(p.hi),
    base_expected: r2(b.expected),
    base_p_any: r2(b.p_any),
    live_reports: r2(l),
  }
  const sig = spot.signals?.[kind]
  if (sig?.length) s.signals = sig
  return s
}

const SLOTS_SHOWN = 24

// ---- decisions ----

const ALPHA = 'abcdefghijklmnopqrstuvwxyz0123456789'
/** A stable decision id for (room, slot, night): 'd_' + 8. */
export function decisionId(room: string, slot: string, night: string): string {
  let a = hash32(`${room}|${slot}|${night}`)
  let b = hash32(`${room}|${slot}|${night}#2`)
  let s = ''
  for (let i = 0; i < 8; i++) {
    const src = i < 4 ? a : b
    s += ALPHA[src % ALPHA.length]
    if (i < 4) a = Math.floor(a / ALPHA.length)
    else b = Math.floor(b / ALPHA.length)
  }
  return `d_${s}`
}

const hhmm = (h: number) => `${String(h % 24).padStart(2, '0')}:00`
/** The start of the busiest 2-hour window of a spot's reports of a kind in an evening band (counted), else its start. */
function startHour(spot: string, kind: Kind, band: HourBand): number {
  const first = Number(band.slice(0, 2))
  const h = BASE.hours.get(`${spot}|${kind}`)
  if (!h) return first
  const last = band === '21-24' ? 24 : Number(band.slice(3, 5))
  const allowed = Array.from({ length: last - first }, (_, i) => first + i)
  return busiestWindow(h, allowed).start
}
/** The first hour of an evening band that holds a spot's reports of a kind (lights are checked before it). */
function firstHour(spot: string, kind: Kind, band: HourBand): number {
  const first = Number(band.slice(0, 2))
  const h = BASE.hours.get(`${spot}|${kind}`)
  const last = band === '21-24' ? 24 : Number(band.slice(3, 5))
  for (let x = first; h && x < last; x++) if (h[x % 24] > 0) return x
  return first
}
/** Raw reports of a spot and kind in a band across every day type, in the simulated history. */
function bandTotal(spot: string, kind: Kind, band: HourBand): number {
  let n = 0
  for (const t of ['weekday', 'weekend', 'festival', 'event_night'] as DayType[]) n += BASE.n.get(slotKey(spot, kind, band, t)) ?? 0
  return n
}
/** The day type with the highest rate for a slot (for "most on weekends"). */
function busiestDayType(spot: string, kind: Kind, band: HourBand): DayType {
  const types: DayType[] = ['weekday', 'weekend', 'festival', 'event_night']
  return types.map((t) => ({ t, e: posterior(BASE, spot, kind, band, t).expected })).sort((a, b) => b.e - a.e)[0].t
}

function statusOf(d: Decision, tasks: Task[]): Decision {
  const mine = tasks.filter((t) => t.decision_id === d.id)
  if (!mine.length) return d
  return { ...d, status: 'approved', proposal_id: mine[0].proposal_id, task_ids: mine.map((t) => t.id) }
}

function laneDecision(room: string, night: string, dt: DayType, slot: RiskSlot): Decision {
  const spot = BASE.spotById.get(LANE_SPOT)!
  const from = firstHour(LANE_SPOT, 'safety', '21-24')
  const pct = Math.round(slot.p_any * 100)
  const n = bandTotal(LANE_SPOT, 'safety', '21-24')
  const most = busiestDayType(LANE_SPOT, 'safety', '21-24')
  const all = BASE.spotKindN.get(`${LANE_SPOT}|safety`) ?? n
  const b = becauseLane({ pct, n, share: all ? Math.round((100 * n) / all) : 0, days: BASE.file.days, most })
  return {
    id: decisionId(room, slot.key, night),
    slot_key: slot.key,
    source: 'risk',
    kind: 'safety',
    agent: 'women_safety',
    with: ['streetlights'],
    place_id: spot.id,
    place_name: spot.name,
    lat: spot.lat,
    lon: spot.lon,
    what_en: `Lights checked and 1 patrol in ${spot.name}`,
    what_hi: `${spot.name_hi} में लाइटों की जाँच और 1 गश्ती दल`,
    crew_size: 1,
    unit_en: 'patrol',
    unit_hi: 'गश्ती दल',
    from_time: hhmm(from),
    by: true,
    because_en: b.en,
    because_hi: b.hi,
    includes_your_issue: false,
    status: 'proposed',
  }
}

function stallsDecision(room: string, night: string, slot: RiskSlot, live: Live): Decision {
  const spot = BASE.spotById.get(STORY_SPOT)!
  const from = startHour(STORY_SPOT, 'garbage', '21-24')
  const yours = (live.bySpotKind.get(`${STORY_SPOT}|garbage`) ?? []).length > 0
  const b = becauseStalls({ pct: Math.round(slot.p_any * 100), expected: r1(slot.expected), from: hhmm(from), most: busiestDayType(STORY_SPOT, 'garbage', '21-24'), yours })
  return {
    id: decisionId(room, slot.key, night),
    slot_key: slot.key,
    source: 'risk',
    kind: 'garbage',
    agent: 'sanitation',
    place_id: spot.id,
    place_name: spot.name,
    lat: spot.lat,
    lon: spot.lon,
    what_en: `An extra bin and a sweep at the ${spot.name}`,
    what_hi: `${spot.name_hi} पर एक अतिरिक्त डस्टबिन और सफ़ाई`,
    crew_size: 1,
    unit_en: 'sweeper',
    unit_hi: 'सफ़ाईकर्मी',
    from_time: hhmm(from),
    because_en: b.en,
    because_hi: b.hi,
    includes_your_issue: yours,
    status: 'proposed',
  }
}

/** The room's past and next events, or the seed's (a bare room still gets the event card). */
function eventsFor(d: RoomInput): { past: CityEvent; next: CityEvent; reports: Report[]; pins: Map<string, Pin>; seeded: boolean } | null {
  const picked = pickEvents(d.events)
  if (picked) return { ...picked, reports: d.reports, pins: new Map(d.pins.map((p) => [p.id, p])), seeded: false }
  const seed = SEEDS.find((s) => s.name === 'last-event')?.file
  if (!seed) return null
  const p2 = pickEvents(seed.events)
  if (!p2) return null
  const reports = seed.reports.map((r) => ({ ...r, pin_id: '', place_id: r.place_id }) as unknown as Report)
  return { ...p2, reports, pins: new Map(), seeded: true }
}

/** The event's size, for matching similar nights: the TiE Summit at BCC is taken as a large event (an assumption). */
const sizeOf = (e: CityEvent): EventSize => (e.place_id === 'bcc' ? 'large' : 'medium')

export interface EventPlan {
  decision: Decision
  plan: { id: string; items: RuledItem[]; past: CityEvent; next: CityEvent }
  /** The item similar events add (none when nothing reaches the rules' threshold). */
  extension?: { item: RuledItem; agent: AgentId; avg: number; k: number }
}

/** The next event's plan from the memory's counted plan, extended by similar past event nights in the history. */
export function eventPlan(room: string, d: RoomInput, night: string): EventPlan | null {
  const ev = eventsFor(d)
  if (!ev) return null
  const { past, next } = ev
  const counted = countedPlan(room, past, next, ev.reports, ev.pins)
  const size = sizeOf(next)
  const sim = similarEvents(BASE.file.events, next.place_id, size)
  const k = sim.events.length
  // Average each group over the similar nights; the counted plan's own (kind, place) pairs stay as counted.
  const covered = new Set(counted.items.map((i) => `${i.kind}|${i.place_id}`))
  const sums = new Map<string, { spot: string; kind: Kind; n: number; peak: number[]; first: number[]; busy: number[]; busyN: number }>()
  for (const e of sim.events) {
    for (const g of e.groups) {
      const key = `${g.kind}|${g.spot}`
      const s = sums.get(key) ?? { spot: g.spot, kind: g.kind, n: 0, peak: [], first: [], busy: [], busyN: 0 }
      s.n += g.n
      s.peak.push(g.peak_hour)
      s.first.push(g.first_hour)
      s.busy.push(g.busy_start)
      s.busyN += g.busy_n
      sums.set(key, s)
    }
  }
  const mode = (xs: number[]) => [...xs].sort((a, b) => xs.filter((x) => x === b).length - xs.filter((x) => x === a).length || a - b)[0]
  let extension: EventPlan['extension']
  if (k) {
    const best = [...sums.values()]
      .filter((s) => !covered.has(`${s.kind}|${s.spot}`) && PLACE_BY_ID.has(s.spot) && ['garbage', 'safety', 'crowd', 'road'].includes(s.kind) && s.n / k >= MIN_SIGNAL)
      .sort((a, b) => b.n - a.n || a.spot.localeCompare(b.spot))[0]
    if (best) {
      const place = PLACE_BY_ID.get(best.spot)!
      const at = `${place.type === 'road' ? 'on' : 'at'} ${place.name_en}`
      const avg = best.n / k
      let item: RuledItem
      if (best.kind === 'garbage') {
        const n = Math.ceil(best.busyN / k / RULES.garbage.per)
        const unit = n === 1 ? 'sweeper' : 'sweepers'
        const from = hhmm(mode(best.busy))
        item = { what: `extra ${unit} ${at}`, number: n, unit, from, basis: `${r1(avg)} garbage reports a night ${at} on ${k} similar event nights. Rule: ${RULES.garbage.rule}`, text: `${n} extra ${unit} ${at} from ${from}`, kind: 'garbage', place_id: place.id, count: Math.round(best.busyN / k), rule: RULES.garbage.rule }
      } else if (best.kind === 'safety') {
        const from = hhmm(mode(best.first))
        item = { what: `lights checked ${at}, and a patrol`, number: 1, unit: 'patrol', from, basis: `${r1(avg)} safety reports a night ${at} on ${k} similar event nights. Rule: ${RULES.safety.rule}`, text: `Lights checked ${at}; 1 patrol from ${from}`, kind: 'safety', place_id: place.id, count: Math.round(avg), rule: RULES.safety.rule }
      } else {
        const n = Math.ceil(avg / RULES.crowd.per)
        const traffic = best.kind === 'road'
        const unit = traffic ? (n === 1 ? 'marshal' : 'marshals') : n === 1 ? 'volunteer' : 'volunteers'
        const from = hhmm(mode(best.peak))
        const rule = traffic ? '1 marshal per 5 traffic reports, rounded up (the crowd rule)' : RULES.crowd.rule
        item = { what: `${unit} ${at}${traffic ? ' for traffic' : ''}`, number: n, unit, from, basis: `${r1(avg)} ${traffic ? 'traffic' : 'crowd'} reports a night ${at} on ${k} similar event nights. Rule: ${rule}`, text: `${n} ${unit} ${at}${traffic ? ' for traffic' : ''} from ${from}`, kind: best.kind, place_id: place.id, count: Math.round(avg), rule }
      }
      const agent = best.kind === 'road' ? 'traffic' : routePlanItem(best.kind).primary
      extension = { item, agent, avg: r1(avg), k }
    }
  }
  const items = counted.items
  const crew = items.reduce((a, i) => a + (i.official_number ?? i.number), 0) + (extension?.item.number ?? 0)
  const pastN = ev.reports.filter((r) => r.event_id === past.id).length
  const tonightIsEvent = istDay(next.starts_at) === night
  const what = eventWhat(next, items, extension?.item, tonightIsEvent)
  const because = becauseEvent({ past, pastN, k, size, venue: PLACE_BY_ID.get(next.place_id)?.name_en ?? next.place_id, match: sim.match, ext: extension ? { text: extensionWhat(extension.item), avg: extension.avg } : undefined })
  const venue = PLACE_BY_ID.get(next.place_id)
  const slot = slotKey(next.place_id, 'crowd', '18-21', 'event_night')
  const withAgents = [...new Set([...items.map((i) => routePlanItem(i.kind).primary), ...items.flatMap((i) => routePlanItem(i.kind).secondary), ...(extension ? [extension.agent] : [])])].filter((a) => a !== 'event_ops')
  const firstFrom = [...items.map((i) => i.from), ...(extension ? [extension.item.from] : [])].sort()[0] ?? '18:00'
  const decision: Decision = {
    id: decisionId(room, slot, istDay(next.starts_at)),
    slot_key: slot,
    source: 'similar_events',
    kind: 'crowd',
    agent: 'event_ops',
    with: withAgents,
    place_id: next.place_id,
    place_name: venue?.name_en ?? next.place_id,
    lat: venue?.lat ?? 22.76279,
    lon: venue?.lon ?? 75.88217,
    what_en: what.en,
    what_hi: what.hi,
    crew_size: crew,
    unit_en: 'people',
    unit_hi: 'लोग',
    from_time: firstFrom,
    because_en: because.en,
    because_hi: because.hi,
    includes_your_issue: false,
    status: 'proposed',
  }
  return { decision, plan: { id: counted.id, items, past, next }, extension }
}

// ---- the whole forecast ----

export function computeForecast(room: string, d: RoomInput, now = new Date()): ForecastResponse {
  const night = istDate(now)
  const dt = dayTypeOf(night, d.events.length ? d.events : (SEEDS.find((s) => s.name === 'last-event')?.file.events ?? []))
  const live = liveOf(d, night, dt)

  const all = BASE.spots.flatMap((s) => MODEL_KINDS.flatMap((k) => NIGHT_BANDS.map((b) => riskSlot(s, k, b, dt, live))))
  all.sort((a, b) => b.p_any - a.p_any || b.expected - a.expected || a.key.localeCompare(b.key))
  const laneSlot = all.find((s) => s.key === slotKey(LANE_SPOT, 'safety', '21-24', dt))!
  const stallSlot = all.find((s) => s.key === slotKey(STORY_SPOT, 'garbage', '21-24', dt))!
  const slots = all.slice(0, SLOTS_SHOWN)
  for (const s of [stallSlot, laneSlot]) if (!slots.includes(s)) slots.push(s)

  const decisions: Decision[] = [laneDecision(room, night, dt, laneSlot), stallsDecision(room, night, stallSlot, live)]
  const ev = eventPlan(room, d, night)
  if (ev) decisions.push(ev.decision)

  // Time to fix, base plus this room's closes; the slow areas flagged.
  const stats = ttfStats(BASE, live.ttf)
  const slow = slowAreas(stats)
  const ttf: TtfRow[] = stats.map((r) => ({ area: r.area, kind: r.kind, median_h: r1(r.median_h), p80_h: r1(r.p80_h), n: r.n, live_closes: r.live_closes, slow: slow.has(`${r.area}|${r.kind}`) }))

  // What this room's reports changed: the story's slot first, else the slot that moved most.
  let learned: LearnedDelta | undefined
  const moved = all.filter((s) => s.live_reports > 0).sort((a, b) => Number(b.key === stallSlot.key) - Number(a.key === stallSlot.key) || b.expected - b.base_expected - (a.expected - a.base_expected))
  const top = moved[0]
  if (top) {
    const baseOnly = ttfStats(BASE).find((r) => r.area === top.area && r.kind === top.kind)
    const withLive = stats.find((r) => r.area === top.area && r.kind === top.kind)
    learned = {
      slot_key: top.key,
      place_name: top.place_name,
      area: top.area,
      kind: top.kind,
      before: { expected: top.base_expected, p_any: top.base_p_any },
      after: { expected: top.expected, p_any: top.p_any },
      ttf_before_h: baseOnly ? r1(baseOnly.median_h) : null,
      ttf_after_h: withLive ? r1(withLive.median_h) : null,
    }
    const pin = live.pinOf.get(top.key)
    if (pin) learned.from_pin_id = pin
  }

  return {
    room,
    tonight: { date: night, day_type: dt, label: `Tonight in central Indore: ${dayWords(dt).night_en}` },
    slots,
    decisions: decisions.map((x) => statusOf(x, d.tasks)),
    ...(learned ? { learned } : {}),
    ttf,
    backtest: BACKTEST,
    simulated: true,
    label: LABEL,
    computed_at: now.toISOString(),
  }
}
