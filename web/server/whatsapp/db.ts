// Room `_wa` (contract/README.md, Storage): `<user>` { phone, last_inbound_at }, `seen:<message id>` dedupe marks,
// `outbox:<id>` recorded outbound calls. Reads and plain writes go through sharedState.ts; the two calls it has no
// helper for (insert-if-absent for the dedupe mark, a limited newest-first listing) are made here the same way.
import type { WaDelivery, WaOutboxEntry } from '../../shared/types.js'
import { casModify, getState, setState } from '../sharedState.js'

export const WA_ROOM = '_wa'
const TABLE = 'shared_state'

function cfg(): { url: string; headers: Record<string, string> } {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_ANON_KEY
  if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY are not set')
  return {
    url: url.replace(/\/$/, ''),
    headers: { apikey: key, ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}), 'Content-Type': 'application/json' },
  }
}

/** Mark a message id as seen. True when this call wrote the mark (first delivery); false when it was already there
 *  (a repeat delivery). One INSERT ... ON CONFLICT DO NOTHING, so two deliveries at once cannot both win. */
export async function markSeen(messageId: string): Promise<boolean> {
  const { url, headers } = cfg()
  const r = await fetch(`${url}/rest/v1/${TABLE}?on_conflict=room,key&select=key`, {
    method: 'POST',
    headers: { ...headers, Prefer: 'resolution=ignore-duplicates,return=representation' },
    body: JSON.stringify([{ room: WA_ROOM, key: `seen:${messageId}`, value: { at: new Date().toISOString() }, updated_at: new Date().toISOString() }]),
  })
  if (!r.ok) throw new Error(`markSeen ${r.status}: ${(await r.text()).slice(0, 200)}`)
  return ((await r.json()) as unknown[]).length > 0
}

/** What we keep about a WhatsApp user, server-only. `phone` is Meta's wa_id (digits, country code first); `bsuid` is
 *  Meta's business-scoped user id, kept only when the number is absent (users with a username). */
export interface WaUser {
  phone?: string
  bsuid?: string
  last_inbound_at: string
}

export async function getUser(user: string): Promise<WaUser | undefined> {
  const v = (await getState(WA_ROOM, user)) as WaUser | undefined
  return v && typeof v === 'object' && typeof v.last_inbound_at === 'string' ? v : undefined
}
export async function saveUser(user: string, u: WaUser): Promise<void> {
  await setState(WA_ROOM, user, u)
}

/** One outbox row: the contract's entry plus the request body as it would go to Meta (the number replaced by the
 *  user id, so the public outbox never shows a phone number). */
export type OutboxRow = WaOutboxEntry & WaDelivery & { body?: unknown }

const RANK: Record<string, number> = { sent: 1, delivered: 2, read: 3, failed: 4 }

/** B10: a status webhook for one of our messages: find its outbox entry by wamid and record the delivery (never moving
 *  back: sent < delivered < read; failed wins and sets ok false with "<code> <title>"). Returns the entry's id, or null
 *  when no entry has that wamid (a message sent before B10, or by another tool). */
export async function markDelivery(wamid: string, s: { status: string; at: string; error_code?: number | string; error_title?: string }): Promise<string | null> {
  const status = s.status as NonNullable<WaDelivery['status']>
  if (!RANK[status]) return null
  const { url, headers } = cfg()
  const q = encodeURIComponent
  const r = await fetch(
    `${url}/rest/v1/${TABLE}?room=eq.${q(WA_ROOM)}&key=like.${q('outbox:*')}&value->>wamid=eq.${q(wamid)}&select=key,value,updated_at&limit=1`,
    { headers },
  )
  if (!r.ok) throw new Error(`markDelivery ${r.status}: ${(await r.text()).slice(0, 160)}`)
  const row = ((await r.json()) as { key: string; value: OutboxRow; updated_at: string }[])[0]
  if (!row) return null
  await casModify<OutboxRow>(WA_ROOM, row.key, (cur) => {
    if (cur.status && RANK[cur.status] >= RANK[status]) return null
    const failed = status === 'failed'
    return {
      ...cur,
      status,
      status_at: s.at,
      ...(failed
        ? { ok: false, error_code: s.error_code ?? '?', error_title: s.error_title ?? 'delivery failed', error: `${s.error_code ?? '?'} ${s.error_title ?? 'delivery failed'} (status failed)` }
        : {}),
    }
  }, { value: row.value, updated_at: row.updated_at })
  return row.value.id
}

let lastAt = 0
const ALPHA = 'abcdefghijklmnopqrstuvwxyz0123456789'
/** Time-ordered ids and strictly increasing times within an instance, so the newest-first listing keeps send order. */
function nextStamp(): { id: string; at: string } {
  const t = Math.max(Date.now(), lastAt + 1)
  lastAt = t
  let s = ''
  for (const x of crypto.getRandomValues(new Uint8Array(4))) s += ALPHA[x % ALPHA.length]
  return { id: `o_${t.toString(36)}${s}`, at: new Date(t).toISOString() }
}

export async function recordOutbox(e: Omit<OutboxRow, 'id' | 'at'>): Promise<OutboxRow> {
  const row: OutboxRow = { ...nextStamp(), ...e }
  try {
    await setState(WA_ROOM, `outbox:${row.id}`, row)
  } catch (err) {
    console.error(`[wa] outbox write: ${err instanceof Error ? err.message : String(err)}`)
  }
  return row
}

/** The newest `limit` outbox entries, newest first. */
export async function listOutbox(limit: number): Promise<OutboxRow[]> {
  const { url, headers } = cfg()
  const q = encodeURIComponent
  const r = await fetch(
    `${url}/rest/v1/${TABLE}?room=eq.${q(WA_ROOM)}&key=like.${q('outbox:*')}&select=value&order=updated_at.desc&limit=${limit}`,
    { headers },
  )
  if (!r.ok) throw new Error(`listOutbox ${r.status}`)
  const rows = ((await r.json()) as { value: OutboxRow }[]).map((x) => x.value).filter((v) => v && typeof v.id === 'string')
  return rows.sort((a, b) => (a.at === b.at ? (a.id < b.id ? 1 : -1) : a.at < b.at ? 1 : -1))
}
