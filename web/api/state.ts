// Vercel Function: the presenter's WhatsApp room switch, and nothing else (DECISIONS 14; review, 26 Nov 2026).
//   GET  /api/state?room=_config&key=whatsapp_room   { room, key, value }   (value is null when never written)
//   POST /api/state  { room: '_config', key: 'whatsapp_room', value: 'city' | 'demo' }   { ok: true }
// Every other room or key answers 403: rooms hold reports, threads and photos, and `_spend` holds the caps, so the
// browser reads them only through the routes made for them (/api/map, /api/thread, /api/health).
import { getState, setState } from '../server/sharedState.js'
import { CORS } from '../server/util.js'

const ROOM = '_config'
const KEY = 'whatsapp_room'
const VALUES = new Set(['city', 'demo'])

function answer(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: { ...CORS, 'Cache-Control': 'no-store' } })
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })
    try {
      if (request.method === 'GET') {
        const u = new URL(request.url)
        if (u.searchParams.get('room') !== ROOM || u.searchParams.get('key') !== KEY) return answer({ error: `only ${ROOM}/${KEY}` }, 403)
        return answer({ room: ROOM, key: KEY, value: (await getState(ROOM, KEY)) ?? null })
      }
      if (request.method === 'POST') {
        const raw = await request.text()
        if (raw.length > 1000) return answer({ error: 'body too large' }, 413)
        let b: { room?: unknown; key?: unknown; value?: unknown }
        try {
          b = JSON.parse(raw)
        } catch {
          return answer({ error: `body must be JSON: { room: '${ROOM}', key: '${KEY}', value: 'city' | 'demo' }` }, 400)
        }
        if (b.room !== ROOM || b.key !== KEY) return answer({ error: `only ${ROOM}/${KEY}` }, 403)
        if (typeof b.value !== 'string' || !VALUES.has(b.value)) return answer({ error: "value: 'city' or 'demo'" }, 403)
        await setState(ROOM, KEY, b.value)
        return answer({ ok: true })
      }
      return answer({ error: 'method not allowed' }, 405)
    } catch (e) {
      return answer({ error: e instanceof Error ? e.message : 'state failed' }, 502)
    }
  },
}
