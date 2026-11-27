// B7: the NDJSON answer of /api/ops/open and /api/ops/turn, one OpsEvent a line, flushed as each is emitted (like
// /api/turn). The work still finishes its writes when the client leaves.
import type { OpsEvent } from '../../shared/types.js'
import { CORS } from '../util.js'

export function ndjson(run: (emit: (e: OpsEvent) => void) => Promise<void>): Response {
  const enc = new TextEncoder()
  let closed = false
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const emit = (e: OpsEvent) => {
        if (closed) return
        try {
          controller.enqueue(enc.encode(JSON.stringify(e) + '\n'))
        } catch {
          closed = true
        }
      }
      run(emit)
        .catch((e) => emit({ type: 'error', message: e instanceof Error ? e.message : 'City Ops failed' }))
        .finally(() => {
          if (closed) return
          closed = true
          try {
            controller.close()
          } catch {
            // closed by the client
          }
        })
    },
    cancel() {
      closed = true
    },
  })
  return new Response(stream, {
    headers: { ...CORS, 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store, no-transform', 'X-Accel-Buffering': 'no' },
  })
}

export const LANGS = ['hi', 'en', 'hinglish'] as const
export const asLang = (v: unknown) => (LANGS.includes(v as (typeof LANGS)[number]) ? (v as (typeof LANGS)[number]) : undefined)
