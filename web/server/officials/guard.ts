// Writes on room `city` (official actions, the memory's accept) need the header x-reset-key equal to the server's
// CITY_RESET_KEY (contract/README.md, Routes). Otherwise any visitor could close the public map's pins between 30 Nov
// and 14 Dec. `demo`, `t-*` and `bench-*` stay open.
import { timingSafeEqual } from 'node:crypto'

export function resetKeyMatches(given: string | null): boolean {
  const want = process.env.CITY_RESET_KEY
  if (!want || !given) return false
  const a = Buffer.from(given)
  const b = Buffer.from(want.replace(/^["']|["']$/g, ''))
  return a.length === b.length && timingSafeEqual(a, b)
}

/** True when this request may write to this room. */
export function mayWrite(room: string, request: Request): boolean {
  return room !== 'city' || resetKeyMatches(request.headers.get('x-reset-key'))
}

export const CITY_READ_ONLY = 'The city room is read-only here. Use the demo room to act.'
