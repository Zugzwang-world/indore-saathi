// B8 fixtures in the contract's shapes (the story's issue page and the model), for UI work under plain `vite`
// and before the REPORT and MODEL lanes' routes land. Owned by the B8 lead. Rajwada food stalls: a placeholder point next
// to Rajwada (22.71802, 75.85476) until the DATA lane's checked `rajwada-stalls` row lands.
import evalJson from '../content/model/eval.json'
import type { BacktestSummary, ModelEval, Decision, ForecastResponse, IssueResponse, PublicPin, RiskSlot, TtfRow } from './types'

const now = new Date()
const iso = (minAgo: number) => new Date(now.getTime() - minAgo * 60_000).toISOString()

export const fixtureStoryPin: PublicPin = {
  id: 'p_fixstory', kind: 'garbage', lat: 22.71838, lon: 75.85512, place_name: 'Rajwada food stalls', area: 'Old City',
  summary: 'Bins overflowing by the food stalls at Rajwada', count: 4, first_at: iso(12), last_at: iso(2), status: 'open',
  simulated: false, verified: true, verified_by: ['photo', 'reporters'], verified_at: iso(11), reporters: 4, category: 'garbage', public_photos: 1,
}

export const fixtureIssue: IssueResponse = {
  room: 't-fixture', pin: fixtureStoryPin, people: 4,
  photos: [{ url: '/samples/close-1.jpg', at: iso(12), source: 'citizen', badge: 'taken live, ' + new Date(iso(12)).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' }), sample: true }],
  timeline: [
    { stage: 'reported', done: true, at: iso(12) },
    { stage: 'confirmed', done: true, at: iso(11), note: 'Matching live photo' },
    { stage: 'assigned', done: false },
    { stage: 'on_the_way', done: false },
    { stage: 'done', done: false },
    { stage: 'verified', done: false },
    { stage: 'fixed', done: false },
  ],
  chat: [], chat_locked: false, updated_at: iso(0),
}

const slot = (over: Partial<RiskSlot> & Pick<RiskSlot, 'place_id' | 'place_name' | 'kind' | 'hour_band' | 'lat' | 'lon'>): RiskSlot => ({
  key: `${over.place_id}|${over.kind}|${over.hour_band}|weekend`, area: 'Old City', day_type: 'weekend',
  expected: 1.4, p_any: 0.75, lo: 0.6, hi: 2.4, base_expected: 1.2, base_p_any: 0.7, live_reports: 0, ...over,
})

export const fixtureSlots: RiskSlot[] = [
  slot({ place_id: 'rajwada-stalls', place_name: 'Rajwada food stalls', kind: 'garbage', hour_band: '21-24', lat: 22.71838, lon: 75.85512, expected: 2.1, p_any: 0.88, base_expected: 1.6, base_p_any: 0.8, live_reports: 4 }),
  slot({ place_id: 'sarafa', place_name: 'Sarafa Bazaar', kind: 'safety', hour_band: '21-24', lat: 22.71789, lon: 75.85186, expected: 1.1, p_any: 0.67, signals: ['dark_spot', 'women_safety'] }),
  slot({ place_id: 'bcc', place_name: 'Brilliant Convention Centre', area: 'Vijay Nagar', kind: 'crowd', hour_band: '18-21', lat: 22.76279, lon: 75.88217, expected: 0.9, p_any: 0.59, day_type: 'event_night' }),
  slot({ place_id: '56-dukan', place_name: 'Chhappan Dukan', area: 'New Palasia', kind: 'garbage', hour_band: '21-24', lat: 22.7244, lon: 75.8839, expected: 0.8, p_any: 0.55 }),
]

const decision = (d: Partial<Decision> & Pick<Decision, 'id' | 'slot_key' | 'kind' | 'agent' | 'place_id' | 'place_name' | 'lat' | 'lon' | 'what_en' | 'crew_size' | 'unit_en' | 'from_time' | 'because_en'>): Decision => ({
  source: 'risk', includes_your_issue: false, status: 'proposed', ...d,
})

export const fixtureDecisions: Decision[] = [
  decision({ id: 'd_fixsaf01', slot_key: fixtureSlots[1].key, kind: 'safety', agent: 'women_safety', with: ['streetlights'], place_id: 'sarafa', place_name: 'a lane near Sarafa', lat: 22.71789, lon: 75.85186,
    what_en: 'Lights checked and 1 patrol in the lane near Sarafa', crew_size: 1, unit_en: 'patrol', from_time: '21:00', by: true,
    because_en: 'Dark-spot and women-safety reports here peak from 21:00 to 24:00 on weekends (67 percent chance tonight).' }),
  decision({ id: 'd_fixgar01', slot_key: fixtureSlots[0].key, kind: 'garbage', agent: 'sanitation', place_id: 'rajwada-stalls', place_name: 'Rajwada food stalls', lat: 22.71838, lon: 75.85512,
    what_en: 'One extra bin and a sweep at the Rajwada food stalls', crew_size: 1, unit_en: 'sweeper', from_time: '22:00',
    because_en: 'Garbage by the food stalls rises after 22:00 on weekends, and your issue is one of them (88 percent chance tonight).', includes_your_issue: true }),
  decision({ id: 'd_fixevt01', slot_key: 'bcc|crowd|18-21|event_night', source: 'similar_events', kind: 'crowd', agent: 'event_ops', with: ['sanitation', 'traffic'], place_id: 'bcc', place_name: 'Brilliant Convention Centre', lat: 22.76279, lon: 75.88217,
    what_en: 'The TiE Summit plan at BCC: 4 sweepers from 22:00, lights and 1 patrol from 21:00, 2 volunteers from 18:00', crew_size: 7, unit_en: 'people', from_time: '18:00',
    because_en: 'Counted from the last event at BCC and 3 similar event nights of the same size.' }),
]

const ttf: TtfRow[] = [
  { area: 'Old City', kind: 'garbage', median_h: 9.5, p80_h: 16, n: 84, live_closes: 0, slow: true },
  { area: 'Vijay Nagar', kind: 'garbage', median_h: 5, p80_h: 9, n: 61, live_closes: 0, slow: false },
  { area: 'Palasia', kind: 'garbage', median_h: 6.5, p80_h: 11, n: 47, live_closes: 0, slow: false },
  { area: 'Khajrana', kind: 'garbage', median_h: 12, p80_h: 20, n: 39, live_closes: 0, slow: true },
]

// The real evaluation (model/ writes eval.json), so a mock recording never shows invented numbers (B9: one model).
const backtest: BacktestSummary = (() => {
  const e = evalJson as unknown as ModelEval
  const p = e.curve.find((c) => c.checkpoint === 90) ?? e.curve[e.curve.length - 1]
  const best = (c: typeof p) => Math.max(...Object.values(c.baselines).map((b) => b.hits))
  const r1 = (n: number) => Math.round(n * 10) / 10
  // The same skill the server shows (the deviance skill when eval.json carries it).
  const dev = (e as { notes?: { skill_dev?: Record<string, number> } }).notes?.skill_dev
  const sk = (c: typeof p) => r1(dev?.[String(c.checkpoint)] ?? c.skill_pct)
  return {
    train_days: p.train.days, test_nights: p.test.days, top_k: p.model.top_k, hits_model: p.model.hits, hits_baseline: best(p), of: p.model.of,
    ttf_mae_model_h: r1(p.ttf_mae_h), ttf_mae_baseline_h: r1(p.ttf_baseline_mae_h),
    growth: e.curve.map((c) => ({ history_days: c.train.days, hits_model: c.model.hits, hits_baseline: best(c), of: c.model.of, skill_pct: sk(c) })),
    skill_pct: sk(p), label: e.label,
  }
})()

export const fixtureForecast = (room: string): ForecastResponse => ({
  room, tonight: { date: now.toISOString().slice(0, 10), day_type: 'weekend', label: 'Tonight in central Indore' },
  slots: fixtureSlots, decisions: fixtureDecisions,
  learned: { slot_key: fixtureSlots[0].key, place_name: 'Rajwada food stalls', area: 'Old City', kind: 'garbage', from_pin_id: 'p_fixstory',
    before: { expected: 1.6, p_any: 0.8 }, after: { expected: 2.1, p_any: 0.88 }, ttf_before_h: 9.5, ttf_after_h: 8.9 },
  ttf, backtest, simulated: true, label: "On simulated history: it proves the method, not the city's numbers", computed_at: now.toISOString(),
})
