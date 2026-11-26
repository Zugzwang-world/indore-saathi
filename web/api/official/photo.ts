// GET /api/official/photo?room=R&id=ID: a stored photo as an image. `id` is a report id (a citizen's photo, for the
// officials' dashboard) or `close:<pin id>` (the official's close photo, which the pin's reporters see in their thread
// as proof it was fixed). No photo is ever on /api/map.
import { getState } from '../../server/sharedState.js'
import { bad, CORS, errText, json, preflight, validRoom } from '../../server/util.js'

const ID_RE = /^(r_[a-z0-9]{4,16}|close:p_[a-z0-9]{4,16})$/
const DATA_URL = /^data:([a-z0-9.+-]+\/[a-z0-9.+-]+);base64,/i
/** Only these are served; anything else stored under a photo key answers 415. */
const SERVED = new Set(['image/jpeg', 'image/png', 'image/webp'])

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return preflight()
    if (request.method !== 'GET') return bad('method not allowed', 405)
    const u = new URL(request.url)
    const room = u.searchParams.get('room')
    const id = u.searchParams.get('id') ?? ''
    if (!validRoom(room)) return bad('room: city, demo, t-xxxxxx or bench-...')
    if (!ID_RE.test(id)) return bad('id: a report id (r_...) or close:<pin id>')
    try {
      const v = (await getState(room, `photo:${id}`)) as { data_url?: string } | undefined
      const m = typeof v?.data_url === 'string' ? DATA_URL.exec(v.data_url) : null
      if (!v?.data_url || !m) return json({ error: 'no photo' }, 404)
      const type = m[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : m[1].toLowerCase()
      if (!SERVED.has(type)) return json({ error: 'not a JPEG, PNG or WebP photo' }, 415)
      const bytes = Buffer.from(v.data_url.slice(m[0].length), 'base64')
      // The close photo's link carries a version (the close time), so a short private cache is safe across resets.
      return new Response(bytes, { status: 200, headers: { ...CORS, 'Content-Type': type, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, max-age=300' } })
    } catch (e) {
      return json({ error: errText(e) }, 502)
    }
  },
}
