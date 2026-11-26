// The memory's rules (B2 item 2; contract/README.md, Memory): the only place the plan's numbers come from. Every count
// is taken in code from the past event's stored reports, every number in the plan follows from a rule below, and each
// item's basis quotes its rule word for word. Hours are Indore hours (Asia/Kolkata). Signals under 3 reports are
// ignored. The AI only words what this file produces.
import type { Kind, PlanCount, PlanItem, Report } from '../../shared/types.js'
import { PLACE_BY_ID } from '../content.js'
import { hh, hoursFromDayStart } from './time.js'

/** A signal (one kind of report at one place, at the past event) below this many reports is ignored. */
export const MIN_SIGNAL = 3

export const RULES = {
  garbage: {
    counted: 'reports, and the start hour of the busiest 2-hour window',
    rule: '1 sweeper per 6 reports, rounded up',
    per: 6,
    window_h: 2,
  },
  safety: {
    counted: 'reports',
    rule: "3 or more → lights checked before the start, plus 1 patrol from the first report's hour",
    min: 3,
  },
  crowd: {
    counted: 'reports, and the peak hour',
    rule: '1 volunteer per 5 reports, rounded up',
    per: 5,
  },
} as const
export type RuleKind = keyof typeof RULES
export const RULE_KINDS: RuleKind[] = ['garbage', 'safety', 'crowd']

/** A plan item with the extras the officials' card shows (contract extras, DECISIONS 57). */
export type RuledItem = PlanItem & { text: string; kind: Kind; place_id?: string; count: number; rule: string }

export interface PlaceInfo {
  name: string
  /** "on" for a road, "at" otherwise. */
  prep: 'on' | 'at'
}

/** The report's place for grouping and naming: our list's place, else its pin's place (a geocoded or pinned report). */
export type PlaceOf = (r: Report) => { key: string; place_id?: string; info: PlaceInfo }

export function listPlace(id: string): PlaceInfo | null {
  const p = PLACE_BY_ID.get(id)
  return p ? { name: p.name_en, prep: p.type === 'road' ? 'on' : 'at' } : null
}

/** The hour that starts the busiest window of `width` hours, among hours that hold a report; ties go to the earlier. */
function busiestWindow(hours: number[], width: number): { start: number; count: number } {
  let best = { start: hours[0], count: 0 }
  for (const start of [...new Set(hours)].sort((a, b) => a - b)) {
    const count = hours.filter((h) => h >= start && h < start + width).length
    if (count > best.count) best = { start, count }
  }
  return best
}

/** The hour with the most reports; ties go to the earlier. */
function peakHour(hours: number[]): number {
  const by = new Map<number, number>()
  for (const h of hours) by.set(h, (by.get(h) ?? 0) + 1)
  return [...by.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0]
}

const basis = (count: number, label: string, rule: string) => `${count} ${label}. Rule: ${rule}`

/** Counts and items for the next event, from the past event's reports. `eventStart` anchors the hours, so reports
 *  after midnight count as 24, 25 and stay in order. */
export function applyRules(reports: Report[], eventStart: string, placeOf: PlaceOf): { counts: PlanCount[]; items: RuledItem[] } {
  const groups = new Map<string, { kind: RuleKind; place_id?: string; info: PlaceInfo; reports: Report[] }>()
  for (const r of reports) {
    if (!(RULE_KINDS as Kind[]).includes(r.kind)) continue
    const p = placeOf(r)
    const key = `${r.kind}|${p.key}`
    const g = groups.get(key) ?? { kind: r.kind as RuleKind, place_id: p.place_id, info: p.info, reports: [] }
    g.reports.push(r)
    groups.set(key, g)
  }

  const out: { order: number; size: number; count: PlanCount; item: RuledItem }[] = []
  for (const g of groups.values()) {
    if (g.reports.length < MIN_SIGNAL) continue
    const hours = g.reports.map((r) => hoursFromDayStart(r.at, eventStart)).sort((a, b) => a - b)
    const place = g.info.name
    const at = `${g.info.prep} ${place}`
    const base = { kind: g.kind as Kind, ...(g.place_id ? { place_id: g.place_id } : {}) }

    if (g.kind === 'garbage') {
      const R = RULES.garbage
      const w = busiestWindow(hours, R.window_h)
      const end = w.start + R.window_h
      const label = `garbage reports ${at} in the busiest 2-hour window, ${hh(w.start)} to ${end % 24 === 0 ? 'midnight' : hh(end)}`
      const n = Math.ceil(w.count / R.per)
      const unit = n === 1 ? 'sweeper' : 'sweepers'
      out.push({
        order: 0,
        size: w.count,
        count: { label, ...base, after_hour: w.start % 24, count: w.count },
        item: {
          what: `extra ${unit} ${at}`,
          number: n,
          unit,
          from: hh(w.start),
          basis: basis(w.count, label, R.rule),
          text: `${n} extra ${unit} ${at} from ${hh(w.start)}`,
          ...base,
          count: w.count,
          rule: R.rule,
        },
      })
    } else if (g.kind === 'safety') {
      const R = RULES.safety
      if (g.reports.length < R.min) continue
      const first = hours[0]
      const label = `safety reports ${at}, the first in the ${hh(first)} hour`
      out.push({
        order: 1,
        size: g.reports.length,
        count: { label, ...base, after_hour: first % 24, count: g.reports.length },
        item: {
          what: `lights checked ${at} before the event, and a patrol`,
          number: 1,
          unit: 'patrol',
          from: hh(first),
          basis: basis(g.reports.length, label, R.rule),
          text: `Lights checked ${at} before the event; 1 patrol from ${hh(first)}`,
          ...base,
          count: g.reports.length,
          rule: R.rule,
        },
      })
    } else {
      const R = RULES.crowd
      const peak = peakHour(hours)
      const label = `crowd reports ${at}, the peak in the ${hh(peak)} hour`
      const n = Math.ceil(g.reports.length / R.per)
      const unit = n === 1 ? 'volunteer' : 'volunteers'
      out.push({
        order: 2,
        size: g.reports.length,
        count: { label, ...base, after_hour: peak % 24, count: g.reports.length },
        item: {
          what: `${unit} ${at}`,
          number: n,
          unit,
          from: hh(peak),
          basis: basis(g.reports.length, label, R.rule),
          text: `${n} ${unit} ${at} from ${hh(peak)}`,
          ...base,
          count: g.reports.length,
          rule: R.rule,
        },
      })
    }
  }
  out.sort((a, b) => a.order - b.order || b.size - a.size || a.item.text.localeCompare(b.item.text))
  return { counts: out.map((o) => o.count), items: out.map((o) => o.item) }
}
