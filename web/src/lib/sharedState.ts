// Shared live state over Supabase's REST API (PostgREST): no supabase-js needed for read and write.
// Needs SUPABASE_URL and SUPABASE_ANON_KEY in web/.env (machine/key-pull) and on Vercel (machine/key-pull --vercel);
// vite.config.ts of the web-vercel module exposes exactly those two names to client code.
// Use only for demo state. No user data: the anon key can read and write every row (see supabase/schema.sql).
// For push updates instead of polling, install @supabase/supabase-js and subscribe to postgres_changes on shared_state.

const URL = import.meta.env.SUPABASE_URL as string | undefined
const KEY = import.meta.env.SUPABASE_ANON_KEY as string | undefined

function headers(extra: Record<string, string> = {}): Record<string, string> {
  if (!URL || !KEY) throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY are not set (machine/key-pull)')
  // New publishable keys (sb_publishable_...) go in `apikey` only; legacy anon JWTs (eyJ...) also as a Bearer token.
  return { apikey: KEY, ...(KEY.startsWith('eyJ') ? { Authorization: `Bearer ${KEY}` } : {}), 'Content-Type': 'application/json', ...extra }
}

const q = encodeURIComponent

/** Read one value; undefined when the key has never been written. */
export async function getState<T = unknown>(room: string, key: string): Promise<T | undefined> {
  const r = await fetch(`${URL}/rest/v1/shared_state?room=eq.${q(room)}&key=eq.${q(key)}&select=value`, { headers: headers() })
  if (!r.ok) throw new Error(`getState ${r.status}`)
  const rows = (await r.json()) as { value: T }[]
  return rows[0]?.value
}

/** Write one value (insert or replace). */
export async function setState(room: string, key: string, value: unknown): Promise<void> {
  const r = await fetch(`${URL}/rest/v1/shared_state?on_conflict=room,key`, {
    method: 'POST',
    headers: headers({ Prefer: 'resolution=merge-duplicates,return=minimal' }),
    body: JSON.stringify({ room, key, value, updated_at: new Date().toISOString() }),
  })
  if (!r.ok) throw new Error(`setState ${r.status}`)
}

/** Every key of a room, newest first. */
export async function listState(room: string): Promise<{ key: string; value: unknown; updated_at: string }[]> {
  const r = await fetch(`${URL}/rest/v1/shared_state?room=eq.${q(room)}&select=key,value,updated_at&order=updated_at.desc`, { headers: headers() })
  if (!r.ok) throw new Error(`listState ${r.status}`)
  return r.json()
}

/** Poll a key every `ms` and call `onChange` when it changes; returns a stop function. */
export function watchState<T = unknown>(room: string, key: string, onChange: (v: T | undefined) => void, ms = 1500): () => void {
  let last = '\u0000', stopped = false
  const tick = async () => {
    if (stopped) return
    try {
      const v = await getState<T>(room, key)
      const s = JSON.stringify(v)
      if (s !== last) { last = s; onChange(v) }
    } catch { /* offline: keep the last value */ }
    if (!stopped) setTimeout(tick, ms)
  }
  void tick()
  return () => { stopped = true }
}
