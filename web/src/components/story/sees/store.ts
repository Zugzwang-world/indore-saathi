// B12 SEES: chapter 4's state, the city's picture, in the pattern of ops/flowStore.ts. One small store the
// categories, his report's column, the count and the live map all read, so they move together. In the browser only,
// per page load.
import { useSyncExternalStore } from 'react'
import type { AgentId } from '../../../../shared/types'
import type { OwnReport } from './types'

export interface SeesJoin { n: number; of: number; running: boolean; done: boolean }
export interface SeesState {
  /** The category open on the picture. */
  tab: AgentId | null
  /** Per pin id: how many neighbours joined, of how many, and whether the join is running or done. */
  joins: Record<string, SeesJoin>
}

let state: SeesState = { tab: null, joins: {} }
const subs = new Set<() => void>()
const set = (f: (s: SeesState) => SeesState) => { state = f(state); subs.forEach((s) => s()) }

export function useSees(): SeesState {
  return useSyncExternalStore((cb) => { subs.add(cb); return () => { subs.delete(cb) } }, () => state, () => state)
}
export const seesNow = () => state
export function openTab(a: AgentId): void { set((s) => (s.tab === a ? s : { ...s, tab: a })) }

/** His neighbours join this report's pin, one by one. (Placeholder until the floor lands: it settles at once.) */
export async function runJoin(_room: string, r: OwnReport): Promise<void> {
  const id = r.pin.id
  if (state.joins[id]?.running || state.joins[id]?.done) return
  set((s) => ({ ...s, joins: { ...s.joins, [id]: { n: 0, of: 0, running: false, done: true } } }))
}

/** Start over: every join forgotten (the room was reset). */
export function resetSees(): void { set(() => ({ tab: null, joins: {} })) }
