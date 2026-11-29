// B9 LEARN: live learning through real features (docs/story/MODEL-SPEC.md, section 8). Tonight's feature rows come from
// MODEL's state (the simulated city as of the history's last day); the calendar features are set for the actual date;
// then the room's own (non-seed) reports, read through the same builder as chapter 4's parameter card
// (web/server/report/params.ts), add to the counts, the neighbours' counts, the backlog and the verified share of their
// agents, place and slot, and its closes enter the recent time to fix. The trees then run again on the changed rows.
import type { AgentId, CityEvent, HourBand, Pin, Report, ReportParams } from '../../shared/types.js'
import { PLACE_BY_ID, PLACES } from '../content.js'
import { haversineM } from '../merge.js'
import { buildParams, dayTypeOn, FESTIVAL_DAYS, istDay } from '../report/params.js'
import { DI, ROWS, rowKey, STATE, STATE_PLACES, TI, TTF_BY_KEY } from './files.js'

export interface RoomInput {
  reports: Report[]
  pins: Pin[]
  events: CityEvent[]
}

const DAY_MS = 86_400_000
const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / DAY_MS)

// ---- the calendar of the forecast's date ----

/** The monsoon window of the simulated history (MODEL-SPEC.md, Calendar): about 20 Jun to 5 Oct. */
const inMonsoon = (date: string) => date.slice(5) >= '06-20' && date.slice(5) <= '10-05'
/** 0 Monday to 6 Sunday. */
const dowOf = (date: string) => (new Date(`${date}T12:00:00Z`).getUTCDay() + 6) % 7

/** Places that hold or neighbour one of the room's events on the date, with its crowd size (0 to 3). */
function eventCrowd(date: string, events: CityEvent[]): Map<string, number> {
  const out = new Map<string, number>()
  for (const e of events) {
    if (istDay(e.starts_at) !== date) continue
    const at = PLACE_BY_ID.get(e.place_id)
    // The TiE Summit at BCC is taken as a large event (B8's assumption); any other room event as medium.
    const size = e.place_id === 'bcc' || at?.type === 'venue' ? 3 : 2
    out.set(e.place_id, Math.max(out.get(e.place_id) ?? 0, size))
    for (const n of STATE.neighbours[e.place_id] ?? []) out.set(n, Math.max(out.get(n) ?? 0, size - 1))
  }
  return out
}

export interface Calendar { date: string; dow: number; weekend: number; festival: number; monsoon: number; crowd: Map<string, number> }
export function calendarOf(date: string, events: CityEvent[]): Calendar {
  const dow = dowOf(date)
  return { date, dow, weekend: dow >= 5 ? 1 : 0, festival: FESTIVAL_DAYS.has(date) ? 1 : 0, monsoon: inMonsoon(date) ? 1 : 0, crowd: eventCrowd(date, events) }
}

/** A demand row's features for the date (rain is unknown at runtime and set to none: December in Indore is dry). */
function withCalendar(x: number[], place: string, cal: Calendar): number[] {
  const y = x.slice()
  const set = (n: string, v: number) => { const i = DI(n); if (i >= 0) y[i] = v }
  const crowd = cal.crowd.get(place) ?? 0
  set('dow', cal.dow)
  set('weekend', cal.weekend)
  set('festival', cal.festival)
  set('event', crowd > 0 || cal.festival ? 1 : 0)
  set('crowd', crowd)
  set('monsoon', cal.monsoon)
  set('rain_1d', 0)
  set('rain_7d', 0)
  return y
}
function ttfWithCalendar(x: number[], place: string, cal: Calendar): number[] {
  const y = x.slice()
  const set = (n: string, v: number) => { const i = TI(n); if (i >= 0) y[i] = v }
  set('weekend', cal.weekend)
  set('festival', cal.festival)
  set('crowd', cal.crowd.get(place) ?? 0)
  set('rain_1d', 0)
  return y
}

// ---- the room's live reports, as parameter cards ----

const MAX_PLACE_M = 400
/** The model's place for a report: its listed place when the model has rows for it, else the nearest listed place
 *  within 400 m. */
function modelPlace(p: ReportParams, r: Report): string | undefined {
  for (const id of [p.place_id, r.place_hint]) if (id && STATE_PLACES.has(id)) return id
  let best: { id: string; d: number } | undefined
  for (const pl of PLACES) {
    if (!STATE_PLACES.has(pl.id)) continue
    const d = haversineM(r.lat, r.lon, pl.lat, pl.lon)
    if (d <= MAX_PLACE_M && (!best || d < best.d)) best = { id: pl.id, d }
  }
  return best?.id
}

export interface LiveReport { report: Report; pin: Pin; params: ReportParams; place: string; age_days: number }

/** The room's own reports the model counts: not seeded, not simulated, on a pin, at a place the model knows. */
export function liveReports(d: RoomInput, date: string): LiveReport[] {
  const pins = new Map(d.pins.map((p) => [p.id, p]))
  const out: LiveReport[] = []
  for (const r of d.reports) {
    if (r.channel === 'seed' || r.simulated) continue
    const pin = pins.get(r.pin_id)
    if (!pin || pin.simulated) continue
    const params = buildParams(r, pin, d.events)
    const place = modelPlace(params, r)
    if (!place) continue
    const age = daysBetween(istDay(r.at), date)
    if (age < 0 || age > 28) continue
    out.push({ report: r, pin, params, place, age_days: age })
  }
  return out.sort((a, b) => a.report.at.localeCompare(b.report.at))
}

// ---- the rows: tonight's state, then the state plus the room ----

export interface Rows {
  /** rowKey → features, for every agent × place × slot. */
  demand: Map<string, number[]>
  /** `${agent}|${place}` → time-to-fix features of a new issue there now. */
  ttf: Map<string, number[]>
}

/** Tonight's rows before any room's reports (the state with the date's calendar). */
export function baseRows(cal: Calendar): Rows {
  const demand = new Map<string, number[]>()
  for (const r of ROWS) demand.set(rowKey(r.agent, r.place_id, r.slot), withCalendar(r.x, r.place_id, cal))
  const ttf = new Map<string, number[]>()
  for (const [k, r] of TTF_BY_KEY) ttf.set(k, ttfWithCalendar(r.x, r.place_id, cal))
  return { demand, ttf }
}

const SLOTS: HourBand[] = ['06-10', '10-14', '14-18', '18-21', '21-24', '00-06']

export interface Applied {
  rows: Rows
  /** Row keys whose features changed. */
  touched: Set<string>
  ttfTouched: Set<string>
  /** Live reports counted into each row's own slot counts (c1). */
  liveIn: Map<string, number>
  /** Live closes by `${agent}|${area}`. */
  closes: Map<string, number>
}

/** The base rows plus the room: counts, neighbours' counts, backlog, verified share, recent time to fix. */
export function applyRoom(base: Rows, live: LiveReport[]): Applied {
  const demand = new Map(base.demand)
  const ttf = new Map(base.ttf)
  const touched = new Set<string>()
  const ttfTouched = new Set<string>()
  const liveIn = new Map<string, number>()
  const closes = new Map<string, number>()
  const edit = (k: string, f: (x: number[]) => void) => {
    const cur = demand.get(k)
    if (!cur) return
    const x = touched.has(k) ? cur : cur.slice()
    f(x)
    demand.set(k, x)
    touched.add(k)
  }
  const editTtf = (k: string, f: (x: number[]) => void) => {
    const cur = ttf.get(k)
    if (!cur) return
    const x = ttfTouched.has(k) ? cur : cur.slice()
    f(x)
    ttf.set(k, x)
    ttfTouched.add(k)
  }
  const add = (x: number[], n: string, v: number) => { const i = DI(n); if (i >= 0) x[i] += v }
  const c = { c1: DI('c1'), c7: DI('c7'), c14: DI('c14'), c28: DI('c28'), v28: DI('verified_28d') }

  // The verified share is recomputed over the place's last 28 days: the state's reports there (its c28 summed over the
  // slots) plus the room's.
  const vNew = new Map<string, { n: number; v: number }>()
  for (const l of live) {
    for (const agent of l.params.categories) {
      const k = rowKey(agent, l.place, l.params.slot)
      const a = l.age_days
      edit(k, (x) => {
        if (a <= 1 && c.c1 >= 0) x[c.c1] += 1
        if (a <= 7 && c.c7 >= 0) x[c.c7] += 1
        if (a <= 14 && c.c14 >= 0) x[c.c14] += 1
        if (c.c28 >= 0) x[c.c28] += 1
      })
      liveIn.set(k, (liveIn.get(k) ?? 0) + 1)
      if (a <= 7) {
        for (const s of SLOTS) edit(rowKey(agent, l.place, s), (x) => add(x, 'c7_place', 1))
        for (const n of STATE.neighbours[l.place] ?? []) for (const s of SLOTS) edit(rowKey(agent, n, s), (x) => add(x, 'neigh_c7', 1))
      }
      const pk = `${agent}|${l.place}`
      const cur = vNew.get(pk) ?? { n: 0, v: 0 }
      vNew.set(pk, { n: cur.n + 1, v: cur.v + (l.params.photo_verified ? 1 : 0) })
    }
  }
  if (c.v28 >= 0) {
    for (const [pk, add28] of vNew) {
      const [agent, place] = pk.split('|') as [AgentId, string]
      const keys = SLOTS.map((s) => rowKey(agent, place, s))
      const n0 = keys.reduce((s, k) => s + (base.demand.get(k)?.[c.c28] ?? 0), 0)
      for (const k of keys) {
        const share0 = base.demand.get(k)?.[c.v28] ?? 0
        edit(k, (x) => { x[c.v28] = (share0 * n0 + add28.v) / (n0 + add28.n) })
      }
    }
  }

  // The backlog: one open issue per live pin (not per report), for each of its agents, at its place, in every slot;
  // and the agent's open issues city-wide in the time-to-fix rows. A close takes it off again.
  const byPin = new Map<string, LiveReport>()
  for (const l of live) byPin.set(l.pin.id, l)
  const openBy = new Map<AgentId, number>()
  const closedBy = new Map<AgentId, number[]>()
  for (const l of byPin.values()) {
    const open = l.pin.status !== 'closed'
    for (const agent of l.params.categories) {
      if (open) {
        for (const s of SLOTS) edit(rowKey(agent, l.place, s), (x) => add(x, 'backlog', 1))
        openBy.set(agent, (openBy.get(agent) ?? 0) + 1)
      } else if (l.params.time_to_fix_h !== null) {
        closedBy.set(agent, [...(closedBy.get(agent) ?? []), l.params.time_to_fix_h])
        const area = PLACE_BY_ID.get(l.place)?.area ?? ''
        closes.set(`${agent}|${area}`, (closes.get(`${agent}|${area}`) ?? 0) + 1)
      }
    }
  }
  // MODEL's appended `lights_out`: open streetlight outages at or within 600 m of the place, in every agent's rows (so
  // the women-safety model sees the dark lane that lives in Streetlights' backlog).
  if (DI('lights_out') >= 0) {
    for (const l of byPin.values()) {
      if (l.pin.status === 'closed' || !l.params.categories.includes('streetlights')) continue
      for (const place of [l.place, ...near600(l.place)]) {
        for (const agent of AGENTS) for (const s of SLOTS) edit(rowKey(agent, place, s), (x) => add(x, 'lights_out', 1))
      }
    }
  }

  const tBack = TI('backlog_agent')
  const tRecent = TI('ttf_recent')
  for (const [k] of base.ttf) {
    const agent = k.split('|')[0] as AgentId
    const o = openBy.get(agent) ?? 0
    const cl = closedBy.get(agent)
    if (!o && !cl) continue
    editTtf(k, (x) => {
      if (o && tBack >= 0) x[tBack] += o
      if (cl && tRecent >= 0) {
        // The agent's mean over closes in the last 7 days: the state's closes there are taken as its reports city-wide
        // in the last 7 days (the c7_place rows; an issue merges several reports, so this moves the mean a little less
        // than the real count of closes would).
        const n0 = recentReports(agent)
        x[tRecent] = (x[tRecent] * n0 + cl.reduce((s, h) => s + h, 0)) / (n0 + cl.length)
      }
    })
  }
  return { rows: { demand, ttf }, touched, ttfTouched, liveIn, closes }
}

const AGENTS = [...new Set(ROWS.map((r) => r.agent))]
const near = new Map<string, string[]>()
/** The model's places within 600 m of a place (MODEL's NEIGH06, from the same places.json points). */
function near600(place: string): string[] {
  const hit = near.get(place)
  if (hit) return hit
  const p = PLACE_BY_ID.get(place)
  const out = p ? PLACES.filter((q) => q.id !== place && STATE_PLACES.has(q.id) && haversineM(p.lat, p.lon, q.lat, q.lon) <= 600).map((q) => q.id) : []
  near.set(place, out)
  return out
}

const recentN = new Map<AgentId, number>()
/** The agent's reports city-wide in the state's last 7 days. */
function recentReports(agent: AgentId): number {
  const hit = recentN.get(agent)
  if (hit !== undefined) return hit
  const i = DI('c7_place')
  let n = 0
  for (const r of ROWS) if (r.agent === agent && r.slot === '06-10' && i >= 0) n += r.x[i]
  n = Math.max(n, 1)
  recentN.set(agent, n)
  return n
}

export const dayTypeOfDate = dayTypeOn
