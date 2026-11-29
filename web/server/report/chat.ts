// B8 (drop order 6): the chat on each issue (contract/README.md, Story, "Issue page"). Anyone can read and post;
// every message passes the existing filters: scrub (code: phone numbers, emails, long digit runs) and the understand
// step's publishable check (abuse, spam, a message about a private person), through the spend ledger. Officials' status
// updates (assigned, Fixed) appear in it. It locks once the pin closes. Room key `issuechat:<pin id>` (last 50).
import type { IssueChatMessage, Pin, Report } from '../../shared/types.js'
import { understand, ClaudeStepError } from '../claude.js'
import { routePin } from '../ops/route.js'
import { agentOf } from '../ops/store.js'
import { casModify, getMany, getState, insertIfAbsent } from '../sharedState.js'
import { claudeCost, readSpendCached, SpendLedger, ZERO_SPEND } from '../spend.js'
import { scrub } from '../text.js'
import { errText, newId } from '../util.js'

export const CHAT_MAX = 50
export const CHAT_TEXT_MAX = 280
export const chatKey = (pinId: string) => `issuechat:${pinId}`

export async function readChat(room: string, pinId: string): Promise<IssueChatMessage[]> {
  const v = await getState(room, chatKey(pinId))
  return Array.isArray(v) ? (v as IssueChatMessage[]) : []
}

/** Append messages (by compare-and-set, so a status update and a post at once both stay). */
export async function appendChat(room: string, pinId: string, msgs: IssueChatMessage[]): Promise<void> {
  if (!msgs.length) return
  if (await insertIfAbsent(room, chatKey(pinId), msgs.slice(-CHAT_MAX))) return
  await casModify<IssueChatMessage[]>(room, chatKey(pinId), (cur) => [...(Array.isArray(cur) ? cur : []), ...msgs].slice(-CHAT_MAX))
}

/** B9: the agent that owns the issue's conversation on the corporation's side (the primary of route()), by name. */
export function ownerName(pin: Pin): string {
  try {
    return agentOf(routePin(pin).primary).name_en
  } catch {
    return 'City team'
  }
}

/** An official's status update in the issue's chat (the assign and close actions call this), posted as the agent that
 *  owns the conversation (B9). Never throws. */
export async function chatStatus(room: string, pinId: string, text: string): Promise<void> {
  try {
    const pin = (await getState(room, `pin:${pinId}`)) as Pin | undefined
    const who = pin ? ownerName(pin) : 'City team'
    await appendChat(room, pinId, [{ id: newId('m'), at: new Date().toISOString(), from: 'official', text, who }])
  } catch (e) {
    console.error(`[issue chat] status: ${errText(e)}`)
  }
}

/** B9: the owning agent's first line, once, when the pin is confirmed (a matching photo or a second person): the
 *  conversation now has an owner on the corporation's side. Code only. Never throws. */
export async function ownerHello(room: string, pin: Pin): Promise<void> {
  try {
    const who = ownerName(pin)
    const people = pin.reporters ?? pin.count
    const text = `${who} has this issue for the city. ${people} ${people === 1 ? 'person' : 'people'} reported it. Every step shows here, and this chat closes once it is fixed.`
    const line: IssueChatMessage = { id: newId('m'), at: new Date().toISOString(), from: 'official', text, who }
    if (await insertIfAbsent(room, chatKey(pin.id), [line])) return
    await casModify<IssueChatMessage[]>(room, chatKey(pin.id), (cur) => {
      const list = Array.isArray(cur) ? cur : []
      if (list.some((m) => m.from === 'official' && m.who === who && m.text.startsWith(`${who} has this issue`))) return null
      return [...list, line].slice(-CHAT_MAX)
    })
  } catch (e) {
    console.error(`[issue chat] owner: ${errText(e)}`)
  }
}

export type PostOutcome = { ok: true; message: IssueChatMessage; chat: IssueChatMessage[] } | { ok: false; status: number; error: string }

/** A citizen's message on an issue: the pin must be public and open; the text is scrubbed and checked. */
export async function postChat(room: string, pinId: string, user: string, raw: string): Promise<PostOutcome> {
  const text0 = raw.replace(/\s+/g, ' ').trim()
  if (!text0) return { ok: false, status: 400, error: 'text: say something' }
  if (text0.length > CHAT_TEXT_MAX) return { ok: false, status: 413, error: `text: at most ${CHAT_TEXT_MAX} characters` }
  const pin = (await getState(room, `pin:${pinId}`)) as Pin | undefined
  if (!pin || pin.kind === 'emergency') return { ok: false, status: 404, error: 'no such issue in this room' }
  if (pin.status === 'closed') return { ok: false, status: 409, error: 'This issue is fixed, so its chat is closed.' }

  const s = scrub(text0)
  const ledger = new SpendLedger(await readSpendCached().catch(() => ZERO_SPEND()))
  if (ledger.blocked('anthropic', 0.02)) return { ok: false, status: 429, error: 'The issue chat is paused: Saathi has used its demo budget.' }
  try {
    const call = understand(s.text, { sharedPin: false })
    call.core.catch(() => {})
    const r = await call.done
    ledger.add('anthropic', claudeCost(r.usage))
    if (!r.u.publishable) return { ok: false, status: 422, error: r.u.unpublishable_reason || 'This message cannot be posted here.' }
  } catch (e) {
    if (e instanceof ClaudeStepError && e.usage) ledger.add('anthropic', claudeCost(e.usage))
    console.error(`[issue chat] check: ${errText(e)}`)
    return { ok: false, status: 502, error: 'The message could not be checked just now. Try again.' }
  } finally {
    await ledger.flush().catch(() => {})
  }
  // "Reported it" for one of the pin's reporters (counted in code), else a neighbour. Never a name or an id.
  const reports = [...(await getMany(room, pin.report_ids.map((id) => `report:${id}`))).values()] as Report[]
  const who = reports.some((r) => r.user === user) ? 'Reported it' : 'Neighbour'
  const message: IssueChatMessage = { id: newId('m'), at: new Date().toISOString(), from: 'citizen', text: s.text, who }
  await appendChat(room, pinId, [message])
  return { ok: true, message, chat: await readChat(room, pinId) }
}
