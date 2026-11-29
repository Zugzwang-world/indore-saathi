// POST /api/guide: chapter 2's tour guide (B9 SCENE lane; contract/README.md, "The guide"; types GuideEvent).
// In: JSON or multipart/form-data with room, and one of question_id (a tappable question: its stored answer, no AI),
// text (at most 400 characters) or audio (at most 4 MB); optional lang (the tappable answer's language) and voice=1.
// Out: application/x-ndjson, one GuideEvent a line: heard (audio), answer, audio (voice), done. Sonnet 5.5 at low effort
// through the turn's SpendLedger; voice through eleven.ts with the live model. At the cap the tappable answers still
// work (text, and a cached clip if this instance has one); a free question gets "I don't know" plus the notice.
import type { GuideAnswer, GuideEvent, Lang, TraceStep } from '../shared/types.js'
import { VOICE } from '../server/content.js'
import { ElevenCapError, STT_MODEL, stt, tts } from '../server/eleven.js'
import { askGuide, cachedClip, dontKnow, findQuestion, GUIDE_CAP_NOTICE, GUIDE_EFFORT, GUIDE_MODEL, keepClip, storedAnswer } from '../server/guide/guide.js'
import { claudeCost, peekSpend, readSpendCached, scribeCost, SpendLedger, ttsCost, ZERO_SPEND } from '../server/spend.js'
import { guessLang, unclearTranscript } from '../server/text.js'
import { bad, CORS, errText, istDate, json, preflight, validRoom } from '../server/util.js'

const MAX_AUDIO = 4 * 1024 * 1024
const MAX_TEXT = 400
const LANGS: Lang[] = ['en', 'hi', 'hinglish']

interface GuideInput { room: string; question_id: string; text: string; audio: Blob | null; lang: Lang; voice: boolean }

async function readInput(request: Request): Promise<GuideInput | Response> {
  const type = request.headers.get('content-type') ?? ''
  let get: (k: string) => string
  let audio: Blob | null = null
  try {
    if (type.includes('application/json')) {
      const b = (await request.json()) as Record<string, unknown>
      get = (k) => (typeof b[k] === 'string' || typeof b[k] === 'number' || typeof b[k] === 'boolean' ? String(b[k]) : '')
    } else {
      const form = await request.formData()
      get = (k) => { const v = form.get(k); return typeof v === 'string' ? v : '' }
      const a = form.get('audio')
      audio = a instanceof Blob && a.size > 0 ? a : null
    }
  } catch {
    return bad('expected JSON or multipart/form-data with room and question_id, text or audio')
  }
  const room = get('room')
  if (!validRoom(room)) return bad('room: city, demo, t-xxxxxx or bench-...')
  const text = get('text').trim()
  if (text.length > MAX_TEXT) return bad(`text: at most ${MAX_TEXT} characters`, 413)
  if (audio && audio.size > MAX_AUDIO) return bad('audio: at most 4 MB', 413)
  const question_id = get('question_id').trim()
  if (!question_id && !text && !audio) return bad('send question_id, text or audio')
  const l = get('lang') as Lang
  return { room, question_id, text, audio, lang: LANGS.includes(l) ? l : 'en', voice: get('voice') === '1' || get('voice') === 'true' }
}

export default {
  async fetch(request: Request): Promise<Response> {
    const t0 = performance.now()
    if (request.method === 'OPTIONS') return preflight()
    // GET warms the function and the spend cache (the phone calls it when it opens).
    if (request.method === 'GET') {
      await readSpendCached().catch(() => null)
      return json({ ok: true })
    }
    if (request.method !== 'POST') return bad('method not allowed: POST', 405)
    const input = await readInput(request)
    if (input instanceof Response) return input

    const enc = new TextEncoder()
    let closed = false
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        const emit = (ev: GuideEvent) => {
          if (closed) return
          try { controller.enqueue(enc.encode(JSON.stringify(ev) + '\n')) } catch { closed = true }
        }
        run(input, emit, t0)
          .catch((e) => emit({ type: 'error', message: errText(e).slice(0, 200) }))
          .finally(() => {
            if (closed) return
            closed = true
            try { controller.close() } catch { /* the client left */ }
          })
      },
      cancel() { closed = true },
    })
    return new Response(stream, {
      headers: { ...CORS, 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store, no-transform', 'X-Accel-Buffering': 'no' },
    })
  },
}

async function run(input: GuideInput, emit: (ev: GuideEvent) => void, t0: number) {
  const since = () => Math.round(performance.now() - t0)
  const trace: TraceStep[] = []
  const day = istDate()
  const known = peekSpend(day)
  const ledger = new SpendLedger(known ?? ZERO_SPEND(), day)
  if (!known) await readSpendCached(day).then((s) => ledger.setBase(s), () => {})
  const wantVoice = input.voice || !!input.audio

  const answerWith = (answer: GuideAnswer) => emit({ type: 'answer', answer, ms: since() })

  /** The spoken answer: a clip this instance already made, else one new clip through the ledger. */
  const say = async (text: string) => {
    if (!wantVoice) return
    const model = VOICE.model_live || 'eleven_v4_turbo'
    const hit = cachedClip(text)
    let bytes = hit
    const t = performance.now()
    if (!bytes) {
      const voiceId = VOICE.voice_id || (process.env.SAATHI_VOICE_ID ?? '').trim()
      if (!voiceId) { trace.push({ step: 'voice', model, ms: 0, ok: false, detail: { reason: 'no voice_id' } }); return }
      if (ledger.blocked('elevenlabs', ttsCost(text.length, model))) { trace.push({ step: 'voice', model, ms: 0, ok: false, detail: { reason: 'cap' } }); return }
      try {
        bytes = await tts(text, { voiceId, modelId: model, outputFormat: VOICE.output_format || 'mp3_44100_64' })
        ledger.add('elevenlabs', ttsCost(text.length, model))
        keepClip(text, bytes)
      } catch (e) {
        trace.push({ step: 'voice', model, ms: Math.round(performance.now() - t), ok: false, detail: { error: errText(e).slice(0, 120), cap: e instanceof ElevenCapError } })
        return
      }
    }
    trace.push({ step: 'voice', model, ms: Math.round(performance.now() - t), ok: true, detail: { chars: text.length, cached: !!hit } })
    emit({ type: 'audio', audio_url: `data:audio/mpeg;base64,${Buffer.from(bytes).toString('base64')}`, ms: since() })
  }

  try {
    // ---- a tappable question: its stored, grounded answer, no AI
    if (input.question_id) {
      const q = findQuestion(input.question_id)
      if (!q) { emit({ type: 'error', message: `unknown question_id: ${input.question_id}` }); return }
      const a = storedAnswer(q, input.lang)
      trace.push({ step: 'guide', ms: 0, ok: true, detail: { question_id: q.id, stored: true, from: a.from } })
      answerWith(a)
      await say(a.text)
      return
    }

    // ---- a spoken question: transcribe first
    let text = input.text
    let sttLang: string | null = null
    if (!text && input.audio) {
      const est = scribeCost(input.audio.size / 16_000)
      if (ledger.blocked('elevenlabs', est) || ledger.blocked('anthropic', 0)) {
        trace.push({ step: 'transcribe', model: STT_MODEL, ms: 0, ok: false, detail: { reason: 'cap' } })
        trace.push({ step: 'cap', ms: 0, ok: true })
        answerWith({ text: `${dontKnow('en')} ${GUIDE_CAP_NOTICE}`, lang: 'en', known: false, fact_ids: [], from: 'none' })
        return
      }
      const t = performance.now()
      const h = await stt(input.audio, input.audio.type || 'audio/webm')
      ledger.add('elevenlabs', scribeCost(h.seconds))
      const ms = Math.round(performance.now() - t)
      const unclear = unclearTranscript(h)
      trace.push({ step: 'transcribe', model: STT_MODEL, ms, ok: !unclear, detail: { language: h.language, ...(unclear ? { unclear } : {}) } })
      if (unclear) {
        answerWith({ text: "I couldn't hear that clearly. Please ask again, a little closer to the phone, or type it.", lang: 'en', known: false, fact_ids: [], from: 'none' })
        return
      }
      text = h.text
      sttLang = h.language
      emit({ type: 'heard', text, lang: guessLang(text, sttLang), ms: since() })
    }

    // ---- a free question: Sonnet 5.5 at low effort, only the fact sheet, the stall and the events
    const lang = guessLang(text, sttLang)
    if (ledger.blocked('anthropic', 0.01)) {
      trace.push({ step: 'guide', model: GUIDE_MODEL, effort: GUIDE_EFFORT, ms: 0, ok: false, detail: { reason: 'cap' } })
      trace.push({ step: 'cap', ms: 0, ok: true })
      answerWith({ text: `${dontKnow(lang)} ${GUIDE_CAP_NOTICE}`, lang, known: false, fact_ids: [], from: 'none' })
      return
    }
    try {
      const r = await askGuide(text, lang)
      ledger.add('anthropic', claudeCost(r.usage))
      trace.push({ step: 'guide', model: r.model, effort: GUIDE_EFFORT, ms: r.ms, ok: true, detail: { known: r.answer.known, from: r.answer.from, facts: r.answer.fact_ids.join(',') } })
      answerWith(r.answer)
      await say(r.answer.text)
    } catch (e) {
      const usage = (e as { usage?: Parameters<typeof claudeCost>[0] }).usage
      if (usage) ledger.add('anthropic', claudeCost(usage))
      trace.push({ step: 'guide', model: GUIDE_MODEL, effort: GUIDE_EFFORT, ms: 0, ok: false, detail: { error: errText(e).slice(0, 120) } })
      answerWith({ text: dontKnow(lang), lang, known: false, fact_ids: [], from: 'none', model: GUIDE_MODEL, effort: GUIDE_EFFORT })
    }
  } finally {
    await ledger.flush().catch((e) => console.error(`[guide] spend write: ${errText(e)}`))
    emit({ type: 'done', trace, total_ms: since() })
  }
}
