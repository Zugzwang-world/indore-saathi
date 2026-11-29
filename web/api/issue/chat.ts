// GET /api/issue/chat?room=R&pin_id=P: the chat on one issue; POST { room, pin_id, text, user }: post to it (B8, drop
// order 6; contract/README.md, Story). Each post passes scrub and the understand step's publishable check; officials'
// status updates appear in it; it locks once the pin closes (409). Out: { room, pin_id, chat, chat_locked }. no-store.
import type { Pin } from '../../shared/types.js'
import { postChat, readChat } from '../../server/report/chat.js'
import { getState } from '../../server/sharedState.js'
import { bad, errText, json, preflight, USER_RE, validRoom } from '../../server/util.js'

const PIN_RE = /^p_[a-z0-9]{4,16}$/

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return preflight()
    try {
      if (request.method === 'GET') {
        const u = new URL(request.url)
        const room = u.searchParams.get('room')
        const pinId = u.searchParams.get('pin_id') ?? ''
        if (!validRoom(room)) return bad('room: city, demo, t-xxxxxx or bench-...')
        if (!PIN_RE.test(pinId)) return bad('pin_id: a pin id (p_...)')
        const [chat, pin] = await Promise.all([readChat(room, pinId), getState(room, `pin:${pinId}`) as Promise<Pin | undefined>])
        if (!pin || pin.kind === 'emergency') return json({ error: 'no such issue in this room' }, 404)
        return json({ room, pin_id: pinId, chat, chat_locked: pin.status === 'closed' })
      }
      if (request.method !== 'POST') return bad('method not allowed', 405)
      const b = (await request.json().catch(() => null)) as { room?: string; pin_id?: string; text?: string; user?: string } | null
      if (!b || !validRoom(b.room)) return bad('room: city, demo, t-xxxxxx or bench-...')
      if (!PIN_RE.test(b.pin_id ?? '')) return bad('pin_id: a pin id (p_...)')
      if (!USER_RE.test(b.user ?? '')) return bad('user: u- or wa- followed by 6 to 32 letters or digits')
      if (typeof b.text !== 'string') return bad('text: a string')
      const r = await postChat(b.room, b.pin_id!, b.user!, b.text)
      if (!r.ok) return bad(r.error, r.status)
      return json({ room: b.room, pin_id: b.pin_id, chat: r.chat, chat_locked: false, message: r.message })
    } catch (e) {
      return json({ error: errText(e) }, 502)
    }
  },
}
