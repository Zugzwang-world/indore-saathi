// GET, POST /api/whatsapp: Meta's webhook for the WhatsApp Cloud API (contract/README.md, WhatsApp; B2 item 3).
//   GET   the verify handshake: hub.mode=subscribe, hub.verify_token = WHATSAPP_VERIFY_TOKEN → 200 with hub.challenge.
//   POST  messages and statuses: 200 at once; the work runs after the answer through waitUntil (@vercel/functions).
// When WHATSAPP_APP_SECRET is set, the X-Hub-Signature-256 header is checked (HMAC-SHA256 of the raw body).
//
// Dry-run only (no WHATSAPP_TOKEN, or WHATSAPP_DRY_RUN=1), for testing on a preview:
//   POST ?room=bench-…        reports land in that test room instead of `_config/whatsapp_room`
//   POST ?wait=1              answer only when the work is done, with what happened to each message
//   POST ?test=notice         body { room, user, text, pin_id? }: sendNotice as an official's action would call it
//   POST ?test=voice          the voice-note path on test note n01's audio (convert, upload, send), recorded in the outbox
//   POST ?test=eleven-opus    one ledgered ElevenLabs call in opus_48000_32: is it Ogg, Opus, mono?
//   POST ?test=greeting|report|status&room=bench-…   B10 gate C6 (selftest.ts): "hi" gets no quick line; a report gets it
//                             first; a failed status is logged and shows on its outbox entry with code and title
import { createHmac, timingSafeEqual } from 'node:crypto'
import { waitUntil } from '@vercel/functions'
import type { ChatMessage } from '../shared/types.js'
import { dryRun } from '../server/whatsapp/config.js'
import { handleWebhook, testRoom, type WaWebhook } from '../server/whatsapp/inbound.js'
import { adapterSelfTest, elevenOpusCheck, voiceSelfTest } from '../server/whatsapp/selftest.js'
import { sendNotice } from '../server/whatsapp/send.js'
import { bad, CORS, errText, json, preflight, USER_RE } from '../server/util.js'

const MAX_BODY = 1024 * 1024

function same(a: string, b: string): boolean {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

function signatureOk(raw: string, header: string | null): boolean {
  const secret = process.env.WHATSAPP_APP_SECRET
  if (!secret) return true
  if (!header?.startsWith('sha256=')) return false
  return same(header.slice(7), createHmac('sha256', secret).update(raw, 'utf8').digest('hex'))
}

async function test(kind: string, raw: string, url: string): Promise<Response> {
  if (kind === 'voice') return json({ ok: true, ...(await voiceSelfTest()) })
  if (kind === 'eleven-opus') return json(await elevenOpusCheck())
  // B10 (gate C6): greeting, report and status, in a bench-* or t-* room (?room=), dry-run only.
  if (kind === 'greeting' || kind === 'report' || kind === 'status') {
    const room = testRoom(new URL(url).searchParams.get('room'))
    if (!room) return bad('room: a bench-* or t-* test room')
    return json(await adapterSelfTest(kind, room))
  }
  if (kind === 'notice') {
    let b: { room?: string; user?: string; text?: string; pin_id?: string }
    try {
      b = JSON.parse(raw)
    } catch {
      return bad('body: { room, user, text, pin_id? }')
    }
    const room = testRoom(b.room ?? null)
    if (!room) return bad('room: a bench-* or t-* test room')
    if (!b.user || !USER_RE.test(b.user)) return bad('user: wa- followed by 10 hex')
    const message: ChatMessage = { id: `m_test${Date.now().toString(36).slice(-4)}`, at: new Date().toISOString(), from: 'official', kind: 'notice', text: b.text || 'Fixed.', lang: 'en' }
    if (b.pin_id) {
      message.pin_id = b.pin_id
      message.image_url = `/api/official/photo?room=${room}&id=close:${b.pin_id}&v=${Date.now()}`
    }
    return json({ ok: true, result: await sendNotice(room, b.user, message) })
  }
  return bad('test: notice, voice, eleven-opus, greeting, report or status')
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return preflight()
    const u = new URL(request.url)

    if (request.method === 'GET') {
      const mode = u.searchParams.get('hub.mode')
      const verify = u.searchParams.get('hub.verify_token') ?? ''
      const challenge = u.searchParams.get('hub.challenge') ?? ''
      const want = (process.env.WHATSAPP_VERIFY_TOKEN ?? '').trim()
      if (mode === 'subscribe' && want && same(verify, want)) {
        return new Response(challenge, { status: 200, headers: { ...CORS, 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } })
      }
      return new Response('verification failed', { status: 403, headers: { ...CORS, 'Cache-Control': 'no-store' } })
    }
    if (request.method !== 'POST') return bad('method not allowed', 405)

    const raw = await request.text()
    if (raw.length > MAX_BODY) return bad('body too large', 413)
    if (!signatureOk(raw, request.headers.get('x-hub-signature-256'))) return bad('signature mismatch', 401)

    const dry = dryRun()
    const testKind = u.searchParams.get('test')
    if (testKind) {
      if (!dry) return bad('tests run only in dry-run mode', 403)
      try {
        return await test(testKind, raw, request.url)
      } catch (e) {
        return json({ error: errText(e) }, 500)
      }
    }

    let body: WaWebhook
    try {
      body = JSON.parse(raw) as WaWebhook
    } catch {
      return bad('body: JSON')
    }
    // Anything that is not a WhatsApp Business Account notification is acknowledged and dropped.
    if (body.object !== 'whatsapp_business_account') return json({ ok: true, ignored: true })

    const roomOverride = dry ? testRoom(u.searchParams.get('room')) : undefined
    const work = handleWebhook(body, { roomOverride }).catch((e) => {
      console.error(`[wa] webhook: ${errText(e)}`)
      return null
    })
    if (dry && u.searchParams.get('wait') === '1') return json({ ok: true, dry_run: true, room: roomOverride ?? null, outcome: await work })
    waitUntil(work)
    return json({ ok: true })
  },
}
