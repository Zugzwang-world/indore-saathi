// B8: Saathi points (contract/README.md, Story, "Issue page, points"). Per device (the anonymous user id), labelled
// simulated, no leaderboard: +10 when your report's pin becomes verified, +2 when your report confirms someone else's
// pin, +5 when your issue is fixed (the close action, crew or official). Room key `points:<user>`. Each award happens
// once per pin and reason, and is a notice in the reporter's thread; inside a turn the caller also emits a `points` event.
import { OFFER_UNLOCK_POINTS, POINTS, type ChatMessage, type Lang, type PointsEvent, type PointsReason, type PointsResponse } from '../../shared/types.js'
import { casModify, getState, insertIfAbsent } from '../sharedState.js'
import { appendThread } from '../thread.js'
import { errText, newId, USER_RE } from '../util.js'

interface PointsRow { points: number; events: PointsEvent[] }
export const pointsKey = (user: string) => `points:${user}`

const LINES: Record<PointsReason, Record<'en' | 'hi' | 'hinglish', string>> = {
  verified: {
    en: `+${POINTS.verified} Saathi points: your report is verified`,
    hinglish: `+${POINTS.verified} Saathi points: aapki report verify ho gayi`,
    hi: `+${POINTS.verified} साथी पॉइंट: आपकी रिपोर्ट की पुष्टि हो गई`,
  },
  confirm: {
    en: `+${POINTS.confirm} Saathi points: you confirmed a report`,
    hinglish: `+${POINTS.confirm} Saathi points: aapne ek report ki pushti ki`,
    hi: `+${POINTS.confirm} साथी पॉइंट: आपने एक रिपोर्ट की पुष्टि की`,
  },
  fixed: {
    en: `+${POINTS.fixed} Saathi points: your issue is fixed`,
    hinglish: `+${POINTS.fixed} Saathi points: aapki shikayat theek ho gayi`,
    hi: `+${POINTS.fixed} साथी पॉइंट: आपकी शिकायत ठीक हो गई`,
  },
}
export const pointsLine = (reason: PointsReason, lang: Lang | undefined) => LINES[reason][lang ?? 'en'] ?? LINES[reason].en

export interface Award { user: string; delta: number; points: number; reason: PointsReason; pin_id: string; message: ChatMessage }

/** Give one award, once per (pin, reason). Returns null when it was given before or the user is not a citizen device
 *  (seeded reports, a malformed id). Never throws: a failed award is logged and skipped. */
/** `thread: false` leaves the notice to the caller (a turn writes its own citizen's notice after the turn's messages,
 *  so it sorts after the reply in the thread). */
export async function award(room: string, user: string, reason: PointsReason, pinId: string, lang?: Lang, o: { thread?: boolean } = {}): Promise<Award | null> {
  if (!USER_RE.test(user)) return null
  try {
    const at = new Date().toISOString()
    const delta = POINTS[reason]
    const ev: PointsEvent = { at, delta, reason, pin_id: pinId }
    const key = pointsKey(user)
    let row: PointsRow | null = null
    if (await insertIfAbsent(room, key, { points: delta, events: [ev] } satisfies PointsRow)) row = { points: delta, events: [ev] }
    else {
      row = await casModify<PointsRow>(room, key, (cur) => {
        const events = Array.isArray(cur?.events) ? cur.events : []
        if (events.some((e) => e.reason === reason && e.pin_id === pinId)) return null
        return { points: (Number(cur?.points) || 0) + delta, events: [...events, ev] }
      })
    }
    if (!row) return null
    const message: ChatMessage = { id: newId('m'), at, from: 'saathi', text: pointsLine(reason, lang), lang: lang ?? 'en', kind: 'notice', pin_id: pinId }
    if (o.thread !== false) await appendThread(room, user, [message]).catch((e) => console.error(`[points] thread: ${errText(e)}`))
    return { user, delta, points: row.points, reason, pin_id: pinId, message }
  } catch (e) {
    console.error(`[points] ${reason} for ${pinId}: ${errText(e)}`)
    return null
  }
}

export async function readPoints(room: string, user: string): Promise<PointsResponse> {
  const v = (await getState(room, pointsKey(user))) as PointsRow | undefined
  const points = Number(v?.points) || 0
  return { room, user, points, events: Array.isArray(v?.events) ? v!.events : [], offer_unlocked: points >= OFFER_UNLOCK_POINTS, simulated: true }
}
