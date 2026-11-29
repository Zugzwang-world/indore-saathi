// The officials' view of a room: every pin with its reports, the room's events, and the queue's order (B2 item 1).
import type { CityEvent, Pin, QueueResponse, Report, Urgency } from '../../shared/types.js'
import { forOfficials, peopleOf, type StoredPin } from '../merge.js'
import { listPrefix } from '../sharedState.js'

export interface RoomData {
  pins: Pin[]
  reports: Report[]
  events: CityEvent[]
  pinById: Map<string, Pin>
  reportById: Map<string, Report>
}

export async function loadRoom(room: string): Promise<RoomData> {
  const [pinRows, reportRows, eventRows] = await Promise.all([listPrefix(room, 'pin:'), listPrefix(room, 'report:'), listPrefix(room, 'event:')])
  const pins = pinRows.map((r) => r.value as Pin)
  const reports = reportRows.map((r) => r.value as Report)
  const events = eventRows.map((r) => r.value as CityEvent).sort((a, b) => a.starts_at.localeCompare(b.starts_at))
  return { pins, reports, events, pinById: new Map(pins.map((p) => [p.id, p])), reportById: new Map(reports.map((r) => [r.id, r])) }
}

const RANK: Record<Urgency, number> = { high: 2, normal: 1, low: 0 }

/** A pin's urgency: the highest of its reports' (normal when none are stored). */
export function pinUrgency(pin: Pin, reportById: Map<string, Report>): Urgency {
  let best: Urgency | null = null
  for (const id of pin.report_ids) {
    const u = reportById.get(id)?.urgency
    if (u && (best === null || RANK[u] > RANK[best])) best = u
  }
  return best ?? 'normal'
}

export function pinReports(pin: Pin, reportById: Map<string, Report>): Report[] {
  return pin.report_ids
    .map((id) => reportById.get(id))
    .filter((r): r is Report => !!r)
    .sort((a, b) => a.at.localeCompare(b.at))
}

const DAY_MS = 86_400_000
const active = (p: Pin) => p.status === 'open' || p.status === 'assigned'

/** Distinct reporters on a pin (B8: "the count of people"); the number of reports for pins without it. */
const peopleOn = (p: Pin) => peopleOf(p as StoredPin)

/** B9: the priority order the officials' queue and the agents' list share (docs/briefs/B9-final-build.md, chapter 4):
 *  urgency high first, then the count of people, then age (the oldest first report first). Within the same count of
 *  people a verified pin goes before an unconfirmed one (B8: unconfirmed sorted lower, never deleted); the latest
 *  report breaks what is left. */
export function byPriority(a: { pin: Pin; urgency: Urgency }, b: { pin: Pin; urgency: Urgency }): number {
  return (
    RANK[b.urgency] - RANK[a.urgency] ||
    peopleOn(b.pin) - peopleOn(a.pin) ||
    Number(!!b.pin.verified) - Number(!!a.pin.verified) ||
    a.pin.first_at.localeCompare(b.pin.first_at) ||
    b.pin.last_at.localeCompare(a.pin.last_at)
  )
}

/** The queue's order: live pins (a citizen reported them) before simulated ones, then by priority. */
export function queueOrder(a: { pin: Pin; urgency: Urgency }, b: { pin: Pin; urgency: Urgency }): number {
  return Number(a.pin.simulated) - Number(b.pin.simulated) || byPriority(a, b)
}

/** Reports as the officials' browser sees them: the citizen's anonymous id is replaced by a per-pin alias ("reporter
 *  1", "reporter 2", in order of their first report on this pin), so the dashboard can count reporters but never read
 *  a citizen's thread or post as them. Each seeded report is its own simulated reporter. */
export function aliasReporters(reports: Report[]): Report[] {
  const alias = new Map<string, string>()
  return reports.map((r) => {
    const key = r.channel === 'seed' || r.user === 'seed' ? `seed:${r.id}` : r.user
    if (!alias.has(key)) alias.set(key, `reporter ${alias.size + 1}`)
    return { ...r, user: alias.get(key)! }
  })
}

/** The queue: open and assigned pins first, then pins closed in the last 24 hours; within each, live pins before
 *  simulated ones, then byPriority (urgency, the count of people, age). Each pin carries its reports (original text and
 *  language, channel, time, has_photo, a per-pin reporter alias). Simulated pins are included and marked. */
export function buildQueue(room: string, d: RoomData, now = Date.now()): QueueResponse {
  const rows = d.pins
    .filter((p) => active(p) || (p.status === 'closed' && !!p.closed_at && now - Date.parse(p.closed_at) <= DAY_MS))
    .map((pin) => ({ pin, urgency: pinUrgency(pin, d.reportById) }))
  const open = rows.filter((r) => active(r.pin)).sort(queueOrder)
  const closed = rows.filter((r) => !active(r.pin)).sort(queueOrder)
  return {
    room,
    pins: [...open, ...closed].map(({ pin, urgency }) => ({ ...forOfficials(pin), urgency, reports: aliasReporters(pinReports(pin, d.reportById)) })),
  }
}
