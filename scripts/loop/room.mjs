// B14 FIGS: the summit night's room read (from docs/briefs/B14/summit_room.mjs, the thinking partner's scratch read).
//
// The site's own forecast (web/server/model/forecast.ts, computeForecast: code only, no AI, no network), run offline for the
// evening of Monday 14 Dec 2026 with the summit on the city's calendar and three sample reports at BCC (the brief's
// appendix C). Read only: it imports the server's modules and changes nothing; it builds one room in memory.
//
//   node --experimental-strip-types --no-warnings scripts/loop/room.mjs              prints the read
//   node --experimental-strip-types --no-warnings scripts/loop/room.mjs --json F     also writes it to F (under out/)
//
// scripts/loop/figs.py runs it and folds its JSON into loop.figs.json's `summit`. What it reads:
//   * each report alone in the room: what it moved (update.features, raw names, the 18 and the rest), its place on the
//     chief's list (update.rank) and its row of all 18 signals after it (live.ts applyRoom, as computeForecast does);
//   * no summit, the summit, and the summit with all three: tonight's five likeliest places, each place once;
//   * the summit with all three: the chief's decisions and the parking road's own slots.
// Node 22.6 or later (24 strips types by default).
import { mkdirSync, writeFileSync } from 'node:fs'
import { register } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
register('./hook.mjs', pathToFileURL(here + '/'))
const root = join(here, '..', '..')
const F = await import(join(root, 'web/server/model/forecast.ts'))
const L = await import(join(root, 'web/server/model/live.ts'))
const { ROWS, STATE, rowKey } = await import(join(root, 'web/server/model/files.ts'))
const { PLACE_BY_ID } = await import(join(root, 'web/server/content.ts'))
const { buildParams } = await import(join(root, 'web/server/report/params.ts'))

const DATE = '2026-12-14'
const ist = (hhmm) => new Date(`${DATE}T${hhmm}:00+05:30`).toISOString()
const NOW = new Date(ist('22:30'))
// The seed's own event (web/content/seed/last-event.json, e_next), as a room would hold it.
const SUMMIT = { id: 'e_next', room: 'loop', title: 'TiE Global Summit 2026 Demo Day (simulated data)', place_id: 'bcc', starts_at: ist('10:00') }
// The three sample reports (appendix C). kind and signals are what the understand step would give such words; set by hand.
const SAMPLES = [
  { id: 'garbage', place_id: 'bcc-food-court', kind: 'garbage', signals: [], at: '19:10', text: 'The bins at the BCC food court are overflowing.' },
  { id: 'traffic', place_id: 'bcc-gate-2', kind: 'road', signals: ['congestion'], at: '21:40', text: 'Cars are stuck at BCC Gate 2. Nothing is moving.' },
  { id: 'dark', place_id: 'bcc-parking-road', kind: 'safety', signals: ['dark_spot', 'women_safety'], at: '22:05', text: 'Street lights are off on the BCC parking road. It feels unsafe to walk.' },
]
const made = SAMPLES.map((s, i) => {
  const p = PLACE_BY_ID.get(s.place_id)
  if (!p) throw new Error(`room: no place ${s.place_id} in places.json`)
  const at = ist(s.at)
  const pin = { id: `p${i + 1}`, room: 'loop', kind: s.kind, lat: p.lat, lon: p.lon, place_id: s.place_id, place_name: p.name_en, area: p.area, status: 'open', first_at: at, last_at: at, report_count: 1, signals: s.signals, simulated: false, people: 1, summary: s.text }
  const report = { id: `r${i + 1}`, room: 'loop', pin_id: pin.id, channel: 'web', user: 'u-sample', at, lang: 'en', text: s.text, kind: s.kind, place_words: [], place_source: 'hint', place_id: s.place_id, lat: p.lat, lon: p.lon, urgency: 'normal', has_photo: false, simulated: false, signals: s.signals, trace: [], timings: {} }
  return { ...s, pin, report }
})
const room = (samples, events) => ({ reports: samples.map((m) => m.report), pins: samples.map((m) => m.pin), events, tasks: [] })
/** Tonight's likeliest places, each place once (round 1's loop/data.ts topPlaces). */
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
/** The row of all 18 demand signals for (agent, place, slot) with these reports in the room, as computeForecast builds it. */
const rowOf = (samples, events, agent, place, slot) => {
  const cal = L.calendarOf(DATE, events)
  const applied = L.applyRoom(L.baseRows(cal), L.liveReports(room(samples, events), DATE))
  const x = applied.rows.demand.get(rowKey(agent, place, slot))
  if (!x) throw new Error(`room: no demand row ${agent} ${place} ${slot}`)
  return STATE.demand_features.map((key, i) => ({ key, x: Math.round(x[i] * 100) / 100 }))
}
// The chief's list: every public row (computeForecast ranks all but Emergency, officials-only).
const listOf = ROWS.filter((r) => r.agent !== 'emergency').length

// B15: the summit's own size, as live.ts sets it (eventCrowd: the TiE Summit at BCC is taken as large, 3, at its venue; its
// neighbours, the food court among them, get one less).
const eventSize = L.calendarOf(DATE, [SUMMIT]).crowd.get(SUMMIT.place_id) ?? 0
const out = { date: DATE, now: NOW.toISOString(), now_ist: '22:30', event: SUMMIT, event_size: eventSize, list_of: listOf, demand_features: STATE.demand_features, reports: [], tonight: {} }
for (const m of made) {
  const params = buildParams(m.report, m.pin, [SUMMIT])
  const u = F.computeForecast('loop', room([m], [SUMMIT]), NOW).update
  if (!u) throw new Error(`room: no update for ${m.id}`)
  if (u.rank.before > listOf || u.rank.after > listOf) throw new Error(`room: rank past the list's ${listOf} rows`)
  out.reports.push({
    id: m.id, text: m.text, at: m.at, place_id: m.place_id, place: m.pin.place_name, kind: m.kind, signals: m.signals,
    agents: params.categories, slot: params.slot, update_agent: u.agent,
    moved: u.features, chance: u.p_any, rank: { ...u.rank, of: listOf },
    row: rowOf([m], [SUMMIT], u.agent, m.place_id, params.slot),
    // the same row with the summit on the calendar and no report: the before of every one of the 18
    row_before: rowOf([], [SUMMIT], u.agent, m.place_id, params.slot),
  })
  console.log(`\n${m.text}\n  ${m.at} at ${m.pin.place_name}; agents ${params.categories.join(' + ')}; slot ${params.slot}`)
  console.log(`  moved: ${u.features.map((x) => `${x.name} ${x.before} to ${x.after}`).join(', ')}`)
  console.log(`  chance ${u.p_any.before} to ${u.p_any.after}; place on the chief's list ${u.rank.before} to ${u.rank.after} of ${listOf}`)
}
const plain = F.computeForecast('loop', room([], []), NOW)
const summit = F.computeForecast('loop', room([], [SUMMIT]), NOW)
const all = F.computeForecast('loop', room(made, [SUMMIT]), NOW)
out.tonight = {
  without_summit: top(plain), with_summit: top(summit), with_reports: top(all),
  decisions: all.decisions.map((d) => ({ agent: d.agent, place_id: d.place_id, place: d.place_name, what: d.what_en, from: d.from_time, crew: d.crew_size, unit: d.unit_en, yours: d.includes_your_issue })),
  parking_road: all.slots.filter((s) => s.place_id === 'bcc-parking-road').map((s) => ({ kind: s.kind, signals: s.signals ?? [], slot: s.hour_band, before: s.base_p_any, after: s.p_any })),
}
// ---- B16 (docs/briefs/B16-loop-round-4.md, C64): the one room for presses 4 to 7. The summit on the calendar and the bins
// report alone in the room (the room its own figures above come from). Folded in from docs/briefs/B16/list_read.mjs, the
// thinking partner's scratch read. Every public row (Emergency is ranked for officials only), scored as forecast.ts scores
// it: expected reports × the department's severity × (1 + open issues here / 5). Raw numbers only; figs.py rounds them once.
{
  const { predict } = await import(join(root, 'web/server/model/gbm.ts'))
  const { modelOf } = await import(join(root, 'web/server/model/files.ts'))
  const bins = made.find((m) => m.id === 'garbage')
  const OURS = rowKey('sanitation', bins.place_id, '18-21')
  const NIGHT = ['18-21', '21-24']
  const openAt = STATE.demand_features.indexOf('backlog')
  const listFor = (withReport) => {
    const applied = L.applyRoom(L.baseRows(L.calendarOf(DATE, [SUMMIT])), L.liveReports(room(withReport ? [bins] : [], [SUMMIT]), DATE))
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
  const before = listFor(false)
  const after = listFor(true)
  const byKey = (xs) => new Map(xs.map((c) => [c.key, c]))
  const B = byKey(before), A = byKey(after)
  const b = B.get(OURS), a = A.get(OURS)
  const f = F.computeForecast('loop', room([bins], [SUMMIT]), NOW)
  const u = f.update
  const parity = {
    rank: { list: { before: b.rank, after: a.rank }, forecast: u ? { ...u.rank } : null },
    rank_ok: !!u && u.rank.before === b.rank && u.rank.after === a.rank && u.agent === 'sanitation' && u.slot === '18-21',
  }
  // The rows between: every row whose place before or after lies in the climb's window (43 to 70).
  const lo = Math.min(a.rank, b.rank) - 2, hi = Math.max(a.rank, b.rank) + 1
  const moveKeys = new Set([...before, ...after].filter((c) => c.rank >= lo && c.rank <= hi).map((c) => c.key))
  const moves = [...moveKeys].map((k) => ({ key: k, agent: B.get(k).agent, place_id: B.get(k).place_id, place: B.get(k).place, slot: B.get(k).slot, rank: { before: B.get(k).rank, after: A.get(k).rank }, priority: { before: B.get(k).priority, after: A.get(k).priority } }))
    .sort((x, y) => x.rank.before - y.rank.before)
  // The decisions, each with its own row (slot_key is place|agent|slot|day type).
  const decisions = f.decisions.map((d) => {
    const [place_id, agent, slot] = d.slot_key.split('|')
    const c = A.get(rowKey(agent, place_id, slot))
    return { agent: d.agent, place_id: d.place_id, place: d.place_name, slot, what: d.what_en, from: d.from_time, crew: d.crew_size, unit: d.unit_en, yours: d.includes_your_issue, rank: c?.rank ?? null, fix_h: c?.fix_h ?? null, expected: c?.expected ?? null, priority: c?.priority ?? null }
  })
  // Each public department's most urgent evening cell, after the report, in agents.json's (the cast's) order.
  const top = {}
  for (const c of after) if (NIGHT.includes(c.slot) && !top[c.agent]) top[c.agent] = c
  // The tree's three counts and the doubt model's inputs: the bins row before and after (live.ts applyRoom).
  const rowB = rowOf([], [SUMMIT], 'sanitation', bins.place_id, '18-21'), rowA = rowOf([bins], [SUMMIT], 'sanitation', bins.place_id, '18-21')
  const val = (row, k) => row.find((c) => c.key === k)?.x
  // The doubt model (bundle 'doubt', binary: the chance a single report is false), read for the bins report with the
  // features model/features.py doubt_rows gives a first report: its primary department one-hot, its slot's start hour,
  // c28 and neigh_c7 of its row (the night's own, before the report), photo attached, festival, rain the day before.
  let doubt = null
  const dm = modelOf('doubt')
  if (dm) {
    const SLOT_START = { '00-06': 0, '06-10': 6, '10-14': 10, '14-18': 14, '18-21': 18, '21-24': 21 }
    const x = dm.features.map((name) => {
      if (name.startsWith('agent_')) return name === 'agent_sanitation' ? 1 : 0
      if (name === 'hour') return SLOT_START['18-21']
      if (name === 'photo_attached') return 0
      return val(rowB, name)
    })
    if (x.every((v) => typeof v === 'number' && Number.isFinite(v))) doubt = { p_false: predict(dm, x), features: Object.fromEntries(dm.features.map((n, i) => [n, x[i]])) }
  }
  // B18 (docs/briefs/B18-final-polish.md, C100, appendix B; folded in from docs/briefs/B18/rows_read.mjs): each public
  // department's most urgent evening cell at the Brilliant Convention Centre (its four places), after the report. figs.py
  // builds round5's ten rows (or nine, by loop.json's "bcc_rows") from these and `top`.
  const BCC = ['bcc', 'bcc-food-court', 'bcc-gate-2', 'bcc-parking-road']
  const bccTop = {}
  for (const c of after) if (NIGHT.includes(c.slot) && BCC.includes(c.place_id) && !bccTop[c.agent]) bccTop[c.agent] = c
  out.bins = {
    ours: OURS, rows: after.length, severity: STATE.severity,
    bcc_places: BCC, bcc_top: bccTop, trees_n: modelOf('demand:sanitation')?.trees?.length ?? null,
    list_of: { places: new Set(after.map((c) => c.place_id)).size, departments: new Set(after.map((c) => c.agent)).size, slots: new Set(after.map((c) => c.slot)).size, rows: after.length },
    cell: { before: b, after: a },
    update: u ? { rank: u.rank, demand: u.demand, ttf_h: u.ttf_h, agent: u.agent, slot: u.slot } : null,
    parity,
    climb: { before: before.slice(b.rank - 4, b.rank + 1), after: after.slice(a.rank - 3, a.rank + 2) },
    moves,
    top,
    decisions,
    counts: ['c7', 'c28', 'c7_place'].map((k) => ({ key: k, before: val(rowB, k), after: val(rowA, k) })),
    doubt,
  }
  console.log(`\nB16, the bins alone: our cell ${b.rank} to ${a.rank} of ${after.length}; computeForecast ${u ? `${u.rank.before} to ${u.rank.after}` : 'no update'}: parity ${parity.rank_ok ? 'pass' : 'FAIL'}`)
  console.log(`  decisions: ${decisions.map((d) => `${d.what} from ${d.from}${d.yours ? ' (yours)' : ''} #${d.rank}`).join(' | ')}`)
  if (doubt) console.log(`  doubt: chance false ${doubt.p_false.toFixed(3)}`)
}
const line = (xs) => xs.map((s) => `${s.place} (${s.kind}, ${s.slot}) ${s.chance}`).join(' | ')
console.log(`\ntonight, no summit on the calendar: ${line(out.tonight.without_summit)}`)
console.log(`tonight, the summit on the calendar: ${line(out.tonight.with_summit)}`)
console.log(`tonight, and the three reports:      ${line(out.tonight.with_reports)}`)
console.log(`the chief's decisions: ${out.tonight.decisions.map((d) => `${d.what} from ${d.from}${d.yours ? ' (a report)' : ''}`).join(' | ')}`)
console.log(`the parking road's own slots: ${out.tonight.parking_road.map((s) => `${s.signals.join('+') || s.kind} ${s.slot} ${s.before} to ${s.after}`).join(' | ')}`)
const j = process.argv.indexOf('--json')
if (j > 0) {
  mkdirSync(dirname(process.argv[j + 1]), { recursive: true })
  writeFileSync(process.argv[j + 1], JSON.stringify(out, null, 1))
}
