// B8 MODEL: the learning decision model's math (contract/README.md, Story, The model). Code only: no AI, no I/O and no
// runtime imports, so the server (web/server/model/forecast.ts) and the backtest (scripts/model/, run by Node's type
// stripping) use exactly the same functions.
//   Risk: for each spot, kind, hour band and day type, a Gamma-Poisson rate per night. The prior is the city-wide rate
//   for that kind, band and day type (per spot), worth PRIOR_NIGHTS nights; each past night adds its reports and one
//   night of exposure, weighted by recency (half-life HALF_LIFE_DAYS). Outputs: the expected reports, the chance of at
//   least one (the posterior predictive, a negative binomial) and an 80 percent interval for the rate.
//   Time to fix: the median and 80th percentile by area and kind over every close, recency-weighted the same way (a
//   close today counts fully, one a month old half), so each new close moves it.
// Only `import type` here (erased by type stripping).
import type { DayType, HourBand, Kind, Signal } from '../../shared/types.js'

export const MODEL_KINDS: Kind[] = ['garbage', 'safety', 'crowd', 'road', 'water']
export const BANDS: HourBand[] = ['06-10', '10-14', '14-18', '18-21', '21-24', '00-06']
/** "Tonight": the evening bands the forecast and the backtest rank. */
export const NIGHT_BANDS: HourBand[] = ['18-21', '21-24']
export const DAY_TYPES: DayType[] = ['weekday', 'weekend', 'festival', 'event_night']
export const LABEL = "On simulated history: it proves the method, not the city's numbers"
export const HALF_LIFE_DAYS = 30
export const PRIOR_NIGHTS = 2
/** z for the 10th and 90th percentiles (the 80 percent interval). */
const Z80 = 1.2816

export function bandOf(hour: number): HourBand {
  if (hour < 6) return '00-06'
  if (hour < 10) return '06-10'
  if (hour < 14) return '10-14'
  if (hour < 18) return '14-18'
  if (hour < 21) return '18-21'
  return '21-24'
}
/** The first hour of a band, as "21:00". */
export const bandStart = (b: HourBand) => `${b.slice(0, 2)}:00`

export const slotKey = (spot: string, kind: Kind, band: HourBand, dt: DayType) => `${spot}|${kind}|${band}|${dt}`

/** A place the model counts at: a places.json row, or a model spot of its own ("a lane near Sarafa"). */
export interface SpotDef {
  id: string
  name: string
  name_hi: string
  /** The model's area (for time to fix): Old City, Palasia, Vijay Nagar, Khajrana, Station area, Bhawarkua. */
  area: string
  lat: number
  lon: number
  /** The places.json row it belongs to, when it is not one itself. */
  place_id?: string
  /** Signals its reports carry, by kind (the women-safety lane: dark_spot and women_safety). */
  signals?: Partial<Record<Kind, Signal[]>>
}

/** One simulated report (scripts/model/sim.mjs). Never shipped as rows: only the aggregate below is. */
export interface HistoryReport {
  day: number
  hour: number
  minute: number
  spot: string
  kind: Kind
  day_type: DayType
  event_id?: string
  venue_size?: EventSize
  confirmations: number
  verified: boolean
  ttf_h: number
  first_photo_rejected: boolean
  signals?: Signal[]
}
export interface HistoryDay { day: number; date: string; day_type: DayType; event_id?: string }

export type EventSize = 'small' | 'medium' | 'large'
/** One group of an event night's reports, counted the way the memory's rules count (web/server/memory/rules.ts). */
export interface EventGroup {
  spot: string
  kind: Kind
  n: number
  first_hour: number
  peak_hour: number
  /** The busiest 2-hour window: its start hour and its count. */
  busy_start: number
  busy_n: number
}
export interface SimEvent { id: string; name: string; venue: string; size: EventSize; day: number; date: string; groups: EventGroup[] }

/** web/content/model/history.json: the pre-aggregated simulated history (tens of KB, never rows in Supabase). */
export interface BaseFile {
  label: string
  note: string
  seed: number
  generator: string
  first_date: string
  last_date: string
  last_day: number
  days: number
  half_life_days: number
  prior_nights: number
  reports: number
  nights: Record<DayType, number>
  /** Recency-weighted nights of each day type. */
  exposure: Record<DayType, number>
  spots: SpotDef[]
  kinds: Kind[]
  bands: HourBand[]
  day_types: DayType[]
  /** [spot index, kind index, band index, day type index, recency-weighted count, raw count]; zero slots left out. */
  slots: [number, number, number, number, number, number][]
  /** Time to fix by area and kind: [hours on a 0.5 h grid, count, recency-weighted count]. */
  ttf: { area: string; kind: Kind; hist: [number, number, number][] }[]
  /** Reports by hour of the day (0 to 23) for each spot and kind with at least HOURS_MIN_N reports: a decision's start
   *  time is counted from these (the busiest 2-hour window, as the memory's garbage rule reads it). */
  hours: { spot: string; kind: Kind; h: number[] }[]
  events: SimEvent[]
}
export const HOURS_MIN_N = 20

const r3 = (x: number) => Math.round(x * 1000) / 1000
export const decay = (day: number, lastDay: number, halfLife: number) => 0.5 ** ((lastDay - day) / halfLife)

/** Count the history from day `fromDay` to `lastDay` (inclusive) into the shipped shape. */
export function aggregate(
  reports: HistoryReport[],
  days: HistoryDay[],
  spots: SpotDef[],
  o: { fromDay?: number; lastDay: number; halfLife?: number; priorNights?: number; events?: SimEvent[] },
): Omit<BaseFile, 'label' | 'note' | 'seed' | 'generator' | 'first_date' | 'last_date'> {
  const halfLife = o.halfLife ?? HALF_LIFE_DAYS
  const from = o.fromDay ?? 1
  const inWin = (d: number) => d >= from && d <= o.lastDay
  const nights = Object.fromEntries(DAY_TYPES.map((t) => [t, 0])) as Record<DayType, number>
  const exposure = Object.fromEntries(DAY_TYPES.map((t) => [t, 0])) as Record<DayType, number>
  for (const d of days) {
    if (!inWin(d.day)) continue
    nights[d.day_type] += 1
    exposure[d.day_type] += decay(d.day, o.lastDay, halfLife)
  }
  const spotIdx = new Map(spots.map((s, i) => [s.id, i]))
  const cells = new Map<string, { s: number; n: number }>()
  const ttf = new Map<string, Map<number, [number, number]>>()
  const hours = new Map<string, number[]>()
  let count = 0
  for (const r of reports) {
    if (!inWin(r.day)) continue
    const si = spotIdx.get(r.spot)
    const ki = MODEL_KINDS.indexOf(r.kind)
    if (si === undefined || ki < 0) continue
    count++
    const k = `${si},${ki},${BANDS.indexOf(bandOf(r.hour))},${DAY_TYPES.indexOf(r.day_type)}`
    const c = cells.get(k) ?? { s: 0, n: 0 }
    c.s += decay(r.day, o.lastDay, halfLife)
    c.n += 1
    cells.set(k, c)
    const tk = `${spots[si].area}|${r.kind}`
    const h = ttf.get(tk) ?? new Map<number, [number, number]>()
    const v = Math.round(r.ttf_h * 2) / 2
    const cur = h.get(v) ?? [0, 0]
    h.set(v, [cur[0] + 1, cur[1] + decay(r.day, o.lastDay, halfLife)])
    ttf.set(tk, h)
    const hk = `${r.spot}|${r.kind}`
    const hh = hours.get(hk) ?? new Array(24).fill(0)
    hh[r.hour] += 1
    hours.set(hk, hh)
  }
  const slots = [...cells.entries()]
    .map(([k, c]) => {
      const [a, b, x, y] = k.split(',').map(Number)
      return [a, b, x, y, r3(c.s), c.n] as [number, number, number, number, number, number]
    })
    .sort((p, q) => p[0] - q[0] || p[1] - q[1] || p[2] - q[2] || p[3] - q[3])
  return {
    last_day: o.lastDay,
    days: days.filter((d) => inWin(d.day)).length,
    half_life_days: halfLife,
    prior_nights: o.priorNights ?? PRIOR_NIGHTS,
    reports: count,
    nights,
    exposure: Object.fromEntries(DAY_TYPES.map((t) => [t, r3(exposure[t])])) as Record<DayType, number>,
    spots,
    kinds: MODEL_KINDS,
    bands: BANDS,
    day_types: DAY_TYPES,
    slots,
    ttf: [...ttf.entries()]
      .map(([k, h]) => {
        const [area, kind] = k.split('|')
        return { area, kind: kind as Kind, hist: [...h.entries()].sort((p, q) => p[0] - q[0]).map(([v, [n, w]]) => [v, n, r3(w)]) as [number, number, number][] }
      })
      .sort((p, q) => p.area.localeCompare(q.area) || p.kind.localeCompare(q.kind)),
    hours: [...hours.entries()]
      .filter(([, h]) => h.reduce((a, b) => a + b, 0) >= HOURS_MIN_N)
      .map(([k, h]) => ({ spot: k.split('|')[0], kind: k.split('|')[1] as Kind, h }))
      .sort((p, q) => p.spot.localeCompare(q.spot) || p.kind.localeCompare(q.kind)),
    events: o.events ?? [],
  }
}

/** The base, ready to query. */
export interface Base {
  file: Pick<BaseFile, 'spots' | 'exposure' | 'nights' | 'prior_nights' | 'events' | 'reports' | 'days' | 'last_day'>
  spots: SpotDef[]
  spotById: Map<string, SpotDef>
  /** Recency-weighted and raw counts by slot key. */
  s: Map<string, number>
  n: Map<string, number>
  /** City-wide recency-weighted count by kind|band|day type. */
  city: Map<string, number>
  /** Raw totals by spot|kind. */
  spotKindN: Map<string, number>
  /** Fix times by area|kind: grid hours with their raw and recency-weighted counts. */
  ttf: Map<string, TtfVal[]>
  /** Reports by hour by spot|kind (only spots and kinds with enough reports). */
  hours: Map<string, number[]>
}

export function loadBase(f: Pick<BaseFile, 'spots' | 'exposure' | 'nights' | 'prior_nights' | 'events' | 'reports' | 'days' | 'last_day' | 'slots' | 'ttf' | 'kinds' | 'bands' | 'day_types'> & { hours?: BaseFile['hours'] }): Base {
  const s = new Map<string, number>()
  const n = new Map<string, number>()
  const city = new Map<string, number>()
  const spotKindN = new Map<string, number>()
  for (const [si, ki, bi, ti, sv, nv] of f.slots) {
    const spot = f.spots[si].id
    const kind = f.kinds[ki]
    const band = f.bands[bi]
    const dt = f.day_types[ti]
    const key = slotKey(spot, kind, band, dt)
    s.set(key, sv)
    n.set(key, nv)
    const ck = `${kind}|${band}|${dt}`
    city.set(ck, (city.get(ck) ?? 0) + sv)
    spotKindN.set(`${spot}|${kind}`, (spotKindN.get(`${spot}|${kind}`) ?? 0) + nv)
  }
  const ttf = new Map<string, TtfVal[]>()
  for (const row of f.ttf) ttf.set(`${row.area}|${row.kind}`, row.hist.map(([h, n, w]) => ({ h, n, w: w ?? n })))
  const hours = new Map((f.hours ?? []).map((x) => [`${x.spot}|${x.kind}`, x.h]))
  return { file: f, spots: f.spots, spotById: new Map(f.spots.map((x) => [x.id, x])), s, n, city, spotKindN, ttf, hours }
}

/** A day type with no nights in the base borrows the nearest one: event and festival nights from weekends, weekends
 *  from weekdays. */
export function effectiveDt(base: Base, dt: DayType): DayType {
  let t = dt
  for (let k = 0; k < 3 && !(base.file.exposure[t] > 0); k++) t = t === 'weekday' ? 'weekday' : t === 'weekend' ? 'weekday' : 'weekend'
  return t
}

export interface Post {
  alpha: number
  beta: number
  expected: number
  p_any: number
  lo: number
  hi: number
}

/** Gamma(alpha, beta) quantile at z standard deviations (Wilson-Hilferty). */
function gammaQ(alpha: number, beta: number, z: number): number {
  if (alpha <= 0) return 0
  const c = 1 - 1 / (9 * alpha) + z / (3 * Math.sqrt(alpha))
  return Math.max(0, (alpha / beta) * c * c * c)
}

/** The city-wide rate per spot and night for a kind, band and day type: the prior's mean. */
export function priorRate(base: Base, kind: Kind, band: HourBand, dt: DayType): number {
  const t = effectiveDt(base, dt)
  const e = base.file.exposure[t]
  if (!(e > 0)) return 0
  return (base.city.get(`${kind}|${band}|${t}`) ?? 0) / (base.spots.length * e)
}

/** The posterior for one slot, with `live` extra reports counted in (this room's own). */
export function posterior(base: Base, spot: string, kind: Kind, band: HourBand, dt: DayType, live = 0): Post {
  const t = effectiveDt(base, dt)
  const k = base.file.prior_nights
  const m = priorRate(base, kind, band, t)
  const alpha = k * m + (base.s.get(slotKey(spot, kind, band, t)) ?? 0) + live
  const beta = k + base.file.exposure[t]
  const expected = alpha / beta
  const p_any = alpha > 0 ? 1 - (beta / (beta + 1)) ** alpha : 0
  return { alpha, beta, expected, p_any, lo: gammaQ(alpha, beta, -Z80), hi: gammaQ(alpha, beta, Z80) }
}

/** How a spot's reports of a kind fall across the six bands on a day type (posterior means, normalised), to spread a
 *  report made today over tonight's bands. */
export function bandShares(base: Base, spot: string, kind: Kind, dt: DayType): Record<HourBand, number> {
  const means = BANDS.map((b) => posterior(base, spot, kind, b, dt).expected)
  const sum = means.reduce((a, b) => a + b, 0) || 1
  return Object.fromEntries(BANDS.map((b, i) => [b, means[i] / sum])) as Record<HourBand, number>
}

export interface RankedSlot { spot: string; kind: Kind; band: HourBand; dt: DayType; post: Post; base: Post; live: number }

/** Every spot x kind x night band for a night of type `dt`, highest chance first. `live` holds extra counts by slot key. */
export function rankNight(base: Base, dt: DayType, live: Map<string, number> = new Map()): RankedSlot[] {
  const out: RankedSlot[] = []
  for (const sp of base.spots) {
    for (const kind of MODEL_KINDS) {
      for (const band of NIGHT_BANDS) {
        const l = live.get(slotKey(sp.id, kind, band, dt)) ?? 0
        const b = posterior(base, sp.id, kind, band, dt)
        out.push({ spot: sp.id, kind, band, dt, base: b, post: l ? posterior(base, sp.id, kind, band, dt, l) : b, live: l })
      }
    }
  }
  return out.sort((a, b) => b.post.p_any - a.post.p_any || b.post.expected - a.post.expected || a.spot.localeCompare(b.spot) || a.kind.localeCompare(b.kind) || a.band.localeCompare(b.band))
}

// ---- time to fix ----

/** The q-quantile of sorted values (linear between ranks). */
export function quantile(sorted: number[], q: number): number {
  if (!sorted.length) return NaN
  const pos = (sorted.length - 1) * q
  const lo = Math.floor(pos)
  const hi = Math.ceil(pos)
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo)
}

/** A fix time on the 0.5 h grid with its raw count and its weight (recency-weighted; a live close weighs 1). */
export interface TtfVal { h: number; n: number; w: number }
const GRID = 0.5

/** The weighted q-quantile of grid values, each spread evenly over its 0.5 h cell (so it moves smoothly). */
export function wQuantile(vals: TtfVal[], q: number, weighted = true): number {
  const v = [...vals].sort((a, b) => a.h - b.h)
  const wt = (x: TtfVal) => (weighted ? x.w : x.n)
  const total = v.reduce((a, x) => a + wt(x), 0)
  if (!(total > 0)) return NaN
  const target = q * total
  let cum = 0
  for (const x of v) {
    const w = wt(x)
    if (w > 0 && cum + w >= target) return Math.max(0, x.h - GRID / 2 + (GRID * (target - cum)) / w)
    cum += w
  }
  return v[v.length - 1].h
}
const toVals = (hours: number[]): TtfVal[] => hours.map((h) => ({ h: Math.round(h / GRID) * GRID, n: 1, w: 1 }))

export interface TtfStat { area: string; kind: Kind; median_h: number; p80_h: number; n: number; live_closes: number }

/** Median and 80th percentile by area and kind, the base's closes plus `live` (hours by area|kind, weight 1 each). */
export function ttfStats(base: Base, live: Map<string, number[]> = new Map(), minN = 8): TtfStat[] {
  const keys = new Set([...base.ttf.keys(), ...live.keys()])
  const out: TtfStat[] = []
  for (const k of keys) {
    const add = live.get(k) ?? []
    const vals = [...(base.ttf.get(k) ?? []), ...toVals(add)]
    const n = vals.reduce((a, x) => a + x.n, 0)
    if (n < minN) continue
    const [area, kind] = k.split('|')
    out.push({ area, kind: kind as Kind, median_h: wQuantile(vals, 0.5), p80_h: wQuantile(vals, 0.8), n, live_closes: add.length })
  }
  return out.sort((a, b) => a.kind.localeCompare(b.kind) || b.median_h - a.median_h || a.area.localeCompare(b.area))
}

/** The median fix time of a kind in one area (null below minN closes). */
export function areaMedian(base: Base, area: string, kind: Kind, minN = 8): number | null {
  const vals = base.ttf.get(`${area}|${kind}`) ?? []
  return vals.reduce((a, x) => a + x.n, 0) >= minN ? wQuantile(vals, 0.5) : null
}

/** The city-wide median fix time of a kind; `weighted: false` is the plain median (the backtest's baseline). */
export function cityMedian(base: Base, kind: Kind, live: Map<string, number[]> = new Map(), weighted = true): number {
  const vals: TtfVal[] = []
  for (const [k, v] of base.ttf) if (k.endsWith(`|${kind}`)) vals.push(...v)
  for (const [k, v] of live) if (k.endsWith(`|${kind}`)) vals.push(...toVals(v))
  return wQuantile(vals, 0.5, weighted)
}

/** An area is slow for a kind when its median is at least this many times the typical area's (the median of the
 *  areas' medians for that kind). */
export const SLOW_FACTOR = 1.2
export function slowAreas(rows: TtfStat[]): Set<string> {
  const out = new Set<string>()
  for (const kind of new Set(rows.map((r) => r.kind))) {
    const of = rows.filter((r) => r.kind === kind)
    if (of.length < 3) continue
    const typical = quantile(of.map((r) => r.median_h).sort((a, b) => a - b), 0.5)
    for (const r of of) if (r.median_h >= SLOW_FACTOR * typical) out.add(`${r.area}|${r.kind}`)
  }
  return out
}

/** The busiest window of `width` hours among `allowed` hours (in order, wrapping past midnight as 24, 25), from an hour
 *  histogram: its start hour and count; ties go to the earlier. */
export function busiestWindow(h: number[], allowed: number[], width = 2): { start: number; n: number } {
  let best = { start: allowed[0], n: -1 }
  for (let i = 0; i < allowed.length; i++) {
    let n = 0
    for (let k = 0; k < width && i + k < allowed.length; k++) n += h[allowed[i + k] % 24] ?? 0
    if (n > best.n) best = { start: allowed[i], n }
  }
  return best
}

// ---- event nights, counted like the memory's rules ----

/** The groups of one event night's reports (spot and kind), with the hours the memory's rules read. */
export function eventGroups(reports: { spot: string; kind: Kind; hour: number }[]): EventGroup[] {
  const by = new Map<string, number[]>()
  for (const r of reports) {
    // Hours after midnight count as 24, 25 (the evening stays in order, as in rules.ts).
    const h = r.hour < 6 ? r.hour + 24 : r.hour
    const k = `${r.spot}|${r.kind}`
    by.set(k, [...(by.get(k) ?? []), h])
  }
  const out: EventGroup[] = []
  for (const [k, hours] of by) {
    const [spot, kind] = k.split('|')
    hours.sort((a, b) => a - b)
    const counts = new Map<number, number>()
    for (const h of hours) counts.set(h, (counts.get(h) ?? 0) + 1)
    const peak = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0]
    let busy = { start: hours[0], n: 0 }
    for (const st of [...new Set(hours)]) {
      const c = hours.filter((h) => h >= st && h < st + 2).length
      if (c > busy.n) busy = { start: st, n: c }
    }
    out.push({ spot, kind: kind as Kind, n: hours.length, first_hour: hours[0], peak_hour: peak, busy_start: busy.start, busy_n: busy.n })
  }
  return out.sort((a, b) => b.n - a.n || a.spot.localeCompare(b.spot) || a.kind.localeCompare(b.kind))
}

/** Past event nights like this one: the same venue and size; else the same size; else the same venue. */
export function similarEvents(events: SimEvent[], venue: string, size: EventSize): { events: SimEvent[]; match: 'venue_and_size' | 'size' | 'venue' | 'none' } {
  const both = events.filter((e) => e.venue === venue && e.size === size)
  if (both.length >= 2) return { events: both, match: 'venue_and_size' }
  const bySize = events.filter((e) => e.size === size)
  if (bySize.length >= 2) return { events: bySize, match: 'size' }
  const byVenue = events.filter((e) => e.venue === venue)
  if (byVenue.length) return { events: byVenue, match: 'venue' }
  return { events: [], match: 'none' }
}
