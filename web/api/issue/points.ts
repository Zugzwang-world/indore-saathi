// GET /api/issue/points?room=R&user=U: this device's Saathi points in the room (PointsResponse; B8, contract/README.md,
// Story). Labelled simulated, no leaderboard. The stall's offer unlocks at OFFER_UNLOCK_POINTS. no-store.
import { readPoints } from '../../server/report/points.js'
import { bad, errText, json, preflight, USER_RE, validRoom } from '../../server/util.js'

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return preflight()
    if (request.method !== 'GET') return bad('method not allowed', 405)
    const u = new URL(request.url)
    const room = u.searchParams.get('room')
    const user = u.searchParams.get('user') ?? ''
    if (!validRoom(room)) return bad('room: city, demo, t-xxxxxx or bench-...')
    if (!USER_RE.test(user)) return bad('user: u- or wa- followed by 6 to 32 letters or digits')
    try {
      return json(await readPoints(room, user))
    } catch (e) {
      return json({ error: errText(e) }, 502)
    }
  },
}
