// B17's second scratch read (read-only): what the model expects at our cell on the same evening with no summit.
//
//   node --experimental-strip-types --no-warnings docs/briefs/B17/whatif_read.mjs
//
// The site's own code and nothing else (web/server/model/live.ts builds the evening's rows as computeForecast does,
// web/server/model/gbm.ts answers them), run offline for Monday 14 Dec 2026, 18:00 to 21:00, Sanitation at BCC Food
// Court, with an empty room: once with no event on the city's calendar, once with the summit on it (the seed's own
// event, as scripts/loop/room.mjs holds it). It changes nothing and calls nothing.
//
// The second line must equal loop.figs.json's round4.bins.cell.expected.before (the cell before the bins report): that
// is this read's parity. The first line is the new figure: "an ordinary Monday here".
// It also times the whole evening's forecast (every row of every department), for the line "Milliseconds".
import { readFileSync } from 'node:fs'
import { register } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..', '..', '..')
register('./hook.mjs', pathToFileURL(join(root, 'scripts/loop') + '/'))
const L = await import(join(root, 'web/server/model/live.ts'))
const { ROWS, STATE, rowKey, modelOf } = await import(join(root, 'web/server/model/files.ts'))
const { predict } = await import(join(root, 'web/server/model/gbm.ts'))
const figs = JSON.parse(readFileSync(join(root, 'web/content/story/loop.figs.json'), 'utf8'))

const DATE = '2026-12-14'
const ist = (hhmm) => new Date(`${DATE}T${hhmm}:00+05:30`).toISOString()
const SUMMIT = { id: 'e_next', room: 'loop', title: 'TiE Global Summit 2026 Demo Day (simulated data)', place_id: 'bcc', starts_at: ist('10:00') }
const KEY = rowKey('sanitation', 'bcc-food-court', '18-21')
const model = modelOf('demand:sanitation')
const evening = (events) => L.applyRoom(L.baseRows(L.calendarOf(DATE, events)), L.liveReports({ reports: [], pins: [], events, tasks: [] }, DATE))

const out = {}
for (const [name, events] of [['plain', []], ['summit', [SUMMIT]]]) {
  const x = evening(events).rows.demand.get(KEY)
  out[name] = predict(model, x)
  console.log(`${name === 'plain' ? 'no event on the calendar' : 'the summit on the calendar'}: expected ${out[name].toFixed(4)}   row: ${STATE.demand_features.map((f, i) => `${f}=${Math.round(x[i] * 100) / 100}`).join(' ')}`)
}
const cell = figs.round4.bins.cell.expected
const pass = Math.abs(out.summit - cell.before) < 1e-9
console.log(`parity ${pass ? 'pass' : 'FAIL'}: the summit with no report ${out.summit.toFixed(6)} against loop.figs.json's cell before the report ${cell.before.toFixed(6)}`)
console.log(`tonight with the report (loop.figs.json): ${cell.after.toFixed(4)}; an ordinary Monday: ${out.plain.toFixed(4)}; tonight is ${(cell.after / out.plain).toFixed(2)} times that`)

// every row of the evening, timed (the rows are built first; the clock covers the trees alone)
const rows = evening([SUMMIT]).rows.demand
let best = Infinity
for (let run = 0; run < 5; run++) {
  const t = performance.now()
  for (const r of ROWS) predict(modelOf(`demand:${r.agent}`), rows.get(rowKey(r.agent, r.place_id, r.slot)))
  best = Math.min(best, performance.now() - t)
}
console.log(`all ${ROWS.length} rows of the evening answered in ${best.toFixed(1)} ms on this machine (best of 5)`)
process.exit(pass ? 0 : 1)
