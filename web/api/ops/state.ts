// GET /api/ops/state?room=R: everything /ops, /crew, /official and the maps need (OpsStateResponse; B7), polled every
// 2 seconds: the City Ops group, each agent's crew chat, tasks, proposals, the auto-crew toggle, whether the unasked
// brief was posted. no-store.
import { readOpsState } from '../../server/ops/store.js'
import { bad, errText, json, preflight, validRoom } from '../../server/util.js'

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return preflight()
    if (request.method !== 'GET') return bad('method not allowed', 405)
    const room = new URL(request.url).searchParams.get('room')
    if (!validRoom(room)) return bad('room: city, demo, t-xxxxxx or bench-...')
    try {
      return json(await readOpsState(room))
    } catch (e) {
      return json({ error: errText(e) }, 502)
    }
  },
}
