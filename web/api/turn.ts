// POST /api/turn: the Saathi chat's adapter to the assistant core (contract/README.md, Routes and "The turn").
// In: multipart/form-data with room, user, text or audio (at most 2.9 MB), optional lat and lon (a shared pin), optional
// photo (an image, at most 1.5 MB, officials only), optional voice=1. Out: application/x-ndjson, one TurnEvent a line,
// flushed as each step finishes.
// B8 (contract/README.md, Story): optional `place_id` (a places.json id from the story; ignored when not listed),
// `photo_sample=1` (the labelled sample stand-in); the photo is stamped with this function's receive time; a turn with
// only a photo joins the user's latest report within 10 minutes.
import { LANG_HINTS, type LangHint, type TurnEvent } from '../shared/types.js'
import { runTurn, type TurnInput } from '../server/assistant/turn.js'
import { PLACE_BY_ID } from '../server/content.js'
import { readSpendCached } from '../server/spend.js'
import { bad, CORS, json, preflight, USER_RE, validRoom } from '../server/util.js'

const MAX_AUDIO = 2.9 * 1024 * 1024 // with a 1.5 MB photo, under Vercel's 4.5 MB request limit
const MAX_PHOTO = 1.5 * 1024 * 1024
const MAX_TEXT = 2000

const str = (v: FormDataEntryValue | null) => (typeof v === 'string' ? v : '')

export default {
  async fetch(request: Request): Promise<Response> {
    const t0 = performance.now()
    // B8: the photo's "taken live" time is when the request arrived here, not the phone's clock.
    const receivedAt = new Date().toISOString()
    if (request.method === 'OPTIONS') return preflight()
    // GET /api/turn warms this function and its database connection (the chat can call it when it opens), so the
    // first voice note does not pay for a cold start. It also fills the spend cache the first paid call checks.
    if (request.method === 'GET') {
      const t = performance.now()
      await readSpendCached().catch(() => null)
      return json({ ok: true, warm_ms: Math.round(performance.now() - t) })
    }
    if (request.method !== 'POST') return bad('method not allowed: POST multipart/form-data', 405)

    let form: FormData
    try {
      form = await request.formData()
    } catch {
      return bad('expected multipart/form-data with room, user and text or audio')
    }
    const room = str(form.get('room'))
    const user = str(form.get('user'))
    if (!validRoom(room)) return bad('room: city, demo, t-xxxxxx or bench-...')
    if (!USER_RE.test(user)) return bad('user: u- or wa- followed by 6 to 32 letters or digits')

    const text = str(form.get('text')).trim()
    if (text.length > MAX_TEXT) return bad(`text: at most ${MAX_TEXT} characters`, 413)
    const audio = form.get('audio')
    const audioBlob = audio instanceof Blob && audio.size > 0 ? audio : null
    if (audioBlob && audioBlob.size > MAX_AUDIO) return bad('audio: at most 2.9 MB', 413)

    const latRaw = str(form.get('lat'))
    const lonRaw = str(form.get('lon'))
    const lat = latRaw ? Number(latRaw) : undefined
    const lon = lonRaw ? Number(lonRaw) : undefined
    const pinOk = lat !== undefined && lon !== undefined && Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180
    if ((latRaw || lonRaw) && !pinOk) return bad('lat and lon: both numbers')
    const p = form.get('photo')
    // B8: the labelled sample photo stands in on sandboxes only; the public city room takes real photos alone.
    const photoBlob = p instanceof Blob && p.size > 0 && !(room === 'city' && str(form.get('photo_sample')) === '1') ? p : null
    if (!text && !audioBlob && !pinOk && !photoBlob) return bad('send text, audio, a photo or a location pin')

    let photo: string | undefined
    if (photoBlob) {
      if (photoBlob.size > MAX_PHOTO) return bad('photo: at most 1.5 MB', 413)
      const type = (photoBlob.type || '').toLowerCase()
      // Only raster photos: an SVG or other image type served back later could run script on our site (review, 26 Nov).
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(type)) return bad('photo: a JPEG, PNG or WebP image', 415)
      photo = `data:${type};base64,${Buffer.from(await photoBlob.arrayBuffer()).toString('base64')}`
    }

    const placeId = str(form.get('place_id')).trim().slice(0, 64)
    const input: TurnInput = {
      room,
      user,
      channel: 'chat',
      text: text || undefined,
      audio: audioBlob ? { bytes: audioBlob, mime: audioBlob.type || 'audio/webm' } : undefined,
      lat: pinOk ? lat : undefined,
      lon: pinOk ? lon : undefined,
      photo,
      ...(photo ? { photoAt: receivedAt, photoSample: str(form.get('photo_sample')) === '1' } : {}),
      ...(PLACE_BY_ID.has(placeId) ? { placeHint: placeId } : {}),
      voice: str(form.get('voice')) === '1',
      // B10: optional `lang_hint` (hi, en or hinglish); anything else is ignored, so the turn behaves as before.
      ...((LANG_HINTS as string[]).includes(str(form.get('lang_hint'))) ? { langHint: str(form.get('lang_hint')) as LangHint } : {}),
      t0,
    }

    const enc = new TextEncoder()
    let closed = false
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        const emit = (ev: TurnEvent) => {
          if (closed) return
          try {
            controller.enqueue(enc.encode(JSON.stringify(ev) + '\n'))
          } catch {
            closed = true
          }
        }
        runTurn(input, emit)
          .catch((e) => emit({ type: 'error', message: e instanceof Error ? e.message : 'turn failed' }))
          .finally(() => {
            if (closed) return
            closed = true
            try {
              controller.close()
            } catch {
              // already closed by the client
            }
          })
      },
      cancel() {
        // The client left; the turn still finishes its writes, so the map and the thread stay whole.
        closed = true
      },
    })
    return new Response(stream, {
      headers: {
        ...CORS,
        'Content-Type': 'application/x-ndjson; charset=utf-8',
        'Cache-Control': 'no-store, no-transform',
        'X-Accel-Buffering': 'no',
      },
    })
  },
}
