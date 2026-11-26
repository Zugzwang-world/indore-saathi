// The officials' question tools (B2 item 1; contract/README.md, Officials): list_pins, count_reports and get_pin, run
// in code over the room's pins and reports. Claude picks the tools and words the answer; every count comes from here.
// Results echo the filter they applied (place names, the hour in 24- and 12-hour form, the event's date), so the
// number check can find every number an answer may honestly use.
import type Anthropic from '@anthropic-ai/sdk'
import { KINDS, type Kind, type Pin, type Report } from '../../shared/types.js'
import { PLACE_BY_ID } from '../content.js'
import { haversineM } from '../merge.js'
import { hh, hoursFromDayStart, istDateLabel, istHour, istStamp, istTime, twelveHour } from '../memory/time.js'
import { byPriority, pinReports, pinUrgency, type RoomData } from './data.js'

const STATUSES = ['active', 'open', 'assigned', 'closed', 'all'] as const
type StatusFilter = (typeof STATUSES)[number]
const DEFAULT_RADIUS_M = 500
const MAX_RADIUS_M = 20_000
const LIST_MAX = 12
const PIN_REPORTS_MAX = 20

// Strict tools fill properties in schema order, and an optional property the model would write after a later one is
// lost (seen on the preview: after_hour_ist dropped once event_id was written). So every filter is required and
// nullable: the model writes all of them, in order, with null for the ones it does not need.
const nullable = (schema: Record<string, unknown>, description: string) => ({ anyOf: [schema, { type: 'null' }], description })

export const TOOLS: Anthropic.Beta.BetaTool[] = [
  {
    name: 'list_pins',
    description:
      'List the map pins in this room (each pin is one problem; reports of the same problem merge into it, and count says how many). Sorted by urgency (high first), then count, then the latest report. Returns at most 12 pins plus totals. Use it for questions about what is open, urgent or happening somewhere.',
    strict: true,
    input_schema: {
      type: 'object',
      properties: {
        kind: nullable({ type: 'string', enum: KINDS }, 'Only pins of this kind; null for every kind.'),
        status: nullable({ type: 'string', enum: [...STATUSES] }, 'active = open or assigned (null means active too); closed; or all.'),
        near_place_id: nullable({ type: 'string' }, 'A place id from the list in the instructions: only pins within radius_m of it; null for the whole room.'),
        radius_m: nullable({ type: 'integer' }, `Metres around near_place_id; null for ${DEFAULT_RADIUS_M}.`),
        since_hours: nullable({ type: 'number' }, 'Only pins with a report in the last N hours; null for any time.'),
      },
      required: ['kind', 'status', 'near_place_id', 'radius_m', 'since_hours'],
      additionalProperties: false,
    },
  },
  {
    name: 'count_reports',
    description:
      'Count citizen reports in this room (every report counts, including ones merged into the same pin). Returns the count with a breakdown by kind and by place, and the first and last report time (IST). Use it for any "how many" question.',
    strict: true,
    input_schema: {
      type: 'object',
      properties: {
        kind: nullable({ type: 'string', enum: KINDS }, 'Only reports of this kind; null for every kind.'),
        place_id: nullable({ type: 'string' }, 'Only reports placed at exactly this place id (a sub-place such as bcc-food-court is its own place); null for any place.'),
        near_place_id: nullable({ type: 'string' }, 'Only reports within radius_m of this place id (includes its sub-places); null for the whole room.'),
        radius_m: nullable({ type: 'integer' }, `Metres around near_place_id; null for ${DEFAULT_RADIUS_M}.`),
        after_hour_ist: nullable({ type: 'integer' }, 'Only reports at or after this hour of the day in Indore time, 0 to 23 (22 = from 10 pm); null for any hour. With event_id, hours after midnight count as late evening.'),
        event_id: nullable({ type: 'string' }, 'Only reports from this event (ids in the instructions); null for all reports.'),
      },
      required: ['kind', 'place_id', 'near_place_id', 'radius_m', 'after_hour_ist', 'event_id'],
      additionalProperties: false,
    },
  },
  {
    name: 'get_pin',
    description: "One pin in full: its place, status, team, and its reports in time order with each citizen's own words, language and channel.",
    strict: true,
    input_schema: {
      type: 'object',
      properties: { id: { type: 'string', description: 'The pin id, p_ followed by 8 letters or digits.' } },
      required: ['id'],
      additionalProperties: false,
    },
  },
]

export interface ToolRun {
  result: Record<string, unknown>
  summary: string
  is_error?: boolean
}

const placeName = (id?: string) => (id ? (PLACE_BY_ID.get(id)?.name_en ?? id) : undefined)
const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined)
const str = (v: unknown): string | undefined => (typeof v === 'string' && v.trim() ? v.trim() : undefined)

function near(input: Record<string, unknown>): { place_id: string; name: string; lat: number; lon: number; radius_m: number } | { error: string } | null {
  const id = str(input.near_place_id)
  if (!id) return null
  const p = PLACE_BY_ID.get(id)
  if (!p) return { error: `unknown place id "${id}"; use an id from the list in the instructions` }
  const radius = Math.min(MAX_RADIUS_M, Math.max(50, Math.round(num(input.radius_m) ?? DEFAULT_RADIUS_M)))
  return { place_id: id, name: p.name_en, lat: p.lat, lon: p.lon, radius_m: radius }
}

function pinLine(p: Pin, d: RoomData, center?: { lat: number; lon: number }) {
  const out: Record<string, unknown> = {
    id: p.id,
    kind: p.kind,
    place: p.place_name,
    status: p.status,
    reports: p.count,
    urgency: pinUrgency(p, d.reportById),
    summary: p.summary,
    last_report: istStamp(p.last_at),
    simulated: p.simulated,
  }
  if (p.assigned_to) out.team = p.assigned_to
  if (center) out.distance_m = Math.round(haversineM(center.lat, center.lon, p.lat, p.lon))
  return out
}

function listPins(input: Record<string, unknown>, d: RoomData, now: number): ToolRun {
  const status = (STATUSES as readonly string[]).includes(String(input.status)) ? (input.status as StatusFilter) : 'active'
  const kind = KINDS.includes(input.kind as Kind) ? (input.kind as Kind) : undefined
  const n = near(input)
  if (n && 'error' in n) return { result: { error: n.error }, summary: n.error, is_error: true }
  const since = num(input.since_hours)
  const filter: Record<string, unknown> = { status: status === 'active' ? 'active (open or assigned)' : status }
  if (kind) filter.kind = kind
  if (n) filter.near = `${n.name} (${n.place_id}), within ${n.radius_m} m`
  if (since !== undefined) filter.since_hours = since

  const hits = d.pins
    .filter((p) => {
      if (status === 'active' && p.status === 'closed') return false
      if (status !== 'active' && status !== 'all' && p.status !== status) return false
      if (kind && p.kind !== kind) return false
      if (n && haversineM(n.lat, n.lon, p.lat, p.lon) > n.radius_m) return false
      if (since !== undefined && now - Date.parse(p.last_at) > since * 3_600_000) return false
      return true
    })
    .map((pin) => ({ pin, urgency: pinUrgency(pin, d.reportById) }))
    .sort(byPriority)
  const by_urgency: Record<string, number> = {}
  const by_status: Record<string, number> = {}
  for (const h of hits) {
    by_urgency[h.urgency] = (by_urgency[h.urgency] ?? 0) + 1
    by_status[h.pin.status] = (by_status[h.pin.status] ?? 0) + 1
  }
  const shown = hits.slice(0, LIST_MAX).map((h) => pinLine(h.pin, d, n ?? undefined))
  const result = { filter, total_pins: hits.length, by_urgency, by_status, shown: shown.length, pins: shown }
  const top = hits
    .slice(0, 2)
    .map((h) => `${h.pin.place_name} ${h.pin.kind} (${h.pin.count})`)
    .join(', ')
  return { result, summary: `${hits.length} pin${hits.length === 1 ? '' : 's'}${top ? `: ${top}${hits.length > 2 ? ', …' : ''}` : ''}` }
}

function countReports(input: Record<string, unknown>, d: RoomData): ToolRun {
  const kind = KINDS.includes(input.kind as Kind) ? (input.kind as Kind) : undefined
  const placeId = str(input.place_id)
  if (placeId && !PLACE_BY_ID.has(placeId)) {
    const error = `unknown place id "${placeId}"; use an id from the list in the instructions`
    return { result: { error }, summary: error, is_error: true }
  }
  const n = near(input)
  if (n && 'error' in n) return { result: { error: n.error }, summary: n.error, is_error: true }
  const eventId = str(input.event_id)
  const event = eventId ? d.events.find((e) => e.id === eventId) : undefined
  if (eventId && !event) {
    const error = `unknown event id "${eventId}"; the room's events are ${d.events.map((e) => e.id).join(', ') || 'none'}`
    return { result: { error }, summary: error, is_error: true }
  }
  const after = num(input.after_hour_ist)
  const afterHour = after === undefined ? undefined : Math.min(23, Math.max(0, Math.round(after)))

  const filter: Record<string, unknown> = {}
  if (kind) filter.kind = kind
  if (placeId) filter.place = `${placeName(placeId)} (${placeId})`
  if (n) filter.near = `${n.name} (${n.place_id}), within ${n.radius_m} m`
  if (event) filter.event = { id: event.id, name: event.name, date: istDateLabel(event.starts_at), from: istTime(event.starts_at), to: istTime(event.ends_at) }
  if (afterHour !== undefined) filter.after = `${hh(afterHour)} IST (${twelveHour(afterHour)})`

  const hits = d.reports.filter((r: Report) => {
    if (kind && r.kind !== kind) return false
    if (placeId && r.place_id !== placeId) return false
    if (n && haversineM(n.lat, n.lon, r.lat, r.lon) > n.radius_m) return false
    if (eventId && r.event_id !== eventId) return false
    if (afterHour !== undefined) {
      // Inside an event, 00:30 after an evening event is later than 22:00, not earlier.
      const h = event ? hoursFromDayStart(r.at, event.starts_at) : istHour(r.at)
      if (h < afterHour) return false
    }
    return true
  })
  const by_kind: Record<string, number> = {}
  const places: Record<string, number> = {}
  let simulated = 0
  for (const r of hits) {
    by_kind[r.kind] = (by_kind[r.kind] ?? 0) + 1
    const pn = placeName(r.place_id) ?? d.pinById.get(r.pin_id)?.place_name ?? 'shared location'
    places[pn] = (places[pn] ?? 0) + 1
    if (r.simulated) simulated++
  }
  const by_place = Object.fromEntries(Object.entries(places).sort((a, b) => b[1] - a[1]).slice(0, 8))
  const sorted = hits.map((r) => r.at).sort()
  const result: Record<string, unknown> = { filter, count: hits.length, by_kind, by_place, simulated_reports: simulated }
  if (sorted.length) {
    result.first_report = istStamp(sorted[0])
    result.last_report = istStamp(sorted[sorted.length - 1])
  }
  return { result, summary: `${hits.length} report${hits.length === 1 ? '' : 's'}` }
}

function getPin(input: Record<string, unknown>, d: RoomData): ToolRun {
  const id = str(input.id) ?? ''
  const p = d.pinById.get(id)
  if (!p) {
    const error = `no pin "${id}" in this room`
    return { result: { error }, summary: error, is_error: true }
  }
  const reports = pinReports(p, d.reportById)
  const result = {
    ...pinLine(p, d),
    first_report: istStamp(p.first_at),
    ...(p.assigned_at ? { assigned: istStamp(p.assigned_at) } : {}),
    ...(p.closed_at ? { closed: istStamp(p.closed_at), close_note: p.close_note ?? null } : {}),
    reports_shown: Math.min(reports.length, PIN_REPORTS_MAX),
    report_list: reports.slice(0, PIN_REPORTS_MAX).map((r) => ({
      at: istStamp(r.at),
      lang: r.lang,
      channel: r.channel,
      urgency: r.urgency,
      text: r.text,
      has_photo: r.has_photo,
    })),
  }
  return { result, summary: `${p.place_name} ${p.kind}: ${p.count} report${p.count === 1 ? '' : 's'}, ${p.status}` }
}

export function runTool(name: string, input: unknown, d: RoomData, now = Date.now()): ToolRun {
  const i = input && typeof input === 'object' ? (input as Record<string, unknown>) : {}
  if (name === 'list_pins') return listPins(i, d, now)
  if (name === 'count_reports') return countReports(i, d)
  if (name === 'get_pin') return getPin(i, d)
  return { result: { error: `no tool ${name}` }, summary: `no tool ${name}`, is_error: true }
}
