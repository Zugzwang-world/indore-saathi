// Meta's WhatsApp Cloud API, the calls the adapter makes. Checked against developers.facebook.com on 26 Nov 2026:
//   send:      POST {GRAPH}/{version}/{phone-number-id}/messages   JSON { messaging_product: 'whatsapp', recipient_type:
//              'individual', to, type, text: { body, preview_url } | audio: { id, voice: true } | image: { id, caption } }
//   upload:    POST {GRAPH}/{version}/{phone-number-id}/media      multipart: messaging_product=whatsapp, type, file → { id }
//   media url: GET  {GRAPH}/{version}/{media-id}?phone_number_id=  → { url, mime_type, sha256, file_size, id } (url lives 5 min)
//   download:  GET  <url> with Authorization: Bearer <token>
// Every call is recorded in the outbox (`_wa/outbox:<id>`); in dry-run it is recorded instead of sent, and downloads
// are stubbed: audio returns test note n01's MP3, an image a small sample PNG.
import { readFile } from 'node:fs/promises'
import { dryRun, GRAPH, GRAPH_VERSION, phoneNumberId, phonePath, token, USER_AGENT } from './config.js'
import { recordOutbox, type OutboxRow } from './db.js'

/** Who a message goes to: the number when Meta gave it; else the business-scoped user id (sent as `recipient`). */
export interface Recipient {
  user: string
  phone?: string
  bsuid?: string
}

export interface CallResult {
  ok: boolean
  dry_run: boolean
  /** The message id ('wamid.…') or the uploaded media id. */
  id?: string
  error?: string
  entry: OutboxRow
}

function errOf(e: unknown): string {
  return (e instanceof Error ? e.message : String(e)).slice(0, 300)
}

/** One outbound call: record it, and send it unless in dry-run. */
async function call(o: {
  endpoint: string
  type: string
  to: Recipient
  summary: string
  audio?: { format: string; bytes: number }
  /** The body as recorded (the number replaced by the user id). */
  shown: unknown
  /** The real request body. */
  body: () => BodyInit
  json: boolean
}): Promise<CallResult> {
  const base = { endpoint: o.endpoint, type: o.type, to_user: o.to.user, summary: o.summary, ...(o.audio ? { audio: o.audio } : {}), body: o.shown }
  if (dryRun()) {
    const uniq = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
    const fake = o.type === 'media_upload' ? `dry-media-${uniq}` : `wamid.dry-run-${uniq}`
    // B10: a message's wamid is kept on its outbox entry, so a status webhook can find it (markDelivery, db.ts).
    const entry = await recordOutbox({ ...base, dry_run: true, ok: true, ...(o.type === 'media_upload' ? {} : { wamid: fake }) })
    return { ok: true, dry_run: true, id: fake, entry }
  }
  let ok = false
  let id: string | undefined
  let error: string | undefined
  try {
    const r = await fetch(`${GRAPH}/${GRAPH_VERSION}${o.endpoint}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token()}`, 'User-Agent': USER_AGENT, ...(o.json ? { 'Content-Type': 'application/json' } : {}) },
      body: o.body(),
    })
    const text = await r.text()
    if (r.ok) {
      const j = JSON.parse(text) as { id?: string; messages?: { id?: string }[] }
      id = j.id ?? j.messages?.[0]?.id
      ok = true
    } else error = `${r.status}: ${text.slice(0, 240)}`
  } catch (e) {
    error = errOf(e)
  }
  const entry = await recordOutbox({ ...base, dry_run: false, ok, ...(error ? { error } : {}), ...(id && o.type !== 'media_upload' ? { wamid: id } : {}) })
  return { ok, dry_run: false, id, error, entry }
}

function address(to: Recipient): { to?: string; recipient?: string } {
  return to.phone ? { to: to.phone } : { recipient: to.bsuid }
}
function shownAddress(to: Recipient): { to?: string; recipient?: string } {
  return to.phone ? { to: `<number of ${to.user}>` } : { recipient: `<bsuid of ${to.user}>` }
}

function message(to: Recipient, type: string, payload: Record<string, unknown>) {
  const head = { messaging_product: 'whatsapp', recipient_type: 'individual' }
  return {
    real: { ...head, ...address(to), type, [type]: payload },
    shown: { ...head, ...shownAddress(to), type, [type]: payload },
  }
}

export async function sendText(to: Recipient, text: string): Promise<CallResult> {
  const body = text.slice(0, 4096)
  const m = message(to, 'text', { body, preview_url: false })
  return call({ endpoint: `${phonePath()}/messages`, type: 'text', to, summary: body, shown: m.shown, body: () => JSON.stringify(m.real), json: true })
}

/** An uploaded audio as a voice message (`voice: true`: Ogg Opus only, shown with a play button and transcribed). */
export async function sendAudio(to: Recipient, mediaId: string, audio: { format: string; bytes: number }, summary: string): Promise<CallResult> {
  const m = message(to, 'audio', { id: mediaId, voice: true })
  return call({ endpoint: `${phonePath()}/messages`, type: 'audio', to, summary, audio, shown: m.shown, body: () => JSON.stringify(m.real), json: true })
}

export async function sendImage(to: Recipient, mediaId: string, caption: string): Promise<CallResult> {
  const m = message(to, 'image', { id: mediaId, caption: caption.slice(0, 1024) })
  return call({ endpoint: `${phonePath()}/messages`, type: 'image', to, summary: caption, shown: m.shown, body: () => JSON.stringify(m.real), json: true })
}

/** Upload bytes to Meta's media endpoint; the returned id is sent in a message. `type` is the MIME type Meta lists
 *  ('audio/ogg' for Ogg Opus, 'image/jpeg', 'image/png'). */
export async function uploadMedia(to: Recipient, bytes: Uint8Array, type: string, filename: string, audio?: { format: string; bytes: number }): Promise<CallResult> {
  const kb = (bytes.length / 1024).toFixed(1)
  return call({
    endpoint: `${phonePath()}/media`,
    type: 'media_upload',
    to,
    summary: `upload ${filename}, ${type}, ${kb} KB`,
    audio,
    shown: { messaging_product: 'whatsapp', type, file: `<${filename}, ${bytes.length} bytes>` },
    body: () => {
      const fd = new FormData()
      fd.append('messaging_product', 'whatsapp')
      fd.append('type', type)
      fd.append('file', new Blob([bytes as Uint8Array<ArrayBuffer>], { type }), filename)
      return fd
    },
    json: false,
  })
}

// ---- inbound media ----

const N01 = new URL('../../content/test-notes/audio/n01.mp3', import.meta.url)
// A 64 x 48 grey checkered PNG: the dry-run stand-in for a citizen's photo.
const SAMPLE_PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAEAAAAAwCAIAAAAuKetIAAAAeklEQVR4nO3PsQ0AIQDDQMamZhLqn5IFSPGViWQppYvcmHNdt/d33Wv9eO2QAPqQAPqQAPrQb0DL0dQLoHsBdC+A7vsBLUdTL4DuBdC9ALrvB7QcTb0AuhdA9wLovh/QcjT1AuheAN0LoPt+QMvR1AugewF0L4Du6wEHy+gpLdahUZkAAAAASUVORK5CYII='

export interface Media {
  bytes: Uint8Array
  mime: string
  stub: boolean
}

/** Fetch an inbound media id's bytes: GET /{media-id} for the short-lived URL, then GET that URL with the token. */
export async function downloadMedia(mediaId: string, kind: 'audio' | 'image', mimeHint?: string): Promise<Media> {
  if (dryRun()) {
    if (kind === 'audio') return { bytes: new Uint8Array(await readFile(N01)), mime: 'audio/mpeg', stub: true }
    return { bytes: new Uint8Array(Buffer.from(SAMPLE_PNG, 'base64')), mime: 'image/png', stub: true }
  }
  const auth = { Authorization: `Bearer ${token()}`, 'User-Agent': USER_AGENT }
  const pid = phoneNumberId()
  const meta = await fetch(`${GRAPH}/${GRAPH_VERSION}/${encodeURIComponent(mediaId)}${pid ? `?phone_number_id=${encodeURIComponent(pid)}` : ''}`, { headers: auth })
  if (!meta.ok) throw new Error(`media url ${meta.status}: ${(await meta.text()).slice(0, 200)}`)
  const j = (await meta.json()) as { url?: string; mime_type?: string; file_size?: number }
  if (!j.url) throw new Error('media url: no url in the answer')
  const r = await fetch(j.url, { headers: auth })
  if (!r.ok) throw new Error(`media download ${r.status}`)
  return { bytes: new Uint8Array(await r.arrayBuffer()), mime: (j.mime_type || mimeHint || r.headers.get('content-type') || '').toLowerCase(), stub: false }
}
