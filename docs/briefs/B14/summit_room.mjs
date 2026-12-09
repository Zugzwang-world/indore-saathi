// B14, a reference for FIGS (the thinking partner's scratch read, 9 Dec 2026). Not product code: fold it into
// scripts/loop/room.mjs and leave this file where it is.
//
// The site's own forecast (web/server/model/forecast.ts, computeForecast: code only, no AI, no network), run offline for
// the evening of Monday 14 Dec 2026 with the summit on the city's calendar and three sample reports at BCC.
//
//   node --experimental-strip-types --no-warnings docs/briefs/B14/summit_room.mjs            prints the read
//   node --experimental-strip-types --no-warnings docs/briefs/B14/summit_room.mjs --json F   also writes it to F
//
// Read only: it imports the server's modules and changes nothing. Node 22.6 or later (24 strips types by default).
import { writeFileSync } from 'node:fs'
import { register } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
register('./hook.mjs', pathToFileURL(here + '/'))
const root = join(here, '..', '..', '..')
const F = await import(join(root, 'web/server/model/forecast.ts'))
const { PLACE_BY_ID } = await import(join(root, 'web/server/content.ts'))
const { buildParams } = await import(join(root, 'web/server/report/params.ts'))

const ist = (hhmm) => new Date(`2026-12-14T${hhmm}:00+05:30`).toISOString()
const NOW = new Date(ist('22:30'))
// The seed's own event (web/content/seed/last-event.json, e_next), as a room would hold it.
const SUMMIT = { id: 'e_next', room: 'loop', title: 'TiE Global Summit 2026 Demo Day (simulated data)', place_id: 'bcc', starts_at: ist('10:00') }
// The three sample reports (appendix C of the brief). kind and signals are what the understand step would give them.
const SAMPLES = [
  { id: 'garbage', place_id: 'bcc-food-court', kind: 'garbage', signals: [], at: '19:10', text: 'The bins at the BCC food court are overflowing.' },
  { id: 'traffic', place_id: 'bcc-gate-2', kind: 'road', signals: ['congestion'], at: '21:40', text: 'Cars are stuck at BCC Gate 2. Nothing is moving.' },
  { id: 'dark', place_id: 'bcc-parking-road', kind: 'safety', signals: ['dark_spot', 'women_safety'], at: '22:05', text: 'Street lights are off on the BCC parking road. It feels unsafe to walk.' },
]
const made = SAMPLES.map((s, i) => {
  const p = PLACE_BY_ID.get(s.place_id)
  const at = ist(s.at)
  const pin = { id: `p${i + 1}`, room: 'loop', kind: s.kind, lat: p.lat, lon: p.lon, place_id: s.place_id, place_name: p.name_en, area: p.area, status: 'open', first_at: at, last_at: at, report_count: 1, signals: s.signals, simulated: false, people: 1, summary: s.text }
  const report = { id: `r${i + 1}`, room: 'loop', pin_id: pin.id, channel: 'web', user: 'u-sample', at, lang: 'en', text: s.text, kind: s.kind, place_words: [], place_source: 'hint', place_id: s.place_id, lat: p.lat, lon: p.lon, urgency: 'normal', has_photo: false, simulated: false, signals: s.signals, trace: [], timings: {} }
  return { ...s, pin, report }
})
const room = (samples, events) => ({ reports: samples.map((m) => m.report), pins: samples.map((m) => m.pin), events, tasks: [] })
/** Tonight's likeliest places, each place once (loop/data.ts topPlaces). */
const top = (f, n = 5) => {
  const seen = new Set()
  const out = []
  for (const s of f.slots) {
    if (seen.has(s.place_id)) continue
    seen.add(s.place_id)
    out.push({ place_id: s.place_id, place: s.place_name, kind: s.kind, slot: s.hour_band, chance: s.p_any, expected: s.expected })
    if (out.length === n) break
  }
  return out
}

const out = { now: NOW.toISOString(), event: SUMMIT, reports: [], tonight: {} }
for (const m of made) {
  const params = buildParams(m.report, m.pin, [SUMMIT])
  const u = F.computeForecast('loop', room([m], [SUMMIT]), NOW).update
  out.reports.push({ id: m.id, text: m.text, at: m.at, place_id: m.place_id, place: m.pin.place_name, agents: params.categories, slot: params.slot,
    moved: u.features, chance: u.p_any, rank: u.rank })
  console.log(`\n${m.text}\n  ${m.at} at ${m.pin.place_name}; agents ${params.categories.join(' + ')}; slot ${params.slot}`)
  console.log(`  moved: ${u.features.map((x) => `${x.name} ${x.before} to ${x.after}`).join(', ')}`)
  console.log(`  chance ${u.p_any.before} to ${u.p_any.after}; place on the chief's list ${u.rank.before} to ${u.rank.after}`)
}
const plain = F.computeForecast('loop', room([], []), NOW)
const summit = F.computeForecast('loop', room([], [SUMMIT]), NOW)
const all = F.computeForecast('loop', room(made, [SUMMIT]), NOW)
out.tonight = { without_summit: top(plain), with_summit: top(summit), with_reports: top(all),
  decisions: all.decisions.map((d) => ({ agent: d.agent, place_id: d.place_id, place: d.place_name, what: d.what_en, from: d.from_time, crew: d.crew_size, unit: d.unit_en, yours: d.includes_your_issue })),
  parking_road: all.slots.filter((s) => s.place_id === 'bcc-parking-road').map((s) => ({ kind: s.kind, signals: s.signals, slot: s.hour_band, before: s.base_p_any, after: s.p_any })) }
const line = (xs) => xs.map((s) => `${s.place} (${s.kind}, ${s.slot}) ${s.chance}`).join(' | ')
console.log(`\ntonight, no summit on the calendar: ${line(out.tonight.without_summit)}`)
console.log(`tonight, the summit on the calendar: ${line(out.tonight.with_summit)}`)
console.log(`tonight, and the three reports:      ${line(out.tonight.with_reports)}`)
console.log(`the chief's decisions: ${out.tonight.decisions.map((d) => `${d.what} from ${d.from}${d.yours ? ' (a report)' : ''}`).join(' | ')}`)
console.log(`the parking road's own slots: ${out.tonight.parking_road.map((s) => `${(s.signals ?? []).join('+') || s.kind} ${s.slot} ${s.before} to ${s.after}`).join(' | ')}`)
const j = process.argv.indexOf('--json')
if (j > 0) writeFileSync(process.argv[j + 1], JSON.stringify(out, null, 1))
