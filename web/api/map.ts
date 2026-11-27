// GET /api/map?room=R: the room's public pins and events (MapResponse). Public pins carry no reporters, raw text or
// photos, and emergencies are left out (officials-only, B7). Cached 2 s at Vercel's edge, so many open maps share one
// function call.
import { PUBLIC_KINDS, type CityEvent, type MapResponse, type Pin } from '../shared/types.js'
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
        // B7: emergencies are officials-only (never on the public map), like citizens' photos.
        pins: pins
          .map((r) => r.value as Pin)
          .filter((p) => PUBLIC_KINDS.includes(p.kind))
          .map(toPublic)
          .sort((a, b) => b.last_at.localeCompare(a.last_at)),
        events: events.map((r) => r.value as CityEvent).sort((a, b) => a.starts_at.localeCompare(b.starts_at)),
        updated_at: new Date().toISOString(),
      }
      return json(body, 200, PUBLIC_CACHE)
    } catch (e) {
      return json({ error: errText(e) }, 502)
    }
  },
}
