// GET /api/official/queue?room=R: the officials' queue (QueueResponse; B2 item 1). Open and assigned pins first, then
// pins closed in the last 24 hours; within each, urgency high first, then count, then the latest report. Each pin
// carries its reports in their original words. Officials' dashboard only: never on /api/map.
import { buildQueue, loadRoom } from '../../server/officials/data.js'
import { bad, errText, json, preflight, validRoom } from '../../server/util.js'

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return preflight()
    if (request.method !== 'GET') return bad('method not allowed', 405)
    const room = new URL(request.url).searchParams.get('room')
    if (!validRoom(room)) return bad('room: city, demo, t-xxxxxx or bench-...')
    try {
      return json(buildQueue(room, await loadRoom(room)))
    } catch (e) {
      return json({ error: errText(e) }, 502)
    }
  },
}
