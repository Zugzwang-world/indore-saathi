// B18's scratch read (the thinking partner, 13 Dec 2026). What the site's own model says for the rows the founder asked
// for on "Two answers for every place tonight" (R96) and "Crews go out before the complaints" (R97), in the one room
// chapter 6 uses for the tree, the list, the answers and the crews: the summit on the calendar and the bins report
// alone (B16's C64; B18's C102).
//
//   node --experimental-strip-types --no-warnings docs/briefs/B18/rows_read.mjs .
//
// It runs the repo's own code offline (forecast.ts, live.ts, gbm.ts through scripts/loop/hook.mjs): no network, no paid
// call, plain node 22. FIGS folds what it needs into scripts/loop/room.mjs and figs.py; this file is the brief's proof,
// not the pipeline. Every figure the brief quotes is printed here.
import { register } from 'node:module'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = resolve(process.argv[2] ?? '.')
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
const openAt = STATE.demand_features.indexOf('backlog')

/** Every public row (Emergency is officials only), scored as forecast.ts scores it. */
function listOf(samples, events) {
  const applied = L.applyRoom(L.baseRows(L.calendarOf(DATE, events)), L.liveReports(room(samples, events), DATE))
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
    cells.push({ key, agent: r.agent, place_id: r.place_id, place: PLACE_BY_ID.get(r.place_id)?.name_en ?? r.place_id, slot: r.slot, expected, open, severity, factor: 1 + open / 5, priority: expected * severity * (1 + open / 5), fix_h: tm && tx ? predict(tm, tx) : null })
  }
  cells.sort((a, b) => b.priority - a.priority || a.key.localeCompare(b.key))
  cells.forEach((c, i) => (c.rank = i + 1))
  return cells
}

// ---- how the screen would write a row: expected 3 decimals, severity whole, factor 1 decimal, priority 2 decimals ----
const half = (v, d) => {
  // round half up on the decimal string, as figs.py's dstr does (Decimal, ROUND_HALF_UP)
  const s = Math.abs(v).toFixed(12)
  const [i, f] = s.split('.')
  const big = BigInt(i + f)
  const scale = 10n ** BigInt(12 - d)
  let q = big / scale
  if ((big % scale) * 2n >= scale) q += 1n
  const t = q.toString().padStart(d + 1, '0')
  return (v < 0 ? '-' : '') + (d ? `${t.slice(0, -d)}.${t.slice(-d)}` : t)
}
const written = (c, de = 3, dp = 2) => {
  const e = half(c.expected, de), f = half(c.factor, 1), p = half(c.priority, dp)
  const shown = Number(e) * c.severity * Number(f)
  const multiplies = half(shown, dp) === p
  return { e, s: String(c.severity), f, p, multiplies, sum: `${e} × ${c.severity} × ${f} = ${p}${multiplies ? '' : `   (the shown parts give ${half(shown, dp + 2)}: DOES NOT MULTIPLY OUT)`}` }
}
const line = (c) => `#${String(c.rank).padStart(4)}  ${c.agent.padEnd(13)} ${c.place.padEnd(28)} ${c.slot}  ${written(c).sum.padEnd(34)} fix ${c.fix_h === null ? '-' : half(c.fix_h, 1)} h   raw ${c.expected.toFixed(6)} → ${c.priority.toFixed(6)}`

const EVENING = ['18-21', '21-24']
const BCC = ['bcc', 'bcc-food-court', 'bcc-gate-2', 'bcc-parking-road']
const before = listOf([], [SUMMIT])
const bins = listOf([made[0]], [SUMMIT])
const three = listOf(made, [SUMMIT])
const OURS = rowKey('sanitation', 'bcc-food-court', '18-21')
const ours = bins.find((c) => c.key === OURS), oursBefore = before.find((c) => c.key === OURS)

console.log('B18 rows read: the summit on the calendar, the bins report alone in the room (presses 4 to 7)\n')
console.log(`our cell: expected ${oursBefore.expected.toFixed(6)} → ${ours.expected.toFixed(6)}; priority ${oursBefore.priority.toFixed(6)} → ${ours.priority.toFixed(6)}; rank ${oursBefore.rank} → ${ours.rank} of ${bins.length}; fix ${half(oursBefore.fix_h, 1)} → ${half(ours.fix_h, 1)} h`)
console.log(`  written: before ${written(oursBefore).sum}; after ${written(ours).sum}`)

console.log('\n--- each public department\'s most urgent evening cell (the rows the screen has today, with ours) ---')
const tops = []
for (const agent of [...new Set(ROWS.map((r) => r.agent))].filter((a) => a !== 'emergency')) tops.push(bins.find((c) => c.agent === agent && EVENING.includes(c.slot)))
tops.forEach((c) => console.log(line(c)))

console.log('\n--- at the Brilliant Convention Centre (its four places), each department\'s most urgent evening cell ---')
const atBcc = []
for (const agent of [...new Set(ROWS.map((r) => r.agent))].filter((a) => a !== 'emergency')) {
  const c = bins.find((x) => x.agent === agent && EVENING.includes(x.slot) && BCC.includes(x.place_id))
  if (c) atBcc.push(c)
}
atBcc.sort((a, b) => a.rank - b.rank).forEach((c) => console.log(line(c)))

const pick = (agent) => atBcc.find((c) => c.agent === agent)
const optionA = [...tops.filter((c) => !BCC.includes(c.place_id) || c.agent === 'event_ops'), ours, pick('women_safety'), pick('traffic')]
const uniq = (xs) => [...new Map(xs.map((c) => [c.key, c])).values()]
const sortP = (xs) => [...xs].sort((a, b) => b.priority - a.priority)
console.log('\n=== OPTION A (the brief\'s default): the model\'s top row at the centre stays; Traffic and Women safety there are added ===')
sortP(uniq(optionA)).forEach((c) => console.log(`${BCC.includes(c.place_id) ? 'RED ' : '    '}${line(c)}`))
console.log('\n=== OPTION B (his words, literally): Event ops leaves; Traffic and Women safety at the centre are added ===')
sortP(uniq(optionA.filter((c) => !(c.agent === 'event_ops' && BCC.includes(c.place_id))))).forEach((c) => console.log(`${BCC.includes(c.place_id) ? 'RED ' : '    '}${line(c)}`))

console.log('\n--- Traffic at the centre, every evening cell (why "Traffic 4.7 at the centre" is not what the model says) ---')
bins.filter((c) => c.agent === 'traffic' && BCC.includes(c.place_id) && EVENING.includes(c.slot)).forEach((c) => console.log(line(c)))
console.log('--- the same cells with all three sample reports in the room (the room changes our cell too: not 0.203) ---')
three.filter((c) => (c.agent === 'traffic' || c.key === OURS) && BCC.includes(c.place_id) && EVENING.includes(c.slot)).forEach((c) => console.log(line(c)))

console.log('\n--- the top 8 of the whole list tonight ---')
bins.slice(0, 8).forEach((c) => console.log(line(c)))

console.log('\n--- the product\'s own decisions for this room (the crews of press 7) ---')
const f = F.computeForecast('loop', room([made[0]], [SUMMIT]), NOW)
for (const d of f.decisions) {
  const [place_id, agent, slot] = d.slot_key.split('|')
  const c = bins.find((x) => x.key === rowKey(agent, place_id, slot))
  console.log(`  ${d.agent.padEnd(13)} ${d.what_en}, from ${d.from_time}: ${d.crew_size} ${d.unit_en}${d.includes_your_issue ? '  (the citizen\'s report counted in)' : ''}   row #${c?.rank} ${c ? written(c).sum : ''}`)
}
const u = f.update
console.log(`\nparity: computeForecast moves our cell ${u ? `${u.rank.before} → ${u.rank.after}` : '(no update)'}; this list ${oursBefore.rank} → ${ours.rank}: ${u && u.rank.before === oursBefore.rank && u.rank.after === ours.rank ? 'pass' : 'FAIL'}`)
const bad = uniq([...optionA, oursBefore]).filter((c) => !written(c).multiplies)
console.log(bad.length ? `\nWRITTEN FORM: ${bad.length} row(s) do not multiply out at expected 3 decimals, priority 2: ${bad.map((c) => `${c.agent} ${c.place}`).join('; ')}` : '\nwritten form: every row above multiplies out at expected 3 decimals, factor 1, priority 2')
