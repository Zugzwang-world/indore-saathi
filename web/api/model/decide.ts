// POST /api/model/decide { room, decision_id, lang? } (DecideRequest → DecideResponse; B8): Approve on a decision card.
// Its tasks are created in City Ops (a `source: 'model'` proposal, or the room's existing event plan proposal for the
// event card), approved and dispatched through the existing ops functions; then the auto crew in waitUntil (demo and
// bench rooms only). Writes on room `city` need x-reset-key. Code only, no AI.
import { waitUntil } from '@vercel/functions'
import { runAutoCrew } from '../../server/crew/auto.js'
import { decide } from '../../server/model/decide.js'
import { CITY_READ_ONLY, mayWrite } from '../../server/officials/guard.js'
import { asLang } from '../../server/ops/http.js'
import { bad, errText, json, preflight, validRoom } from '../../server/util.js'

const DECISION_RE = /^d_[a-z0-9]{8}$/

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return preflight()
    if (request.method !== 'POST') return bad('method not allowed: POST { room, decision_id, lang? }', 405)
    const raw = await request.text()
    if (raw.length > 2000) return bad('body too large', 413)
    let b: { room?: unknown; decision_id?: unknown; lang?: unknown }
    try {
      b = JSON.parse(raw || '{}')
    } catch {
      return bad('body must be JSON: { room, decision_id, lang? }')
    }
    const room = typeof b.room === 'string' ? b.room : ''
    if (!validRoom(room)) return bad('room: city, demo, t-xxxxxx or bench-...')
    if (typeof b.decision_id !== 'string' || !DECISION_RE.test(b.decision_id)) return bad('decision_id: d_ followed by 8 letters or digits')
    if (!mayWrite(room, request)) return bad(CITY_READ_ONLY, 403)
    try {
      const r = await decide(room, b.decision_id, asLang(b.lang))
      if (!r.ok) return bad(r.error, r.status)
      if (r.dispatched.length) waitUntil(runAutoCrew(room, r.dispatched).catch((e) => console.error(`[model decide] auto crew: ${errText(e)}`)))
      return json(r.body)
    } catch (e) {
      return json({ error: errText(e) }, 502)
    }
  },
}
