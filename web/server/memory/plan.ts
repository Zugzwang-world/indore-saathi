// The city remembers (B2 item 2): the past event, the next one, the past event's reports as a replay, and the plan
// for the next event. The plan is computed on the first request after a reset (a reset clears the room) and stored as
// `plan:<id>`; later requests read it back. Counts come from rules.ts, the wording from wording.ts.
import type { CityEvent, MemoryResponse, Pin, Plan, PlanCount, Report } from '../../shared/types.js'
import { casModify, getRow, listPrefix, setState } from '../sharedState.js'
import { readSpendCached, SpendLedger, ZERO_SPEND } from '../spend.js'
import { errText, hash32 } from '../util.js'
import { TimeBudget } from './claudeHigh.js'
import { applyRules, listPlace, type PlaceOf, type RuledItem } from './rules.js'
import { brief, wordPlan, type WordingInput } from './wording.js'

const ALPHA = 'abcdefghijklmnopqrstuvwxyz0123456789'
/** A stable plan id for (room, past event, next event): 'pl_' + 8 letters or digits. */
export function planId(room: string, pastId: string, nextId: string): string {
  let a = hash32(`${room}|${pastId}|${nextId}`)
  let b = hash32(`${room}|${pastId}|${nextId}#2`)
  let s = ''
  for (let i = 0; i < 8; i++) {
    const src = i < 4 ? a : b
    s += ALPHA[src % ALPHA.length]
    if (i < 4) a = Math.floor(a / ALPHA.length)
    else b = Math.floor(b / ALPHA.length)
  }
  return `pl_${s}`
}

/** The room's past event (the latest) and next event (the earliest), or null when either is missing. */
export function pickEvents(events: CityEvent[]): { past: CityEvent; next: CityEvent } | null {
  const past = events.filter((e) => e.status === 'past').sort((a, b) => b.starts_at.localeCompare(a.starts_at))[0]
  const next = events.filter((e) => e.status === 'next').sort((a, b) => a.starts_at.localeCompare(b.starts_at))[0]
  return past && next ? { past, next } : null
}

function placeResolver(pins: Map<string, Pin>): PlaceOf {
  return (r: Report) => {
    const listed = r.place_id ? listPlace(r.place_id) : null
    if (r.place_id && listed) return { key: r.place_id, place_id: r.place_id, info: listed }
    const pin = pins.get(r.pin_id)
    return { key: `pin:${r.pin_id}`, info: { name: pin?.place_name ?? 'a shared location', prep: 'at' } }
  }
}

const placeName = (id: string) => listPlace(id)?.name ?? id

/** The plan's counted part, in code only (no AI, no writes): its id, counts and items exactly as computePlan makes
 *  them. B7's City Ops posts the plan card from this at once, while the wording is still being written. */
export function countedPlan(room: string, past: CityEvent, next: CityEvent, reports: Report[], pins: Map<string, Pin>): { id: string; counts: PlanCount[]; items: RuledItem[]; input: WordingInput } {
  const pastReports = reports.filter((r) => r.event_id === past.id)
  const { counts, items } = applyRules(pastReports, past.starts_at, placeResolver(pins))
  const input = { past: brief(past, placeName(past.place_id)), next: brief(next, placeName(next.place_id)), counts, items }
  return { id: planId(room, past.id, next.id), counts, items, input }
}

/** Build the plan from the stored reports (no writes). */
export async function computePlan(
  room: string,
  past: CityEvent,
  next: CityEvent,
  events: CityEvent[],
  reports: Report[],
  pins: Map<string, Pin>,
  opts: { forceExtraNumber?: boolean; budget?: TimeBudget } = {},
): Promise<Plan> {
  const { id, counts, items, input } = countedPlan(room, past, next, reports, pins)
  const ledger = new SpendLedger(await readSpendCached().catch(() => ZERO_SPEND()))
  const w = await wordPlan(input, events, ledger, opts)
  await ledger.flush().catch((e) => console.error(`[memory] spend write: ${errText(e)}`))
  const plan: Plan = {
    id,
    room,
    past_event_id: past.id,
    next_event_id: next.id,
    counts,
    items,
    wording: w.wording,
    computed_at: new Date().toISOString(),
    trace: [w.step],
    wording_source: w.source,
  }
  if (w.wording_hi) plan.wording_hi = w.wording_hi
  return plan
}

// Two requests that both find no plan (the officials' page and the memory page opening together) share one
// computation on a warm instance, so one reset costs one wording call.
const inflight = new Map<string, Promise<Plan>>()

export interface MemoryOptions {
  /** Recompute and overwrite the stored plan (bench rooms, or with x-reset-key). */
  recompute?: boolean
  /** Append a number that is not in the data to the AI's wording, to see the check fail and the template show. */
  forceExtraNumber?: boolean
  /** performance.now() at the request's start, for the time budget (no new Claude call after 200 s). */
  t0?: number
}

export type MemoryResult = { ok: true; body: MemoryResponse } | { ok: false; status: number; error: string }

export async function loadMemory(room: string, opts: MemoryOptions = {}): Promise<MemoryResult> {
  const [eventRows, reportRows, pinRows, planRows] = await Promise.all([
    listPrefix(room, 'event:'),
    listPrefix(room, 'report:'),
    listPrefix(room, 'pin:'),
    listPrefix(room, 'plan:'),
  ])
  const events = eventRows.map((r) => r.value as CityEvent)
  const picked = pickEvents(events)
  if (!picked) return { ok: false, status: 404, error: 'this room has no past and next event (reset it to seed them)' }
  const { past, next } = picked
  const reports = reportRows.map((r) => r.value as Report)
  const pins = new Map(pinRows.map((r) => [(r.value as Pin).id, r.value as Pin]))
  const id = planId(room, past.id, next.id)
  const stored = planRows.find((r) => r.key === `plan:${id}`)?.value as Plan | undefined

  let plan: Plan
  if (stored && !opts.recompute) {
    plan = stored
  } else {
    const key = `${room}|${id}`
    let p = opts.recompute ? undefined : inflight.get(key)
    if (!p) {
      p = (async () => {
        const fresh = await computePlan(room, past, next, events, reports, pins, { forceExtraNumber: opts.forceExtraNumber, budget: new TimeBudget(opts.t0) })
        // A recompute keeps an earlier acceptance only if the items did not change.
        if (stored?.accepted_at && JSON.stringify(stored.items) === JSON.stringify(fresh.items)) fresh.accepted_at = stored.accepted_at
        await setState(room, `plan:${id}`, fresh)
        return fresh
      })()
      inflight.set(key, p)
      p.finally(() => inflight.delete(key)).catch(() => {})
    }
    plan = await p
  }

  // The replay: the past event's reports in time order, each with its pin's count once it has joined.
  const running = new Map<string, number>()
  const replay = reports
    .filter((r) => r.event_id === past.id)
    .sort((a, b) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id))
    .map((r) => {
      const n = (running.get(r.pin_id) ?? 0) + 1
      running.set(r.pin_id, n)
      return { at: r.at, report_id: r.id, pin_id: r.pin_id, kind: r.kind, lat: r.lat, lon: r.lon, count_after: n }
    })

  return { ok: true, body: { room, past, next, replay, plan } }
}

export type AcceptResult = { ok: true; plan: Plan } | { ok: false; status: number; error: string }

/** Mark the plan accepted (the first acceptance time stays). */
export async function acceptPlan(room: string, planIdIn: string): Promise<AcceptResult> {
  const key = `plan:${planIdIn}`
  const row = await getRow(room, key)
  if (!row) return { ok: false, status: 404, error: 'no such plan in this room (open /api/memory first)' }
  const at = new Date().toISOString()
  const plan = await casModify<Plan>(room, key, (cur) => (cur.accepted_at ? cur : { ...cur, accepted_at: at }), row)
  if (!plan) return { ok: false, status: 404, error: 'no such plan in this room' }
  return { ok: true, plan }
}
