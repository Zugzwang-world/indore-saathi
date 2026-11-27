// POST /api/crew/turn (B7; contract/README.md, City Ops): the field crew's side of its chat with a department agent.
// In: multipart/form-data with room, agent, action ('say' | 'ack' | 'done'), task_id?, text or audio (at most 4 MB,
// transcribed with Scribe), photo (a JPEG, PNG or WebP image, at most 1.5 MB) or sample ('cleared' | 'overflowing'),
// lang?. 'done' needs a photo or a sample and runs the AI photo check. Out: CrewTurnResponse (plus the turn's trace).
// Writes on room `city` need x-reset-key.
import { AGENT_IDS, type AgentId, type Lang } from '../../shared/types.js'
import { runCrewTurn, type CrewAction } from '../../server/crew/turn.js'
import { SAMPLES, type Sample } from '../../server/crew/samples.js'
import { CITY_READ_ONLY, mayWrite } from '../../server/officials/guard.js'
import { AGENT } from '../../server/ops/store.js'
import { bad, errText, json, preflight, validRoom } from '../../server/util.js'

const MAX_AUDIO = 4 * 1024 * 1024
const MAX_PHOTO = 1.5 * 1024 * 1024
const MAX_TEXT = 1000
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const ACTIONS: CrewAction[] = ['say', 'ack', 'done']
const LANGS: Lang[] = ['hi', 'en', 'hinglish']

const str = (v: FormDataEntryValue | null) => (typeof v === 'string' ? v : '')

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return preflight()
    if (request.method !== 'POST') return bad('method not allowed: POST multipart/form-data', 405)

    let form: FormData
    try {
      form = await request.formData()
    } catch {
      return bad('expected multipart/form-data with room, agent, action and text, audio, photo or sample')
    }
    const room = str(form.get('room'))
    if (!validRoom(room)) return bad('room: city, demo, t-xxxxxx or bench-...')
    if (!mayWrite(room, request)) return bad(CITY_READ_ONLY, 403)

    const agent = str(form.get('agent')) as AgentId
    if (!AGENT_IDS.includes(agent) || !AGENT.has(agent)) return bad(`agent: one of ${AGENT_IDS.join(', ')}`)
    const action = str(form.get('action')) as CrewAction
    if (!ACTIONS.includes(action)) return bad("action: 'say', 'ack' or 'done'")
    const taskId = str(form.get('task_id')).trim() || undefined
    const langRaw = str(form.get('lang')).trim()
    if (langRaw && !LANGS.includes(langRaw as Lang)) return bad("lang: 'hi', 'en' or 'hinglish'")

    const text = str(form.get('text')).trim()
    if (text.length > MAX_TEXT) return bad(`text: at most ${MAX_TEXT} characters`, 413)
    const audio = form.get('audio')
    const audioBlob = audio instanceof Blob && audio.size > 0 ? audio : null
    if (audioBlob && audioBlob.size > MAX_AUDIO) return bad('audio: at most 4 MB', 413)

    let photo: string | undefined
    const p = form.get('photo')
    if (p instanceof Blob && p.size > 0) {
      if (p.size > MAX_PHOTO) return bad('photo: at most 1.5 MB (resize to 1280 px in the browser)', 413)
      const type = (p.type || '').toLowerCase()
      // Only raster photos: an SVG or other type served back later could run script on our site.
      if (!PHOTO_TYPES.includes(type)) return bad('photo: a JPEG, PNG or WebP image', 415)
      photo = `data:${type};base64,${Buffer.from(await p.arrayBuffer()).toString('base64')}`
    }
    const sampleRaw = str(form.get('sample')).trim()
    if (sampleRaw && !SAMPLES.includes(sampleRaw as Sample)) return bad("sample: 'cleared' or 'overflowing'")

    try {
      const r = await runCrewTurn({
        room,
        agent,
        action,
        task_id: taskId,
        text: text || undefined,
        audio: audioBlob ? { bytes: audioBlob, mime: audioBlob.type || 'audio/webm' } : undefined,
        photo,
        sample: sampleRaw ? (sampleRaw as Sample) : undefined,
        lang: langRaw ? (langRaw as Lang) : undefined,
      })
      return r.ok ? json(r.body) : bad(r.error, r.status)
    } catch (e) {
      return json({ error: errText(e) }, 502)
    }
  },
}
