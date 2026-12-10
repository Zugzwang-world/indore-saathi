// B16, the thinking partner's scratch read (10 Dec 2026): what the files hold for presses 4 to 7 of chapter 6.
//
// The site's own forecast code (web/server/model/, code only: no AI, no network), run offline for the evening of Monday
// 14 Dec 2026 with the summit on the city's calendar and the bins report alone in the room: the same room
// scripts/loop/room.mjs builds for each report's own figures. Read only: it imports the server's modules through
// scripts/loop/hook.mjs and changes nothing. FIGS folds what it needs into scripts/loop/room.mjs; this file is the
// starting point, not the contract.
//
//   node --experimental-strip-types --no-warnings docs/briefs/B16/list_read.mjs
//
// It prints: our cell before and after the report; a parity check against computeForecast's own update (the rank must
// be the same, or the list below is not the chief's list); the list around 69th and around 45th; each public
// department's most urgent evening cell with its two answers; and the chief's decisions for this room.
// The chief's score (web/server/model/forecast.ts): expected reports x the department's severity x (1 + open issues here / 5).
import { register } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = process.argv[2] ?? join(here, '..', '..', '..')
register('./hook.mjs', pathToFileURL(join(root, 'scripts/loop') + '/'))
const F = await import(join(root, 'web/server/model/forecast.ts'))
const L = await import(join(root, 'web/server/model/live.ts'))
const { ROWS, STATE, rowKey, modelOf } = await import(join(root, 'web/server/model/files.ts'))
const { predict } = await import(join(root, 'web/server/model/gbm.ts'))
const { PLACE_BY_ID } = await import(join(root, 'web/server/content.ts'))

const DATE = '2026-12-14'
const ist = (hhmm) => new Date(`${DATE}T${hhmm}:00+05:30`).toISOString()
const NOW = new Date(ist('22:30'))
const SUMMIT = { id: 'e_next', room: 'loop', title: 'TiE Global Summit 2026 Demo Day (simulated data)', place_id: 'bcc', starts_at: ist('10:00') }
const BINS = { id: 'garbage', place_id: 'bcc-food-court', kind: 'garbage', signals: [], at: '19:10', text: 'The bins at the BCC food court are overflowing.' }
const OURS = 'sanitation|bcc-food-court|18-21'
const NIGHT = ['18-21', '21-24']

const p = PLACE_BY_ID.get(BINS.place_id)
const at = ist(BINS.at)
const pin = { id: 'p1', room: 'loop', kind: BINS.kind, lat: p.lat, lon: p.lon, place_id: BINS.place_id, place_name: p.name_en, area: p.area, status: 'open', first_at: at, last_at: at, report_count: 1, signals: BINS.signals, simulated: false, people: 1, summary: BINS.text }
const report = { id: 'r1', room: 'loop', pin_id: pin.id, channel: 'web', user: 'u-sample', at, lang: 'en', text: BINS.text, kind: BINS.kind, place_words: [], place_source: 'hint', place_id: BINS.place_id, lat: p.lat, lon: p.lon, urgency: 'normal', has_photo: false, simulated: false, signals: BINS.signals, trace: [], timings: {} }
const room = (withReport) => ({ reports: withReport ? [report] : [], pins: withReport ? [pin] : [], events: [SUMMIT], tasks: [] })

const openAt = STATE.demand_features.indexOf('backlog')
/** Every public row (Emergency is ranked for officials only), scored and ranked as forecast.ts does. */
function listOf(withReport) {
  const applied = L.applyRoom(L.baseRows(L.calendarOf(DATE, [SUMMIT])), L.liveReports(room(withReport), DATE))
  const cells = []
  for (const r of ROWS) {
    if (r.agent === 'emergency') continue
    const key = rowKey(r.agent, r.place_id, r.slot)
    const x = applied.rows.demand.get(key)
    const expected = predict(modelOf(`demand:${r.agent}`), x)
    const open = x[openAt] ?? 0
    const severity = STATE.severity[r.agent] ?? 2
    const tm = modelOf(`ttf:${r.agent}`)
    const tx = applied.rows.ttf.get(`${r.agent}|${r.place_id}`)
    cells.push({ key, agent: r.agent, place: PLACE_BY_ID.get(r.place_id)?.name_en ?? r.place_id, slot: r.slot, expected, open, severity, priority: expected * severity * (1 + open / 5), fix_h: tm && tx ? predict(tm, tx) : null })
  }
  cells.sort((a, b) => b.priority - a.priority || a.key.localeCompare(b.key))
  cells.forEach((c, i) => (c.rank = i + 1))
  return cells
}
const line = (c) => `#${String(c.rank).padStart(4)}  ${c.agent.padEnd(13)} ${c.place.padEnd(28)} ${c.slot}  expected ${c.expected.toFixed(3)} x severity ${c.severity} x ${(1 + c.open / 5).toFixed(1)} (open ${c.open}) = priority ${c.priority.toFixed(3)}   fix ${c.fix_h === null ? '-' : c.fix_h.toFixed(2)} h`

const before = listOf(false)
const after = listOf(true)
const b = before.find((c) => c.key === OURS)
const a = after.find((c) => c.key === OURS)
console.log(`the chief's list: ${after.length} rows`)
console.log(`\nour cell, before the report:\n${line(b)}\nour cell, after it:\n${line(a)}`)

const f = F.computeForecast('loop', room(true), NOW)
const u = f.update
console.log(`\ncomputeForecast's own update: rank ${u.rank.before} to ${u.rank.after}, expected ${u.demand.before} to ${u.demand.after}, hours to fix ${u.ttf_h.before} to ${u.ttf_h.after}`)
if (u.rank.before !== b.rank || u.rank.after !== a.rank) { console.error('PARITY FAIL: this list is not the chief\'s list'); process.exit(1) }
console.log('parity: pass (this list ranks our cell exactly as computeForecast does)')

console.log('\nthe list around our cell, before the report:'); before.slice(b.rank - 4, b.rank + 2).forEach((c) => console.log(line(c)))
console.log('\nthe list around our cell, after it:'); after.slice(a.rank - 4, a.rank + 2).forEach((c) => console.log(line(c)))
console.log('\nthe top of the list, after it:'); after.slice(0, 8).forEach((c) => console.log(line(c)))

console.log('\neach public department\'s most urgent evening cell (18:00 to 24:00), after the report:')
for (const agent of [...new Set(ROWS.map((r) => r.agent))].filter((x) => x !== 'emergency')) console.log(line(after.find((c) => c.agent === agent && NIGHT.includes(c.slot))))

console.log('\nthe chief\'s decisions for this room (computeForecast.decisions):')
for (const d of f.decisions) console.log(`  ${d.agent.padEnd(11)} ${d.what_en}, from ${d.from_time}: ${d.crew_size} ${d.unit_en}${d.includes_your_issue ? '  (the citizen\'s report is counted in)' : ''}`)
console.log(`\nseverity: ${JSON.stringify(STATE.severity)}`)
