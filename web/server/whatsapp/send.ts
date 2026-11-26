// STUB on main (Coordinator, night run): the API-2 lane replaces this file with the WhatsApp adapter's sender.
// Other modules (the officials' notices) call sendNotice and must work whatever it returns (contract/README.md, WhatsApp).
import type { ChatMessage } from '../../shared/types.js'

export type NoticeResult = 'sent' | 'dry_run' | 'outside_window' | 'not_whatsapp' | 'failed'

/** Send a notice (assigned, fixed) to a WhatsApp user inside the 24-hour window. `user` is the room's user id; only
 *  ids starting with 'wa-' are WhatsApp users. The stub sends nothing. */
export async function sendNotice(_room: string, user: string, _message: ChatMessage): Promise<NoticeResult> {
  return user.startsWith('wa-') ? 'dry_run' : 'not_whatsapp'
}
