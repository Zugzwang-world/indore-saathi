// POST /api/ops/turn: the official speaks or types to the chief agent (B7; contract/README.md, City Ops, The chief
// agent). In: multipart room, text or audio (at most 4 MB), lang?, voice=1?. Out: NDJSON OpsEvent: heard (audio), the
// official's message, the chief's reply, the agents' lines, tasks, audio, done. Writes on room `city` need x-reset-key.
import { runChief } from '../../server/ops/chief.js'
import { asLang, ndjson } from '../../server/ops/http.js'
import { CITY_READ_ONLY, mayWrite } from '../../server/officials/guard.js'
import { readSpendCached, SpendLedger } from '../../server/spend.js'
import { chiefFiller } from '../../server/ops/voice.js'
import { bad, json, preflight, validRoom } from '../../server/util.js'

const MAX_AUDIO = 4 * 1024 * 1024
const MAX_TEXT = 1000
const str = (v: FormDataEntryValue | null) => (typeof v === 'string' ? v : '')

export default {
  async fetch(request: Request): Promise<Response> {
    const t0 = performance.now()
    if (request.method === 'OPTIONS') return preflight()
    // B10: GET warms this function and the spend cache (the story calls it as chapter 5 nears); no paid call, no write.
    if (request.method === 'GET') {
      const t = performance.now()
      const spend = await readSpendCached().catch(() => null)
      // `voice`: the chief's filler may play (a voice id, and ElevenLabs not at its cap), so the page can start it at the tap.
      const voice = spend ? chiefFiller('en', new SpendLedger(spend)) !== null : false
      return json({ ok: true, warm_ms: Math.round(performance.now() - t), voice })
    }
    if (request.method !== 'POST') return bad('method not allowed: POST multipart/form-data', 405)
    let form: FormData
    try {
      form = await request.formData()
    } catch {
      return bad('expected multipart/form-data with room and text or audio')
    }
    const room = str(form.get('room'))
    if (!validRoom(room)) return bad('room: city, demo, t-xxxxxx or bench-...')
    if (!mayWrite(room, request)) return bad(CITY_READ_ONLY, 403)
    const text = str(form.get('text')).trim()
    if (text.length > MAX_TEXT) return bad(`text: at most ${MAX_TEXT} characters`, 413)
    const audio = form.get('audio')
    const audioBlob = audio instanceof Blob && audio.size > 0 ? audio : null
    if (audioBlob && audioBlob.size > MAX_AUDIO) return bad('audio: at most 4 MB', 413)
    if (!text && !audioBlob) return bad('send text or audio')
    return ndjson((emit) =>
      runChief(
        {
          room,
          text: text || undefined,
          audio: audioBlob ? { bytes: audioBlob, mime: audioBlob.type || 'audio/webm' } : undefined,
          lang: asLang(str(form.get('lang'))),
          voice: str(form.get('voice')) === '1',
          t0,
        },
        emit,
      ),
    )
  },
}
