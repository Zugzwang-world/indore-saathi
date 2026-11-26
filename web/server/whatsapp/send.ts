// The officials' notices on WhatsApp (B2 items 1 and 3). Other modules call sendNotice; it never throws.
// Only inside Meta's 24-hour customer service window, and never as a template (templates cost money and need approval).
// A close notice carries the official's close photo: its bytes come from the room key `photo:close:<pin id>`
// ({ data_url, at }), go to Meta's media endpoint, and the image is sent with the notice as its caption.
import type { ChatMessage } from '../../shared/types.js'
import { getState } from '../sharedState.js'
import { dryRun, WINDOW_MS } from './config.js'
import { getUser, recordOutbox } from './db.js'
import { Outbound } from './outbound.js'

export type NoticeResult = 'sent' | 'dry_run' | 'outside_window' | 'not_whatsapp' | 'failed'

/** The close photo's pin id from image_url (`/api/official/photo?room=<room>&id=close:<pin id>&v=<ms>`), else the
 *  message's pin_id. */
function closePinId(message: ChatMessage): string | undefined {
  if (message.image_url) {
    try {
      const id = new URL(message.image_url, 'https://x.invalid').searchParams.get('id') ?? ''
      if (id.startsWith('close:')) return id.slice('close:'.length)
    } catch {
      // fall through
    }
  }
  return message.pin_id
}

/** Send a notice (assigned, fixed) to a WhatsApp user inside the 24-hour window. `user` is the room's user id; only
 *  ids starting with 'wa-' are WhatsApp users. */
export async function sendNotice(room: string, user: string, message: ChatMessage): Promise<NoticeResult> {
  if (!user.startsWith('wa-')) return 'not_whatsapp'
  try {
    const u = await getUser(user)
    if (!u || (!u.phone && !u.bsuid)) return 'failed'
    const since = Date.now() - Date.parse(u.last_inbound_at)
    if (!(since <= WINDOW_MS)) {
      await recordOutbox({
        dry_run: dryRun(),
        endpoint: '-',
        type: message.image_url ? 'image' : 'text',
        to_user: user,
        summary: message.text,
        ok: false,
        error: `outside the 24-hour window (last message ${Math.round(since / 3_600_000)} h ago), not sent`,
      })
      return 'outside_window'
    }
    const send = new Outbound({ user, ...(u.phone ? { phone: u.phone } : { bsuid: u.bsuid }) })
    let photo: string | undefined
    const pinId = message.image_url ? closePinId(message) : undefined
    if (pinId) {
      const v = (await getState(room, `photo:close:${pinId}`)) as { data_url?: string } | undefined
      if (typeof v?.data_url === 'string' && v.data_url.startsWith('data:image/')) photo = v.data_url
    }
    if (photo) send.image(photo, message.text, `fixed-${pinId}`)
    else send.text(message.text)
    const log = await send.drain()
    if (!log.length || log.some((l) => !l.ok)) return 'failed'
    return log.every((l) => l.dry_run) ? 'dry_run' : 'sent'
  } catch (e) {
    console.error(`[wa] notice to ${user}: ${e instanceof Error ? e.message : String(e)}`)
    return 'failed'
  }
}
