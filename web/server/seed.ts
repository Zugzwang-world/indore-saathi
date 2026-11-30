// Seeds into a room (contract/README.md, Seeds and reset): clear the room, shift the dates of the city background
// (city.json) by (today in Asia/Kolkata minus seed_today) whole days so it stays recent, keep the past and next events
// (last-event.json) on their real dates (22 Oct 2026 and 14 Dec 2026; B2 item 0), build pins from the seed reports with
// the same merge code as live turns (no AI calls), and mark every row simulated with channel 'seed'.
import type { CityEvent, Pin, Report, ResetResponse } from '../shared/types.js'
import { PLACE_BY_ID, SEEDS, type SeedReport } from './content.js'
import { addReporter, findMerge, joinPin, reporterKey } from './merge.js'
import { jitter } from './places.js'
import { deleteRoom, upsertMany } from './sharedState.js'
import { plainSummary } from './text.js'
import { istDate, stableId } from './util.js'

const DAY_MS = 86_400_000

function dayDiff(today: string, seedToday: string): number {
  return Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${seedToday}T00:00:00Z`)) / DAY_MS)
}
const shift = (iso: string, days: number) => new Date(Date.parse(iso) + days * DAY_MS).toISOString()
/** Seed files whose dates follow the calendar (B2 item 0): the city background only. */
const SHIFTED_SEEDS = new Set(['city'])

export interface SeedResult extends ResetResponse {
  skipped: number
}

/** Build the seeded rows for a room without writing them. */
export function buildSeed(room: string, now = new Date()): { rows: { room: string; key: string; value: unknown }[]; result: SeedResult } {
  const today = istDate(now)
  const events: CityEvent[] = []
  const reports: (SeedReport & { at: string })[] = []
  let skipped = 0
  for (const { name, file } of SEEDS) {
    // Only the background moves with the calendar. The events keep their real dates: on Demo Day a reset must still
    // show "TiE Global Summit 2026 Demo Day" on 14 Dec, and the past event on 22 Oct.
    if (!SHIFTED_SEEDS.has(name)) {
      for (const e of file.events ?? []) events.push({ ...e, simulated: true })
      for (const r of file.reports ?? []) reports.push({ ...r })
      continue
    }
    let days = dayDiff(today, file.seed_today)
    // A reset early in the Indore morning could put the file's latest reports in the future: then the whole file
    // moves back one more day, so its merge clusters stay together.
    const latest = Math.max(...(file.reports ?? []).map((r) => Date.parse(r.at)))
    while (Number.isFinite(latest) && latest + days * DAY_MS > now.getTime()) days -= 1
    for (const e of file.events ?? []) {
      events.push({ ...e, starts_at: shift(e.starts_at, days), ends_at: shift(e.ends_at, days), simulated: true })
    }
    for (const r of file.reports ?? []) reports.push({ ...r, at: shift(r.at, days) })
  }
  reports.sort((a, b) => a.at.localeCompare(b.at))

  const pins: Pin[] = []
  const out: Report[] = []
  for (const s of reports) {
    const place = s.place_id ? PLACE_BY_ID.get(s.place_id) : undefined
    let lat = s.lat
    let lon = s.lon
    if (place && (lat === undefined || lon === undefined)) ({ lat, lon } = jitter(place, s.id))
    if (lat === undefined || lon === undefined) {
      skipped++
      continue
    }
    const report: Report = {
      id: s.id,
      room,
      pin_id: '',
      channel: 'seed',
      user: 'seed',
      at: s.at,
      lang: s.lang,
      text: s.text,
      kind: s.kind,
      place_words: s.place_words ?? (place ? [place.name_en] : []),
      place_source: place ? 'list' : 'pin',
      lat,
      lon,
      urgency: s.urgency ?? 'normal',
      has_photo: false,
      simulated: true,
      trace: [],
      timings: {},
    }
    if (place) report.place_id = place.id
    if (s.event_id) report.event_id = s.event_id

    const m = findMerge(pins, { kind: s.kind, lat, lon, at: s.at, place_id: place?.id })
    let pin: Pin
    if (m) {
      // B8: each seeded report is its own simulated reporter, so a seeded pin of 2 or more is verified by reporters.
      pin = addReporter(joinPin(m.pin, report), reporterKey('seed', s.id), s.at, s.id)
      pins[pins.indexOf(m.pin)] = pin
    } else {
      pin = {
        id: stableId('p', `${room}:${s.id}`),
        room,
        kind: s.kind,
        lat,
        lon,
        place_name: place?.name_en ?? 'Shared location',
        summary: s.summary ?? (s.lang === 'en' ? s.text : plainSummary(s.kind, place?.name_en ?? '')),
        count: 1,
        first_at: s.at,
        last_at: s.at,
        status: 'open',
        simulated: true,
        report_ids: [s.id],
        has_close_photo: false,
      }
      pin = addReporter(pin, reporterKey('seed', s.id), s.at, s.id)
      if (place) {
        pin.place_id = place.id
        pin.area = place.area
      }
      const hi = s.summary_hi ?? (s.lang === 'hi' ? s.text : undefined)
      if (hi) pin.summary_hi = hi
      if (s.event_id) pin.event_id = s.event_id
      pins.push(pin)
    }
    report.pin_id = pin.id
    out.push(report)
  }

  // Pins merge as if open while the seed builds; then each pin takes the status of its latest report (the seed's
  // final state: the past event's pins were closed after the event).
  const finalStatus = new Map<string, SeedReport>()
  for (const s of reports) {
    const r = out.find((x) => x.id === s.id)
    if (r) finalStatus.set(r.pin_id, s)
  }
  for (const pin of pins) {
    const last = finalStatus.get(pin.id)
    if (!last?.status || last.status === 'open') continue
    pin.status = last.status
    const after = new Date(Math.min(Date.parse(pin.last_at) + 2 * 3_600_000, now.getTime())).toISOString()
    if (last.status === 'assigned') {
      pin.assigned_to = 'Ward team (simulated)'
      pin.assigned_at = after
    }
    if (last.status === 'closed') {
      pin.closed_at = after
      pin.close_note = 'Cleared (simulated)'
    }
  }

  const rows = [
    ...pins.map((p) => ({ room, key: `pin:${p.id}`, value: p })),
    ...out.map((r) => ({ room, key: `report:${r.id}`, value: r })),
    ...events.map((e) => ({ room, key: `event:${e.id}`, value: e })),
  ]
  return { rows, result: { room, pins: pins.length, reports: out.length, events: events.length, skipped } }
}

/** Clear the room and write its seeds. `empty` clears only (benchmark rooms that must start bare). */
export async function resetRoom(room: string, empty = false): Promise<SeedResult> {
  const { rows, result } = empty ? { rows: [], result: { room, pins: 0, reports: 0, events: 0, skipped: 0 } } : buildSeed(room)
  await deleteRoom(room)
  for (let i = 0; i < rows.length; i += 500) await upsertMany(rows.slice(i, i + 500))
  return result
}
