// B8 MODEL: the chief's `forecast` tool (web/server/ops/chief.ts): the forecast as a compact tool result. Every number
// the chief may say is here as it should be said (percent as whole numbers, hours as "21:00 to 24:00"), so the
// numbers rule (web/server/memory/check.ts) finds each one in the result.
import type { ForecastResponse, HourBand, Kind, Signal } from '../../shared/types.js'
import { istDateLabel } from '../memory/time.js'
import { dayWords, whenWords } from './words.js'

const pct = (p: number) => Math.round(p * 100)
const r1 = (x: number) => Math.round(x * 10) / 10
const hours = (b: HourBand) => `${b.slice(0, 2)}:00 to ${b.slice(3, 5)}:00`
const kindWord = (k: Kind, s?: Signal[]) =>
  k === 'road' && s?.includes('congestion') ? 'traffic' : k === 'safety' && s?.includes('women_safety') ? 'dark spot and women safety' : k

export const FOCI = ['all', 'risks', 'decisions', 'time_to_fix', 'backtest'] as const

export function forecastView(f: ForecastResponse, focus: string | null): Record<string, unknown> {
  const all = !focus || focus === 'all'
  const out: Record<string, unknown> = {
    source: "the learning model, code over SIMULATED history plus this room's own reports and closes (it proves the method, not the city's numbers)",
    tonight: { date: istDateLabel(`${f.tonight.date}T12:00:00Z`), night: dayWords(f.tonight.day_type).night_en },
  }
  if (all || focus === 'risks') {
    out.top_risks = f.slots.slice(0, 8).map((s) => ({
      place: s.place_name,
      area: s.area,
      kind: kindWord(s.kind, s.signals),
      hours: hours(s.hour_band),
      expected_reports: r1(s.expected),
      chance_of_any_pct: pct(s.p_any),
      range_80pct: `${r1(s.lo)} to ${r1(s.hi)} reports`,
      ...(s.live_reports ? { counted_from_this_room: r1(s.live_reports) } : {}),
    }))
  }
  if (all || focus === 'decisions') {
    out.decision_cards = f.decisions.map((d) => ({
      what: d.what_en,
      when: whenWords(d, 'en'),
      because: d.because_en,
      status: d.status === 'approved' ? 'approved, tasks created in City Ops' : 'proposed: the official taps Approve on the card',
      ...(d.includes_your_issue ? { includes_the_citizens_issue: true } : {}),
    }))
  }
  if (f.learned && (all || focus === 'risks' || focus === 'decisions')) {
    const l = f.learned
    out.learned_from_this_room = {
      place: l.place_name,
      chance_before_pct: pct(l.before.p_any),
      chance_after_pct: pct(l.after.p_any),
      expected_before: r1(l.before.expected),
      expected_after: r1(l.after.expected),
      ...(l.ttf_before_h !== null ? { time_to_fix_before_h: l.ttf_before_h, time_to_fix_after_h: l.ttf_after_h } : {}),
    }
  }
  if (all || focus === 'time_to_fix') {
    out.time_to_fix = f.ttf
      .filter((r) => r.kind === 'garbage' || r.slow)
      .slice(0, 10)
      .map((r) => ({ area: r.area, kind: r.kind, median_h: r.median_h, p80_h: r.p80_h, closes: r.n, ...(r.slow ? { slow: true } : {}) }))
  }
  if (all || focus === 'backtest') {
    const b = f.backtest
    out.backtest = {
      top_10_slots_with_a_report: `${b.hits_model} of ${b.of}`,
      baseline_same_slot_last_week: `${b.hits_baseline} of ${b.of}`,
      time_to_fix_error_h: b.ttf_mae_model_h,
      time_to_fix_error_baseline_h: b.ttf_mae_baseline_h,
      trained_days: b.train_days,
      test_nights: b.test_nights,
      label: b.label,
    }
  }
  return out
}

/** One plain line for the trace and the chief's plain template. */
export function forecastSummary(f: ForecastResponse): string {
  const slot = new Map(f.slots.map((s) => [s.key, s]))
  const cards = f.decisions.map((d) => {
    const s = slot.get(d.slot_key)
    return d.source === 'similar_events' ? `${d.what_en.split(':')[0]} (${d.crew_size} ${d.unit_en})` : `${d.place_name} ${s ? pct(s.p_any) : '?'}%`
  })
  return `tonight, ${dayWords(f.tonight.day_type).night_en}, from simulated history: ${cards.join('; ')}`
}
