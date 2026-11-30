// Server-only access to public.shared_state in the borrowed tutor-grandma Supabase project (DECISIONS 14).
// Only /api functions import this file. SUPABASE_URL and SUPABASE_ANON_KEY come from process.env (Vercel env, or .env
// under `vercel dev`), and the browser never sees them: vite.config.ts exposes only VITE_* names to client code.
// Demo state only, no user data (see supabase/schema.sql).
//
// Rows are (room, key, value). Indore Saathi's layout (contract/README.md, Storage): `pin:<id>`, `report:<id>`,
// `thread:<user>`, `pending:<user>`, `event:<id>`, `photo:<id>`, `turns:<date>` in a room; `_spend`, `_cache`, `_config`.

const TABLE = 'shared_state'

function config(): { url: string; key: string } {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_ANON_KEY
  if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY are not set (copy .env.example to .env, or set them on Vercel)')
  return { url: url.replace(/\/$/, ''), key }
}

function headers(key: string, extra: Record<string, string> = {}): Record<string, string> {
  // New publishable keys (sb_publishable_...) go in `apikey` only; legacy anon JWTs (eyJ...) also as a Bearer token.
  return { apikey: key, ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}), 'Content-Type': 'application/json', ...extra }
}

const q = encodeURIComponent

/** PostgREST `in.(...)` list with every value double-quoted, so colons, commas and dots in keys are safe. */
function inList(values: string[]): string {
  return q(`(${values.map((v) => `"${v.replace(/["\\]/g, '')}"`).join(',')})`)
}

export type Row = { key: string; value: unknown; updated_at: string }

/** Read one value; undefined when the key has never been written. */
export async function getState(room: string, key: string): Promise<unknown> {
  const { url, key: k } = config()
  const r = await fetch(`${url}/rest/v1/${TABLE}?room=eq.${q(room)}&key=eq.${q(key)}&select=value`, { headers: headers(k) })
  if (!r.ok) throw new Error(`getState ${r.status}`)
  const rows = (await r.json()) as { value: unknown }[]
  return rows[0]?.value
}

/** Read several keys of one room in one request. Missing keys are absent from the map. */
export async function getMany(room: string, keys: string[]): Promise<Map<string, unknown>> {
  const out = new Map<string, unknown>()
  if (keys.length === 0) return out
  const { url, key: k } = config()
  const r = await fetch(`${url}/rest/v1/${TABLE}?room=eq.${q(room)}&key=in.${inList(keys)}&select=key,value`, { headers: headers(k) })
  if (!r.ok) throw new Error(`getMany ${r.status}`)
  for (const row of (await r.json()) as { key: string; value: unknown }[]) out.set(row.key, row.value)
  return out
}

/** Read one row with its updated_at (the version a compare-and-set checks). */
export async function getRow(room: string, key: string): Promise<{ value: unknown; updated_at: string } | undefined> {
  const { url, key: k } = config()
  const r = await fetch(`${url}/rest/v1/${TABLE}?room=eq.${q(room)}&key=eq.${q(key)}&select=value,updated_at`, { headers: headers(k) })
  if (!r.ok) throw new Error(`getRow ${r.status}`)
  return ((await r.json()) as { value: unknown; updated_at: string }[])[0]
}

/** Compare-and-set: write `value` only if the row's updated_at is still `seen`. True when this write won; false when
 *  someone else wrote in between (re-read, re-apply, retry). The new updated_at is always later than `seen`. */
export async function casUpdate(room: string, key: string, value: unknown, seen: string): Promise<boolean> {
  const { url, key: k } = config()
  const next = new Date(Math.max(Date.now(), Date.parse(seen) + 1)).toISOString()
  const r = await fetch(`${url}/rest/v1/${TABLE}?room=eq.${q(room)}&key=eq.${q(key)}&updated_at=eq.${q(seen)}&select=key`, {
    method: 'PATCH',
    headers: headers(k, { Prefer: 'return=representation' }),
    body: JSON.stringify({ value, updated_at: next }),
  })
  if (!r.ok) throw new Error(`casUpdate ${r.status}: ${(await r.text()).slice(0, 200)}`)
  return ((await r.json()) as unknown[]).length > 0
}

/** Insert a row only when the key does not exist yet. True when this insert created it; false when the row was already
 *  there (another writer got there first: read it and compare-and-set instead). */
export async function insertIfAbsent(room: string, key: string, value: unknown): Promise<boolean> {
  const { url, key: k } = config()
  const r = await fetch(`${url}/rest/v1/${TABLE}?on_conflict=room,key&select=key`, {
    method: 'POST',
    headers: headers(k, { Prefer: 'resolution=ignore-duplicates,return=representation' }),
    body: JSON.stringify([{ room, key, value, updated_at: new Date().toISOString() }]),
  })
  if (!r.ok) throw new Error(`insertIfAbsent ${r.status}: ${(await r.text()).slice(0, 200)}`)
  return ((await r.json()) as unknown[]).length > 0
}

/** Read-modify-write one row under compare-and-set, up to `tries` times. `apply` gets the latest value and returns the
 *  new one, or null to give up (the row no longer fits). `first` may hold a row read earlier, to save one read. Returns
 *  the value written, or null. */
export async function casModify<T>(
  room: string,
  key: string,
  apply: (current: T) => T | null,
  first?: { value: unknown; updated_at: string },
  tries = 5,
): Promise<T | null> {
  let row = first
  for (let i = 0; i < tries; i++) {
    row ??= await getRow(room, key)
    if (!row) return null
    const next = apply(row.value as T)
    if (next === null) return null
    if (await casUpdate(room, key, next, row.updated_at)) return next
    row = undefined
  }
  throw new Error(`casModify ${key}: still contended after ${tries} tries`)
}

/** Write one value (insert or replace). */
export async function setState(room: string, key: string, value: unknown): Promise<void> {
  await upsertMany([{ room, key, value }])
}

/** Insert or replace many rows (any rooms) in one request. */
export async function upsertMany(rows: { room: string; key: string; value: unknown }[]): Promise<void> {
  if (rows.length === 0) return
  const { url, key: k } = config()
  const at = new Date().toISOString()
  const r = await fetch(`${url}/rest/v1/${TABLE}?on_conflict=room,key`, {
    method: 'POST',
    headers: headers(k, { Prefer: 'resolution=merge-duplicates,return=minimal' }),
    body: JSON.stringify(rows.map((row) => ({ room: row.room, key: row.key, value: row.value, updated_at: at }))),
  })
  if (!r.ok) throw new Error(`upsertMany ${r.status}: ${(await r.text()).slice(0, 200)}`)
}

/** Every key of a room, newest first. */
export async function listState(room: string): Promise<Row[]> {
  const { url, key: k } = config()
  const r = await fetch(`${url}/rest/v1/${TABLE}?room=eq.${q(room)}&select=key,value,updated_at&order=updated_at.desc`, { headers: headers(k) })
  if (!r.ok) throw new Error(`listState ${r.status}`)
  return (await r.json()) as Row[]
}

/** Every key of a room that starts with `prefix` (PostgREST `key=like.pin:*`), newest first. The prefix must not hold
 *  SQL LIKE wildcards (`_`, `%`); ours ('pin:', 'report:', 'event:') do not. */
export async function listPrefix(room: string, prefix: string): Promise<Row[]> {
  const { url, key: k } = config()
  const r = await fetch(`${url}/rest/v1/${TABLE}?room=eq.${q(room)}&key=like.${q(`${prefix}*`)}&select=key,value,updated_at&order=updated_at.desc`, {
    headers: headers(k),
  })
  if (!r.ok) throw new Error(`listPrefix ${r.status}`)
  return (await r.json()) as Row[]
}

/** Delete every row of a room. Returns nothing; the caller re-seeds. */
export async function deleteRoom(room: string): Promise<void> {
  const { url, key: k } = config()
  const r = await fetch(`${url}/rest/v1/${TABLE}?room=eq.${q(room)}`, { method: 'DELETE', headers: headers(k, { Prefer: 'return=minimal' }) })
  if (!r.ok) throw new Error(`deleteRoom ${r.status}`)
}

/** Delete some keys of a room. */
export async function deleteKeys(room: string, keys: string[]): Promise<void> {
  if (keys.length === 0) return
  const { url, key: k } = config()
  const r = await fetch(`${url}/rest/v1/${TABLE}?room=eq.${q(room)}&key=in.${inList(keys)}`, {
    method: 'DELETE',
    headers: headers(k, { Prefer: 'return=minimal' }),
  })
  if (!r.ok) throw new Error(`deleteKeys ${r.status}`)
}

/** The keep-alive read: one cheap query, so the borrowed project never sits idle for a week. Returns rows seen (0 or 1). */
export async function ping(): Promise<number> {
  const { url, key: k } = config()
  const r = await fetch(`${url}/rest/v1/${TABLE}?select=id&limit=1`, { headers: headers(k) })
  if (!r.ok) throw new Error(`ping ${r.status}`)
  return ((await r.json()) as unknown[]).length
}
