// Fixture data in the contract's shapes, for UI work under plain `vite` (no /api there) and for stubs.
// Owned by the Coordinator. Venue points sit around the real BCC (OSM way 439506066, 22.7628, 75.8822); the rest are approximate.
import type { MapResponse, PublicPin, TraceStep, TurnEvent } from './types'

const now = new Date().toISOString()

export const fixturePins: PublicPin[] = [
  { id: 'p_fix00001', kind: 'garbage', lat: 22.7631, lon: 75.8817, place_name: 'Brilliant Convention Centre', area: 'Vijay Nagar', summary: 'Bins overflowing near the food court', count: 4, first_at: now, last_at: now, status: 'open', simulated: false },
  { id: 'p_fix00002', kind: 'safety', lat: 22.7622, lon: 75.8831, place_name: 'Brilliant Convention Centre', area: 'Vijay Nagar', summary: 'Road to the parking is dark', count: 1, first_at: now, last_at: now, status: 'open', simulated: false },
  { id: 'p_fix00003', kind: 'road', lat: 22.7244, lon: 75.8839, place_name: 'Palasia Square', area: 'Palasia', summary: 'Pothole at the signal', count: 2, first_at: now, last_at: now, status: 'assigned', simulated: true },
  { id: 'p_fix00004', kind: 'garbage', lat: 22.7186, lon: 75.8553, place_name: 'Rajwada', area: 'Old City', summary: 'Garbage pile behind the palace', count: 3, first_at: now, last_at: now, status: 'closed', simulated: true },
]

export const fixtureMap: MapResponse = { room: 'city', pins: fixturePins, events: [], updated_at: now }

export const fixtureTrace: TraceStep[] = [
  { step: 'transcribe', model: 'scribe_v3', ms: 640, ok: true, detail: { lang: 'hi', seconds: 6 } },
  { step: 'understand', model: 'claude-sonnet-5-5', effort: 'medium', ms: 910, ok: true, detail: { kind: 'garbage', place_words: 'food court', publishable: true } },
  { step: 'scrub', ms: 1, ok: true, detail: { removed: 0 } },
  { step: 'place', ms: 3, ok: true, detail: { place: 'Brilliant Convention Centre', source: 'list' } },
  { step: 'merge', ms: 12, ok: true, detail: { merged_into: 'p_fix00001', distance_m: 38, count: 4 } },
  { step: 'store', ms: 85, ok: true },
  { step: 'reply', model: 'claude-sonnet-5-5', effort: 'low', ms: 720, ok: true },
  { step: 'voice', model: 'eleven_v4_turbo', ms: 410, ok: true, detail: { chars: 96 } },
]

/** What POST /api/turn streams for a Hindi voice note that merges into an existing pin. */
export const fixtureTurn: TurnEvent[] = [
  { type: 'heard', text: 'Food court ke paas dustbin bhar gaye hain, kachra bahar gir raha hai', lang: 'hinglish', ms: 640 },
  ...fixtureTrace.slice(1, 6).map((step) => ({ type: 'step' as const, step })),
  { type: 'pin', pin: fixturePins[0], merged: true, report_id: 'r_fix00001', ms: 1650 },
  { type: 'reply', message: { id: 'm_fix00001', at: now, from: 'saathi', kind: 'reply', lang: 'hinglish', text: 'Samajh gaya. Food court ke bins ki report 4 logon ne ki hai, team ko bata diya hai.', pin_id: 'p_fix00001' } },
  { type: 'done', report_id: 'r_fix00001', trace: fixtureTrace, timings: { to_pin_ms: 1650, to_first_audio_ms: 2780, total_ms: 2790 } },
]
