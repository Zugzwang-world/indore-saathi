// Merging is code, not AI (contract/README.md, Merge rules). A report joins an existing pin when the kind matches,
// the pin is open or assigned in the same room, the report is within the kind's distance of the pin's spot, and within
// the kind's time window of the pin's latest report. Otherwise it starts a new pin.
import type { Kind, Pin, PublicPin, Report } from '../shared/types.js'

export interface MergeRule {
  distance_m: number
  window_h: number
}
/** null: no distance merge ('place' merges only on the same place_id). */
export const MERGE_RULES: Record<Kind, MergeRule | null> = {
  garbage: { distance_m: 120, window_h: 12 },
  safety: { distance_m: 200, window_h: 12 },
  water: { distance_m: 150, window_h: 48 },
  road: { distance_m: 100, window_h: 24 * 7 },
  crowd: { distance_m: 200, window_h: 3 },
  emergency: { distance_m: 150, window_h: 2 },
  event: null,
  place: null,
  other: null,
}
/** 'place' reports merge on the same place_id within this window. */
const PLACE_WINDOW_H = 24 * 7

export function haversineM(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const R = 6371008.8
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(bLat - aLat)
  const dLon = toRad(bLon - aLon)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)))
}

/** What merging needs to know about a new report. */
export interface MergeInput {
  kind: Kind
  lat: number
  lon: number
  at: string
  place_id?: string
}

export interface MergeMatch {
  pin: Pin
  distance_m: number
}

/** The pin this report joins, or null for a new pin. Two reports placed at the same listed place count as distance 0:
 *  each lands at the place's point plus its own jitter, and jitter alone must not split them. */
export function findMerge(pins: Pin[], r: MergeInput): MergeMatch | null {
  const at = Date.parse(r.at)
  let best: MergeMatch | null = null
  for (const pin of pins) {
    if (pin.kind !== r.kind) continue
    if (pin.status !== 'open' && pin.status !== 'assigned') continue
    const rule = MERGE_RULES[r.kind]
    const hours = Math.abs(at - Date.parse(pin.last_at)) / 3_600_000
    let distance: number
    if (rule === null) {
      if (r.kind !== 'place' || !r.place_id || pin.place_id !== r.place_id || hours > PLACE_WINDOW_H) continue
      distance = 0
    } else {
      if (hours > rule.window_h) continue
      distance = r.place_id && pin.place_id === r.place_id ? 0 : haversineM(pin.lat, pin.lon, r.lat, r.lon)
      if (distance > rule.distance_m) continue
    }
    if (!best || distance < best.distance_m || (distance === best.distance_m && pin.last_at > best.pin.last_at)) {
      best = { pin, distance_m: Math.round(distance) }
    }
  }
  return best
}

/** The pin after a report joins it (a new object; the input is untouched). A live report makes the pin live: a pin
 *  stays "simulated" only while every report under it is seeded. */
export function joinPin(pin: Pin, report: Pick<Report, 'id' | 'at' | 'simulated'>): Pin {
  const ids = pin.report_ids.includes(report.id) ? pin.report_ids : [...pin.report_ids, report.id]
  return {
    ...pin,
    simulated: pin.simulated && report.simulated,
    count: ids.length,
    report_ids: ids,
    last_at: report.at > pin.last_at ? report.at : pin.last_at,
    first_at: report.at < pin.first_at ? report.at : pin.first_at,
  }
}

/** What everyone sees on the public map: no reporters, raw text or photos. */
export function toPublic(p: Pin): PublicPin {
  const out: PublicPin = {
    id: p.id,
    kind: p.kind,
    lat: p.lat,
    lon: p.lon,
    place_name: p.place_name,
    summary: p.summary,
    count: p.count,
    first_at: p.first_at,
    last_at: p.last_at,
    status: p.status,
    simulated: p.simulated,
  }
  if (p.area) out.area = p.area
  if (p.summary_hi) out.summary_hi = p.summary_hi
  if (p.event_id) out.event_id = p.event_id
  return out
}
