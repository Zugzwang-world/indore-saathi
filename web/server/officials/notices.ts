// Notices to every reporter of a pin when officials act (B2 item 1). The wording lives in web/content/notices.json
// (English, Hindi and, since B9, Hinglish in Latin script). Each reporter gets one notice in their own language, in their thread (`thread:<user>`, what the
// Saathi chat polls), and WhatsApp reporters also through the WhatsApp sender inside the 24-hour window. `notified`
// counts deliveries: a chat reporter's thread, or a WhatsApp send that came back 'sent' or 'dry_run'.
import type { ChatMessage, Kind, Pin, Report, Team, TraceStep } from '../../shared/types.js'
import { NOTICES } from '../content.js'
import { getRow, casModify, setState } from '../sharedState.js'
import { errText, newId, USER_RE } from '../util.js'
import { sendNotice, type NoticeResult } from '../whatsapp/send.js'

/** Same cap as the turn core's thread. */
const THREAD_MAX = 50

type NoticeLang = 'en' | 'hi' | 'hinglish'
/** Each reporter gets the notice in their own language: Hindi, English, or (B9) Hinglish in Latin script. */
const noticeLang = (r: Report): NoticeLang => (r.lang === 'en' ? 'en' : r.lang === 'hinglish' ? 'hinglish' : 'hi')

/** B9: notices.json's Hinglish lines (Latin script) beside the English and Hindi ones. A missing Hinglish line falls back
 *  to English, which a Hinglish reader reads, never to Devanagari. */
type Line = { en: string; hi: string; hinglish?: string }
const N = NOTICES as unknown as {
  assigned_safety: Line; assigned: Line; closed: Line; closed_with_note: Line
  teams_hi: Partial<Record<Team, string>>; teams_hinglish?: Partial<Record<Team, string>>; known_notes_hinglish?: Record<string, string>
}
const pick = (l: Line, lang: NoticeLang) => (lang === 'hinglish' ? (l.hinglish ?? l.en) : l[lang])

export type NoticeAction = { action: 'assign'; team: Team } | { action: 'close'; note?: string; image_url: string }

export function noticeText(kind: Kind, a: NoticeAction, lang: NoticeLang): string {
  if (a.action === 'assign') {
    if (kind === 'safety' && a.team === 'Police patrol') return pick(N.assigned_safety, lang)
    const team = lang === 'hi' ? (N.teams_hi[a.team] ?? a.team) : lang === 'hinglish' ? (N.teams_hinglish?.[a.team] ?? a.team) : a.team
    return pick(N.assigned, lang).replace('{team}', team)
  }
  const note = a.note?.trim()
  if (!note) return pick(N.closed, lang)
  const noteIn = lang === 'hi' ? (KNOWN_NOTES_HI[note] ?? note) : lang === 'hinglish' ? (N.known_notes_hinglish?.[note] ?? note) : note
  return pick(N.closed_with_note, lang).replace('{note}', noteIn)
}

/** Notes the server itself writes on a close, in Hindi for Hindi and Hinglish reporters (B7: the crew's verified
 *  photo closes the pin with "Verified by photo check"). An official's own note is passed on as written. */
const KNOWN_NOTES_HI: Record<string, string> = {
  'Verified by photo check': 'फ़ोटो जाँच से पुष्टि हुई',
}

/** Append one message to a citizen's thread, by compare-and-set when the thread exists. */
async function appendThread(room: string, user: string, msg: ChatMessage): Promise<void> {
  const key = `thread:${user}`
  const row = await getRow(room, key)
  if (!row) return setState(room, key, [msg])
  await casModify<ChatMessage[]>(room, key, (cur) => [...(Array.isArray(cur) ? cur : []), msg].slice(-THREAD_MAX), row)
}

export interface Delivery {
  notified: number
  chat: number
  whatsapp: Partial<Record<NoticeResult, number>>
  failed: number
  step: TraceStep
}

/** Tell every reporter of the pin (seeded reports have no reporter). */
export async function notifyReporters(room: string, pin: Pin, reports: Report[], a: NoticeAction): Promise<Delivery> {
  const t0 = performance.now()
  // One notice per reporter, in the language of their latest report on this pin.
  const latest = new Map<string, Report>()
  for (const r of reports) {
    if (r.channel === 'seed' || !USER_RE.test(r.user)) continue
    const prev = latest.get(r.user)
    if (!prev || r.at > prev.at) latest.set(r.user, r)
  }
  const at = new Date().toISOString()
  const out: Delivery = { notified: 0, chat: 0, whatsapp: {}, failed: 0, step: { step: 'notify', ms: 0, ok: true } }
  await Promise.all(
    [...latest.values()].map(async (r) => {
      const lang = noticeLang(r)
      const msg: ChatMessage = { id: newId('m'), at, from: 'official', text: noticeText(pin.kind, a, lang), lang, kind: 'notice', pin_id: pin.id }
      if (a.action === 'close') msg.image_url = a.image_url
      const wa = r.user.startsWith('wa-')
      try {
        await appendThread(room, r.user, msg)
        if (!wa) {
          out.chat++
          out.notified++
        }
      } catch (e) {
        out.failed++
        console.error(`[notify] thread: ${errText(e)}`)
      }
      if (wa) {
        let res: NoticeResult
        try {
          res = await sendNotice(room, r.user, msg)
        } catch (e) {
          console.error(`[notify] whatsapp: ${errText(e)}`)
          res = 'failed'
        }
        out.whatsapp[res] = (out.whatsapp[res] ?? 0) + 1
        if (res === 'sent' || res === 'dry_run') out.notified++
      }
    }),
  )
  out.step = {
    step: 'notify',
    ms: Math.round(performance.now() - t0),
    ok: out.failed === 0,
    detail: { reporters: latest.size, notified: out.notified, chat: out.chat, ...Object.fromEntries(Object.entries(out.whatsapp).map(([k, v]) => [`messaging_${k}`, v])) },
  }
  return out
}
