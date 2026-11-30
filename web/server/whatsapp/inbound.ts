// Inbound webhooks: one WhatsApp message becomes one turn of the assistant core, and the turn's events become
// WhatsApp messages (contract/README.md, WhatsApp). No assistant logic lives here: the core sorts, places, merges and
// writes the reply; this file only translates.
//
// Payload shape (Meta's webhook reference, checked 26 Nov 2026): { object: 'whatsapp_business_account', entry: [{ id,
// changes: [{ field: 'messages', value: { messaging_product, metadata: { display_phone_number, phone_number_id },
// contacts: [{ profile: { name }, wa_id, user_id }], messages: [{ from, from_user_id, id, timestamp, type, text: { body }
// | audio: { mime_type, sha256, id, url, voice } | location: { latitude, longitude, name, address } | image: { caption,
// mime_type, sha256, id, url } }], statuses: [...] } }] }] }.
import type { TurnEvent } from '../../shared/types.js'
import { ROOM_RE } from '../../shared/types.js'
import { runTurn, type TurnInput } from '../assistant/turn.js'
import { getState } from '../sharedState.js'
import { ERROR_TEXT, isPlainGreeting, PHOTO_ONLY_TEXT, POLITE_TEXT, QUICK_TEXT, userIdFor } from './config.js'
import { markDelivery, markSeen, saveUser } from './db.js'
import { downloadMedia, type Recipient } from './graph.js'
import { Outbound, type SentLog } from './outbound.js'

interface WaMessage {
  from?: string
  from_user_id?: string
  id?: string
  timestamp?: string
  type?: string
  text?: { body?: string }
  audio?: { id?: string; mime_type?: string; voice?: boolean }
  location?: { latitude?: number; longitude?: number; name?: string; address?: string }
  image?: { id?: string; mime_type?: string; caption?: string }
}
/** B10: a delivery status for a message we sent (Meta's `statuses[]`: id is our message's wamid; a failed one carries
 *  `errors[]` with code and title, as seen live on 30 Nov: 131031 "Business Account locked", DECISIONS 202). */
interface WaStatus {
  id?: string
  status?: string
  timestamp?: string
  errors?: { code?: number | string; title?: string; message?: string }[]
}
interface WaValue {
  messaging_product?: string
  metadata?: { phone_number_id?: string }
  contacts?: { wa_id?: string; user_id?: string }[]
  messages?: WaMessage[]
  statuses?: WaStatus[]
}
export interface WaWebhook {
  object?: string
  entry?: { id?: string; changes?: { field?: string; value?: WaValue }[] }[]
}

export interface MessageOutcome {
  id: string
  type: string
  outcome: 'turn' | 'duplicate' | 'ignored' | 'polite' | 'failed'
  user?: string
  room?: string
  pin_id?: string
  merged?: boolean
  count?: number
  sent?: SentLog[]
  error?: string
}
export interface WebhookOutcome {
  messages: MessageOutcome[]
  statuses: number
  /** B10: each status as logged, and whether its outbox entry was found and updated. */
  delivery?: { wamid: string; status: string; error_code?: number | string; error_title?: string; outbox?: string | null }[]
}

const MAX_PHOTO = 1.5 * 1024 * 1024 // as the chat's /api/turn
const MAX_AUDIO = 2.9 * 1024 * 1024
// Types that get no answer at all: a reaction to our message, a system notice.
const SILENT = new Set(['reaction', 'system', 'ephemeral', 'request_welcome'])

/** The room WhatsApp reports land in: `_config/whatsapp_room` ('city' or 'demo'), default 'city'. */
async function whatsappRoom(): Promise<string> {
  try {
    const v = await getState('_config', 'whatsapp_room')
    return v === 'demo' || v === 'city' ? v : 'city'
  } catch {
    return 'city'
  }
}

/** Handle one webhook POST, after the 200 has gone back. `roomOverride` is the dry-run test room (bench-*, t-*). */
export async function handleWebhook(body: WaWebhook, o: { roomOverride?: string } = {}): Promise<WebhookOutcome> {
  const out: WebhookOutcome = { messages: [], statuses: 0 }
  for (const entry of body.entry ?? []) {
    for (const change of entry.changes ?? []) {
      const v = change.value
      if (!v) continue
      // B10: status updates (sent, delivered, read, failed) are logged, a failure with its error code and title, and the
      // outbox entry of that message shows delivered or failed (a failed delivery is no longer invisible).
      out.statuses += v.statuses?.length ?? 0
      for (const s of v.statuses ?? []) {
        const wamid = typeof s.id === 'string' ? s.id : ''
        const status = typeof s.status === 'string' ? s.status : 'unknown'
        const err = s.errors?.[0]
        const error_code = err?.code
        const error_title = (err?.title || err?.message || '').slice(0, 160) || undefined
        // Never the recipient: the log names the message id only.
        if (err) console.error(`[wa] status ${status} ${wamid.slice(0, 40)}: error ${error_code ?? '?'} ${error_title ?? ''}`)
        else console.log(`[wa] status ${status} ${wamid.slice(0, 40)}`)
        let outbox: string | null = null
        if (wamid) {
          try {
            outbox = await markDelivery(wamid, { status, at: inboundAt(s.timestamp), error_code, error_title })
          } catch (e) {
            console.error(`[wa] status ${wamid.slice(0, 40)}: outbox not updated: ${e instanceof Error ? e.message : String(e)}`)
          }
        }
        ;(out.delivery ??= []).push({ wamid, status, ...(err ? { error_code, error_title } : {}), outbox })
      }
      for (const m of v.messages ?? []) {
        try {
          out.messages.push(await handleMessage(m, v, o.roomOverride))
        } catch (e) {
          const error = (e instanceof Error ? e.message : String(e)).slice(0, 200)
          console.error(`[wa] message ${m.id}: ${error}`)
          out.messages.push({ id: m.id ?? '', type: m.type ?? '', outcome: 'failed', error })
        }
      }
    }
  }
  return out
}

function inboundAt(ts?: string): string {
  const s = Number(ts)
  const now = Date.now()
  // Meta's timestamp is the send time in seconds; a late retry keeps its real time, a clock ahead of ours is clamped.
  return new Date(Number.isFinite(s) && s > 0 ? Math.min(s * 1000, now) : now).toISOString()
}

async function handleMessage(m: WaMessage, v: WaValue, roomOverride?: string): Promise<MessageOutcome> {
  const t0 = performance.now()
  const type = m.type ?? 'unknown'
  const id = m.id ?? ''
  if (!id) return { id, type, outcome: 'ignored', error: 'no message id' }

  // ---- dedupe: Meta may deliver the same message more than once ----
  if (!(await markSeen(id))) return { id, type, outcome: 'duplicate' }

  // ---- who: the number (wa_id), or the business-scoped user id when Meta leaves the number out ----
  const contact = v.contacts?.[0]
  const phone = m.from ?? contact?.wa_id
  const bsuid = m.from_user_id ?? contact?.user_id
  if (!phone && !bsuid) return { id, type, outcome: 'ignored', error: 'no sender' }
  const user = userIdFor(phone ?? bsuid!)
  const to: Recipient = phone ? { user, phone } : { user, bsuid }
  const [room] = await Promise.all([
    roomOverride ?? whatsappRoom(),
    saveUser(user, { ...(phone ? { phone } : { bsuid }), last_inbound_at: inboundAt(m.timestamp) }),
  ])
  const send = new Outbound(to)
  const result: MessageOutcome = { id, type, outcome: 'turn', user, room }

  if (SILENT.has(type)) return { ...result, outcome: 'ignored' }

  // ---- map the message to the core's turn input ----
  let input: Omit<TurnInput, 'room' | 'user' | 'channel' | 't0'> | null = null
  const fromAudio = type === 'audio'
  if (type === 'text' && m.text?.body?.trim()) {
    // B10: a plain greeting gets the core's reply alone; anything else may be a report and gets the quick line first.
    if (!isPlainGreeting(m.text.body)) send.text(QUICK_TEXT)
    input = { text: m.text.body.trim().slice(0, 2000), voice: false }
  } else if (type === 'audio' && m.audio?.id) {
    send.text(QUICK_TEXT)
    const media = await downloadMedia(m.audio.id, 'audio', m.audio.mime_type)
    if (media.bytes.length > MAX_AUDIO) {
      send.text(ERROR_TEXT)
      return { ...result, outcome: 'failed', error: 'audio over 2.9 MB', sent: await send.drain() }
    }
    // Scribe takes WhatsApp's Ogg Opus as it is (contract, Models); the mime type picks the file extension.
    const mime = (media.mime || 'audio/ogg').split(';')[0].trim()
    input = { audio: { bytes: new Blob([media.bytes as Uint8Array<ArrayBuffer>], { type: mime }), mime }, voice: true }
  } else if (type === 'location' && Number.isFinite(m.location?.latitude) && Number.isFinite(m.location?.longitude)) {
    send.text(QUICK_TEXT)
    // The chat's "Shared my location": a pin with no words completes a waiting report, or asks what is there.
    input = { text: 'Shared my location', lat: m.location!.latitude, lon: m.location!.longitude, voice: false }
  } else if (type === 'image' && m.image?.id) {
    const caption = (m.image.caption ?? '').trim()
    if (!caption) {
      send.text(PHOTO_ONLY_TEXT)
      return { ...result, outcome: 'polite', sent: await send.drain() }
    }
    send.text(QUICK_TEXT)
    const media = await downloadMedia(m.image.id, 'image', m.image.mime_type)
    const mime = (media.mime || 'image/jpeg').split(';')[0].trim()
    // A citizen's photo goes to officials only (contract rule 8); the core stores it as photo:<report id>.
    const photo = media.bytes.length <= MAX_PHOTO && mime.startsWith('image/') ? `data:${mime};base64,${Buffer.from(media.bytes).toString('base64')}` : undefined
    input = { text: caption.slice(0, 2000), photo, voice: false }
  } else {
    send.text(POLITE_TEXT)
    return { ...result, outcome: 'polite', sent: await send.drain() }
  }

  // ---- run the turn; its events become messages ----
  const said = new Map<string, string>()
  const onEvent = (ev: TurnEvent) => {
    switch (ev.type) {
      case 'reply':
      case 'ask_pin':
      case 'cap':
        said.set(ev.message.id, ev.message.text)
        send.text(ev.message.text)
        break
      case 'audio':
        // The core speaks a turn that came in as audio; only those replies go out as voice notes.
        if (fromAudio) send.voice(ev.audio_url, said.get(ev.message_id) ?? 'the reply')
        break
      case 'pin':
        result.pin_id = ev.pin.id
        result.merged = ev.merged
        result.count = ev.pin.count
        break
      case 'error':
        send.text(ERROR_TEXT)
        result.error = ev.message.slice(0, 200)
        break
    }
  }
  await runTurn({ room, user, channel: 'whatsapp', ...input, t0 }, onEvent)
  result.sent = await send.drain()
  console.log(`[wa] ${type} ${id.slice(0, 24)} → ${room} ${result.pin_id ?? '-'} in ${Math.round(performance.now() - t0)} ms`)
  return result
}

/** A test room for dry-run posts: bench-* or t-* only, never city or demo. */
export function testRoom(v: string | null): string | undefined {
  return v && ROOM_RE.test(v) && (v.startsWith('bench-') || v.startsWith('t-')) ? v : undefined
}
