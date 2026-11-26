// Outbound messages to one WhatsApp user, sent strictly in order (the quick text, then the reply, then its voice note),
// whatever order their inputs finish in. Each send is recorded in the outbox (graph.ts).
import { sendAudio, sendImage, sendText, uploadMedia, type CallResult, type Recipient } from './graph.js'
import { formatLine, fromDataUrl, toOggOpus } from './voice.js'

export interface SentLog {
  kind: 'text' | 'voice' | 'image'
  ok: boolean
  dry_run: boolean
  outbox: string[]
  detail?: string
}

export class Outbound {
  private chain: Promise<void> = Promise.resolve()
  readonly log: SentLog[] = []

  constructor(readonly to: Recipient) {}

  private push(job: () => Promise<SentLog>) {
    this.chain = this.chain.then(async () => {
      try {
        this.log.push(await job())
      } catch (e) {
        const detail = (e instanceof Error ? e.message : String(e)).slice(0, 200)
        console.error(`[wa] send to ${this.to.user}: ${detail}`)
        this.log.push({ kind: 'text', ok: false, dry_run: false, outbox: [], detail })
      }
    })
  }

  text(body: string) {
    if (!body.trim()) return
    this.push(async () => {
      const r = await sendText(this.to, body)
      return { kind: 'text', ok: r.ok, dry_run: r.dry_run, outbox: [r.entry.id], ...(r.error ? { detail: r.error } : {}) }
    })
  }

  /** A spoken reply (the core's audio_url, an MP3 data URL) as a voice note: convert to Ogg Opus mono, upload, send.
   *  The conversion starts now, beside the earlier sends; only the upload and the send wait their turn. If the
   *  conversion fails the reply stays text only, and the outbox says why. */
  voice(audioUrl: string, says: string) {
    const made = (async () => {
      const src = fromDataUrl(audioUrl)
      return toOggOpus(src.bytes, src.mime)
    })()
    made.catch(() => {})
    this.push(async () => {
      let v
      try {
        v = await made
      } catch (e) {
        const detail = `voice note not made, text only: ${(e instanceof Error ? e.message : String(e)).slice(0, 160)}`
        console.error(`[wa] ${detail}`)
        return { kind: 'voice', ok: false, dry_run: false, outbox: [], detail }
      }
      const audio = { format: formatLine(v), bytes: v.bytes.length }
      const up: CallResult = await uploadMedia(this.to, v.bytes, 'audio/ogg', 'reply.ogg', audio)
      if (!up.ok || !up.id) return { kind: 'voice', ok: false, dry_run: up.dry_run, outbox: [up.entry.id], detail: up.error }
      const r = await sendAudio(this.to, up.id, audio, `voice note: ${says.slice(0, 160)}`)
      return { kind: 'voice', ok: r.ok, dry_run: r.dry_run, outbox: [up.entry.id, r.entry.id], detail: audio.format }
    })
  }

  /** An image (a data URL) with a caption: upload, then send. */
  image(dataUrl: string, caption: string, filename = 'photo') {
    this.push(async () => {
      const img = fromDataUrl(dataUrl)
      const ext = img.mime === 'image/png' ? 'png' : img.mime === 'image/webp' ? 'webp' : 'jpg'
      const type = ext === 'png' ? 'image/png' : 'image/jpeg'
      const up = await uploadMedia(this.to, img.bytes, type, `${filename}.${ext}`)
      if (!up.ok || !up.id) return { kind: 'image', ok: false, dry_run: up.dry_run, outbox: [up.entry.id], detail: up.error }
      const r = await sendImage(this.to, up.id, caption)
      return { kind: 'image', ok: r.ok, dry_run: r.dry_run, outbox: [up.entry.id, r.entry.id] }
    })
  }

  /** Wait for every queued send. */
  async drain(): Promise<SentLog[]> {
    await this.chain
    return this.log
  }
}
