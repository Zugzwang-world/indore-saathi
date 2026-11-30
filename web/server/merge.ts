// Merging is code, not AI (contract/README.md, Merge rules). A report joins an existing pin when the kind matches,
// the pin is open or assigned in the same room, the report is within the kind's distance of the pin's spot, and within
// the kind's time window of the pin's latest report. Otherwise it starts a new pin.
//
// B8: verified or unconfirmed is code too (contract/README.md, Story). A pin is verified when a report's live photo
// matches, or 2 or more distinct people reported it, or the crew's verified photo closed it.
import { categoryOf, type Kind, type Pin, type PublicPin, type Report, type VerifiedBy } from '../shared/types.js'
import { hash32 } from './util.js'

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

// ---- B8: distinct reporters and verified (code) ----

/** A pin as stored: the officials' Pin plus one short hash per distinct reporter (never a user id), so the count of
 *  people is counted without reading every report. Server only: toPublic never copies it, the queue strips it. */
export type StoredPin = Pin & { reporter_keys?: string[] }

/** A reporter's key on a pin: a hash of the anonymous user id; each seeded report is its own simulated reporter. */
export function reporterKey(user: string, reportId: string): string {
  return !user || user === 'seed' ? `s${hash32(reportId).toString(36)}` : hash32(user).toString(36)
}

/** Distinct reporters needed for "verified by reporters". */
export const VERIFY_REPORTERS = 2

/** The pin marked verified by one more route (photo, reporters or crew); the first route sets verified_at. */
export function markVerified<P extends Pin>(pin: P, by: VerifiedBy, at: string): P {
  const list = pin.verified_by ?? []
  if (pin.verified && list.includes(by)) return pin
  return { ...pin, verified: true, verified_by: [...list, by], verified_at: pin.verified_at ?? at }
}

/** The pin after one more reporter (by key) is counted; 2 or more distinct reporters verify it. */
export function addReporter(pin: StoredPin, key: string, at: string, reportId?: string): StoredPin {
  // A pin stored before B8 has no hashes yet: each of its earlier reports counts as its own reporter, as the seed does.
  const keys = pin.reporter_keys ?? pin.report_ids.filter((id) => id !== reportId).map((id) => reporterKey('seed', id))
  const next: StoredPin = keys.includes(key) ? { ...pin } : { ...pin, reporter_keys: [...keys, key] }
  next.reporters = next.reporter_keys!.length
  return next.reporters >= VERIFY_REPORTERS ? markVerified(next, 'reporters', at) : next
}

/** The count of people: distinct reporters when counted, else (pins stored before B8) the number of reports. */
export const peopleOf = (p: StoredPin): number => p.reporters ?? p.reporter_keys?.length ?? p.count

/** A simulated pin stored before B8 (no reporter data: the shared `city` room until its next reseed) reads as the seed
 *  now writes it: each seeded report its own reporter, so 2 or more are verified by reporters. Others are unchanged. */
export function withLegacyVerified<P extends StoredPin>(p: P): P {
  if (p.verified || p.reporters !== undefined || p.reporter_keys || !p.simulated || p.count < VERIFY_REPORTERS) return p
  return { ...p, reporters: p.count, verified: true, verified_by: ['reporters'], verified_at: p.verified_at ?? p.last_at }
}

/** What everyone sees on the public map: no reporters, raw text or photos. B8 adds verified or unconfirmed, the count
 *  of people, the display category and how many photos the issue page shows. */
export function toPublic(pin: Pin): PublicPin {
  const p = withLegacyVerified(pin as StoredPin)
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
    verified: !!p.verified,
    reporters: peopleOf(p),
    category: categoryOf(p.kind, p.signals ?? []),
    public_photos: p.public_photos ?? 0,
  }
  if (p.verified_by?.length) out.verified_by = p.verified_by
  if (p.verified_at) out.verified_at = p.verified_at
  if (p.area) out.area = p.area
  if (p.summary_hi) out.summary_hi = p.summary_hi
  if (p.event_id) out.event_id = p.event_id
  return out
}

/** The officials' copy of a pin: everything but the reporter hashes. */
export function forOfficials<P extends Pin>(p: P): P {
  const { reporter_keys: _k, ...rest } = p as P & { reporter_keys?: string[] }
  return rest as P
}
