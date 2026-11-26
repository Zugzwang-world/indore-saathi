// GET /api/wa-outbox?limit=20: the recorded outbound WhatsApp calls (OutboxResponse), newest first, for /presenter.
// Each entry names the user by its anonymous id ('wa-' + 10 hex), never by number.
import type { OutboxResponse } from '../shared/types.js'
import { listOutbox } from '../server/whatsapp/db.js'
import { bad, errText, json, preflight, PUBLIC_CACHE } from '../server/util.js'

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return preflight()
    if (request.method !== 'GET') return bad('method not allowed', 405)
    const raw = Number(new URL(request.url).searchParams.get('limit') ?? 20)
    const limit = Number.isFinite(raw) ? Math.min(100, Math.max(1, Math.floor(raw))) : 20
    try {
      const body: OutboxResponse = { entries: await listOutbox(limit) }
      return json(body, 200, PUBLIC_CACHE)
    } catch (e) {
      return json({ error: errText(e) }, 502)
    }
  },
}
