// Officials' actions on a pin (B2 item 1): assign to a team, or close with a photo. The pin is written by
// compare-and-set, the close photo is stored as `photo:close:<pin id>` (officials' store; shown to the pin's reporters
// as proof), and every reporter gets a notice.
import { DEFAULT_TEAM, TEAMS, type ActionRequest, type ActionResponse, type Pin, type Team, type TraceStep } from '../../shared/types.js'
import { casModify, getMany, getRow, setState } from '../sharedState.js'
import { notifyReporters, type Delivery } from './notices.js'
import type { Report } from '../../shared/types.js'
import { forOfficials, markVerified, type StoredPin } from '../merge.js'
import { awardsForClose } from '../report/awards.js'
import { chatStatus } from '../report/chat.js'
import { errText } from '../util.js'

/** The note the crew's verified photo closes a pin with (web/server/crew/turn.ts): B8 marks the pin verified by 'crew'. */
export const CREW_VERIFIED_NOTE = 'Verified by photo check'

export const MAX_PHOTO_BYTES = 1.5 * 1024 * 1024
const DATA_URL = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/
const NOTE_MAX = 280

export type ActionOutcome = { ok: true; body: ActionResponse & { delivery: Omit<Delivery, 'step'>; trace: TraceStep[] } } | { ok: false; status: number; error: string }

/** The decoded size of a base64 data URL, or null when it is not an image data URL. */
export function dataUrlBytes(s: string): { mime: string; bytes: number } | null {
  const m = DATA_URL.exec(s)
  if (!m) return null
  const b64 = m[2].replace(/\s+/g, '')
  const pad = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0
  return { mime: m[1], bytes: Math.floor((b64.length * 3) / 4) - pad }
}

/** The close photo as the reporters' threads link it: a short path, so the polled thread stays small. */
export const closePhotoPath = (room: string, pin: Pin) =>
  `/api/official/photo?room=${encodeURIComponent(room)}&id=${encodeURIComponent(`close:${pin.id}`)}&v=${Date.parse(pin.closed_at ?? '') || 0}`

export function parseAction(body: unknown): { ok: true; req: ActionRequest } | { ok: false; error: string } {
  if (!body || typeof body !== 'object') return { ok: false, error: 'expected a JSON ActionRequest' }
  const b = body as Record<string, unknown>
  const pin_id = typeof b.pin_id === 'string' ? b.pin_id : ''
  if (!/^p_[a-z0-9]{4,16}$/.test(pin_id)) return { ok: false, error: 'pin_id: p_ followed by letters or digits' }
  if (b.action !== 'assign' && b.action !== 'close') return { ok: false, error: "action: 'assign' or 'close'" }
  const req: ActionRequest = { room: String(b.room ?? ''), pin_id, action: b.action }
  if (b.team !== undefined && b.team !== null && b.team !== '') {
    if (!TEAMS.includes(b.team as Team)) return { ok: false, error: `team: one of ${TEAMS.join(', ')}` }
    req.team = b.team as Team
  }
  if (typeof b.note === 'string' && b.note.trim()) {
    if (b.note.length > NOTE_MAX) return { ok: false, error: `note: at most ${NOTE_MAX} characters` }
    req.note = b.note.trim()
  }
  if (typeof b.photo === 'string' && b.photo) req.photo = b.photo
  return { ok: true, req }
}

export async function runAction(req: ActionRequest): Promise<ActionOutcome> {
  const { room, pin_id } = req
  const key = `pin:${pin_id}`
  const row = await getRow(room, key)
  if (!row) return { ok: false, status: 404, error: 'no such pin in this room' }
  const current = row.value as Pin
  if (current.status === 'closed') return { ok: false, status: 409, error: 'this pin is already closed' }
  const now = new Date().toISOString()

  let updated: Pin | null
  let notice: Parameters<typeof notifyReporters>[3]
  if (req.action === 'assign') {
    const team = req.team ?? DEFAULT_TEAM[current.kind]
    updated = await casModify<Pin>(
      room,
      key,
      (cur) => (cur.status === 'closed' ? null : { ...cur, status: 'assigned', assigned_to: team, assigned_at: now }),
      row,
    )
    notice = { action: 'assign', team }
  } else {
    if (!req.photo) return { ok: false, status: 400, error: 'close needs a photo: a data URL of an image, at most 1.5 MB' }
    const size = dataUrlBytes(req.photo)
    if (!size) return { ok: false, status: 400, error: 'photo: a data:image/jpeg, png or webp base64 URL' }
    if (size.bytes > MAX_PHOTO_BYTES) return { ok: false, status: 413, error: 'photo: at most 1.5 MB (resize to 1280 px in the browser)' }
    // The photo first, so a closed pin's has_close_photo always has a photo behind it.
    await setState(room, `photo:close:${pin_id}`, { data_url: req.photo, at: now })
    updated = await casModify<Pin>(
      room,
      key,
      (cur) => {
        if (cur.status === 'closed') return null
        let next: Pin = { ...cur, status: 'closed', closed_at: now, has_close_photo: true }
        // B8: the crew's verified photo is the third way a pin becomes verified.
        if (req.note === CREW_VERIFIED_NOTE) next = markVerified(next, 'crew', now)
        if (req.note) next.close_note = req.note
        else delete next.close_note
        return next
      },
      row,
    )
    notice = { action: 'close', image_url: '', ...(req.note ? { note: req.note } : {}) }
  }
  if (!updated) return { ok: false, status: 409, error: 'this pin was closed meanwhile' }
  if (notice.action === 'close') notice.image_url = closePhotoPath(room, updated)

  const reportRows = await getMany(room, updated.report_ids.map((id) => `report:${id}`))
  const reports = [...reportRows.values()] as Report[]
  const delivery = await notifyReporters(room, updated, reports, notice)
  // B8: points for the close (+5 fixed to every live reporter, and +10 when the crew's photo verified an unconfirmed
  // pin), each a notice in the reporter's thread after the "Fixed" one. A failure here never fails the action.
  if (notice.action === 'close') {
    await awardsForClose(room, current as StoredPin, updated as StoredPin).catch((e) => console.error(`[action] points: ${errText(e)}`))
  }
  // B8: the status update in the issue's chat (which locks once the pin is closed).
  if (updated.kind !== 'emergency') {
    await chatStatus(room, updated.id, notice.action === 'assign' ? `Assigned to ${notice.team}.` : `Fixed${req.note ? `: ${req.note}` : ''}.`)
  }
  const { step, ...summary } = delivery
  return { ok: true, body: { pin: forOfficials(updated), notified: delivery.notified, delivery: summary, trace: [step] } }
}
