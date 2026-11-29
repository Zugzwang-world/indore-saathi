// B8 MODEL: the backtest, on the SIMULATED history (it proves the method, not the city's numbers).
//   node scripts/model/backtest.mjs
// Trains the server's own model (web/server/model/core.ts) on days 1 to 76 and predicts the 14 nights 77 to 90:
//   - risk: each night, the model's top 10 slots (spot x kind x evening band, 18:00 to 24:00) against a baseline that
//     ranks by the same slot's count one week earlier (ties broken evenly: their expected hits). A hit is a slot with at
//     least one report that night. The baseline reads the real week before, even inside the test fortnight; the model
//     stays frozen at day 76, so the comparison does not favour the model.
//   - time to fix: each test report's fix time predicted by its area and kind's median (the model) against the city's
//     median for the kind (the baseline); mean absolute error in hours.
//   - sharper with more data: the same risk test with 30, 45, 60 and 76 days of history before day 77, and the Brier
//     skill of the chance-of-any over every evening slot of the test nights against the city-wide rate (skill_pct).
// Writes web/content/model/backtest.json (ForecastResponse.backtest) and the MODEL_* keys of web/content/numbers.json
// (read, merged and written back: no other key changes). Fixed seed: the same output every run.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { aggregate, bandOf, cityMedian, LABEL, loadBase, MODEL_KINDS, NIGHT_BANDS, priorRate, quantile, rankNight } from '../../web/server/model/core.ts'
import { SEED, simulate } from './sim.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const MODEL_DATE = '29 Nov 2026'
const TRAIN_LAST = 76
const TEST = [77, 90]
const TOP_K = 10
const GROWTH = [30, 45, 60, 76]

const places = JSON.parse(readFileSync(join(ROOT, 'web/content/places.json'), 'utf8'))
const sim = simulate(places, SEED)
const dayType = new Map(sim.days.map((d) => [d.day, d.day_type]))
const area = new Map(sim.spots.map((s) => [s.id, s.area]))

// Actual counts per night and slot (evening bands only).
const actual = new Map()
for (const r of sim.reports) {
  const band = bandOf(r.hour)
  if (!NIGHT_BANDS.includes(band)) continue
  const k = `${r.day}|${r.spot}|${r.kind}|${band}`
  actual.set(k, (actual.get(k) ?? 0) + 1)
}
const count = (day, spot, kind, band) => actual.get(`${day}|${spot}|${kind}|${band}`) ?? 0
const candidates = sim.spots.flatMap((s) => MODEL_KINDS.flatMap((kind) => NIGHT_BANDS.map((band) => ({ spot: s.id, kind, band }))))

/** The model trained on `historyDays` days before day 77: its top-10 hits, and the Brier skill of its chance-of-any over
 *  every evening slot of the test nights against the city-wide rate (the prior's mean) as the reference forecast. */
function modelHits(historyDays) {
  const agg = aggregate(sim.reports, sim.days, sim.spots, { fromDay: TRAIN_LAST - historyDays + 1, lastDay: TRAIN_LAST })
  const base = loadBase(agg)
  let hits = 0
  let brier = 0
  let brierRef = 0
  for (let d = TEST[0]; d <= TEST[1]; d++) {
    const ranked = rankNight(base, dayType.get(d))
    hits += ranked.slice(0, TOP_K).filter((s) => count(d, s.spot, s.kind, s.band) > 0).length
    for (const s of ranked) {
      const y = count(d, s.spot, s.kind, s.band) > 0 ? 1 : 0
      brier += (s.post.p_any - y) ** 2
      brierRef += (1 - Math.exp(-priorRate(base, s.kind, s.band, s.dt)) - y) ** 2
    }
  }
  return { hits, base, skill_pct: Math.round(1000 * (1 - brier / brierRef)) / 10 }
}

/** The same slot last week: rank by the count 7 nights earlier; a tie at the cut counts its expected share of hits. */
function baselineHits() {
  let hits = 0
  for (let d = TEST[0]; d <= TEST[1]; d++) {
    const rows = candidates.map((c) => ({ last: count(d - 7, c.spot, c.kind, c.band), hit: count(d, c.spot, c.kind, c.band) > 0 ? 1 : 0 }))
    rows.sort((a, b) => b.last - a.last)
    const cut = rows[TOP_K - 1].last
    const above = rows.filter((r) => r.last > cut)
    const tied = rows.filter((r) => r.last === cut)
    const left = TOP_K - above.length
    hits += above.reduce((a, r) => a + r.hit, 0) + (left * tied.reduce((a, r) => a + r.hit, 0)) / tied.length
  }
  return hits
}

const nights = TEST[1] - TEST[0] + 1
const of = nights * TOP_K
const main = modelHits(76)
const hitsBase = Math.round(baselineHits())
const growth = GROWTH.map((h) => {
  const m = modelHits(h)
  return { history_days: h, hits_model: m.hits, hits_baseline: hitsBase, of, skill_pct: m.skill_pct }
})

// Time to fix.
const trainTtf = new Map()
for (const r of sim.reports) {
  if (r.day > TRAIN_LAST) continue
  const k = `${area.get(r.spot)}|${r.kind}`
  trainTtf.set(k, [...(trainTtf.get(k) ?? []), r.ttf_h])
}
for (const v of trainTtf.values()) v.sort((a, b) => a - b)
const cityTtf = new Map(MODEL_KINDS.map((k) => [k, cityMedian(main.base, k)]))
let errModel = 0
let errBase = 0
let nTtf = 0
for (const r of sim.reports) {
  if (r.day < TEST[0] || r.day > TEST[1]) continue
  const vals = trainTtf.get(`${area.get(r.spot)}|${r.kind}`) ?? []
  const pred = vals.length >= 8 ? quantile(vals, 0.5) : cityTtf.get(r.kind)
  errModel += Math.abs(pred - r.ttf_h)
  errBase += Math.abs(cityTtf.get(r.kind) - r.ttf_h)
  nTtf++
}
const r1 = (x) => Math.round(x * 10) / 10
const summary = {
  train_days: TRAIN_LAST,
  test_nights: nights,
  top_k: TOP_K,
  hits_model: main.hits,
  hits_baseline: hitsBase,
  of,
  ttf_mae_model_h: r1(errModel / nTtf),
  ttf_mae_baseline_h: r1(errBase / nTtf),
  growth,
  skill_pct: main.skill_pct,
  label: LABEL,
}
const file = {
  ...summary,
  _note: `Simulated history (seed ${SEED}). Risk: of the top ${TOP_K} evening slots each night (18:00 to 24:00), how many had at least one report; baseline: the same slot last week, ties broken evenly. Time to fix: mean absolute error in hours over ${nTtf} test reports; baseline: the city median for the kind. Written by scripts/model/backtest.mjs on ${MODEL_DATE}.`,
  ttf_test_reports: nTtf,
  seed: SEED,
}
const out = join(ROOT, 'web/content/model/backtest.json')
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, JSON.stringify(file, null, 2) + '\n')

// numbers.json: only MODEL_* keys change.
const numbersPath = join(ROOT, 'web/content/numbers.json')
const numbers = JSON.parse(readFileSync(numbersPath, 'utf8'))
for (const k of Object.keys(numbers)) if (k.startsWith('MODEL_')) delete numbers[k]
const pct = (n, m) => String(Math.round((100 * n) / m))
const add = {
  MODEL_DATE,
  MODEL_SEED: String(SEED),
  MODEL_HISTORY_DAYS: String(sim.days.length),
  MODEL_REPORTS_N: String(sim.reports.length),
  MODEL_SPOTS_N: String(sim.spots.length),
  MODEL_TRAIN_DAYS: String(TRAIN_LAST),
  MODEL_TEST_NIGHTS: String(nights),
  MODEL_TOP_K: String(TOP_K),
  MODEL_TOP10_HITS_N: String(main.hits),
  MODEL_TOP10_HITS_M: String(of),
  MODEL_TOP10_HITS_PCT: pct(main.hits, of),
  MODEL_BASELINE_HITS_N: String(hitsBase),
  MODEL_BASELINE_HITS_M: String(of),
  MODEL_BASELINE_HITS_PCT: pct(hitsBase, of),
  MODEL_TTF_MAE_H: String(summary.ttf_mae_model_h),
  MODEL_TTF_BASELINE_MAE_H: String(summary.ttf_mae_baseline_h),
  MODEL_TTF_TEST_N: String(nTtf),
  MODEL_SKILL_PCT: String(main.skill_pct),
  ...Object.fromEntries(growth.flatMap((g) => [[`MODEL_GROWTH_${g.history_days}_HITS_N`, String(g.hits_model)], [`MODEL_GROWTH_${g.history_days}_HITS_M`, String(g.of)], [`MODEL_GROWTH_${g.history_days}_SKILL_PCT`, String(g.skill_pct)]])),
  MODEL_LABEL: LABEL,
}
writeFileSync(numbersPath, JSON.stringify({ ...numbers, ...add }, null, 2) + '\n')

console.log(`risk: model ${main.hits} of ${of}, baseline ${hitsBase} of ${of}`)
console.log(`growth: ${growth.map((g) => `${g.history_days} d → ${g.hits_model} hits, skill ${g.skill_pct}%`).join(", ")}`)
console.log(`time to fix MAE: model ${summary.ttf_mae_model_h} h, baseline ${summary.ttf_mae_baseline_h} h (${nTtf} test reports)`)
