// B12 (ROOM): the story's room on the server. One simulated neighbour's report joins the presenter's own pin through
// the merge code (POST /api/story/join, contract/README.md "B12: the neighbours join"). No AI call, no spend.
// On fixtures (?mock=1), or when the route is missing (plain `vite`, a preview without it, a network error), it counts
// in the browser instead and says so with source 'fixture'.
import type { PublicPin, StoryJoinResponse } from '../../shared/types'
import { fetchJSON, forceMock, Missing } from './api'
import { fixturePins } from '../../shared/fixtures'
import { mockJoinPin } from './tour'

/** At most this many simulated neighbours join one pin (the route refuses more; the browser count stops here too). */
export const MAX_JOINS = 12

// The last pin each call saw, per room and pin, and how many neighbours joined it in the browser.
const known = new Map<string, PublicPin>()
const browserJoins = new Map<string, number>()
const key = (room: string, pinId: string) => `${room}|${pinId}`
let liveSeen = false

/** Tell the module the pin as the page knows it (the map poll's copy), so a browser count starts from its real count.
 *  joinNeighbour's optional third argument does the same. */
export function notePin(room: string, pin: PublicPin) {
  const k = key(room, pin.id)
  const had = known.get(k)
  if (!had || pin.count >= had.count) known.set(k, pin)
}

function stubPin(pinId: string): PublicPin {
  const f = fixturePins.find((p) => p.id === pinId)
  if (f) return f
  const now = new Date().toISOString()
  return {
    id: pinId, kind: 'garbage', lat: 22.7186, lon: 75.8553, place_name: 'Rajwada', summary: '', count: 1,
    first_at: now, last_at: now, status: 'open', simulated: false, reporters: 1,
  }
}

/** The browser's count: the pin's count + 1, at most MAX_JOINS joins a pin. Verified from the second reporter on. */
function joinInBrowser(room: string, pinId: string): { pin: PublicPin; source: 'fixture' } {
  const k = key(room, pinId)
  const base = known.get(k) ?? stubPin(pinId)
  const n = browserJoins.get(k) ?? 0
  if (n >= MAX_JOINS) return { pin: base, source: 'fixture' }
  // The fixture sandbox's own pin (the story on ?mock=1 or plain vite): bump it there, so the map's poll agrees.
  const sandbox = mockJoinPin(room, pinId)
  if (sandbox) {
    browserJoins.set(k, n + 1)
    known.set(k, sandbox)
    return { pin: sandbox, source: 'fixture' }
  }
  const now = new Date().toISOString()
  const reporters = (base.reporters ?? base.count) + 1
  const pin: PublicPin = {
    ...base,
    count: base.count + 1,
    reporters,
    last_at: now,
    verified: base.verified || reporters >= 2,
    verified_by: base.verified || reporters < 2 ? base.verified_by : [...(base.verified_by ?? []), 'reporters'],
    verified_at: base.verified_at ?? (reporters >= 2 ? now : undefined),
  }
  browserJoins.set(k, n + 1)
  known.set(k, pin)
  return { pin, source: 'fixture' }
}

/** One simulated neighbour joins the pin `pinId` in `room`. Live: through the merge code on the server, which returns
 *  the pin as the map now shows it. Fixture: counted here. `pin` (optional) is the page's copy, for the browser count. */
export async function joinNeighbour(room: string, pinId: string, pin?: PublicPin): Promise<{ pin: PublicPin; source: 'live' | 'fixture' }> {
  if (pin) notePin(room, pin)
  if (forceMock()) return joinInBrowser(room, pinId)
  try {
    const r = await fetchJSON<StoryJoinResponse>('story-join', '/api/story/join', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ room, pin_id: pinId }),
    })
    liveSeen = true
    known.set(key(room, pinId), r.pin)
    return { pin: r.pin, source: 'live' }
  } catch (e) {
    // A route that answered before keeps its last pin on screen rather than inventing a browser count.
    if (liveSeen && !(e instanceof Missing)) {
      const last = known.get(key(room, pinId))
      if (last) return { pin: last, source: 'live' }
    }
    if (!(e instanceof Missing)) console.warn('story join fell back to the browser count:', e)
    return joinInBrowser(room, pinId)
  }
}

/** Forget the browser's counts for a room (Start over). */
export function forgetRoom(room: string) {
  for (const k of [...known.keys()]) if (k.startsWith(room + '|')) known.delete(k)
  for (const k of [...browserJoins.keys()]) if (k.startsWith(room + '|')) browserJoins.delete(k)
}
