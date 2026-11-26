// GET /api/memory?room=R: the city remembers (MemoryResponse; B2 item 2). The past event, the next one, the past
// event's reports in time order for the replay (each with its pin's count after it), and the plan for the next event,
// computed on the first request after a reset and stored as plan:<id>. A room without a past and a next event: 404.
// Test switches, for bench-* rooms (or with x-reset-key): `recompute=1` recomputes the plan; `test=extra_number` adds
// a number that is not in the data to the AI's wording, so the check fails and the plain template shows.
import { loadMemory } from '../server/memory/plan.js'
import { resetKeyMatches } from '../server/officials/guard.js'
import { bad, errText, json, preflight, validRoom } from '../server/util.js'

export default {
  async fetch(request: Request): Promise<Response> {
    const t0 = performance.now()
    if (request.method === 'OPTIONS') return preflight()
    if (request.method !== 'GET') return bad('method not allowed', 405)
    const u = new URL(request.url)
    const room = u.searchParams.get('room')
    if (!validRoom(room)) return bad('room: city, demo, t-xxxxxx or bench-...')
    const testing = room.startsWith('bench-') || resetKeyMatches(request.headers.get('x-reset-key'))
    const forceExtraNumber = testing && u.searchParams.get('test') === 'extra_number'
    const recompute = testing && (u.searchParams.get('recompute') === '1' || forceExtraNumber)
    try {
      const r = await loadMemory(room, { recompute, forceExtraNumber, t0 })
      return r.ok ? json(r.body) : json({ error: r.error }, r.status)
    } catch (e) {
      return json({ error: errText(e) }, 502)
    }
  },
}
