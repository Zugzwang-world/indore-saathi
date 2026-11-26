// GET /api/map?room=R: the room's public pins and events (MapResponse). Public pins carry no reporters, raw text or
// photos. Cached 2 s at Vercel's edge, so many open maps share one function call.
import type { CityEvent, MapResponse, Pin } from '../shared/types.js'
import { toPublic } from '../server/merge.js'
import { listPrefix } from '../server/sharedState.js'
import { bad, errText, json, preflight, PUBLIC_CACHE, validRoom } from '../server/util.js'

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return preflight()
    if (request.method !== 'GET') return bad('method not allowed', 405)
    const room = new URL(request.url).searchParams.get('room')
    if (!validRoom(room)) return bad('room: city, demo, t-xxxxxx or bench-...')
    try {
      const [pins, events] = await Promise.all([listPrefix(room, 'pin:'), listPrefix(room, 'event:')])
      const body: MapResponse = {
        room,
        pins: pins.map((r) => toPublic(r.value as Pin)).sort((a, b) => b.last_at.localeCompare(a.last_at)),
        events: events.map((r) => r.value as CityEvent).sort((a, b) => a.starts_at.localeCompare(b.starts_at)),
        updated_at: new Date().toISOString(),
      }
      return json(body, 200, PUBLIC_CACHE)
    } catch (e) {
      return json({ error: errText(e) }, 502)
    }
  },
}
