// POST /api/story/join { room, pin_id } → { pin, joins, capped?, text?, lang? } (B12, ROOM, C3; contract/README.md,
// "B12: the neighbours join"). One simulated neighbour's report joins the presenter's own open pin through the merge
// code. No AI call, no spend. Only in t-*, demo and bench-* rooms, only on a pin a person made, at most 12 joins a pin.
import { joinNeighbour } from '../../server/story/join.js'
import { bad, errText, json, preflight, validRoom } from '../../server/util.js'

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return preflight()
    if (request.method !== 'POST') return bad('method not allowed: POST { room, pin_id }', 405)
    const raw = await request.text()
    if (raw.length > 500) return bad('body too large', 413)
    let b: { room?: unknown; pin_id?: unknown }
    try {
      b = JSON.parse(raw || '{}')
    } catch {
      return bad('body must be JSON: { room, pin_id }')
    }
    const room = typeof b.room === 'string' ? b.room : ''
    const pinId = typeof b.pin_id === 'string' ? b.pin_id : ''
    if (!validRoom(room)) return bad('room: demo, t-xxxxxx or bench-...')
    if (!/^p_[a-z0-9]{4,20}$/.test(pinId)) return bad('pin_id: a pin id (p_...)')
    try {
      const r = await joinNeighbour(room, pinId)
      return r.ok ? json(r.body) : bad(r.error, r.status)
    } catch (e) {
      return json({ error: errText(e) }, 502)
    }
  },
}
