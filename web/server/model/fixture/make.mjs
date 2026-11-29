// B9 LEARN: a FIXTURE stand-in for MODEL's export, shaped exactly like the contract (web/shared/types.ts, the B9 model
// block), so the runtime and chapter 6 can be built before MODEL's first run lands. NOT THE MODEL: random trees and
// invented scores, labelled "FIXTURE" in every file. Replaced by web/content/model/*.json (MODEL) before hand-back.
// Run: node web/server/model/fixture/make.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const web = join(here, '..', '..', '..')
const places = JSON.parse(readFileSync(join(web, 'content/places.json'), 'utf8'))
const LABEL = 'FIXTURE, not the model: stand-in numbers until the model lane lands its first run'

let seed = 2036
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32)
const pois = (l) => { let k = 0; let p = Math.exp(-l); let s = p; const u = rnd(); while (u > s && k < 60) { k++; p *= l / k; s += p } return k }
const r7 = (x) => Number(x.toPrecision(7))
const r3 = (x) => Math.round(x * 1000) / 1000

const AGENTS = ['sanitation', 'women_safety', 'traffic', 'emergency', 'roads', 'water', 'streetlights', 'event_ops']
const SLOTS = ['06-10', '10-14', '14-18', '18-21', '21-24', '00-06']
const SLOT_H = [6, 10, 14, 18, 21, 0]
const DEMAND = ['c1', 'c7', 'c14', 'c28', 'c7_place', 'neigh_c7', 'hour', 'dow', 'weekend', 'festival', 'event', 'crowd', 'monsoon', 'rain_1d', 'rain_7d', 'backlog', 'verified_28d']
const TTF = ['hour', 'weekend', 'festival', 'crowd', 'rain_1d', 'backlog_agent', 'capacity', 'people', 'photo_verified', 'urgency', 'old_city', 'ttf_recent']
const DOUBT = [...AGENTS.map((a) => `agent_${a}`), 'hour', 'c28', 'neigh_c7', 'photo_attached', 'festival', 'rain_1d']
const SHARE = { sanitation: 0.27, streetlights: 0.22, roads: 0.2, water: 0.11, traffic: 0.08, women_safety: 0.05, event_ops: 0.04, emergency: 0.03 }
const SLOT_MIX = {
  sanitation: [0.12, 0.14, 0.12, 0.2, 0.32, 0.1], streetlights: [0, 0, 0, 0.35, 0.45, 0.2], roads: [0.2, 0.25, 0.25, 0.18, 0.08, 0.04],
  water: [0.3, 0.25, 0.2, 0.12, 0.08, 0.05], traffic: [0.15, 0.1, 0.15, 0.45, 0.12, 0.03], women_safety: [0.02, 0.05, 0.08, 0.25, 0.5, 0.1],
  event_ops: [0.05, 0.1, 0.15, 0.4, 0.25, 0.05], emergency: [0.15, 0.17, 0.17, 0.2, 0.18, 0.13],
}
const SEVERITY = { emergency: 5, women_safety: 4, water: 3, traffic: 3, roads: 2, streetlights: 2, sanitation: 2, event_ops: 2 }
const hav = (a, b) => { const R = 6371008.8, t = (d) => (d * Math.PI) / 180; const h = Math.sin(t(b.lat - a.lat) / 2) ** 2 + Math.cos(t(a.lat)) * Math.cos(t(b.lat)) * Math.sin(t(b.lon - a.lon) / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)) }
const neighbours = Object.fromEntries(places.map((p) => [p.id, places.filter((q) => q.id !== p.id && hav(p, q) <= 1500).map((q) => q.id)]))
const placeBoost = (p, a) => (a === 'sanitation' && ['rajwada-stalls', 'sarafa', '56-dukan', 'rajwada'].includes(p.id) ? 4 : a === 'event_ops' && p.type === 'venue' ? 5 : a === 'traffic' && (p.type === 'square' || p.type === 'road') ? 2 : a === 'women_safety' && ['sarafa', 'rajwada', 'rajwada-stalls'].includes(p.id) ? 3 : 1)

// ---- a random gradient-boosted model: depth-3 trees that grow demand with the counts ----
function model(id, objective, features, base, n, mono) {
  const trees = []
  for (let k = 0; k < n; k++) {
    const f = [], t = [], l = [], r = [], v = []
    const node = (depth) => {
      const i = f.length
      f.push(-1); t.push(0); l.push(-1); r.push(-1); v.push(0)
      if (depth === 3) { v[i] = r7((rnd() - 0.5) * 0.04); return i }
      const fi = mono[Math.floor(rnd() * mono.length)]
      f[i] = fi.i; t[i] = r7(fi.th[Math.floor(rnd() * fi.th.length)])
      const a = node(depth + 1), b = node(depth + 1)
      l[i] = a; r[i] = b
      // larger x on the right: push the right subtree's leaves up by the feature's sign
      const bump = fi.s * (0.02 + rnd() * 0.03)
      const shift = (j, d) => { if (f[j] < 0) v[j] = r7(v[j] + d); else { shift(l[j], d); shift(r[j], d) } }
      shift(b, bump); shift(a, -bump / 2)
      return i
    }
    node(0)
    trees.push({ f, t, l, r, v })
  }
  return { id, objective, features, base: r7(base), trees }
}
const ix = (names, n) => names.indexOf(n)
const demandMono = [
  { i: ix(DEMAND, 'c1'), th: [0.5, 1.5], s: 1 }, { i: ix(DEMAND, 'c7'), th: [0.5, 2.5, 5.5], s: 1 }, { i: ix(DEMAND, 'c14'), th: [1.5, 4.5, 9.5], s: 1 },
  { i: ix(DEMAND, 'c28'), th: [2.5, 8.5, 16.5], s: 1 }, { i: ix(DEMAND, 'c7_place'), th: [2.5, 8.5], s: 1 }, { i: ix(DEMAND, 'neigh_c7'), th: [5.5, 20.5], s: 0.5 },
  { i: ix(DEMAND, 'weekend'), th: [0.5], s: 0.6 }, { i: ix(DEMAND, 'event'), th: [0.5], s: 1 }, { i: ix(DEMAND, 'backlog'), th: [0.5, 1.5], s: 0.7 },
  { i: ix(DEMAND, 'verified_28d'), th: [0.35, 0.6], s: 0.3 }, { i: ix(DEMAND, 'hour'), th: [12, 19.5], s: 0.4 },
]
const ttfMono = [
  { i: ix(TTF, 'backlog_agent'), th: [3.5, 8.5, 15.5], s: 1 }, { i: ix(TTF, 'capacity'), th: [2.5], s: -1 }, { i: ix(TTF, 'photo_verified'), th: [0.5], s: -0.8 },
  { i: ix(TTF, 'old_city'), th: [0.5], s: 0.8 }, { i: ix(TTF, 'ttf_recent'), th: [4, 8, 14], s: 1 }, { i: ix(TTF, 'hour'), th: [19.5], s: 0.5 }, { i: ix(TTF, 'urgency'), th: [1.5], s: -0.6 },
]
const doubtMono = [{ i: ix(DOUBT, 'photo_attached'), th: [0.5], s: -1 }, { i: ix(DOUBT, 'c28'), th: [1.5, 5.5], s: -0.7 }, { i: ix(DOUBT, 'hour'), th: [5.5, 22.5], s: 0.4 }]

const DAILY = 120
const rate = (a, p, s) => (DAILY * SHARE[a] * SLOT_MIX[a][s] * placeBoost(p, a)) / places.length / 1.6
const models = []
for (const a of AGENTS) {
  const mean = places.reduce((x, p) => x + SLOTS.reduce((y, _, s) => y + rate(a, p, s), 0), 0) / (places.length * 6)
  models.push(model(`demand:${a}`, 'poisson', DEMAND, Math.log(Math.max(mean, 0.01)), 80, demandMono))
}
const TTF_BASE = { sanitation: 6, women_safety: 3, traffic: 2, emergency: 1, roads: 30, water: 12, streetlights: 18, event_ops: 4 }
for (const a of AGENTS) models.push(model(`ttf:${a}`, 'log_ttf', TTF, Math.log(TTF_BASE[a]), 60, ttfMono))
models.push(model('doubt', 'binary', DOUBT, -2.7, 60, doubtMono))

const bundle = { version: 'fixture-0', seed: 2036, trained_on: { from: '2026-06-03', to: '2026-11-29', days: 180 }, models, simulated: true, fixture: true, label: LABEL }

// ---- tonight's state: Sunday 29 Nov 2026 rolled on by the runtime ----
const rows = []
for (const a of AGENTS) for (const p of places) {
  const per = SLOTS.map((_, s) => { const l = rate(a, p, s); return { c1: pois(l), c7: pois(7 * l), c14: pois(14 * l), c28: pois(28 * l) } })
  const c7p = per.reduce((x, c) => x + c.c7, 0)
  per.forEach((c, s) => rows.push({ agent: a, place_id: p.id, slot: SLOTS[s], x: [c.c1, c.c7, c.c14, c.c28, c7p, 0, SLOT_H[s], 6, 1, 0, 0, 0, 0, 0, 0, pois(0.3 * placeBoost(p, a)), r3(Math.min(1, 0.3 + rnd() * 0.4))] }))
}
const c7pOf = new Map(rows.map((r) => [`${r.agent}|${r.place_id}`, r.x[4]]))
for (const r of rows) r.x[5] = neighbours[r.place_id].reduce((x, q) => x + (c7pOf.get(`${r.agent}|${q}`) ?? 0), 0)
const OLD = new Set(['Old City', 'Itwaria Bazaar', 'Rajmohalla', 'Chhatri Bagh'])
const ttf_rows = AGENTS.flatMap((a) => places.map((p) => ({ agent: a, place_id: p.id, x: [21, 1, 0, 0, 0, 6, 3, 1, 0, 1, OLD.has(p.area) ? 1 : 0, TTF_BASE[a]] })))
const state = { as_of: '2026-11-29', demand_features: DEMAND, ttf_features: TTF, rows, ttf_rows, neighbours, severity: SEVERITY, fixture: true, label: LABEL }

// ---- the evaluation, cards and decisions: invented, shaped like the contract ----
const CK = [1, 7, 30, 60, 90]
const test = { from: '2026-11-02', to: '2026-11-29', days: 28 }
const ms = (mae, hits) => ({ mae: r3(mae), poisson_dev: r3(mae * 1.4), hit_rate_top: r3(hits / 560), top_k: 20, hits, of: 560, n: 8 * 56 * 6 * 28 })
const trainOf = (d) => { const to = new Date(Date.UTC(2026, 10, 1)); const from = new Date(to.getTime() - (d - 1) * 864e5); return { from: from.toISOString().slice(0, 10), to: '2026-11-01', days: d } }
const point = (d, k, j) => {
  const m = 0.62 - 0.12 * Math.log10(d) * k + j * 0.01, base = { yesterday: 0.71 + j * 0.01, last_week: 0.69 + j * 0.01, average: 0.66 - 0.05 * Math.log10(d) + j * 0.01 }
  const best = Math.min(...Object.values(base))
  return {
    checkpoint: d, train: trainOf(d), test, model: ms(m, Math.round(250 + 95 * Math.log10(d) * k)),
    baselines: { yesterday: ms(base.yesterday, 214), last_week: ms(base.last_week, 231), average: ms(base.average, Math.round(222 + 35 * Math.log10(d))) },
    ttf_mae_h: r3(7.8 - 1.4 * Math.log10(d) * k), ttf_baseline_mae_h: 8.1, ttf_n: 1830, skill_pct: Math.round(1000 * (1 - m / best)) / 10,
  }
}
const curve = CK.map((d) => point(d, 1, 0))
const replay = CK.map((d) => ({ checkpoint: d, test, chief: { avg_ttf_h: r3(9.6 - 1.5 * Math.log10(d)), hotspots_missed: Math.round(41 - 9 * Math.log10(d)), hotspots: 64, crews: 24 }, fcfs: { avg_ttf_h: 9.8, hotspots_missed: 43, hotspots: 64, crews: 24 } }))
const evalJson = {
  generated_at: '2026-11-30T00:00:00Z', seed: 2036, history: { from: '2026-06-03', to: '2026-11-29', days: 180, reports: 21480, places: places.length, agents: 8 },
  curve, replay, backtest: { origins: 6, test_days: 14, model: ms(0.43, 702), baselines: { yesterday: ms(0.7, 520), last_week: ms(0.68, 548), average: ms(0.6, 590) }, skill_pct: 28.3 },
  doubt: { auc: 0.78, n: 2410, false_share: 0.061, label: 'single unverified reports that turned out not real (simulated)' }, fixture: true, label: LABEL,
}
const imp = (names) => { const w = names.map(() => rnd() ** 2); const s = w.reduce((a, b) => a + b, 0); return names.map((n, i) => ({ feature: n, gain_pct: Math.round((1000 * w[i]) / s) / 10 })).sort((a, b) => b.gain_pct - a.gain_pct) }
const cards = AGENTS.map((a, j) => ({
  agent: a, objective: 'poisson (reports per place, slot and day); time to fix: regression on log hours', features: DEMAND,
  training: { from: '2026-06-03', to: '2026-11-29', days: 180, rows: 56 * 6 * 180 }, validation: 'one fixed test window, 2 to 29 Nov 2026; no look-ahead',
  curve: CK.map((d) => point(d, 0.6 + 0.1 * (j % 5), j - 3)), importance: imp(DEMAND), ttf_importance: imp(TTF), simulated: true,
}))
const wd = (id, agent, ck, text, numbers, q) => ({ id, agent, checkpoint: ck, ...(q ? { question: q } : {}), text_en: text, numbers, check: { ok: true, numbers_found: Object.values(numbers).map(String) }, model: 'template', effort: 'none', generated_at: '2026-11-30T00:00:00Z' })
const Q = 'What should we prepare for Rang Panchami at Rajwada?'
const playbooks = AGENTS.flatMap((a) => [1, 30, 60, 90].map((ck) => wd(`pb_${a}_${ck}`, a, ck, `FIXTURE playbook for ${a} at day ${ck}: the model lane writes the real one.`, { checkpoint: ck })))
const decisions = {
  playbooks,
  chief: {
    question: Q,
    day1: wd('chief_1', 'chief', 1, 'FIXTURE: one day of reports says little. Keep the usual crews at Rajwada and watch the first reports.', { crews: 3 }, Q),
    day90: wd('chief_90', 'chief', 90, 'FIXTURE: send 3 sweepers to Rajwada from 18:00, 2 patrols and a lights check in the lanes by 20:00, and 4 marshals at the junctions from 17:00.', { sweepers: 3, patrols: 2, marshals: 4 }, Q),
  },
  fixture: true,
  label: LABEL,
}

// ---- parity: rows from the state with this fixture's own predictions (the real file carries Python's) ----
const { predict } = await import('../gbm.ts')
const byId = new Map(models.map((m) => [m.id, m]))
const parity = { fixture: true, label: LABEL, rows: [] }
for (const a of AGENTS) {
  const m = byId.get(`demand:${a}`)
  for (const r of rows.filter((x) => x.agent === a).slice(0, 20)) parity.rows.push({ model: m.id, x: r.x, pred: predict(m, r.x) })
  const t = byId.get(`ttf:${a}`)
  for (const r of ttf_rows.filter((x) => x.agent === a).slice(0, 10)) parity.rows.push({ model: t.id, x: r.x, pred: predict(t, r.x) })
}

const out = { bundle, state, eval: evalJson, cards, decisions, parity }
for (const [k, v] of Object.entries(out)) writeFileSync(join(here, `${k}.json`), JSON.stringify(v))
console.log('fixture written:', Object.keys(out).join(', '))
