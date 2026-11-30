// B9 LEARN: the evaluator's parity check (docs/story/MODEL-SPEC.md, section 8). Runs the server's own evaluator
// (web/server/model/gbm.ts, through Node's type stripping) on every row of parity.json and compares it with Python's
// prediction: the relative error must be under 1e-6 on every row of every model, or it exits 1.
//   node scripts/model/parity.mjs              # web/content/model/{bundle,parity}.json (MODEL's export)
//   node scripts/model/parity.mjs DIR          # bundle.json and parity.json in DIR
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const { predict, rawScore } = await import(join(root, 'web/server/model/gbm.ts'))
const arg = process.argv.slice(2).find((a) => !a.startsWith('--'))
const dir = arg ? resolve(arg) : join(root, 'web/content/model')
for (const f of ['bundle.json', 'parity.json']) if (!existsSync(join(dir, f))) { console.error(`missing ${join(dir, f)}`); process.exit(2) }
const bundle = JSON.parse(readFileSync(join(dir, 'bundle.json'), 'utf8'))
const parity = JSON.parse(readFileSync(join(dir, 'parity.json'), 'utf8'))
const byId = new Map(bundle.models.map((m) => [m.id, m]))

// Rows as { model, x, pred }, from any of the shapes an export might use.
const PRED = ['pred', 'y', 'p', 'prediction', 'python', 'expected']
const pickPred = (o) => { for (const k of PRED) if (typeof o[k] === 'number') return o[k]; return undefined }
function rowsOf(p) {
  if (Array.isArray(p)) return p
  if (Array.isArray(p.rows)) return p.rows
  const out = []
  // MODEL's shape: { version, tolerance, models: [{ id, objective, rows: number[][], expected: number[] }] }
  if (Array.isArray(p.models)) {
    for (const m of p.models) {
      const ys = m.expected ?? m.pred ?? m.y
      ;(m.rows ?? m.x ?? []).forEach((x, i) => out.push({ model: m.id, x, pred: ys[i] }))
    }
    return out
  }
  const models = p.models && typeof p.models === 'object' && !Array.isArray(p.models) ? p.models : p
  for (const [id, v] of Object.entries(models)) {
    if (!v || typeof v !== 'object' || !byId.has(id)) continue
    if (Array.isArray(v)) { for (const r of v) out.push({ model: id, ...r }); continue }
    const xs = v.x ?? v.X ?? v.rows
    const ys = v.pred ?? v.y ?? v.p ?? v.prediction ?? v.python
    const raws = v.raw
    if (Array.isArray(xs)) xs.forEach((x, i) => out.push({ model: id, x: Array.isArray(x) ? x : x.x, pred: Array.isArray(ys) ? ys[i] : pickPred(x), raw: Array.isArray(raws) ? raws[i] : undefined }))
  }
  return out
}

const rows = rowsOf(parity)
if (!rows.length) { console.error('parity.json: no rows found'); process.exit(2) }
const stats = new Map()
let worst = { rel: 0 }
let fails = 0
for (const r of rows) {
  const id = r.model ?? r.id
  const m = byId.get(id)
  if (!m) { console.error(`parity row for unknown model ${id}`); fails++; continue }
  const want = pickPred(r) ?? r.pred
  const got = predict(m, r.x)
  const rel = Math.abs(got - want) / Math.max(Math.abs(want), 1e-12)
  const s = stats.get(id) ?? { n: 0, max: 0 }
  s.n++
  s.max = Math.max(s.max, rel)
  stats.set(id, s)
  if (rel > worst.rel) worst = { rel, id, got, want, raw: rawScore(m, r.x) }
  if (!(rel < 1e-6)) fails++
}
for (const [id, s] of [...stats].sort()) console.log(`${id.padEnd(22)} rows ${String(s.n).padStart(4)}  max rel err ${s.max.toExponential(2)}`)
const missing = bundle.models.filter((m) => !stats.has(m.id)).map((m) => m.id)
if (missing.length) console.log(`no parity rows for: ${missing.join(', ')}`)
console.log(`${rows.length} rows, ${stats.size} models; worst ${worst.rel.toExponential(2)}${worst.id ? ` (${worst.id}: ${worst.got} vs ${worst.want})` : ''}`)
// Monotone in the counts (the lead's spec change, 30 Nov): one more report at a place and slot must never lower that
// row's demand. Checked on every state row with +1 on c1, c7, c14, c28 and c7_place (what one live report adds).
let monoBad = 0
const stateFile = join(dir, 'state.json')
if (existsSync(stateFile)) {
  const st = JSON.parse(readFileSync(stateFile, 'utf8'))
  const idx = ['c1', 'c7', 'c14', 'c28', 'c7_place'].map((n) => st.demand_features.indexOf(n)).filter((i) => i >= 0)
  const worst = []
  for (const r of st.rows) {
    const m = byId.get(`demand:${r.agent}`)
    if (!m) continue
    const y = r.x.slice()
    for (const i of idx) y[i] += 1
    const a = predict(m, r.x)
    const b = predict(m, y)
    if (b < a - 1e-9) { monoBad++; worst.push({ k: `${r.agent}|${r.place_id}|${r.slot}`, a, b }) }
  }
  worst.sort((p, q) => (q.a - q.b) - (p.a - p.b))
  console.log(`monotone: ${monoBad} of ${st.rows.length} state rows fall with one more report${worst.length ? `; worst ${worst.slice(0, 3).map((w) => `${w.k} ${w.a.toFixed(3)} to ${w.b.toFixed(3)}`).join(', ')}` : ''}`)
}
if (fails) { console.error(`PARITY FAIL: ${fails} rows at or above 1e-6`); process.exit(1) }
if (monoBad && process.argv.includes('--strict-monotone')) { console.error('MONOTONE FAIL'); process.exit(1) }
console.log(`PARITY OK (${dir.replace(root + '/', '')})`)
