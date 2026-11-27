// TEMPORARY (CREW-API lane testing only; deleted before hand-back). POST { room, pin? } on a preview writes a dispatched
// Sanitation task at the BCC food court: on the room's open garbage pin there when pin is true, else with no pin.
// GET ?room= reads the room's ops state. Refused on production and on `city`.
import type { Pin, Task } from '../../shared/types.js'
import { PLACE_BY_ID } from '../../server/content.js'
import { opsId, putTask, readOpsState } from '../../server/ops/store.js'
import { listPrefix } from '../../server/sharedState.js'
import { bad, json, preflight, validRoom } from '../../server/util.js'

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return preflight()
    if (process.env.VERCEL_ENV === 'production') return bad('not on production', 404)
    if (request.method === 'GET') {
      const r = new URL(request.url).searchParams.get('room')
      if (!validRoom(r)) return bad('room')
      return json(await readOpsState(r))
    }
    if (request.method !== 'POST') return bad('POST { room, pin? }', 405)
    const b = (await request.json().catch(() => ({}))) as { room?: string; pin?: boolean }
    const room = b.room ?? ''
    if (!validRoom(room) || room === 'city') return bad('room: demo, t-* or bench-*')
    const place = PLACE_BY_ID.get('bcc-food-court')!
    let pin: Pin | undefined
    if (b.pin) {
      pin = (await listPrefix(room, 'pin:')).map((r) => r.value as Pin).find((p) => p.kind === 'garbage' && p.place_id === 'bcc-food-court' && p.status !== 'closed')
      if (!pin) return bad('no open garbage pin at the BCC food court in this room', 404)
    }
    const now = new Date().toISOString()
    const task: Task = {
      id: opsId('t'),
      room,
      ...(pin ? { pin_id: pin.id } : {}),
      agent: 'sanitation',
      kind: 'garbage',
      place_id: place.id,
      place_name: place.name_en,
      lat: pin?.lat ?? place.lat,
      lon: pin?.lon ?? place.lon,
      what_en: `4 extra sweepers at ${place.name_en}`,
      crew_size: 4,
      counted_size: 4,
      unit_en: 'sweepers',
      from_time: '22:00',
      source: 'plan',
      order: 1,
      status: 'dispatched',
      notes: [{ at: now, text: 'Test task written by the CREW-API lane' }],
      created_at: now,
      approved_at: now,
      dispatched_at: now,
    }
    await putTask(room, task)
    return json({ task })
  },
}
