// B8 MODEL: 90 days of SIMULATED reports for central Indore, from a fixed seed (contract/README.md, Story, The model).
// Labelled simulated wherever it shows: it proves the method, not the city's numbers. Never shipped as rows: generate.mjs
// writes the aggregate, backtest.mjs re-runs this to test the model on days it did not see.
//
// Planted patterns (plausible, not measured):
//   - garbage by the food stalls after 22:00 (Rajwada's stalls, Sarafa's night market, 56 Dukan), strongest on
//     weekends, festival and event nights, and rising over the 90 days at Rajwada's stalls (more stalls);
//   - dark-spot and women-safety reports in a few lanes from 21:00 to 24:00: a lane near Sarafa (the strongest), lanes
//     behind the station, a stretch at Bhawarkua (new lights from day 60, so it fades), BCC's parking road on event nights;
//   - crowd and traffic around events (BCC, Holkar Stadium, Rajwada) and the evening traffic squares;
//   - slower fixes in some areas (Old City and Khajrana), and slower again overnight.
// The calendar's festival nights and events are simulated too (placed in the season, not a real calendar). A large event
// night is sized like the seed's past event at BCC (web/content/seed/last-event.json: 68 reports in one evening).

export const SEED = 2036
export const DAYS = 90
export const FIRST_DATE = '2026-08-31' // day 1; day 90 is 2026-11-28 (a Saturday)

// ---- a small seeded random source (mulberry32) ----
export function rng(seed) {
  let a = seed >>> 0
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const normal = () => {
    const u = Math.max(next(), 1e-12)
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * next())
  }
  const poisson = (lam) => {
    if (lam <= 0) return 0
    const L = Math.exp(-lam)
    let k = 0
    let p = 1
    do {
      k++
      p *= next()
    } while (p > L)
    return k - 1
  }
  const pick = (weights) => {
    const sum = weights.reduce((a, b) => a + b, 0)
    let x = next() * sum
    for (let i = 0; i < weights.length; i++) {
      x -= weights[i]
      if (x <= 0) return i
    }
    return weights.length - 1
  }
  return { next, normal, poisson, pick }
}

const addDays = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10)
const dow = (iso) => new Date(`${iso}T00:00:00Z`).getUTCDay()

// ---- the spots (places.json rows, plus two model spots of their own) ----
// [id, model area, place id it belongs to (model spots only), signals by kind]
const SPOT_ROWS = [
  ['rajwada-stalls', 'Old City'],
  ['rajwada', 'Old City', undefined, { road: ['congestion'] }],
  ['sarafa', 'Old City'],
  ['sarafa-lane', 'Old City', 'sarafa', { safety: ['dark_spot', 'women_safety'] }],
  ['kanch-mandir', 'Old City'],
  ['mg-road', 'Old City', undefined, { road: ['congestion'] }],
  ['56-dukan', 'Palasia', undefined, { road: ['congestion'] }],
  ['palasia-square', 'Palasia', undefined, { road: ['congestion'] }],
  ['holkar-stadium', 'Palasia', undefined, { road: ['congestion'] }],
  ['treasure-island', 'Palasia'],
  ['bcc', 'Vijay Nagar', undefined, { crowd: ['venue_crowd'] }],
  ['bcc-food-court', 'Vijay Nagar'],
  ['bcc-parking-road', 'Vijay Nagar', undefined, { safety: ['dark_spot', 'women_safety'], road: ['congestion'] }],
  ['bcc-gate-2', 'Vijay Nagar', undefined, { crowd: ['venue_crowd'] }],
  ['vijay-nagar-square', 'Vijay Nagar', undefined, { road: ['congestion'] }],
  ['khajrana-ganesh', 'Khajrana'],
  ['khajrana-square', 'Khajrana'],
  ['indore-junction', 'Station area', undefined, { safety: ['dark_spot'] }],
  ['regal-square', 'Station area', undefined, { road: ['congestion'] }],
  ['bhawarkua-square', 'Bhawarkua', undefined, { safety: ['dark_spot', 'women_safety'] }],
  // Moderate spots: smaller, steadier patterns that take more nights to tell apart.
  ['bada-ganpati', 'Old City', undefined, { road: ['congestion'] }],
  ['chhatri-bagh', 'Old City', undefined, { safety: ['dark_spot'] }],
  ['gangwal-bus-stand', 'Station area', undefined, { safety: ['dark_spot'] }],
  ['sapna-sangeeta', 'Bhawarkua', undefined, { road: ['congestion'] }],
  ['geeta-bhawan-square', 'Palasia', undefined, { road: ['congestion'] }],
  ['janjeerwala-square', 'Palasia', undefined, { road: ['congestion'] }],
  ['lig-square', 'Vijay Nagar', undefined, { road: ['congestion'] }],
  ['c21-mall', 'Vijay Nagar'],
  ['meghdoot-garden', 'Vijay Nagar', undefined, { safety: ['dark_spot'] }],
  ['bengali-square', 'Khajrana', undefined, { road: ['congestion'] }],
]

const EAST_50M = 50 / (111_320 * Math.cos((22.718 * Math.PI) / 180))

/** The spots with their points: from places.json, and the two model spots placed beside their place. The Rajwada food
 *  stalls use places.json's `rajwada-stalls` when it exists, else a point 50 m east of Rajwada. */
export function buildSpots(places) {
  const byId = new Map(places.map((p) => [p.id, p]))
  return SPOT_ROWS.map(([id, area, placeId, signals]) => {
    const p = byId.get(id)
    let s
    if (p) s = { id, name: p.name_en, name_hi: p.name_hi, area, lat: p.lat, lon: p.lon }
    else if (id === 'rajwada-stalls') {
      const r = byId.get('rajwada')
      s = { id, name: 'Rajwada food stalls', name_hi: 'राजवाड़ा के खाने के ठेले', area, lat: r.lat, lon: Math.round((r.lon + EAST_50M) * 1e5) / 1e5, place_id: 'rajwada' }
    } else if (id === 'sarafa-lane') {
      const r = byId.get('sarafa')
      // About 115 m south-west of Sarafa Bazaar's point: a simulated lane, named only "a lane near Sarafa".
      s = { id, name: 'a lane near Sarafa', name_hi: 'सराफ़ा के पास की एक गली', area, lat: Math.round((r.lat - 0.00084) * 1e5) / 1e5, lon: Math.round((r.lon - 0.00066) * 1e5) / 1e5, place_id: 'sarafa' }
    } else throw new Error(`spot ${id}: not in places.json`)
    if (placeId && !s.place_id) s.place_id = placeId
    if (signals) s.signals = signals
    return s
  })
}

// ---- the calendar: weekends, simulated festival nights, simulated events ----
const FESTIVAL = new Set(['2026-09-14', '2026-10-11', '2026-10-12', '2026-10-13', '2026-10-14', '2026-10-15', '2026-10-16', '2026-10-17', '2026-10-18', '2026-10-19', '2026-10-20', '2026-11-08'])
/** [day, venue, size, name]; all simulated. */
const EVENTS = [
  [6, 'bcc', 'medium', 'Expo at BCC (simulated)'],
  [13, 'rajwada', 'small', 'Heritage night at Rajwada (simulated)'],
  [20, 'bcc', 'large', 'Trade fair at BCC (simulated)'],
  [27, 'holkar-stadium', 'large', 'Match night at Holkar Stadium (simulated)'],
  [34, 'bcc', 'medium', 'Conference at BCC (simulated)'],
  [57, 'bcc', 'small', 'Meet-up at BCC (simulated)'],
  [61, 'rajwada', 'medium', 'Cultural night at Rajwada (simulated)'],
  [66, 'bcc', 'large', 'Summit at BCC (simulated)'],
  [72, 'holkar-stadium', 'large', 'Match night at Holkar Stadium (simulated)'],
  [78, 'bcc', 'medium', 'Expo at BCC (simulated)'],
  [85, 'bcc', 'large', 'Startup summit at BCC (simulated)'],
  [88, 'rajwada', 'small', 'Heritage night at Rajwada (simulated)'],
]
/** The spots an event at a venue fills. */
const CLUSTER = {
  bcc: ['bcc', 'bcc-food-court', 'bcc-parking-road', 'bcc-gate-2', 'vijay-nagar-square'],
  'holkar-stadium': ['holkar-stadium', 'palasia-square', '56-dukan'],
  rajwada: ['rajwada', 'rajwada-stalls', 'sarafa', 'mg-road'],
}

export function calendar() {
  const ev = new Map(EVENTS.map(([day, venue, size, name], i) => [day, { id: `se${String(i + 1).padStart(2, '0')}`, venue, size, name }]))
  const days = []
  for (let day = 1; day <= DAYS; day++) {
    const date = addDays(FIRST_DATE, day - 1)
    const weekend = dow(date) === 0 || dow(date) === 6
    const e = ev.get(day)
    const day_type = e ? 'event_night' : FESTIVAL.has(date) ? 'festival' : weekend ? 'weekend' : 'weekday'
    days.push({ day, date, day_type, weekend, festival: FESTIVAL.has(date), ...(e ? { event_id: e.id, event: e } : {}) })
  }
  return days
}

// ---- the patterns: a rate per night in a band, on a weekday; multipliers for the rest ----
// { spot, kind, band, base, weekend, festival, event: city-wide event-night uplift, venue: { small, medium, large } added
//   when an event fills this spot, trend: [day 1, day 90] multipliers, fade: { day, mult } from that day, hours: weights
//   over the band's hours }
const P = [
  // Garbage by the food stalls after 22:00.
  { spot: 'rajwada-stalls', kind: 'garbage', band: '21-24', base: 0.75, weekend: 2.2, festival: 2.6, event: 1.6, venue: { small: 1.5, medium: 3, large: 5 }, trend: [0.75, 1.3], hours: [0.12, 0.45, 0.43] },
  { spot: 'rajwada-stalls', kind: 'garbage', band: '18-21', base: 0.22, weekend: 1.6, festival: 2, event: 1.3 },
  { spot: 'rajwada-stalls', kind: 'garbage', band: '00-06', base: 0.18, weekend: 2, festival: 2, event: 1.5, hours: [0.6, 0.3, 0.1, 0, 0, 0] },
  { spot: 'sarafa', kind: 'garbage', band: '21-24', base: 0.85, weekend: 1.9, festival: 2.4, event: 1.4, venue: { small: 1, medium: 2, large: 3 }, hours: [0.1, 0.4, 0.5] },
  { spot: 'sarafa', kind: 'garbage', band: '00-06', base: 0.3, weekend: 1.8, festival: 2, hours: [0.6, 0.3, 0.1, 0, 0, 0] },
  { spot: '56-dukan', kind: 'garbage', band: '21-24', base: 0.45, weekend: 2.1, festival: 1.8, event: 1.4, hours: [0.25, 0.45, 0.3] },
  { spot: 'bcc-food-court', kind: 'garbage', band: '21-24', base: 0.03, venue: { small: 3.5, medium: 7, large: 14 }, hours: [0.2, 0.45, 0.35] },
  { spot: 'bcc-food-court', kind: 'garbage', band: '18-21', base: 0.02, venue: { small: 1, medium: 2, large: 4 }, hours: [0.2, 0.3, 0.5] },
  { spot: 'bcc-food-court', kind: 'garbage', band: '00-06', base: 0.01, venue: { small: 0.5, medium: 1, large: 2 }, hours: [0.7, 0.3, 0, 0, 0, 0] },
  { spot: 'khajrana-ganesh', kind: 'garbage', band: '10-14', base: 0.3, weekend: 1.8, festival: 3 },
  { spot: 'khajrana-square', kind: 'garbage', band: '06-10', base: 0.28, weekend: 1.2 },
  { spot: 'indore-junction', kind: 'garbage', band: '06-10', base: 0.32 },
  { spot: 'kanch-mandir', kind: 'garbage', band: '14-18', base: 0.12, weekend: 1.6 },
  { spot: 'vijay-nagar-square', kind: 'garbage', band: '10-14', base: 0.14 },
  // Dark spots and women's safety, 21:00 to 24:00.
  { spot: 'sarafa-lane', kind: 'safety', band: '21-24', base: 0.42, weekend: 1.7, festival: 1.6, event: 1.3, hours: [0.3, 0.4, 0.3] },
  { spot: 'sarafa-lane', kind: 'safety', band: '18-21', base: 0.07, weekend: 1.5 },
  { spot: 'indore-junction', kind: 'safety', band: '21-24', base: 0.26, weekend: 1.2 },
  { spot: 'bhawarkua-square', kind: 'safety', band: '21-24', base: 0.34, weekend: 1.3, fade: { day: 60, mult: 0.25 } },
  { spot: 'bcc-parking-road', kind: 'safety', band: '21-24', base: 0.02, venue: { small: 1.1, medium: 2.2, large: 4.5 }, hours: [0.45, 0.35, 0.2] },
  // Crowds and traffic around events, and the evening squares.
  { spot: 'bcc', kind: 'crowd', band: '18-21', base: 0.02, venue: { small: 0.8, medium: 1.5, large: 3 } },
  { spot: 'bcc-gate-2', kind: 'crowd', band: '18-21', base: 0.02, venue: { small: 1.8, medium: 3.5, large: 7 }, hours: [0.5, 0.3, 0.2] },
  { spot: 'bcc-parking-road', kind: 'road', band: '18-21', base: 0.03, venue: { small: 1, medium: 2, large: 4 }, hours: [0.5, 0.3, 0.2] },
  { spot: 'vijay-nagar-square', kind: 'road', band: '18-21', base: 0.5, weekend: 0.7, festival: 1.2, venue: { small: 0.6, medium: 1.2, large: 2.5 } },
  { spot: 'palasia-square', kind: 'road', band: '18-21', base: 0.45, weekend: 0.8, festival: 1.3, venue: { small: 0.5, medium: 1, large: 2 } },
  { spot: 'mg-road', kind: 'road', band: '18-21', base: 0.36, weekend: 0.9, festival: 1.6, venue: { small: 0.5, medium: 1, large: 1.5 } },
  { spot: 'regal-square', kind: 'road', band: '18-21', base: 0.3, weekend: 0.8, festival: 1.3 },
  { spot: 'holkar-stadium', kind: 'crowd', band: '18-21', base: 0.03, venue: { small: 1.5, medium: 3, large: 6 } },
  { spot: 'holkar-stadium', kind: 'road', band: '21-24', base: 0.03, venue: { small: 1, medium: 2, large: 4 } },
  { spot: 'holkar-stadium', kind: 'garbage', band: '21-24', base: 0.03, venue: { small: 1, medium: 2, large: 4 } },
  { spot: 'rajwada', kind: 'crowd', band: '18-21', base: 0.25, weekend: 2, festival: 3.5, venue: { small: 1.5, medium: 3, large: 5 } },
  { spot: 'rajwada', kind: 'road', band: '18-21', base: 0.3, weekend: 1.5, festival: 2.5, venue: { small: 1, medium: 2, large: 3.5 } },
  { spot: 'sarafa', kind: 'crowd', band: '21-24', base: 0.3, weekend: 2, festival: 3 },
  { spot: '56-dukan', kind: 'crowd', band: '18-21', base: 0.2, weekend: 2.5, festival: 2 },
  { spot: '56-dukan', kind: 'road', band: '18-21', base: 0.25, weekend: 1.8, festival: 1.6 },
  { spot: 'treasure-island', kind: 'crowd', band: '18-21', base: 0.1, weekend: 3.5, festival: 2.5 },
  { spot: 'khajrana-ganesh', kind: 'crowd', band: '06-10', base: 0.3, weekend: 2, festival: 4 },
  { spot: 'khajrana-ganesh', kind: 'crowd', band: '18-21', base: 0.15, weekend: 1.8, festival: 4 },
  // The moderate spots.
  { spot: 'bada-ganpati', kind: 'garbage', band: '21-24', base: 0.2, weekend: 1.4 },
  { spot: 'bada-ganpati', kind: 'road', band: '18-21', base: 0.25, festival: 1.8 },
  { spot: 'chhatri-bagh', kind: 'garbage', band: '06-10', base: 0.2 },
  { spot: 'chhatri-bagh', kind: 'safety', band: '21-24', base: 0.15, weekend: 1.3 },
  { spot: 'gangwal-bus-stand', kind: 'garbage', band: '06-10', base: 0.25 },
  { spot: 'gangwal-bus-stand', kind: 'safety', band: '21-24', base: 0.18 },
  { spot: 'gangwal-bus-stand', kind: 'crowd', band: '18-21', base: 0.15, festival: 2.5 },
  { spot: 'sapna-sangeeta', kind: 'garbage', band: '21-24', base: 0.22, weekend: 1.5 },
  { spot: 'sapna-sangeeta', kind: 'road', band: '18-21', base: 0.3, weekend: 0.9 },
  { spot: 'geeta-bhawan-square', kind: 'road', band: '18-21', base: 0.28, weekend: 0.8 },
  { spot: 'geeta-bhawan-square', kind: 'water', band: '06-10', base: 0.1 },
  { spot: 'janjeerwala-square', kind: 'road', band: '18-21', base: 0.22, weekend: 0.8 },
  { spot: 'lig-square', kind: 'road', band: '18-21', base: 0.3, weekend: 0.8 },
  { spot: 'lig-square', kind: 'garbage', band: '21-24', base: 0.12, weekend: 1.5 },
  { spot: 'c21-mall', kind: 'crowd', band: '18-21', base: 0.12, weekend: 3, festival: 2.5 },
  { spot: 'c21-mall', kind: 'garbage', band: '21-24', base: 0.1, weekend: 2 },
  { spot: 'meghdoot-garden', kind: 'garbage', band: '18-21', base: 0.15, weekend: 2.5 },
  { spot: 'meghdoot-garden', kind: 'safety', band: '21-24', base: 0.12, weekend: 1.3 },
  { spot: 'bengali-square', kind: 'road', band: '18-21', base: 0.22 },
  { spot: 'bengali-square', kind: 'garbage', band: '06-10', base: 0.18 },
  // Water and roads, daytime.
  { spot: 'khajrana-square', kind: 'water', band: '06-10', base: 0.2 },
  { spot: 'bhawarkua-square', kind: 'water', band: '06-10', base: 0.16 },
  { spot: 'palasia-square', kind: 'water', band: '06-10', base: 0.12 },
  { spot: 'mg-road', kind: 'road', band: '10-14', base: 0.15 },
  { spot: 'palasia-square', kind: 'road', band: '10-14', base: 0.1 },
]
/** Every spot, kind and band also gets a little background. */
const BACKGROUND = 0.006
const KINDS = ['garbage', 'safety', 'crowd', 'road', 'water']
const BAND_HOURS = { '06-10': [6, 7, 8, 9], '10-14': [10, 11, 12, 13], '14-18': [14, 15, 16, 17], '18-21': [18, 19, 20], '21-24': [21, 22, 23], '00-06': [0, 1, 2, 3, 4, 5] }
const BAND_LIST = Object.keys(BAND_HOURS)

// ---- time to fix: a median by kind, times the area's factor, log-normal spread, slower overnight ----
const TTF_MEDIAN_H = { garbage: 5, safety: 8, crowd: 1.5, road: 30, water: 16 }
const AREA_FACTOR = { 'Old City': 1.7, Khajrana: 1.9, 'Station area': 1.25, Bhawarkua: 1.1, Palasia: 0.95, 'Vijay Nagar': 0.8 }
const REJECT_P = { 'Old City': 0.18, Khajrana: 0.2 }

/** The whole simulated history: { spots, days, reports, events }. Same seed, same output. */
export function simulate(places, seed = SEED) {
  const R = rng(seed)
  const spots = buildSpots(places)
  const area = new Map(spots.map((s) => [s.id, s.area]))
  const signalsOf = new Map(spots.map((s) => [s.id, s.signals ?? {}]))
  const days = calendar()
  const reports = []
  for (const d of days) {
    const ev = d.event
    const filled = ev ? new Set(CLUSTER[ev.venue]) : new Set()
    for (const s of spots) {
      // One overdispersion factor per spot and night (some nights are just busier).
      const noise = Math.exp(0.28 * R.normal() - 0.04)
      for (const kind of KINDS) {
        for (const band of BAND_LIST) {
          const pats = P.filter((p) => p.spot === s.id && p.kind === kind && p.band === band)
          let lam = BACKGROUND
          const weights = []
          for (const p of pats) {
            let x = p.base
            if (d.weekend) x *= p.weekend ?? 1
            if (d.festival) x *= p.festival ?? 1
            if (ev) x *= p.event ?? 1
            if (p.trend) x *= p.trend[0] + ((p.trend[1] - p.trend[0]) * (d.day - 1)) / (DAYS - 1)
            if (p.fade && d.day >= p.fade.day) x *= p.fade.mult
            if (ev && p.venue && filled.has(s.id)) x += p.venue[ev.size]
            lam += x
            if (p.hours) weights.push(p.hours)
          }
          const n = R.poisson(lam * noise)
          const hours = BAND_HOURS[band]
          for (let i = 0; i < n; i++) {
            const w = weights[0] ?? hours.map(() => 1)
            const hour = hours[R.pick(w.slice(0, hours.length))]
            const minute = Math.floor(R.next() * 60)
            const a = area.get(s.id)
            let ttf = TTF_MEDIAN_H[kind] * (AREA_FACTOR[a] ?? 1) * Math.exp(0.55 * R.normal())
            // Reported late: garbage, road and water wait for the morning shift, often.
            if ((hour >= 21 || hour < 6) && kind !== 'safety' && kind !== 'crowd') ttf += (hour >= 21 ? 31 - hour : 7 - hour) * (0.3 + 0.5 * R.next())
            const confirmations = R.poisson(0.45 + (band === '21-24' || band === '18-21' ? 0.25 : 0))
            const photo = R.next() < 0.42
            const verified = confirmations > 0 || (photo && R.next() < 0.85)
            const sig = signalsOf.get(s.id)[kind]
            const atEvent = ev && filled.has(s.id) && (band === '18-21' || band === '21-24' || band === '00-06')
            reports.push({
              day: d.day,
              hour,
              minute,
              spot: s.id,
              kind,
              day_type: d.day_type,
              ...(atEvent ? { event_id: ev.id, venue_size: ev.size } : {}),
              confirmations,
              verified,
              ttf_h: Math.round(ttf * 100) / 100,
              first_photo_rejected: R.next() < (REJECT_P[a] ?? 0.1),
              ...(sig ? { signals: sig } : {}),
            })
          }
        }
      }
    }
  }
  const events = days
    .filter((d) => d.event)
    .map((d) => ({ id: d.event.id, name: d.event.name, venue: d.event.venue, size: d.event.size, day: d.day, date: d.date }))
  return { spots, days: days.map(({ day, date, day_type, event_id }) => ({ day, date, day_type, ...(event_id ? { event_id } : {}) })), reports, events }
}
