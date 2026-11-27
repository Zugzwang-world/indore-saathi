// ElevenLabs, server-only: Scribe v3 to text, eleven_v4_turbo for the spoken reply. Ported from Tutor Nani's
// apps/web/lib/eleven.ts (measured there at 2.45 s to first audio), trimmed to what Saathi needs.
// Endpoints: POST /v1/speech-to-text (multipart: model_id, file), POST /v1/text-to-speech/{voice_id}/stream.

export const STT_MODEL = 'scribe_v3'
const API = 'https://api.elevenlabs.io'

function key(): string {
  const k = process.env.ELEVENLABS_API_KEY
  if (!k) throw new Error('ELEVENLABS_API_KEY missing')
  return k.replace(/^["']|["']$/g, '')
}

/** An ElevenLabs answer that means "no more paid calls": quota used up, or the key refused (401/402). */
export class ElevenCapError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

async function fail(where: string, res: Response): Promise<never> {
  const body = (await res.text()).slice(0, 300)
  if (res.status === 401 || res.status === 402 || /quota/i.test(body)) throw new ElevenCapError(res.status, `${where} ${res.status}: ${body}`)
  throw new Error(`${where} ${res.status}: ${body}`)
}

const EXT: Record<string, string> = {
  'audio/webm': 'webm',
  'audio/ogg': 'ogg',
  'audio/opus': 'ogg',
  'audio/mp4': 'mp4',
  'audio/x-m4a': 'm4a',
  'audio/m4a': 'm4a',
  'audio/aac': 'aac',
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
}
export function audioExt(mime: string): string {
  return EXT[(mime || '').split(';')[0].trim().toLowerCase()] ?? 'webm'
}

export interface Heard {
  text: string
  /** ElevenLabs' language code ('hin', 'eng', ...), or null. */
  language: string | null
  /** Seconds of audio, from the last word's end time (for the price), else estimated from the size. */
  seconds: number
  /** Scribe's confidence in the language it detected (0 to 1), or null. */
  languageProbability: number | null
  /** The mean log probability of the transcribed words, or null when none carry one. Clear speech scores about 0 to
   *  -0.1; a transcript invented from noise scored about -0.55 (hard set h06, 27 Nov 2026). */
  meanLogprob: number | null
}

/** Batch speech-to-text, language detected automatically (Hindi, English and Hinglish). Audio events in [brackets]
 *  and (parentheses) are dropped from the text. */
export async function stt(audio: Blob, mime: string, signal?: AbortSignal): Promise<Heard> {
  const fd = new FormData()
  fd.append('model_id', STT_MODEL)
  fd.append('file', audio, `note.${audioExt(mime)}`)
  fd.append('tag_audio_events', 'false')
  const res = await fetch(`${API}/v1/speech-to-text`, { method: 'POST', headers: { 'xi-api-key': key() }, body: fd, signal })
  if (!res.ok) await fail('stt', res)
  const j = (await res.json()) as {
    text?: string
    language_code?: string
    language_probability?: number
    words?: { end?: number; type?: string; logprob?: number }[]
  }
  const text = (j.text ?? '').replace(/\[[^\]]*\]|\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim()
  const lastEnd = j.words?.length ? Number(j.words[j.words.length - 1]?.end ?? 0) : 0
  const seconds = lastEnd > 0 ? lastEnd : audio.size / 16_000 // about 128 kbit/s when the words carry no times
  const lps = (j.words ?? []).filter((w) => w.type === 'word' && typeof w.logprob === 'number').map((w) => w.logprob as number)
  return {
    text,
    language: j.language_code ?? null,
    seconds,
    languageProbability: typeof j.language_probability === 'number' ? j.language_probability : null,
    meanLogprob: lps.length ? lps.reduce((a, b) => a + b, 0) / lps.length : null,
  }
}

/** The whole spoken clip as bytes (mp3). */
export async function tts(text: string, o: { voiceId: string; modelId: string; outputFormat: string; signal?: AbortSignal }): Promise<Uint8Array> {
  const url = `${API}/v1/text-to-speech/${encodeURIComponent(o.voiceId)}/stream?output_format=${encodeURIComponent(o.outputFormat)}`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'xi-api-key': key(), 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: JSON.stringify({ text, model_id: o.modelId }),
    signal: o.signal,
  })
  if (!res.ok) await fail('tts', res)
  return new Uint8Array(await res.arrayBuffer())
}
