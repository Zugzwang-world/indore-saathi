// GET /api/issue/pin?room=R&id=P: the issue page behind any pin (IssueResponse; B8, contract/README.md, Story). The
// public pin, the count of people, the public photos and the status timeline. No reporters, no raw text. Emergency
// pins are officials-only: 404. no-store (the sheet polls it while open).
import { buildIssue } from '../../server/report/issue.js'
import { bad, errText, json, preflight, validRoom } from '../../server/util.js'

const PIN_RE = /^p_[a-z0-9]{4,16}$/

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return preflight()
    if (request.method !== 'GET') return bad('method not allowed', 405)
    const u = new URL(request.url)
    const room = u.searchParams.get('room')
    const id = u.searchParams.get('id') ?? ''
    if (!validRoom(room)) return bad('room: city, demo, t-xxxxxx or bench-...')
    if (!PIN_RE.test(id)) return bad('id: a pin id (p_...)')
    try {
      const issue = await buildIssue(room, id)
      if (!issue) return json({ error: 'no such pin in this room' }, 404)
      return json(issue)
    } catch (e) {
      return json({ error: errText(e) }, 502)
    }
  },
}
