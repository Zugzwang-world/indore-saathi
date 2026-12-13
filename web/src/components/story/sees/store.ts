// B12 SEES: chapter 4's state, the city's picture, in the pattern of ops/flowStore.ts. One small store the
// categories, his report's column, the count and the live map all read, so they move together. In the browser only,
// per page load.
//
// runJoin: his neighbours join one of his pins, one by one, through ROOM's joinNeighbour (the merge code on the
// server, or a count in this browser on fixtures, which the page then says). Each neighbour is a small pin that
// appears near his and travels into it (LiveMap's mergeInto) while its join is sent; when both are done the count
// climbs by one. The neighbours stop when about ten people are on the pin.
import { useSyncExternalStore } from 'react'
import type { AgentId, PublicPin } from '../../../../shared/types'
import { joinNeighbour, MAX_JOINS } from '../../../lib/storyRoom'
import type { OwnReport } from './types'

/** About ten people on his pin when the neighbours are done. */
export const SEES_TARGET = 10
/** The small pin's trip into his pin: LiveMap's mergeInto shows it at its spot for 380 ms, then travels for 900 ms. */
const TRIP_MS = 1300
/** The next neighbour sets out this long after the one before: their trips overlap. B18 (C97's audit): 420 → 300 ms, so
 *  nine neighbours land in 3.7 s (8 × 300 + 1,300), inside the press rule's 4 s: a press after 4 s opens the next
 *  category instead of landing the last neighbour. */
const STAGGER_MS = 300

export interface SeesJoin { n: number; of: number; running: boolean; done: boolean }
/** A neighbour on its way into a pin: the map draws it as a small pin with mergeInto. */
export interface SeesFlight { id: string; pinId: string; k: number; of: number }
export interface SeesState {
  /** The category open on the picture. */
  tab: AgentId | null
  /** Per pin id: how many neighbours joined, of how many, and whether the join is running or done. */
  joins: Record<string, SeesJoin>
  /** Per pin id: the pin as the last join returned it (its count climbs in step with the neighbours). */
  pins: Record<string, PublicPin>
  /** Neighbours on their way in, for the map. */
  flights: SeesFlight[]
  /** Where the counts came from: the room on the server, or this browser (fixtures, or no route). */
  source?: 'live' | 'fixture'
  /** The hook is the step on screen (the presenter stepped past the last category). */
  hook: boolean
}

const empty = (): SeesState => ({ tab: null, joins: {}, pins: {}, flights: [], hook: false })
let state: SeesState = empty()
let gen = 0
let hurry = false
const subs = new Set<() => void>()
const set = (f: (s: SeesState) => SeesState) => { state = f(state); subs.forEach((s) => s()) }
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

export function useSees(): SeesState {
  return useSyncExternalStore((cb) => { subs.add(cb); return () => { subs.delete(cb) } }, () => state, () => state)
}
export const seesNow = () => state
export function openTab(a: AgentId): void { set((s) => (s.tab === a && !s.hook ? s : { ...s, tab: a, hook: false })) }
export function closeTab(): void { set((s) => (s.tab === null && !s.hook ? s : { ...s, tab: null, hook: false })) }
export function showHook(on = true): void { set((s) => (s.hook === on ? s : { ...s, hook: on })) }
/** The presenter wants the running join finished now: the remaining neighbours join without the trip. */
export function hurryJoins(): void { hurry = true }

const people = (p: PublicPin) => p.reporters ?? p.count

/** His neighbours join this report's pin, one by one, to about ten people. Safe to call again: a pin joins once.
 *  The small pins set out a little apart and overlap on their way in; the joins go to the server one at a time, and
 *  the count climbs as each neighbour lands, in order. */
export function runJoin(room: string, r: OwnReport): Promise<void> {
  const id = r.pin.id
  const had = inFlight.get(id)
  if (had) return had
  if (state.joins[id]?.done) return Promise.resolve()
  const p = joinPin(room, r).finally(() => { if (inFlight.get(id) === p) inFlight.delete(id) })
  inFlight.set(id, p)
  return p
}
/** A join in flight, per pin: a second caller (the page's runner, the open category) waits for the same one. */
const inFlight = new Map<string, Promise<void>>()

async function joinPin(room: string, r: OwnReport): Promise<void> {
  const id = r.pin.id
  const my = gen
  const start = state.pins[id] && people(state.pins[id]) > people(r.pin) ? state.pins[id] : r.pin
  const of = Math.max(0, Math.min(MAX_JOINS, SEES_TARGET - people(start)))
  set((s) => ({ ...s, joins: { ...s.joins, [id]: { n: 0, of, running: of > 0, done: of === 0 } }, pins: { ...s.pins, [id]: start } }))
  let last = start
  let landed = 0
  let stop = false
  let sent: Promise<{ pin: PublicPin; source: 'live' | 'fixture' } | undefined> = Promise.resolve(undefined)
  let shown: Promise<void> = Promise.resolve()
  for (let k = 0; k < of && !stop; k++) {
    if (my !== gen) return
    const quick = hurry || reduced()
    if (k > 0 && !quick) await wait(STAGGER_MS)
    if (my !== gen || stop) break
    const flight: SeesFlight = { id: `nb-${id}-${k}`, pinId: id, k, of }
    if (!quick) set((s) => ({ ...s, flights: [...s.flights, flight] }))
    const joined = sent.then(() => (stop || my !== gen ? undefined : joinNeighbour(room, id, last))).catch(() => undefined)
    sent = joined
    const trip = quick ? Promise.resolve() : wait(TRIP_MS)
    shown = shown.then(() => Promise.all([joined, trip])).then(([got]) => {
      if (my !== gen) return
      const ok = !!got && people(got.pin) > people(last)
      if (got) last = got.pin
      if (ok) landed++
      else stop = true
      set((s) => ({
        ...s,
        flights: s.flights.filter((f) => f.id !== flight.id),
        pins: { ...s.pins, [id]: last },
        source: got ? (s.source === 'live' ? 'live' : got.source) : s.source,
        joins: { ...s.joins, [id]: { n: landed, of, running: !stop && landed < of, done: stop || landed >= of } },
      }))
    })
    if (quick) await shown
  }
  await shown
  if (my !== gen) return
  hurry = false
  set((s) => {
    const j = s.joins[id]
    const flights = s.flights.filter((f) => f.pinId !== id)
    return { ...s, flights, joins: j && (j.running || !j.done) ? { ...s.joins, [id]: { ...j, running: false, done: true } } : s.joins }
  })
}

/** Start over: every join forgotten (the room was reset). A join in flight stops. */
export function resetSees(): void { gen++; hurry = false; inFlight.clear(); set(() => empty()) }
