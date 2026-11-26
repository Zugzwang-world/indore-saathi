// Places resolve in this order (contract/README.md, Places): our list, then the shared location pin, then a cached
// geocoder (Nominatim, bounded to Indore). None: the assistant asks for a pin.
import { createHash } from 'node:crypto'
import type { Place, PlaceSource } from '../shared/types.js'
import { PLACES } from './content.js'
import { haversineM } from './merge.js'
import { getState, setState } from './sharedState.js'
import { hash32 } from './util.js'

export interface Placed {
  source: PlaceSource
  lat: number
  lon: number
  place_name: string
  area?: string
  place_id?: string
  /** How the list matched ('exact' | 'contains' | 'fuzzy'), or 'cache' / 'live' for the geocoder. */
  how?: string
}

/** Lower case, Devanagari and Latin letters and digits only, one space between words. Nukta and chandrabindu are
 *  folded (ड़ → ड, ँ → ं) so spelling variants of the same Hindi name match. */
export function normalize(s: string): string {
  return s
    .normalize('NFC')
    .toLowerCase()
    .replace(/़/g, '')
    .replace(/ँ/g, 'ं')
    .replace(/[^\p{L}\p{N}ऀ-ॿ]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .map((w) => FOLD[w] ?? w)
    .join(' ')
}
/** Scribe writes Hinglish in mixed scripts ("BCC की parking वाली road"): these connector words fold to their Roman
 *  spelling on both sides (names and reports), so mixed text meets the Roman aliases ("parking wali road"). Only
 *  connectors, never place nouns, so a word like "parking" alone never starts matching a place it did not before. */
const FOLD: Record<string, string> = {
  वाली: 'wali',
  वाला: 'wala',
  वाले: 'wale',
  की: 'ki',
  का: 'ka',
  के: 'ke',
  नंबर: 'number',
  नं: 'no',
}

function lev(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    let rowMin = i
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      rowMin = Math.min(rowMin, cur[j])
    }
    if (rowMin > max) return max + 1
    prev = cur
  }
  return prev[b.length]
}

interface Name {
  place: Place
  name: string
  words: number
}
let NAMES: Name[] | null = null
function names(): Name[] {
  if (NAMES) return NAMES
  NAMES = []
  for (const place of PLACES) {
    const all = new Set([place.name_en, place.name_hi, ...(place.aliases ?? [])].map(normalize).filter((n) => n.length >= 2))
    for (const name of all) NAMES.push({ place, name, words: name.split(' ').length })
  }
  // Longer names first, so "vijay nagar square" wins over "vijay nagar".
  NAMES.sort((a, b) => b.name.length - a.name.length)
  return NAMES
}

const contains = (hay: string, needle: string) => ` ${hay} `.includes(` ${needle} `)

/** B sits inside A (a sub-place of a venue): its id extends A's ("bcc-food-court" under "bcc"), or its point is inside
 *  A's radius and its own radius is smaller. */
function isSubPlace(b: Place, a: Place): boolean {
  if (a.id === b.id) return false
  if (b.id.startsWith(`${a.id}-`)) return true
  return b.radius_m < a.radius_m && haversineM(a.lat, a.lon, b.lat, b.lon) <= a.radius_m
}

interface Hit {
  place: Place
  how: string
  len: number
}

/** The most specific of several matches (contract amendment, 26 Nov): a sub-place over its venue, then the longest
 *  matching name or alias, then the smaller radius. */
function mostSpecific(hits: Map<string, Hit>): Hit | null {
  const list = [...hits.values()]
  const kept = list.filter((h) => !list.some((o) => isSubPlace(o.place, h.place)))
  kept.sort((a, b) => b.len - a.len || a.place.radius_m - b.place.radius_m)
  return kept[0] ?? null
}

/** Match the report's place words and full text against our list: exact or contains (as whole words, Devanagari and
 *  Latin both), then a place word inside a longer name, then edit distance at most 2 for names of 6 letters or more.
 *  Every match at the strongest level found is collected and the most specific wins. */
export function matchList(placeWords: string[], fullText: string): { place: Place; how: string } | null {
  const words = placeWords.map(normalize).filter(Boolean)
  const text = normalize(fullText)
  const pools = [...words, text].filter(Boolean)
  const all = names()
  const collect = (test: (n: Name) => string | null): Map<string, Hit> => {
    const hits = new Map<string, Hit>()
    for (const n of all) {
      const how = test(n)
      if (!how) continue
      const prev = hits.get(n.place.id)
      if (!prev || n.name.length > prev.len) hits.set(n.place.id, { place: n.place, how, len: n.name.length })
    }
    return hits
  }
  const strong = collect((n) => (words.includes(n.name) ? 'exact' : pools.some((p) => contains(p, n.name)) ? 'contains' : null))
  if (strong.size) return pick(mostSpecific(strong))
  // A place word inside a longer name ("food court" inside "bcc food court"), for words of 5 letters or more.
  const inside = collect((n) => (words.some((w) => w.length >= 5 && contains(n.name, w)) ? 'contains' : null))
  if (inside.size) return pick(mostSpecific(inside))
  const fuzzy = collect((n) => {
    if (n.name.replace(/ /g, '').length < 6) return null
    for (const pool of pools) {
      const toks = pool.split(' ')
      for (let i = 0; i + n.words <= toks.length; i++) if (lev(toks.slice(i, i + n.words).join(' '), n.name, 2) <= 2) return 'fuzzy'
    }
    return null
  })
  return pick(mostSpecific(fuzzy))
}
const pick = (h: Hit | null) => (h ? { place: h.place, how: h.how } : null)

/** The place's point plus a fixed jitter inside radius_m / 3, seeded by the report id, so pins of different kinds at
 *  one place do not sit on top of each other. */
export function jitter(place: Place, reportId: string): { lat: number; lon: number } {
  const h = hash32(reportId)
  const angle = ((h & 0xffff) / 0x10000) * 2 * Math.PI
  const dist = ((h >>> 16) / 0x10000) * (place.radius_m / 3)
  const dLat = (dist * Math.cos(angle)) / 111_320
  const dLon = (dist * Math.sin(angle)) / (111_320 * Math.cos((place.lat * Math.PI) / 180))
  return { lat: round6(place.lat + dLat), lon: round6(place.lon + dLon) }
}
const round6 = (n: number) => Math.round(n * 1e6) / 1e6

export function fromList(place: Place, reportId: string, how: string): Placed {
  const p = jitter(place, reportId)
  return { source: 'list', lat: p.lat, lon: p.lon, place_name: place.name_en, area: place.area, place_id: place.id, how }
}

// ---- Nominatim (OSMF usage policy: at most 1 request a second, cache results, identify the client) ----

const NOMINATIM = 'https://nominatim.openstreetmap.org/search'
const VIEWBOX = '75.70,22.85,76.00,22.60'
const UA = 'IndoreSaathi/0.1 (hackathon prototype)'
const GEO_TIMEOUT_MS = 2500
let lastGeoAt = 0

interface GeoHit {
  lat: number
  lon: number
  name: string
  area?: string
}

/** The cached geocoder, for one search string (the understand step writes it in Latin script, most specific place
 *  first). Returns null when nothing in Indore matches; that answer is cached too. */
export async function geocode(query: string): Promise<{ hit: GeoHit | null; cached: boolean }> {
  const words = normalize(query)
  if (!words) return { hit: null, cached: false }
  const key = `geo:${createHash('sha1').update(words).digest('hex')}`
  const cached = (await getState('_cache', key).catch(() => undefined)) as { hit: GeoHit | null } | undefined
  if (cached && typeof cached === 'object' && 'hit' in cached) return { hit: cached.hit, cached: true }

  // One request a second per instance; a second caller waits its turn rather than skipping the geocoder.
  const wait = lastGeoAt + 1000 - Date.now()
  lastGeoAt = Math.max(Date.now(), lastGeoAt + 1000)
  if (wait > 0) await new Promise((r) => setTimeout(r, wait))

  const u = new URL(NOMINATIM)
  u.searchParams.set('q', `${query.trim()}, Indore`)
  u.searchParams.set('format', 'jsonv2')
  u.searchParams.set('viewbox', VIEWBOX)
  u.searchParams.set('bounded', '1')
  u.searchParams.set('countrycodes', 'in')
  u.searchParams.set('limit', '1')
  u.searchParams.set('addressdetails', '1')
  const r = await fetch(u, { headers: { 'User-Agent': UA, 'Accept-Language': 'en' }, signal: AbortSignal.timeout(GEO_TIMEOUT_MS) })
  if (!r.ok) throw new Error(`nominatim ${r.status}`)
  const rows = (await r.json()) as { lat: string; lon: string; name?: string; display_name?: string; address?: Record<string, string> }[]
  const top = rows[0]
  const hit: GeoHit | null = top
    ? {
        lat: round6(Number(top.lat)),
        lon: round6(Number(top.lon)),
        name: top.name || (top.display_name ?? '').split(',')[0] || query.trim(),
        area: top.address?.suburb ?? top.address?.neighbourhood ?? top.address?.city_district,
      }
    : null
  await setState('_cache', key, { hit, q: words, at: new Date().toISOString() }).catch(() => {})
  return { hit, cached: false }
}
