// POST /api/official/action: assign a pin to a team, or close it with a photo (ActionRequest → ActionResponse; B2 item
// 1). Every reporter of the pin gets a notice in their own language; `notified` counts deliveries. Writes on room
// `city` need x-reset-key (the UI shows city read-only).
import { parseAction, runAction } from '../../server/officials/actions.js'
import { CITY_READ_ONLY, mayWrite } from '../../server/officials/guard.js'
import { bad, errText, json, preflight, validRoom } from '../../server/util.js'

const MAX_BODY = 2.3 * 1024 * 1024 // a 1.5 MB photo as base64, plus the rest

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return preflight()
    if (request.method !== 'POST') return bad('method not allowed: POST a JSON ActionRequest', 405)
    const raw = await request.text()
    if (raw.length > MAX_BODY) return bad('body too large: the photo is at most 1.5 MB', 413)
    let body: unknown
    try {
      body = JSON.parse(raw)
    } catch {
      return bad('body must be JSON: { room, pin_id, action, team?, note?, photo? }')
    }
    const p = parseAction(body)
    if (!p.ok) return bad(p.error)
    if (!validRoom(p.req.room)) return bad('room: city, demo, t-xxxxxx or bench-...')
    if (!mayWrite(p.req.room, request)) return bad(CITY_READ_ONLY, 403)
    try {
      const r = await runAction(p.req)
      return r.ok ? json(r.body) : bad(r.error, r.status)
    } catch (e) {
      return json({ error: errText(e) }, 502)
    }
  },
}
