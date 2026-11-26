// POST /api/reset?room=R: clear the room and write the seeds (contract/README.md, Seeds and reset). Rooms `demo`,
// `t-*` and `bench-*` reset freely; `city` only with the header x-reset-key equal to the server's CITY_RESET_KEY (sent by
// scripts/seed/, never by the browser). `&seed=none` clears without seeding (benchmark rooms that must start bare).
import { timingSafeEqual } from 'node:crypto'
import { resetRoom } from '../server/seed.js'
import { bad, errText, json, preflight, validRoom } from '../server/util.js'

function keyMatches(given: string | null): boolean {
  const want = process.env.CITY_RESET_KEY
  if (!want || !given) return false
  const a = Buffer.from(given)
  const b = Buffer.from(want.replace(/^["']|["']$/g, ''))
  return a.length === b.length && timingSafeEqual(a, b)
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return preflight()
    if (request.method !== 'POST') return bad('method not allowed: POST /api/reset?room=', 405)
    const u = new URL(request.url)
    const room = u.searchParams.get('room')
    if (!validRoom(room)) return bad('room: city, demo, t-xxxxxx or bench-...')
    if (room === 'city' && !keyMatches(request.headers.get('x-reset-key'))) return bad('the city room resets only from scripts/seed', 403)
    try {
      const r = await resetRoom(room, u.searchParams.get('seed') === 'none')
      return json(r)
    } catch (e) {
      return json({ error: errText(e) }, 502)
    }
  },
}
