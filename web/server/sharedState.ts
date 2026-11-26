// Server-only access to public.shared_state in the borrowed tutor-grandma Supabase project (DECISIONS 14).
// Only /api functions import this file. SUPABASE_URL and SUPABASE_ANON_KEY come from process.env (Vercel env, or .env
// under `vercel dev`), and the browser never sees them: vite.config.ts exposes only VITE_* names to client code.
// Demo state only, no user data (see supabase/schema.sql).

const TABLE = 'shared_state'

function config(): { url: string; key: string } {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_ANON_KEY
  if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY are not set (machine/key-pull --vercel)')
  return { url: url.replace(/\/$/, ''), key }
}

function headers(key: string, extra: Record<string, string> = {}): Record<string, string> {
  // New publishable keys (sb_publishable_...) go in `apikey` only; legacy anon JWTs (eyJ...) also as a Bearer token.
  return { apikey: key, ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}), 'Content-Type': 'application/json', ...extra }
}

const q = encodeURIComponent

export type Row = { key: string; value: unknown; updated_at: string }

/** Read one value; undefined when the key has never been written. */
export async function getState(room: string, key: string): Promise<unknown> {
  const { url, key: k } = config()
  const r = await fetch(`${url}/rest/v1/${TABLE}?room=eq.${q(room)}&key=eq.${q(key)}&select=value`, { headers: headers(k) })
  if (!r.ok) throw new Error(`getState ${r.status}`)
  const rows = (await r.json()) as { value: unknown }[]
  return rows[0]?.value
}

/** Write one value (insert or replace). */
export async function setState(room: string, key: string, value: unknown): Promise<void> {
  const { url, key: k } = config()
  const r = await fetch(`${url}/rest/v1/${TABLE}?on_conflict=room,key`, {
    method: 'POST',
    headers: headers(k, { Prefer: 'resolution=merge-duplicates,return=minimal' }),
    body: JSON.stringify({ room, key, value, updated_at: new Date().toISOString() }),
  })
  if (!r.ok) throw new Error(`setState ${r.status}`)
}

/** Every key of a room, newest first. */
export async function listState(room: string): Promise<Row[]> {
  const { url, key: k } = config()
  const r = await fetch(`${url}/rest/v1/${TABLE}?room=eq.${q(room)}&select=key,value,updated_at&order=updated_at.desc`, { headers: headers(k) })
  if (!r.ok) throw new Error(`listState ${r.status}`)
  return (await r.json()) as Row[]
}

/** The keep-alive read: one cheap query, so the borrowed project never sits idle for a week. Returns rows seen (0 or 1). */
export async function ping(): Promise<number> {
  const { url, key: k } = config()
  const r = await fetch(`${url}/rest/v1/${TABLE}?select=id&limit=1`, { headers: headers(k) })
  if (!r.ok) throw new Error(`ping ${r.status}`)
  return ((await r.json()) as unknown[]).length
}
