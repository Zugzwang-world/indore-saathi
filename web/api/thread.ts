// GET /api/thread?room=R&user=U: one citizen's conversation (ThreadResponse), notices from officials included. No-store.
import type { ChatMessage, ThreadResponse } from '../shared/types.js'
import { getState } from '../server/sharedState.js'
import { bad, errText, json, preflight, USER_RE, validRoom } from '../server/util.js'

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
      const v = await getState(room, `thread:${user}`)
      const body: ThreadResponse = { room, user, messages: Array.isArray(v) ? (v as ChatMessage[]) : [] }
      return json(body)
    } catch (e) {
      return json({ error: errText(e) }, 502)
    }
  },
}
