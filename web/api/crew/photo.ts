// GET /api/crew/photo?room=R&key=photo:task:<task id>:<attempt> (B7): a crew's "done" photo as an image, for City Ops
// and the crew chat (officials and crew only; never on /api/map). The verified one is also stored as the pin's close
// photo, which the reporters see through /api/official/photo. No-store: a reset room reuses no keys, but stays fresh.
import { getState } from '../../server/sharedState.js'
import { bad, CORS, errText, json, preflight, validRoom } from '../../server/util.js'

const KEY_RE = /^photo:task:t_[a-z0-9]{8}:\d{1,3}$/
const DATA_URL = /^data:([a-z0-9.+-]+\/[a-z0-9.+-]+);base64,/i
const SERVED = new Set(['image/jpeg', 'image/png', 'image/webp'])

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return preflight()
    if (request.method !== 'GET') return bad('method not allowed', 405)
    const u = new URL(request.url)
    const room = u.searchParams.get('room')
    const key = u.searchParams.get('key') ?? ''
    if (!validRoom(room)) return bad('room: city, demo, t-xxxxxx or bench-...')
    if (!KEY_RE.test(key)) return json({ error: 'key: photo:task:<task id>:<attempt>' }, 404)
    try {
      const v = (await getState(room, key)) as { data_url?: string } | undefined
      const m = typeof v?.data_url === 'string' ? DATA_URL.exec(v.data_url) : null
      if (!v?.data_url || !m) return json({ error: 'no photo' }, 404)
      const type = m[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : m[1].toLowerCase()
      if (!SERVED.has(type)) return json({ error: 'not a JPEG, PNG or WebP photo' }, 415)
      const bytes = Buffer.from(v.data_url.slice(m[0].length), 'base64')
      return new Response(bytes, { status: 200, headers: { ...CORS, 'Content-Type': type, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' } })
    } catch (e) {
      return json({ error: errText(e) }, 502)
    }
  },
}
