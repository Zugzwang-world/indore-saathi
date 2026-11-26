// Dry-run checks run in the function itself (POST /api/whatsapp?test=…, dry-run only), so the preview proves what the
// function can do on Vercel's arm64 runtime without a phone.
import { VOICE } from '../content.js'
import { tts } from '../eleven.js'
import { readSpend, SpendLedger, ttsCost } from '../spend.js'
import { downloadMedia } from './graph.js'
import { inspectOggOpus } from './ogg.js'
import { Outbound } from './outbound.js'

/** The voice-note path on test note n01's MP3: convert to Ogg Opus mono, upload, send (all recorded in the outbox). */
export async function voiceSelfTest() {
  const media = await downloadMedia('fixture-n01', 'audio')
  const send = new Outbound({ user: 'wa-selftest00', phone: '<none>' })
  send.voice(`data:${media.mime};base64,${Buffer.from(media.bytes).toString('base64')}`, 'self-test: test note n01 as a voice note')
  return { sent: await send.drain() }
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
