// B9: the parameter card (contract/README.md, B9; web/shared/types.ts ReportParams). What a report becomes: the exact
// fields chapter 6's model learns from (docs/story/MODEL-SPEC.md, Features). Code only, no AI. The lead wrote it with the
// contract so CITIZEN (the `params` turn event, the issue page) and LEARN (the runtime's live update) share one builder.
import type { CityEvent, DayType, HourBand, Pin, ReportParams, Report, Signal } from '../../shared/types.js'
import { PLACE_BY_ID } from '../content.js'
import { istHour } from '../memory/time.js'
import { peopleOf, type StoredPin } from '../merge.js'
import { route, unionSignals } from '../ops/route.js'

/** The model's time slot for an IST hour (the six HOUR_BANDS). */
export function slotOf(hour: number): HourBand {
  if (hour < 6) return '00-06'
  if (hour < 10) return '06-10'
  if (hour < 14) return '10-14'
  if (hour < 18) return '14-18'
  if (hour < 21) return '18-21'
  return '21-24'
}

/** The IST date of an ISO time, "2026-11-30". */
export function istDay(iso: string): string {
  return new Date(new Date(iso).getTime() + 5.5 * 3600_000).toISOString().slice(0, 10)
}

/** Festival days the runtime knows (MODEL-SPEC.md, Calendar); none fall on the demo nights. MODEL may extend it. */
export const FESTIVAL_DAYS = new Set<string>([])

/** Day type of an IST date: a festival, an event night (a room event starts that day), else weekend or weekday. */
export function dayTypeOn(date: string, events: Pick<CityEvent, 'starts_at'>[] = []): DayType {
  if (FESTIVAL_DAYS.has(date)) return 'festival'
  if (events.some((e) => istDay(e.starts_at) === date)) return 'event_night'
  const dow = new Date(`${date}T12:00:00Z`).getUTCDay()
  return dow === 0 || dow === 6 ? 'weekend' : 'weekday'
}

/** Hours from the pin's first report to its close, one decimal; null while open. */
export function timeToFixH(pin: Pick<Pin, 'first_at' | 'closed_at' | 'status'>): number | null {
  if (pin.status !== 'closed' || !pin.closed_at) return null
  const h = (new Date(pin.closed_at).getTime() - new Date(pin.first_at).getTime()) / 3600_000
  return Number.isFinite(h) && h >= 0 ? Math.round(h * 10) / 10 : null
}

/** The card for one report on its pin. `events` are the room's CityEvents (for the event-night day type). */
export function buildParams(report: Report, pin: StoredPin | Pin, events: Pick<CityEvent, 'starts_at'>[] = []): ReportParams {
  const signals: Signal[] = unionSignals(report.signals, (pin as Pin).signals)
  const r = route(report.kind, signals)
  const hour = istHour(report.at)
  const placeId = report.place_id ?? (pin as Pin).place_id
  const understand = report.trace?.find((s) => s.step === 'understand' && s.model && s.ok && s.detail?.sorter !== 'rules')
  const area = pin.area ?? (placeId ? PLACE_BY_ID.get(placeId)?.area : undefined)
  return {
    report_id: report.id,
    pin_id: pin.id,
    kind: report.kind,
    signals,
    categories: [r.primary, ...r.secondary],
    ...(placeId ? { place_id: placeId } : {}),
    place_name: pin.place_name,
    ...(area ? { area } : {}),
    hour,
    slot: slotOf(hour),
    day_type: dayTypeOn(istDay(report.at), events),
    urgency: report.urgency,
    lang: report.lang,
    people: peopleOf(pin as StoredPin),
    photo_verified: report.photo_check?.matches === 'yes' || !!(pin.verified && pin.verified_by?.includes('photo')),
    time_to_fix_h: timeToFixH(pin),
    understood_by: understand ? { model: understand.model!, effort: understand.effort ?? 'medium' } : null,
    simulated: report.simulated,
  }
}
