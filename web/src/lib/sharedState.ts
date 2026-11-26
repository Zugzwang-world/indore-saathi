// Shared live state for the browser, through our own /api/state (DECISIONS 14). The browser never talks to Supabase
// and never sees its key: web/api/state.ts does, server-side. Demo state only, no user data (see supabase/schema.sql).
// /api runs under `vercel dev` or on Vercel, not under plain `vite`.

const API = '/api/state'
const q = encodeURIComponent

/** Read one value; undefined when the key has never been written. */
export async function getState<T = unknown>(room: string, key: string): Promise<T | undefined> {
  const r = await fetch(`${API}?room=${q(room)}&key=${q(key)}`)
  if (!r.ok) throw new Error(`getState ${r.status}`)
  const { value } = (await r.json()) as { value: T | null }
  return value ?? undefined
}

/** Write one value (insert or replace). */
export async function setState(room: string, key: string, value: unknown): Promise<void> {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ room, key, value }) })
  if (!r.ok) throw new Error(`setState ${r.status}`)
}

/** Every key of a room, newest first. */
export async function listState(room: string): Promise<{ key: string; value: unknown; updated_at: string }[]> {
  const r = await fetch(`${API}?room=${q(room)}`)
  if (!r.ok) throw new Error(`listState ${r.status}`)
  return ((await r.json()) as { rows: { key: string; value: unknown; updated_at: string }[] }).rows
}

/**
 * Poll a key every `ms` (default 2 s) while the tab is visible, and call `onChange` when it changes; returns a stop
 * function. A hidden tab stops polling, so a map left open in a background tab does not burn the free plan's
 * function calls; it checks again as soon as it is visible.
 */
export function watchState<T = unknown>(room: string, key: string, onChange: (v: T | undefined) => void, ms = 2000): () => void {
  let last = '\u0000', stopped = false, busy = false, timer: ReturnType<typeof setTimeout> | undefined
  const tick = async () => {
    timer = undefined
    if (stopped || busy || document.visibilityState !== 'visible') return
    busy = true
    try {
      const v = await getState<T>(room, key)
      const s = JSON.stringify(v)
      if (s !== last) { last = s; onChange(v) }
    } catch { /* offline: keep the last value */ }
    busy = false
    if (!stopped && timer === undefined) timer = setTimeout(tick, ms)
  }
  const onVisible = () => { if (document.visibilityState === 'visible' && timer === undefined && !busy) void tick() }
  document.addEventListener('visibilitychange', onVisible)
  void tick()
  return () => { stopped = true; if (timer) clearTimeout(timer); document.removeEventListener('visibilitychange', onVisible) }
}
