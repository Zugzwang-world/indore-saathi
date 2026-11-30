// POST /api/ops/flow (B9; contract/README.md, "Chapter 5's flows"): run one of chapter 5's flows through the real ops
// engine in the room. In: JSON FlowRequest { room, flow, lang? } (plus `voice`, optional: speak the official's approve
// in the story's own flow). Out: NDJSON OpsEvent, the same events as /api/ops/turn, ending with `done`; each act is a
// `step` with step 'flow' (web/server/ops/flow.ts). Writes on room `city` need x-reset-key.
import { FULL_FLOWS, SHORT_FLOWS, type FlowId, type FlowRequest } from '../../shared/types.js'
import { runFlow } from '../../server/ops/flow.js'
import { asLang, ndjson } from '../../server/ops/http.js'
import { CITY_READ_ONLY, mayWrite } from '../../server/officials/guard.js'
import { readSpendCached } from '../../server/spend.js'
import { bad, json, preflight, validRoom } from '../../server/util.js'

const FLOW_IDS: FlowId[] = [...FULL_FLOWS, ...SHORT_FLOWS]

export default {
  async fetch(request: Request): Promise<Response> {
    const t0 = performance.now()
    if (request.method === 'OPTIONS') return preflight()
    // B10: GET warms this function and the spend cache (the story calls it as chapter 5 nears); no paid call, no write.
    if (request.method === 'GET') {
      const t = performance.now()
      await readSpendCached().catch(() => null)
      return json({ ok: true, warm_ms: Math.round(performance.now() - t) })
    }
    if (request.method !== 'POST') return bad('method not allowed: POST a JSON FlowRequest { room, flow, lang? }', 405)
    const raw = await request.text()
    if (raw.length > 2000) return bad('body too large', 413)
    let b: Partial<FlowRequest> & { voice?: unknown }
    try {
      b = JSON.parse(raw) ?? {}
    } catch {
      return bad('body must be JSON: { room, flow, lang? }')
    }
    const room = String(b.room ?? '')
    if (!validRoom(room)) return bad('room: city, demo, t-xxxxxx or bench-...')
    if (!FLOW_IDS.includes(b.flow as FlowId)) return bad(`flow: one of ${FLOW_IDS.join(', ')}`)
    if (!mayWrite(room, request)) return bad(CITY_READ_ONLY, 403)
    return ndjson((emit) => runFlow({ room, flow: b.flow as FlowId, lang: asLang(b.lang), voice: b.voice === true, t0 }, emit))
  },
}
