// Small server helpers: ids, the Indore calendar day, a stable hash, CORS and JSON answers.
import { ROOM_RE } from '../shared/types.js'

export const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-reset-key',
  'Access-Control-Max-Age': '86400',
}
export const PUBLIC_CACHE = 'public, max-age=0, s-maxage=2'

export function json(body: unknown, status = 200, cache = 'no-store'): Response {
  return Response.json(body, { status, headers: { ...CORS, 'Cache-Control': cache } })
}
export function bad(message: string, status = 400): Response {
  return json({ error: message }, status)
}
export function preflight(): Response {
  return new Response(null, { status: 204, headers: CORS })
}

export function validRoom(room: string | null | undefined): room is string {
  return typeof room === 'string' && ROOM_RE.test(room)
}

/** Anonymous citizen ids: 'u-' + 10 chars from the chat, 'wa-' + 10 hex from WhatsApp (some slack either way). */
export const USER_RE = /^(u|wa)-[A-Za-z0-9]{6,32}$/

const ALPHA = 'abcdefghijklmnopqrstuvwxyz0123456789'
/** 'p_' / 'r_' / 'm_' + 8 lowercase letters or digits. */
export function newId(prefix: 'p' | 'r' | 'm'): string {
  const b = crypto.getRandomValues(new Uint8Array(8))
  let s = ''
  for (const x of b) s += ALPHA[x % ALPHA.length]
  return `${prefix}_${s}`
}

/** FNV-1a 32-bit: a stable number from a string (jitter seeds, deterministic seed pin ids). */
export function hash32(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h >>> 0
}

/** A deterministic id from a seed string, same alphabet as newId. */
export function stableId(prefix: 'p' | 'r' | 'm', seed: string): string {
  let a = hash32(seed)
  let b = hash32(`${seed}#2`)
  let s = ''
  for (let i = 0; i < 8; i++) {
    const src = i < 4 ? a : b
    s += ALPHA[src % ALPHA.length]
    if (i < 4) a = Math.floor(a / ALPHA.length)
    else b = Math.floor(b / ALPHA.length)
  }
  return `${prefix}_${s}`
}

/** Today's date in Indore (Asia/Kolkata), 'YYYY-MM-DD'. Daily caps and the tour rooms' turn limit count by this day. */
export function istDate(d: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)
}

export function errText(e: unknown): string {
  return (e instanceof Error ? e.message : String(e)).slice(0, 300)
}

export function round(n: number, digits = 6): number {
  const f = 10 ** digits
  return Math.round(n * f) / f
}
