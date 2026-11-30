// Dry-run checks run in the function itself (POST /api/whatsapp?test=…, dry-run only), so the preview proves what the
// function can do on Vercel's arm64 runtime without a phone.
import { VOICE } from '../content.js'
import { tts } from '../eleven.js'
import { readSpend, SpendLedger, ttsCost } from '../spend.js'
import { dryRun, QUICK_TEXT, userIdFor } from './config.js'
import { listOutbox } from './db.js'
import { downloadMedia, sendText } from './graph.js'
import { handleWebhook, type WaWebhook } from './inbound.js'
import { inspectOggOpus } from './ogg.js'
import { Outbound } from './outbound.js'

/** The voice-note path on test note n01's MP3: convert to Ogg Opus mono, upload, send (all recorded in the outbox). */
export async function voiceSelfTest() {
  const media = await downloadMedia('fixture-n01', 'audio')
  const send = new Outbound({ user: 'wa-selftest00', phone: '<none>' })
  send.voice(`data:${media.mime};base64,${Buffer.from(media.bytes).toString('base64')}`, 'self-test: test note n01 as a voice note')
  return { sent: await send.drain() }
}

/** B10 (gate C6): the two adapter fixes, in dry-run only, in a bench-* or t-* room; nothing goes to Meta.
 *   greeting  "hi" as a WhatsApp text: the core's reply alone, no quick "placing it on the map" line.
 *   report    a garbage report as a WhatsApp text: the quick line first, then the core's confirmation.
 *   status    one dry-run text, then Meta's failed status for it (131031 "Business Account locked", as on 30 Nov): the
 *             status is logged with its code and title, and the outbox entry reads failed with them.
 *  greeting and report run a real turn (understand and reply, through the ledger); status makes no paid call. */
export async function adapterSelfTest(kind: 'greeting' | 'report' | 'status', room: string) {
  if (!dryRun()) throw new Error('adapter self-tests run only in dry-run mode')
  const tag = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
  const from = `9100000${String(Date.now()).slice(-5)}`
  if (kind === 'status') {
    const to = { user: userIdFor(from), phone: from }
    const sent = await sendText(to, 'self-test: a message whose delivery fails')
    const wamid = sent.id ?? ''
    const hook: WaWebhook = {
      object: 'whatsapp_business_account',
      entry: [{ id: 'selftest', changes: [{ field: 'messages', value: { messaging_product: 'whatsapp', statuses: [{ id: wamid, status: 'failed', timestamp: String(Math.floor(Date.now() / 1000)), errors: [{ code: 131031, title: 'Business Account locked' }] }] } }] }],
    }
    const outcome = await handleWebhook(hook, { roomOverride: room })
    const entry = (await listOutbox(30)).find((e) => e.id === sent.entry.id)
    const pass = !!entry && entry.status === 'failed' && entry.ok === false && String(entry.error_code) === '131031' && entry.error_title === 'Business Account locked'
    return { kind, pass, wamid, delivery: outcome.delivery, entry: entry ? { id: entry.id, type: entry.type, summary: entry.summary, ok: entry.ok, status: entry.status, error: entry.error, error_code: entry.error_code, error_title: entry.error_title } : null }
  }
  const text = kind === 'greeting' ? 'hi' : 'Rajwada ke paas kachra pada hai, dustbin bhar gaye hain'
  const hook: WaWebhook = {
    object: 'whatsapp_business_account',
    entry: [{ id: 'selftest', changes: [{ field: 'messages', value: { messaging_product: 'whatsapp', contacts: [{ wa_id: from }], messages: [{ from, id: `wamid.selftest-${tag}`, timestamp: String(Math.floor(Date.now() / 1000)), type: 'text', text: { body: text } }] } }] }],
  }
  const outcome = await handleWebhook(hook, { roomOverride: room })
  const m = outcome.messages[0]
  const ids = new Set((m?.sent ?? []).flatMap((s) => s.outbox))
  const texts = (await listOutbox(30)).filter((e) => ids.has(e.id)).sort((a, b) => (a.at < b.at ? -1 : 1)).map((e) => e.summary)
  const quickFirst = texts[0] === QUICK_TEXT
  const pass = kind === 'greeting' ? texts.length >= 1 && !texts.includes(QUICK_TEXT) : quickFirst && texts.length >= 2 && !!m?.pin_id
  return { kind, pass, said: text, outcome: m?.outcome, pin_id: m?.pin_id ?? null, sent_in_order: texts }
}

/** One ElevenLabs call with output_format opus_48000_32, through the spend ledger: is the answer an Ogg container,
 *  Opus, mono? (B2 item 3: try an ElevenLabs Opus format before converting.) Nothing is sent anywhere. */
export async function elevenOpusCheck() {
  const line = 'नमस्ते, यह एक छोटी जाँच है।'
  const model = VOICE.model_live || 'eleven_v4_turbo'
  const voiceId = VOICE.voice_id
  const cost = ttsCost(line.length, model)
  const ledger = new SpendLedger(await readSpend())
  if (ledger.blocked('elevenlabs', cost)) return { ok: false, reason: 'elevenlabs cap', cost_usd: cost }
  const t = performance.now()
  const bytes = await tts(line, { voiceId, modelId: model, outputFormat: 'opus_48000_32' })
  ledger.add('elevenlabs', cost)
  await ledger.flush()
  const head = Buffer.from(bytes.slice(0, 4)).toString('latin1')
  return { ok: true, model, output_format: 'opus_48000_32', ms: Math.round(performance.now() - t), bytes: bytes.length, magic: head, cost_usd: cost, info: inspectOggOpus(bytes) }
}
