// B7: one spoken clip for City Ops (the unasked brief, the chief's reply), through the same TTS as the citizen's turn
// (web/server/eleven.ts, the voice in web/content/voice.json) and through the spend ledger.
import type { Lang, TraceStep } from '../../shared/types.js'
import { VOICE } from '../content.js'
import { ElevenCapError, tts } from '../eleven.js'
import { ttsCost, type SpendLedger } from '../spend.js'
import { errText } from '../util.js'

/** At most this many characters are spoken (the brief is short; a long reply is cut at a sentence). */
const MAX_CHARS = 420

function spoken(text: string): string {
  const t = text
    .replace(/[•*_#`"“”]/g, ' ')
    .replace(/\s*\n\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (t.length <= MAX_CHARS) return t
  const cut = t.slice(0, MAX_CHARS)
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('। '), cut.lastIndexOf('? '))
  return end > 80 ? cut.slice(0, end + 1) : cut
}

/** B10: the chief's neutral filler (web/public/audio/fillers/chief.json: synthetic, made once through the TTS ledger),
 *  so the official hears a sound within about a second of a spoken turn, before the chief has answered. It never says
 *  the plan is approved. None when the voice has no id or the ElevenLabs ledger is at its cap (a short reply's cost). */
const FILLER: Record<Lang, string> = { en: '/audio/fillers/chief-en.mp3', hi: '/audio/fillers/chief-hi.mp3', hinglish: '/audio/fillers/chief-hinglish.mp3' }
export function chiefFiller(lang: Lang | undefined, ledger: SpendLedger): string | null {
  const model = VOICE.model_live || 'eleven_v4_turbo'
  const voiceId = VOICE.voice_id || (process.env.SAATHI_VOICE_ID ?? '').trim()
  if (!voiceId || ledger.blocked('elevenlabs', ttsCost(120, model))) return null
  return FILLER[lang ?? 'en'] ?? FILLER.en
}

/** B10: the chief's reply as one or two clips to voice: the first sentence alone (so its voice is ready sooner), then the
 *  rest, when both are long enough to be worth two calls; else the whole reply. */
export function spokenParts(text: string): string[] {
  const t = spoken(text)
  const m = /^(.{25,}?[.?!।])\s+(\S.*)$/su.exec(t)
  return m && m[2].trim().length >= 20 ? [m[1].trim(), m[2].trim()] : [t]
}

export async function speakLine(text: string, ledger: SpendLedger): Promise<{ audio_url?: string; step: TraceStep }> {
  const model = VOICE.model_live || 'eleven_v4_turbo'
  const voiceId = VOICE.voice_id || (process.env.SAATHI_VOICE_ID ?? '').trim()
  const line = spoken(text)
  if (!line) return { step: { step: 'voice', model, ms: 0, ok: false, detail: { reason: 'nothing to say' } } }
  if (!voiceId) return { step: { step: 'voice', model, ms: 0, ok: false, detail: { reason: 'no voice_id in web/content/voice.json' } } }
  if (ledger.blocked('elevenlabs', ttsCost(line.length, model))) return { step: { step: 'voice', model, ms: 0, ok: false, detail: { reason: 'cap' } } }
  const t = performance.now()
  try {
    const bytes = await tts(line, { voiceId, modelId: model, outputFormat: VOICE.output_format || 'mp3_44100_64' })
    ledger.add('elevenlabs', ttsCost(line.length, model))
    return {
      audio_url: `data:audio/mpeg;base64,${Buffer.from(bytes).toString('base64')}`,
      step: { step: 'voice', model, ms: Math.round(performance.now() - t), ok: true, detail: { chars: line.length, bytes: bytes.length } },
    }
  } catch (e) {
    return { step: { step: 'voice', model, ms: Math.round(performance.now() - t), ok: false, detail: { error: errText(e).slice(0, 120), ...(e instanceof ElevenCapError ? { cap: true } : {}) } } }
  }
}
