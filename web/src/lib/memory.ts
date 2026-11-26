// The memory's API client (contract/README.md, Routes; B2 item 2). Falls back to components/memory/fixtures.ts (built
// from web/content/seed/last-event.json, loaded only when needed) when the route is missing or the page has ?mock=1.
import type { MemoryResponse, Plan } from '../../shared/types'
import { fetchJSON, forceMock, Missing, type Source } from './api'

const q = encodeURIComponent
const fixtures = () => import('../components/memory/fixtures')

/** GET /api/memory answers 404 with a JSON { error } for a room with no past or no next event: "no plan here". */
export class NoEvent extends Error {}

let memoryLive = false

/** GET /api/memory?room= : past, next, the replay in time order (each with count_after) and the plan. */
export async function getMemory(room: string): Promise<{ data: MemoryResponse; source: Source }> {
  if (!forceMock()) {
    const r = await fetch(`/api/memory?room=${q(room)}`, { cache: 'no-store' })
    const json = (r.headers.get('content-type') ?? '').includes('json')
    if (json) {
      const body = (await r.json()) as MemoryResponse & { error?: string }
      if (r.status === 404) { memoryLive = true; throw new NoEvent(body?.error ?? 'This room has no past event.') }
      if (!r.ok) throw new Error(body?.error ?? `memory ${r.status}`)
      if (!body?.plan || !body?.next || !body?.past) throw new NoEvent('This room has no past event.')
      memoryLive = true
      return { data: body, source: 'live' }
    }
    // No JSON: the route is not there (plain vite, or a preview without the API lane) unless it answered before.
    if (memoryLive || !(r.ok || r.status === 404 || r.status === 405)) throw new Error(`memory answered ${r.status}`)
  }
  return { data: (await fixtures()).fixtureMemory(room), source: 'fixture' }
}

/** POST /api/memory/accept { room, plan_id } : sets accepted_at. `mode` is where the plan came from. */
export async function acceptPlan(room: string, planId: string, mode: Source): Promise<Plan> {
  if (mode === 'fixture' || forceMock()) return (await fixtures()).fixtureAccept(room, planId)
  try {
    const r = await fetchJSON<{ plan: Plan }>('memory/accept', '/api/memory/accept', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ room, plan_id: planId }),
    })
    return r.plan
  } catch (e) {
    if (e instanceof Missing) throw new Error('Accepting is not available on this preview yet.')
    throw e
  }
}
