// The voice note: WhatsApp plays a voice message only from Ogg Opus, mono (Meta's media docs, checked 26 Nov 2026:
// "audio/ogg (OPUS codecs only; base audio/ogg not supported; mono input only)"; the play icon shows up to 512 KB).
// The core speaks its reply as MP3 (web/content/voice.json), so the MP3 is decoded (mpg123-decoder, WASM), resampled
// to 48 kHz mono, encoded with libopus (opusscript, its WASM build, the asm.js build as a fallback) and muxed into Ogg
// here (ogg.ts). A clip that is already Ogg Opus mono passes through as it is.
import { access } from 'node:fs/promises'
import { inspectOggOpus, muxOggOpus } from './ogg.js'

export interface OggVoice {
  bytes: Uint8Array
  /** For the outbox: "audio/ogg; codecs=opus". */
  mime: string
  channels: number
  sample_rate: number
  duration_s: number
  /** How it was made: 'as-is', 'opus-wasm' or 'opus-asm'. */
  via: string
  ms: number
  from: { mime: string; bytes: number }
}

const RATE = 48000
const FRAME = 960 // 20 ms at 48 kHz
const BITRATE = 32000 // speech; a 30 s reply is about 120 KB, well under the 512 KB voice-note limit
const PRE_SKIP = 312 // libopus lookahead at 48 kHz for the VOIP application
const OPUS_SET_BITRATE = 4002

/** A data: URL to bytes and its mime type. */
export function fromDataUrl(url: string): { bytes: Uint8Array; mime: string } {
  const m = /^data:([^;,]+)(?:;[^,]*)?,(.*)$/s.exec(url)
  if (!m) throw new Error('not a data: URL')
  return { mime: m[1].toLowerCase(), bytes: new Uint8Array(Buffer.from(m[2], 'base64')) }
}

function isMp3(b: Uint8Array): boolean {
  return (b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0) // "ID3" or a frame sync
}

type Encoder = { encode(buf: Buffer, frameSize: number): Buffer; encoderCTL(ctl: number, arg: number): void; delete(): void }

// opusscript's glue loads its .wasm by a bare file name, which Vercel's file tracer does not follow (checked with
// `vercel build`: the .js builds shipped, the .wasm did not). Naming the file here makes the tracer ship it beside the
// glue, where the glue looks for it.
const OPUS_WASM = new URL('../../node_modules/opusscript/build/opusscript_native_wasm.wasm', import.meta.url)

async function opusEncoder(): Promise<{ enc: Encoder; via: string }> {
  const mod = (await import('opusscript')) as unknown as { default?: unknown }
  const OpusScript = (mod.default ?? mod) as new (rate: number, ch: number, app: number, o: { wasm: boolean }) => Encoder
  const VOIP = 2048
  const wasmThere = await access(OPUS_WASM).then(
    () => true,
    () => false,
  )
  if (wasmThere) {
    try {
      return { enc: new OpusScript(RATE, 1, VOIP, { wasm: true }), via: 'opus-wasm' }
    } catch (e) {
      console.error(`[wa] opus wasm build failed, using asm.js: ${e instanceof Error ? e.message : String(e)}`)
    }
  } else console.error('[wa] opusscript_native_wasm.wasm is not in the function, using asm.js')
  return { enc: new OpusScript(RATE, 1, VOIP, { wasm: false }), via: 'opus-asm' }
}

/** Any clip the core makes (MP3 today) as an Ogg Opus mono voice note. */
export async function toOggOpus(src: Uint8Array, mime = 'audio/mpeg'): Promise<OggVoice> {
  const t0 = performance.now()
  const from = { mime, bytes: src.length }
  const asIs = inspectOggOpus(src)
  if (asIs.ogg && asIs.opus && asIs.channels === 1 && asIs.crc_ok) {
    return { bytes: src, mime: 'audio/ogg; codecs=opus', channels: 1, sample_rate: RATE, duration_s: asIs.duration_s, via: 'as-is', ms: 0, from }
  }
  if (!isMp3(src)) throw new Error(`voice: cannot convert ${mime} (${asIs.ogg ? `ogg, ${asIs.channels} channels` : 'not mp3'})`)

  // ---- decode ----
  const { MPEGDecoder } = await import('mpg123-decoder')
  const dec = new MPEGDecoder()
  await dec.ready
  let decoded
  try {
    decoded = dec.decode(src)
  } finally {
    dec.free()
  }
  const n = decoded.samplesDecoded
  if (!n) throw new Error('voice: the mp3 decoded to no samples')
  const chans = decoded.channelData
  const inRate = decoded.sampleRate

  // ---- mono, 48 kHz (linear interpolation is plenty for speech), 16-bit, padded to whole 20 ms frames ----
  const mono = new Float32Array(n)
  for (const c of chans) for (let i = 0; i < n; i++) mono[i] += c[i] / chans.length
  const outN = Math.floor((n * RATE) / inRate)
  const pcm = new Int16Array(Math.ceil(outN / FRAME) * FRAME)
  const step = inRate / RATE
  for (let i = 0; i < outN; i++) {
    const x = i * step
    const a = Math.floor(x)
    const f = x - a
    const s0 = mono[a] ?? 0
    const s1 = a + 1 < n ? mono[a + 1] : s0
    const v = s0 + (s1 - s0) * f
    pcm[i] = Math.max(-32768, Math.min(32767, Math.round(v * 32767)))
  }

  // ---- encode, 20 ms packets ----
  const { enc, via } = await opusEncoder()
  const packets: Uint8Array[] = []
  try {
    enc.encoderCTL(OPUS_SET_BITRATE, BITRATE)
    const buf = Buffer.from(pcm.buffer, pcm.byteOffset, pcm.byteLength)
    for (let i = 0; i < pcm.length; i += FRAME) packets.push(new Uint8Array(enc.encode(buf.subarray(i * 2, (i + FRAME) * 2), FRAME)))
  } finally {
    enc.delete()
  }
  const bytes = muxOggOpus({ packets, frameSamples48k: FRAME, channels: 1, preSkip: PRE_SKIP, inputRate: inRate, totalSamples48k: outN, vendor: 'indore-saathi (libopus via opusscript)' })
  const check = inspectOggOpus(bytes)
  if (!check.ogg || !check.opus || check.channels !== 1 || !check.crc_ok) throw new Error('voice: the Ogg Opus check failed')
  return { bytes, mime: 'audio/ogg; codecs=opus', channels: 1, sample_rate: RATE, duration_s: check.duration_s, via, ms: Math.round(performance.now() - t0), from }
}

/** The outbox's format line: "audio/ogg; codecs=opus, mono, 48 kHz, 4.4 s (from audio/mpeg 35.8 KB, opus-wasm, 70 ms)". */
export function formatLine(v: OggVoice): string {
  return `${v.mime}, ${v.channels === 1 ? 'mono' : `${v.channels} channels`}, ${v.sample_rate / 1000} kHz, ${v.duration_s} s (from ${v.from.mime} ${(v.from.bytes / 1024).toFixed(1)} KB, ${v.via}, ${v.ms} ms)`
}
