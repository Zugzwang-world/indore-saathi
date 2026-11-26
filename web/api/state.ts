// Vercel Function: the browser's only door to shared state (DECISIONS 14). The Supabase key stays here, server-side.
//   GET  /api/state?room=R          every key of room R, newest first: { room, rows: [{ key, value, updated_at }] }
//   GET  /api/state?room=R&key=K    one value: { room, key, value }   (value is null when never written)
//   POST /api/state  { room, key, value }  insert or replace one value: { ok: true }
// GET answers are cached at Vercel's edge for 2 seconds, so many open maps share one function call and one query.
import { getState, listState, setState } from '../server/sharedState.js'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
}
const NAME = /^[A-Za-z0-9:_.\-]{1,100}$/
const MAX_VALUE_BYTES = 16_000

function bad(message: string, status = 400): Response {
  return Response.json({ error: message }, { status, headers: CORS })
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })
    try {
      if (request.method === 'GET') {
        const u = new URL(request.url)
        const room = u.searchParams.get('room') ?? ''
        const key = u.searchParams.get('key')
        if (!NAME.test(room)) return bad('room: 1 to 100 letters, digits or : _ . -')
        if (key !== null && !NAME.test(key)) return bad('key: 1 to 100 letters, digits or : _ . -')
        const body = key === null ? { room, rows: await listState(room) } : { room, key, value: (await getState(room, key)) ?? null }
        return Response.json(body, { headers: { ...CORS, 'Cache-Control': 'public, max-age=0, s-maxage=2, stale-while-revalidate=2' } })
      }
      if (request.method === 'POST') {
        const raw = await request.text()
        if (raw.length > MAX_VALUE_BYTES) return bad('body too large', 413)
        let b: { room?: unknown; key?: unknown; value?: unknown }
        try { b = JSON.parse(raw) } catch { return bad('body must be JSON: { room, key, value }') }
        if (typeof b.room !== 'string' || !NAME.test(b.room)) return bad('room: 1 to 100 letters, digits or : _ . -')
        if (typeof b.key !== 'string' || !NAME.test(b.key)) return bad('key: 1 to 100 letters, digits or : _ . -')
        if (b.value === undefined) return bad('value is required')
        await setState(b.room, b.key, b.value)
        return Response.json({ ok: true }, { headers: { ...CORS, 'Cache-Control': 'no-store' } })
      }
      return bad('method not allowed', 405)
    } catch (e) {
      return Response.json({ error: e instanceof Error ? e.message : 'state failed' }, { status: 502, headers: CORS })
    }
  },
}
