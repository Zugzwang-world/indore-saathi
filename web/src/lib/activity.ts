// B9: the activity bus (contract/README.md, B9; web/shared/types.ts ActivityDetail). One browser-side stream that every
// chapter 5 view listens to, so the family tree, the phone and the checklist move together. Owned by the lead (contract).
import { ACTIVITY_EVENT, type ActivityDetail } from '../../shared/types'

let n = 0
/** Emit one act. `id` and `at` are filled when absent. Safe to call during render on the server (no window: a no-op). */
export function emitActivity(d: Omit<ActivityDetail, 'id' | 'at'> & Partial<Pick<ActivityDetail, 'id' | 'at'>>): ActivityDetail {
  const full: ActivityDetail = { id: d.id ?? `a-${Date.now().toString(36)}-${(n++).toString(36)}`, at: d.at ?? new Date().toISOString(), ...d } as ActivityDetail
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent<ActivityDetail>(ACTIVITY_EVENT, { detail: full }))
  return full
}

/** Listen; returns the unsubscribe. */
export function onActivity(fn: (d: ActivityDetail) => void): () => void {
  if (typeof window === 'undefined') return () => {}
  const h = (e: Event) => fn((e as CustomEvent<ActivityDetail>).detail)
  window.addEventListener(ACTIVITY_EVENT, h)
  return () => window.removeEventListener(ACTIVITY_EVENT, h)
}
