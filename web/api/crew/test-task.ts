// TEMPORARY (CREW-API lane testing only; deleted before hand-back). POST { room, auto? } on a preview: writes a
// dispatched Sanitation task for the room's open garbage pin at the BCC food court (what OPS-API's dispatch will do),
// and with auto=true runs the auto crew after it, as OPS-API will in waitUntil. Refused on production and on `city`.
import { waitUntil } from '@vercel/functions'
import type { Pin, Task } from '../../shared/types.js'
import { runAutoCrew } from '../../server/crew/auto.js'
import { setTestSample } from '../../server/crew/samples.js'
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
    if (request.method !== 'POST') return bad('POST { room, auto? }', 405)
    const b = (await request.json().catch(() => ({}))) as { room?: string; auto?: boolean; cleared?: string }
    if (typeof b.cleared === 'string' && b.cleared.startsWith('data:image/jpeg;base64,')) setTestSample('cleared', b.cleared)
    const room = b.room ?? ''
    if (!validRoom(room) || room === 'city') return bad('room: demo, t-* or bench-*')
    const pins = (await listPrefix(room, 'pin:')).map((r) => r.value as Pin)
    const pin = pins.find((p) => p.kind === 'garbage' && p.place_id === 'bcc-food-court' && p.status !== 'closed') ?? pins.find((p) => p.kind === 'garbage' && p.status !== 'closed')
    if (!pin) return bad('no open garbage pin in this room', 404)
    const now = new Date().toISOString()
    const task: Task = {
      id: opsId('t'),
      room,
      pin_id: pin.id,
      agent: 'sanitation',
      kind: 'garbage',
      ...(pin.place_id ? { place_id: pin.place_id } : {}),
      place_name: pin.place_name,
      lat: pin.lat,
      lon: pin.lon,
      what_en: `4 extra sweepers at ${pin.place_name}`,
      crew_size: 4,
      counted_size: 4,
      unit_en: 'sweepers',
      from_time: '22:00',
      source: 'pin',
      order: 1,
      status: 'dispatched',
      notes: [{ at: now, text: 'Test task written by the CREW-API lane' }],
      created_at: now,
      approved_at: now,
      dispatched_at: now,
    }
    await putTask(room, task)
    if (b.auto) waitUntil(runAutoCrew(room, [task]))
    return json({ task, pin_id: pin.id })
  },
}
