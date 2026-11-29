// B9 LEARN: GET /api/model/forecast (ForecastResponse; docs/story/MODEL-SPEC.md, sections 7 and 8). Code only, no AI.
// One model: MODEL's gradient-boosted trees (web/content/model/bundle.json), evaluated here (gbm.ts) on tonight's feature
// rows (state.json, the simulated city as of the history's last day, with the date's calendar). Learning is live and
// stateless: every request reads the room's own reports and closes as parameter cards, updates the real features
// (live.ts) and runs the trees again, so the forecast changes the moment a report or a fix lands. `update` is the state
// alone against the state plus the room; `learned`, `slots`, `decisions`, `ttf` and `backtest` keep B8's shapes, so the
// chief's `forecast` tool, City Ops' "Tonight's risk" and /memory's model view read the new model unchanged.
// Emergency demand is officials-only: never in `slots` (the public map's risk layer), `decisions` or `update`.
import type {
  AgentId, BacktestSummary, Decision, ForecastResponse, HourBand, Kind, LearnedDelta, LiveUpdate, RiskSlot, Signal, Task, TtfRow,
} from '../../shared/types.js'
import { PLACE_BY_ID } from '../content.js'
import { dayTypeOn } from '../report/params.js'
import { hash32, istDate } from '../util.js'
import { BUNDLE, EVAL, FIXTURE, modelOf, ROWS, rowKey, STATE } from './files.js'
import { predict } from './gbm.js'
import { applyRoom, baseRows, calendarOf, liveReports, type LiveReport, type Rows, type RoomInput as LiveInput } from './live.js'
import { becauseRisk, dayWords, decisionWords } from './words.js'

export interface RoomInput extends LiveInput {
  tasks: Task[]
}

export const MODEL_LABEL = BUNDLE.label || "Simulated history, a real model: trained and validated for real on 180 simulated days of Indore. It proves the method, not the city's numbers."
export const STORY_PLACE = 'rajwada-stalls'

/** How each agent's demand shows on the map and the cards (the map colours by kind; traffic is road with congestion). */
export const AGENT_KIND: Record<AgentId, { kind: Kind; signals?: Signal[] }> = {
  sanitation: { kind: 'garbage' },
  women_safety: { kind: 'safety', signals: ['women_safety', 'dark_spot'] },
  traffic: { kind: 'road', signals: ['congestion'] },
  emergency: { kind: 'emergency' },
  roads: { kind: 'road' },
  water: { kind: 'water' },
  streetlights: { kind: 'safety', signals: ['dark_spot'] },
  event_ops: { kind: 'crowd', signals: ['venue_crowd'] },
}
const PUBLIC = (a: AgentId) => a !== 'emergency'
/** "Tonight": the evening slots the map, the cards and "Tonight's risk" rank. */
export const NIGHT: HourBand[] = ['18-21', '21-24']

const r2 = (x: number) => Math.round(x * 100) / 100
const r1 = (x: number) => Math.round(x * 10) / 10
const pAny = (lambda: number) => 1 - Math.exp(-lambda)
/** The q-quantile of a Poisson count with mean lambda (the 80 percent interval's ends). */
function poissonQ(lambda: number, q: number): number {
  let k = 0
  let p = Math.exp(-lambda)
  let s = p
  while (s < q && k < 200) { k++; p *= lambda / k; s += p }
  return k
}
const severity = (a: AgentId) => STATE.severity[a] ?? 2

// ---- the trees on the rows ----

interface Pred { demand: Map<string, number>; ttf: Map<string, number> }
function evaluate(rows: Rows, keys?: Iterable<string>, ttfKeys?: Iterable<string>, into?: Pred): Pred {
  const demand = new Map(into?.demand)
  const ttf = new Map(into?.ttf)
  for (const k of keys ?? rows.demand.keys()) {
    const m = modelOf(`demand:${k.split('|')[0]}`)
    const x = rows.demand.get(k)
    if (m && x) demand.set(k, predict(m, x))
  }
  for (const k of ttfKeys ?? rows.ttf.keys()) {
    const m = modelOf(`ttf:${k.split('|')[0]}`)
    const x = rows.ttf.get(k)
    if (m && x) ttf.set(k, predict(m, x))
  }
  return { demand, ttf }
}

/** The state alone for a date and the room's events: evaluated once per instance and day. */
let cached: { key: string; rows: Rows; pred: Pred } | undefined
function before(date: string, events: RoomInput['events']) {
  const key = `${date}|${events.map((e) => `${e.place_id}@${e.starts_at}`).join(',')}`
  if (cached?.key !== key) {
    const rows = baseRows(calendarOf(date, events))
    cached = { key, rows, pred: evaluate(rows) }
  }
  return cached
}

// ---- decisions ----

const ALPHA = 'abcdefghijklmnopqrstuvwxyz0123456789'
/** A stable decision id for (room, slot, night): 'd_' + 8. */
export function decisionId(room: string, slot: string, night: string): string {
  let a = hash32(`${room}|${slot}|${night}`)
  let b = hash32(`${room}|${slot}|${night}#2`)
  let s = ''
  for (let i = 0; i < 8; i++) {
    const src = i < 4 ? a : b
    s += ALPHA[src % ALPHA.length]
    if (i < 4) a = Math.floor(a / ALPHA.length)
    else b = Math.floor(b / ALPHA.length)
  }
  return `d_${s}`
}

function statusOf(d: Decision, tasks: Task[]): Decision {
  const mine = tasks.filter((t) => t.decision_id === d.id)
  if (!mine.length) return d
  return { ...d, status: 'approved', proposal_id: mine[0].proposal_id, task_ids: mine.map((t) => t.id) }
}

// ---- the whole forecast ----

interface Cell { key: string; agent: AgentId; place: string; slot: HourBand; demand: number; base: number; score: number; baseScore: number; backlog: number }

export function computeForecast(room: string, d: RoomInput, now = new Date()): ForecastResponse {
  const date = istDate(now)
  const dt = dayTypeOn(date, d.events)
  const b = before(date, d.events)
  const live = liveReports(d, date)
  const applied = applyRoom(b.rows, live)
  const after = evaluate(applied.rows, applied.touched, applied.ttfTouched, b.pred)
  const bi = STATE.demand_features.indexOf('backlog')

  // Every row, scored by the chief: predicted load × severity × (1 + backlog / 5).
  const cells: Cell[] = []
  for (const r of ROWS) {
    const key = rowKey(r.agent, r.place_id, r.slot)
    const dem = after.demand.get(key) ?? 0
    const base = b.pred.demand.get(key) ?? 0
    const backlog = applied.rows.demand.get(key)?.[bi] ?? 0
    const backlog0 = b.rows.demand.get(key)?.[bi] ?? 0
    cells.push({ key, agent: r.agent, place: r.place_id, slot: r.slot, demand: dem, base, backlog, score: dem * severity(r.agent) * (1 + backlog / 5), baseScore: base * severity(r.agent) * (1 + backlog0 / 5) })
  }
  const cellBy = new Map(cells.map((c) => [c.key, c]))
  const ranked = cells.filter((c) => PUBLIC(c.agent)).sort((x, y) => y.score - x.score || x.key.localeCompare(y.key))
  const rankedBefore = cells.filter((c) => PUBLIC(c.agent)).sort((x, y) => y.baseScore - x.baseScore || x.key.localeCompare(y.key))
  const rankOf = new Map(ranked.map((c, i) => [c.key, i + 1]))
  const rankBefore = new Map(rankedBefore.map((c, i) => [c.key, i + 1]))

  // ---- slots: tonight's risk layer ----
  const slotKey = (c: Cell) => `${c.place}|${c.agent}|${c.slot}|${dt}`
  const riskSlot = (c: Cell): RiskSlot => {
    const p = PLACE_BY_ID.get(c.place)
    const ak = AGENT_KIND[c.agent]
    const s: RiskSlot = {
      key: slotKey(c),
      place_id: c.place,
      place_name: p?.name_en ?? c.place,
      area: p?.area ?? '',
      lat: p?.lat ?? 22.7196,
      lon: p?.lon ?? 75.8577,
      kind: ak.kind,
      hour_band: c.slot,
      day_type: dt,
      expected: r2(c.demand),
      p_any: r2(pAny(c.demand)),
      lo: poissonQ(c.demand, 0.1),
      hi: poissonQ(c.demand, 0.9),
      base_expected: r2(c.base),
      base_p_any: r2(pAny(c.base)),
      live_reports: applied.liveIn.get(c.key) ?? 0,
    }
    if (ak.signals) s.signals = ak.signals
    return s
  }
  const night = cells.filter((c) => PUBLIC(c.agent) && NIGHT.includes(c.slot))
  const byChance = [...night].sort((x, y) => y.demand - x.demand || x.key.localeCompare(y.key))

  // ---- the visitor's issue: the story's place first, else the pin with the most live reports ----
  const focus = focusOf(live)
  let update: LiveUpdate | undefined
  let learned: LearnedDelta | undefined
  if (focus) {
    const agent = focus.params.categories.find(PUBLIC)
    const k = agent ? rowKey(agent, focus.place, focus.params.slot) : undefined
    const c = k ? cellBy.get(k) : undefined
    if (agent && k && c) {
      const xb = b.rows.demand.get(k)!
      const xa = applied.rows.demand.get(k)!
      const tk = `${agent}|${focus.place}`
      const tb = b.rows.ttf.get(tk)
      const ta = applied.rows.ttf.get(tk)
      const features = STATE.demand_features.map((name, i) => ({ name, before: r2(xb[i]), after: r2(xa[i]) })).filter((f) => f.before !== f.after)
      if (tb && ta) for (const n of ['backlog_agent', 'ttf_recent']) {
        const i = STATE.ttf_features.indexOf(n)
        if (i >= 0 && r2(tb[i]) !== r2(ta[i])) features.push({ name: n, before: r2(tb[i]), after: r2(ta[i]) })
      }
      const ttfB = b.pred.ttf.get(tk)
      const ttfA = after.ttf.get(tk)
      const place = PLACE_BY_ID.get(focus.place)
      update = {
        agent,
        place_id: focus.place,
        place_name: place?.name_en ?? focus.pin.place_name,
        slot: focus.params.slot,
        from_pin_id: focus.pin.id,
        features,
        demand: { before: r2(c.base), after: r2(c.demand) },
        p_any: { before: r2(pAny(c.base)), after: r2(pAny(c.demand)) },
        ttf_h: { before: ttfB === undefined ? null : r1(ttfB), after: ttfA === undefined ? null : r1(ttfA) },
        rank: { before: rankBefore.get(k) ?? 0, after: rankOf.get(k) ?? 0 },
      }
      learned = {
        slot_key: slotKey(c),
        place_name: update.place_name,
        area: place?.area ?? '',
        kind: AGENT_KIND[agent].kind,
        from_pin_id: focus.pin.id,
        before: { expected: update.demand.before, p_any: update.p_any.before },
        after: { expected: update.demand.after, p_any: update.p_any.after },
        ttf_before_h: update.ttf_h.before,
        ttf_after_h: update.ttf_h.after,
      }
    }
  }

  // ---- decisions: the top of the chief's ranking tonight, one per agent; the visitor's place joins them ----
  const yours = new Set(live.flatMap((l) => l.params.categories.map((a) => `${a}|${l.place}`)))
  const picks: Cell[] = []
  for (const c of [...night].sort((x, y) => y.score - x.score || x.key.localeCompare(y.key))) {
    if (picks.length >= 3) break
    if (!picks.some((p) => p.agent === c.agent)) picks.push(c)
  }
  if (update) {
    const mine = NIGHT.map((s) => cellBy.get(rowKey(update!.agent, update!.place_id, s))).filter((c): c is Cell => !!c).sort((x, y) => y.score - x.score)[0]
    if (mine && !picks.some((p) => p.agent === mine.agent && p.place === mine.place)) picks.push(mine)
  }
  const decisions = picks.map((c) => {
    const p = PLACE_BY_ID.get(c.place)
    const w = decisionWords(c.agent, { en: p?.name_en ?? c.place, hi: p?.name_hi || p?.name_en || c.place }, c.slot, c.demand)
    const why = becauseRisk({ agent: c.agent, expected: c.demand < 1 ? r2(c.demand) : r1(c.demand), pct: Math.round(pAny(c.demand) * 100), from: w.from_time, rank: rankOf.get(c.key) ?? 0, of: ranked.length, yours: yours.has(`${c.agent}|${c.place}`) })
    const dec: Decision = {
      id: decisionId(room, slotKey(c), date),
      slot_key: slotKey(c),
      source: 'risk',
      kind: AGENT_KIND[c.agent].kind,
      agent: c.agent,
      place_id: c.place,
      place_name: p?.name_en ?? c.place,
      lat: p?.lat ?? 22.7196,
      lon: p?.lon ?? 75.8577,
      what_en: w.what_en,
      what_hi: w.what_hi,
      crew_size: w.crew_size,
      unit_en: w.unit_en,
      unit_hi: w.unit_hi,
      from_time: w.from_time,
      because_en: why.en,
      because_hi: why.hi,
      includes_your_issue: yours.has(`${c.agent}|${c.place}`),
      status: 'proposed',
    }
    if (w.by) dec.by = true
    if (w.with?.length) dec.with = w.with
    return statusOf(dec, d.tasks)
  })

  const SHOWN = 24
  const slots = byChance.slice(0, SHOWN).map(riskSlot)
  const extra = [...picks, ...(update ? [cellBy.get(rowKey(update.agent, update.place_id, update.slot))!] : [])]
  for (const c of extra) if (c && PUBLIC(c.agent) && !slots.some((s) => s.key === slotKey(c))) slots.push(riskSlot(c))

  return {
    room,
    tonight: { date, day_type: dt, label: `Tonight in Indore: ${dayWords(dt).night_en}` },
    slots,
    decisions,
    ...(learned ? { learned } : {}),
    ttf: ttfRows(after, applied.closes),
    backtest: BACKTEST,
    model: { version: BUNDLE.version, trained_on: BUNDLE.trained_on, label: MODEL_LABEL },
    ...(update ? { update } : {}),
    simulated: true,
    label: FIXTURE ? `${MODEL_LABEL} (FIXTURE numbers)` : MODEL_LABEL,
    computed_at: now.toISOString(),
  }
}

/** The visitor's issue: a live pin at the story's place first, else the pin with the most live reports (latest wins a
 *  tie), its latest public report. */
function focusOf(live: LiveReport[]): LiveReport | undefined {
  const pub = live.filter((l) => l.report.kind !== 'emergency' && l.params.categories.some(PUBLIC))
  if (!pub.length) return undefined
  const byPin = new Map<string, LiveReport[]>()
  for (const l of pub) byPin.set(l.pin.id, [...(byPin.get(l.pin.id) ?? []), l])
  const groups = [...byPin.values()]
  const story = groups.filter((g) => g.some((l) => l.place === STORY_PLACE))
  const pick = (story.length ? story : groups).sort((a, b) => b.length - a.length || b[b.length - 1].report.at.localeCompare(a[a.length - 1].report.at))[0]
  return pick[pick.length - 1]
}

/** Time to fix by area, from the time-to-fix models: a new issue's predicted hours at each of the area's places, now
 *  (the median and 80th percentile over those places), the slowest flagged. `agent` rides along for the pages. */
function ttfRows(pred: Pred, closes: Map<string, number>): (TtfRow & { agent: AgentId })[] {
  const groups = new Map<string, { agent: AgentId; area: string; hs: number[] }>()
  for (const [k, h] of pred.ttf) {
    const [agent, place] = k.split('|') as [AgentId, string]
    // One row per area and kind: Women safety and Traffic share their kind with Streetlights and Roads, so they are left out.
    if (!PUBLIC(agent) || agent === 'women_safety' || agent === 'traffic') continue
    const area = PLACE_BY_ID.get(place)?.area
    if (!area) continue
    const g = groups.get(`${agent}|${area}`) ?? { agent, area, hs: [] }
    g.hs.push(h)
    groups.set(`${agent}|${area}`, g)
  }
  const q = (xs: number[], p: number) => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))] }
  const rows = [...groups.values()].map((g) => ({ agent: g.agent, area: g.area, kind: AGENT_KIND[g.agent].kind, median_h: r1(q(g.hs, 0.5)), p80_h: r1(q(g.hs, 0.8)), n: g.hs.length, live_closes: closes.get(`${g.agent}|${g.area}`) ?? 0, slow: false }))
  // Slow: at least a quarter above the agent's median across areas.
  const byAgent = new Map<AgentId, number[]>()
  for (const r of rows) byAgent.set(r.agent, [...(byAgent.get(r.agent) ?? []), r.median_h])
  for (const r of rows) r.slow = r.median_h >= 1.25 * q(byAgent.get(r.agent)!, 0.5)
  return rows.sort((a, b) => a.agent.localeCompare(b.agent) || b.median_h - a.median_h)
}

/** B8's backtest card, filled from eval.json: the learning curve's day-90 point on the fixed test window, its hits of
 *  the top 20 a day against the baseline with the most hits, and its skill as MODEL's Poisson-deviance skill (the
 *  proper score for these sparse counts; eval.notes.skill_dev) when present, else the MAE skill; its growth the curve. */
export const BACKTEST: BacktestSummary = (() => {
  const curve = EVAL.curve
  const p = curve.find((c) => c.checkpoint === 90) ?? curve[curve.length - 1]
  const bestHits = (c: typeof p) => Math.max(...Object.values(c.baselines).map((b) => b.hits))
  const dev = (EVAL as { notes?: { skill_dev?: Record<string, number> } }).notes?.skill_dev
  const skill = (c: typeof p) => r1(dev?.[String(c.checkpoint)] ?? c.skill_pct)
  return {
    train_days: p.train.days,
    test_nights: p.test.days,
    top_k: p.model.top_k,
    hits_model: p.model.hits,
    hits_baseline: bestHits(p),
    of: p.model.of,
    ttf_mae_model_h: r1(p.ttf_mae_h),
    ttf_mae_baseline_h: r1(p.ttf_baseline_mae_h),
    growth: curve.map((c) => ({ history_days: c.train.days, hits_model: c.model.hits, hits_baseline: bestHits(c), of: c.model.of, skill_pct: skill(c) })),
    skill_pct: skill(p),
    label: MODEL_LABEL,
  }
})()
