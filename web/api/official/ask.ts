// POST /api/official/ask { room, question }: an official's question about the room (AskResponse; B2 item 1). Claude
// (Sonnet 5.5, effort high) picks tools that count in code; the answer's numbers are checked against the tool results.
import { ask } from '../../server/officials/ask.js'
import { bad, errText, json, preflight, validRoom } from '../../server/util.js'

const MAX_QUESTION = 500

export default {
  async fetch(request: Request): Promise<Response> {
    const t0 = performance.now()
    if (request.method === 'OPTIONS') return preflight()
    if (request.method !== 'POST') return bad('method not allowed: POST { room, question }', 405)
    let b: { room?: unknown; question?: unknown }
    try {
      b = (await request.json()) as typeof b
    } catch {
      return bad('body must be JSON: { room, question }')
    }
    const room = typeof b.room === 'string' ? b.room : ''
    const question = typeof b.question === 'string' ? b.question.trim() : ''
    if (!validRoom(room)) return bad('room: city, demo, t-xxxxxx or bench-...')
    if (!question) return bad('question: some text')
    if (question.length > MAX_QUESTION) return bad(`question: at most ${MAX_QUESTION} characters`, 413)
    try {
      return json(await ask(room, question, t0))
    } catch (e) {
      return json({ error: errText(e) }, 502)
    }
  },
}
