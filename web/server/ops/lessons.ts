// B7 lessons (contract/README.md, City Ops, Lessons): counted in code from the room's stored reports, never from
// training data or new simulated data. Two:
//   1. Repeat hotspot: the kind and listed place with reports on the most distinct days (IST) in the last 7 days, at
//      least 2 ("Garbage at Sarafa Bazaar: reported on 4 of the last 7 days.").
//   2. Peak hour: for the past event's largest safety group (else its largest group), the IST hour with the most
//      reports ("Safety reports on BCC Parking Road peak at 21:00.").
// Learning from outcomes stays a roadmap line; nothing here says the agents were trained on citizens' data.
import type { CityEvent, Kind, Lang, Pin, Report } from '../../shared/types.js'
import { PLACE_BY_ID } from '../content.js'
import { pickEvents } from '../memory/plan.js'
import { hh, hoursFromDayStart } from '../memory/time.js'
import { istDate } from '../util.js'
import { chiefLine, lineLang } from './store.js'
import { kindName, placeName, placePrep } from './words.js'

export const HOTSPOT_DAYS = 7
const DAY_MS = 86_400_000
const SKIP: Kind[] = ['other', 'emergency']

export interface Hotspot {
  kind: Kind
  place_id: string
  place: string
  days: number
  of: number
  reports: number
}
export interface Peak {
  kind: Kind
  place_id?: string
  place: string
  hour: string
  reports_in_hour: number
  reports: number
  event_id: string
  event: string
}
export interface Lessons {
  hotspot: Hotspot | null
  peak: Peak | null
}

export function repeatHotspot(reports: Report[], now = Date.now()): Hotspot | null {
  // The last 7 Indore days, today included.
  const first = istDate(new Date(now - (HOTSPOT_DAYS - 1) * DAY_MS))
  const groups = new Map<string, { kind: Kind; place_id: string; days: Set<string>; n: number }>()
  for (const r of reports) {
    if (!r.place_id || !PLACE_BY_ID.has(r.place_id) || SKIP.includes(r.kind)) continue
    const t = Date.parse(r.at)
    if (!(t <= now)) continue
    const day = istDate(new Date(t))
    if (day < first) continue
    const key = `${r.kind}|${r.place_id}`
    const g = groups.get(key) ?? { kind: r.kind, place_id: r.place_id, days: new Set<string>(), n: 0 }
    g.days.add(day)
    g.n++
    groups.set(key, g)
  }
  const best = [...groups.values()]
    .filter((g) => g.days.size >= 2)
    .sort((a, b) => b.days.size - a.days.size || b.n - a.n || a.kind.localeCompare(b.kind) || a.place_id.localeCompare(b.place_id))[0]
  if (!best) return null
  return { kind: best.kind, place_id: best.place_id, place: PLACE_BY_ID.get(best.place_id)!.name_en, days: best.days.size, of: HOTSPOT_DAYS, reports: best.n }
}

export function peakHour(reports: Report[], events: CityEvent[], pins: Map<string, Pin>): Peak | null {
  const past = pickEvents(events)?.past ?? events.filter((e) => e.status === 'past').sort((a, b) => b.starts_at.localeCompare(a.starts_at))[0]
  if (!past) return null
  const groups = new Map<string, { kind: Kind; place_id?: string; place: string; rs: Report[] }>()
  for (const r of reports) {
    if (r.event_id !== past.id || SKIP.includes(r.kind)) continue
    const listed = r.place_id && PLACE_BY_ID.has(r.place_id)
    const key = `${r.kind}|${listed ? r.place_id : `pin:${r.pin_id}`}`
    const g = groups.get(key) ?? { kind: r.kind, ...(listed ? { place_id: r.place_id } : {}), place: listed ? PLACE_BY_ID.get(r.place_id!)!.name_en : (pins.get(r.pin_id)?.place_name ?? 'a shared location'), rs: [] }
    g.rs.push(r)
    groups.set(key, g)
  }
  const bySize = [...groups.values()].sort((a, b) => b.rs.length - a.rs.length || a.place.localeCompare(b.place))
  const g = bySize.find((x) => x.kind === 'safety') ?? bySize[0]
  if (!g) return null
  const byHour = new Map<number, number>()
  for (const r of g.rs) {
    const h = hoursFromDayStart(r.at, past.starts_at)
    byHour.set(h, (byHour.get(h) ?? 0) + 1)
  }
  const [hour, n] = [...byHour.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]
  return { kind: g.kind, ...(g.place_id ? { place_id: g.place_id } : {}), place: g.place, hour: hh(hour), reports_in_hour: n, reports: g.rs.length, event_id: past.id, event: past.name }
}

export function computeLessons(reports: Report[], events: CityEvent[], pins: Map<string, Pin>, now = Date.now()): Lessons {
  return { hotspot: repeatHotspot(reports, now), peak: peakHour(reports, events, pins) }
}

const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s)

/** The lessons as the chief's lines in one language (templates from agents.json, numbers counted above). */
export function lessonLines(l: Lessons, lang: Lang | undefined): string[] {
  const hi = lineLang(lang) === 'hi'
  const out: string[] = []
  if (l.hotspot) {
    const h = l.hotspot
    out.push(chiefLine('lesson_hotspot', lang, { kind: hi ? kindName(h.kind, 'hi') : cap(kindName(h.kind, 'en')), place: placeName(h.place_id, h.place, lang), days: h.days, of: h.of }))
  }
  if (l.peak) {
    const p = l.peak
    out.push(chiefLine('lesson_peak', lang, { kind: hi ? kindName(p.kind, 'hi') : cap(kindName(p.kind, 'en')), at: placePrep(p.place_id), place: placeName(p.place_id, p.place, lang), hour: p.hour }))
  }
  return out
}
