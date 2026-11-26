// Fixture for GET /api/memory and POST /api/memory/accept, in the contract's shapes, built from the real seed
// (web/content/seed/last-event.json, about 70 reports) and our places list. Loaded only when the route is missing or
// the page has ?mock=1. The counts here are counted from the seed the same way the server's rules.ts does (hours in
// Asia/Kolkata), so the sample plan matches the hand count: 23 garbage -> 4 sweepers from 22:00, 6 safety -> lights and
// 1 patrol, 10 crowd -> 2 volunteers.
import seedRaw from '../../../content/seed/last-event.json'
import type { CityEvent, Kind, MemoryResponse, Plan, PlanCount, PlanItem } from '../../../shared/types'
import { placeById } from '../../lib/content'

interface SeedReport { id: string; at: string; lang: string; text: string; kind: Kind; place_id: string; urgency: string; event_id?: string }
const seed = seedRaw as unknown as { events: CityEvent[]; reports: SeedReport[] }

const WINDOW_H: Partial<Record<Kind, number>> = { garbage: 12, safety: 12, water: 48, road: 168, crowd: 3 }

/** Hour of the day in Indore (UTC+5:30), so 16:30 UTC counts as 22. */
const istHour = (iso: string) => {
  const d = new Date(Date.parse(iso) + 330 * 60_000)
  return d.getUTCHours()
}
const hh = (h: number) => `${String(h).padStart(2, '0')}:00`
const istHM = (iso: string) => new Date(Date.parse(iso) + 330 * 60_000).toISOString().slice(11, 16)

function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return (h >>> 0) / 4294967295
}

/** A report's spot: its place plus a small fixed jitter inside radius/3, seeded by the report id (contract, Places). */
function spotOf(r: SeedReport): { lat: number; lon: number } {
  const p = placeById(r.place_id)
  const base = p ?? { lat: 22.7628, lon: 75.8822, radius_m: 60 }
  const rad = (base.radius_m ?? 60) / 3
  const a = hash(r.id) * Math.PI * 2, d = hash(`${r.id}~`) * rad
  return { lat: base.lat + (d * Math.sin(a)) / 111_320, lon: base.lon + (d * Math.cos(a)) / (111_320 * Math.cos((base.lat * Math.PI) / 180)) }
}

function buildReplay(room: string): MemoryResponse['replay'] {
  const past = seed.events.find((e) => e.status === 'past')!
  const reports = seed.reports.filter((r) => r.event_id === past.id).sort((a, b) => Date.parse(a.at) - Date.parse(b.at))
  const pins: { id: string; kind: Kind; place_id: string; last: number; count: number; lat: number; lon: number }[] = []
  const out: MemoryResponse['replay'] = []
  for (const r of reports) {
    const t = Date.parse(r.at)
    const win = WINDOW_H[r.kind]
    const merges = win !== undefined || r.kind === 'place'
    let pin = merges
      ? pins.find((p) => p.kind === r.kind && p.place_id === r.place_id && (win === undefined || t - p.last <= win * 3600_000))
      : undefined
    if (!pin) {
      const s = spotOf(r)
      pin = { id: `p_${room.slice(0, 2)}${r.id.slice(-5)}`, kind: r.kind, place_id: r.place_id, last: t, count: 0, ...s }
      pins.push(pin)
    }
    pin.count++
    pin.last = t
    out.push({ at: r.at, report_id: r.id, pin_id: pin.id, kind: r.kind, lat: pin.lat, lon: pin.lon, count_after: pin.count })
  }
  return out
}

function buildPlan(room: string, past: CityEvent, next: CityEvent): Plan {
  const rs = seed.reports.filter((r) => r.event_id === past.id)
  const name = (id: string) => placeById(id)?.name_en ?? id

  // garbage at the food court: the busiest 2-hour window's start hour, and the reports in it.
  const g = rs.filter((r) => r.kind === 'garbage' && r.place_id === 'bcc-food-court')
  let best = { start: 0, n: 0 }
  for (let h = 0; h < 24; h++) {
    const n = g.filter((r) => istHour(r.at) === h || istHour(r.at) === (h + 1) % 24).length
    if (n > best.n) best = { start: h, n }
  }
  // safety on the parking road: the count, and the first report's hour.
  const s = rs.filter((r) => r.kind === 'safety' && r.place_id === 'bcc-parking-road').sort((a, b) => Date.parse(a.at) - Date.parse(b.at))
  const sFirst = s.length ? istHour(s[0].at) : 0
  // crowd at Gate 2: the count, and the peak hour.
  const c = rs.filter((r) => r.kind === 'crowd' && r.place_id === 'bcc-gate-2')
  const byHour = new Map<number, number>()
  for (const r of c) byHour.set(istHour(r.at), (byHour.get(istHour(r.at)) ?? 0) + 1)
  const cPeak = [...byHour.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 18

  const counts: PlanCount[] = [
    { label: `garbage reports at ${name('bcc-food-court')} from ${hh(best.start)} to ${hh((best.start + 2) % 24)}`, kind: 'garbage', place_id: 'bcc-food-court', after_hour: best.start, count: best.n },
    { label: `safety reports on ${name('bcc-parking-road')}, the first at ${istHM(s[0]?.at ?? past.starts_at)}`, kind: 'safety', place_id: 'bcc-parking-road', count: s.length },
    { label: `crowd reports at ${name('bcc-gate-2')}, most of them at ${hh(cPeak)}`, kind: 'crowd', place_id: 'bcc-gate-2', after_hour: cPeak, count: c.length },
  ]
  const rule = {
    garbage: '1 sweeper per 6 reports, rounded up, from the start hour of the busiest 2-hour window',
    safety: "3 or more reports: lights checked before the start, plus 1 patrol from the first report's hour",
    crowd: '1 volunteer per 5 reports, rounded up, from the peak hour',
  }
  const nG = Math.ceil(best.n / 6), nC = Math.ceil(c.length / 5)
  const items: PlanItem[] = [
    {
      what: `extra sweepers at ${name('bcc-food-court')}`, number: nG, unit: 'sweepers', from: hh(best.start),
      basis: `${best.n} ${counts[0].label}. Rule: ${rule.garbage}.`, rule: rule.garbage,
      kind: 'garbage', place_id: 'bcc-food-court', count: best.n, text: `${nG} extra sweepers at ${name('bcc-food-court')} from ${hh(best.start)}`,
    },
    {
      what: `patrol on ${name('bcc-parking-road')}, with its lights checked before the event`, number: 1, unit: 'patrol', from: hh(sFirst),
      basis: `${s.length} ${counts[1].label}. Rule: ${rule.safety}.`, rule: rule.safety,
      kind: 'safety', place_id: 'bcc-parking-road', count: s.length, text: `Lights checked on ${name('bcc-parking-road')} before the event; 1 patrol from ${hh(sFirst)}`,
    },
    {
      what: `volunteers at ${name('bcc-gate-2')}`, number: nC, unit: 'volunteers', from: hh(cPeak),
      basis: `${c.length} ${counts[2].label}. Rule: ${rule.crowd}.`, rule: rule.crowd,
      kind: 'crowd', place_id: 'bcc-gate-2', count: c.length, text: `${nC} volunteers at ${name('bcc-gate-2')} from ${hh(cPeak)}`,
    },
  ]
  const [i0, i1, i2] = items
  const wording =
    `For ${next.name.replace(/ \(simulated data\)$/, '')} on 14 Dec, put ${i0.number} extra sweepers at the food court from ${i0.from}: ` +
    `${best.n} garbage reports came in those 2 hours last time. Check the lights on the parking road before the doors open and keep ` +
    `${i1.number} patrol there from ${i1.from}, after ${s.length} people said it felt unsafe. Station ${i2.number} volunteers at Gate 2 from ${i2.from}, ` +
    `where ${c.length} people reported a crush at the entry.`
  const wording_hi =
    `14 Dec के लिए: फ़ूड कोर्ट पर ${i0.from} से ${i0.number} अतिरिक्त सफ़ाईकर्मी। पार्किंग रोड की लाइटें पहले जाँचें और ${i1.from} से ${i1.number} गश्त। ` +
    `गेट 2 पर ${i2.from} से ${i2.number} स्वयंसेवक।`
  return {
    id: `pl_${room.replace(/[^a-z0-9]/g, '').slice(0, 8)}`, room, past_event_id: past.id, next_event_id: next.id,
    counts, items, wording, wording_hi, computed_at: new Date(Date.now() - 4 * 60_000).toISOString(),
    accepted_at: accepted(room), wording_source: 'ai',
    trace: [{ step: 'plan', model: 'claude-sonnet-5-5', effort: 'high', ms: 5210, ok: true, detail: { numbers_checked: true, retries: 0 } }],
  }
}

// ---- Accept state, per room, kept for this browser tab ----
const KEY = 'saathi.fixture.plan'
function acceptedAll(): Record<string, string> {
  try { return JSON.parse(sessionStorage.getItem(KEY) ?? '{}') as Record<string, string> } catch { return {} }
}
function accepted(room: string): string | undefined { return acceptedAll()[room] }

export function fixtureMemory(room: string): MemoryResponse {
  const past = seed.events.find((e) => e.status === 'past')!
  const next = seed.events.find((e) => e.status === 'next')!
  return { room, past, next, replay: buildReplay(room), plan: buildPlan(room, past, next) }
}

export function fixtureAccept(room: string, _planId: string): Plan {
  const all = acceptedAll()
  all[room] = all[room] ?? new Date().toISOString()
  try { sessionStorage.setItem(KEY, JSON.stringify(all)) } catch { /* private mode */ }
  return fixtureMemory(room).plan
}
