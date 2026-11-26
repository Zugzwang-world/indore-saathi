// POST /api/memory/accept { room, plan_id }: mark the plan accepted ({ plan }; B2 item 2). The officials' plan card then
// shows each item as accepted. Writes on room `city` need x-reset-key.
import { acceptPlan } from '../../server/memory/plan.js'
import { CITY_READ_ONLY, mayWrite } from '../../server/officials/guard.js'
import { bad, errText, json, preflight, validRoom } from '../../server/util.js'

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return preflight()
    if (request.method !== 'POST') return bad('method not allowed: POST { room, plan_id }', 405)
    let b: { room?: unknown; plan_id?: unknown }
    try {
      b = (await request.json()) as typeof b
    } catch {
      return bad('body must be JSON: { room, plan_id }')
    }
    const room = typeof b.room === 'string' ? b.room : ''
    const planId = typeof b.plan_id === 'string' ? b.plan_id : ''
    if (!validRoom(room)) return bad('room: city, demo, t-xxxxxx or bench-...')
    if (!/^pl_[a-z0-9]{8}$/.test(planId)) return bad('plan_id: pl_ followed by 8 letters or digits')
    if (!mayWrite(room, request)) return bad(CITY_READ_ONLY, 403)
    try {
      const r = await acceptPlan(room, planId)
      return r.ok ? json({ plan: r.plan }) : bad(r.error, r.status)
    } catch (e) {
      return json({ error: errText(e) }, 502)
    }
  },
}
