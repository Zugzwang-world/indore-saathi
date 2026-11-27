// POST /api/ops/open { room, lang, voice? }: the chief's unasked posts when /ops opens (B7; contract/README.md, City
// Ops, Routes). NDJSON OpsEvent: the brief, the plan card, two lessons, then `audio` for the brief when voice; once per
// room since its reset, else only `done`. Writes on room `city` need x-reset-key.
import { asLang, ndjson } from '../../server/ops/http.js'
import { runOpen } from '../../server/ops/open.js'
import { CITY_READ_ONLY, mayWrite } from '../../server/officials/guard.js'
import { bad, preflight, validRoom } from '../../server/util.js'

export default {
  async fetch(request: Request): Promise<Response> {
    const t0 = performance.now()
    if (request.method === 'OPTIONS') return preflight()
    if (request.method !== 'POST') return bad('method not allowed: POST { room, lang, voice? }', 405)
    const raw = await request.text()
    if (raw.length > 2000) return bad('body too large', 413)
    let b: { room?: unknown; lang?: unknown; voice?: unknown }
    try {
      b = JSON.parse(raw || '{}')
    } catch {
      return bad('body must be JSON: { room, lang, voice? }')
    }
    const room = typeof b.room === 'string' ? b.room : ''
    if (!validRoom(room)) return bad('room: city, demo, t-xxxxxx or bench-...')
    if (!mayWrite(room, request)) return bad(CITY_READ_ONLY, 403)
    const lang = asLang(b.lang) === 'hi' ? 'hi' : 'en'
    return ndjson((emit) => runOpen({ room, lang, voice: b.voice === true || b.voice === 1 || b.voice === '1', t0 }, emit))
  },
}
