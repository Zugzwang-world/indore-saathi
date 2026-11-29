// GET /api/issue/photo?room=R&id=<report id>: a citizen's photo, only when it is public by the rule (photoIsPublic:
// the check says it matches the report and shows no people or number plates; B8, contract/README.md, Story). Anything
// else, a missing photo included, is 404, so an officials-only photo never leaves through this route. Never on /api/map.
import { photoIsPublic, type Report } from '../../shared/types.js'
import { getMany } from '../../server/sharedState.js'
import { bad, CORS, errText, json, preflight, validRoom } from '../../server/util.js'

const ID_RE = /^r_[a-z0-9]{4,16}$/
const DATA_URL = /^data:([a-z0-9.+-]+\/[a-z0-9.+-]+);base64,/i
const SERVED = new Set(['image/jpeg', 'image/png', 'image/webp'])

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return preflight()
    if (request.method !== 'GET') return bad('method not allowed', 405)
    const u = new URL(request.url)
    const room = u.searchParams.get('room')
    const id = u.searchParams.get('id') ?? ''
    if (!validRoom(room)) return bad('room: city, demo, t-xxxxxx or bench-...')
    if (!ID_RE.test(id)) return bad('id: a report id (r_...)')
    try {
      const got = await getMany(room, [`report:${id}`, `photo:${id}`])
      const report = got.get(`report:${id}`) as Report | undefined
      const photo = got.get(`photo:${id}`) as { data_url?: string } | undefined
      if (!report || report.kind === 'emergency' || !photoIsPublic(report.photo_check)) return json({ error: 'no public photo' }, 404)
      const m = typeof photo?.data_url === 'string' ? DATA_URL.exec(photo.data_url) : null
      if (!photo?.data_url || !m) return json({ error: 'no public photo' }, 404)
      const type = m[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : m[1].toLowerCase()
      if (!SERVED.has(type)) return json({ error: 'not a JPEG, PNG or WebP photo' }, 415)
      const bytes = Buffer.from(photo.data_url.slice(m[0].length), 'base64')
      return new Response(bytes, { status: 200, headers: { ...CORS, 'Content-Type': type, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, max-age=300' } })
    } catch (e) {
      return json({ error: errText(e) }, 502)
    }
  },
}
