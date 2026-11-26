// Small browser-side memory: the anonymous user id, the last few turns' traces (for /how and the chat's drawer),
// and a cache of the chat per room. Every read and write survives a blocked or private localStorage.
import { useEffect, useState } from 'react'
import type { Kind, Lang, TraceStep } from '../../shared/types'
import type { Source } from './api'

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key)
    return v === null ? fallback : (JSON.parse(v) as T)
  } catch { return fallback }
}
function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* private mode or full: keep going */ }
}

// ---- The anonymous user id: 'u-' + 10 of [a-z0-9] ----

let memUser: string | undefined
export function getUserId(): string {
  const saved = read<string>('saathi.user', '')
  if (/^u-[a-z0-9]{10}$/.test(saved)) return saved
  if (memUser) return memUser
  const abc = 'abcdefghijklmnopqrstuvwxyz0123456789'
  const bytes = crypto.getRandomValues(new Uint8Array(10))
  memUser = 'u-' + Array.from(bytes, (b) => abc[b % abc.length]).join('')
  write('saathi.user', memUser)
  return memUser
}

// ---- The last turns' traces ----

export interface StoredTurn {
  id: string
  at: string
  room: string
  via: 'voice' | 'text' | 'location'
  said?: string
  trace: TraceStep[]
  timings: { to_pin_ms?: number; to_first_audio_ms?: number; total_ms: number }
  pin?: { kind: Kind; place_name: string; count: number; merged: boolean }
  source: Source
}

const TURNS = 'saathi.turns'
const TURNS_EVENT = 'saathi-turns'

export function loadTurns(): StoredTurn[] { return read<StoredTurn[]>(TURNS, []) }

export function saveTurn(t: StoredTurn) {
  write(TURNS, [t, ...loadTurns().filter((x) => x.id !== t.id)].slice(0, 6))
  dispatchEvent(new Event(TURNS_EVENT))
}

/** The stored turns, updated when this tab or another tab saves one. */
export function useTurns(): StoredTurn[] {
  const [turns, setTurns] = useState(loadTurns)
  useEffect(() => {
    const on = () => setTurns(loadTurns())
    addEventListener(TURNS_EVENT, on)
    addEventListener('storage', on)
    return () => { removeEventListener(TURNS_EVENT, on); removeEventListener('storage', on) }
  }, [])
  return turns
}

// ---- Chat cache and settings ----

export function loadChat<T>(room: string, user: string): T[] { return read<T[]>(`saathi.chat.${room}.${user}`, []) }
export function saveChat(room: string, user: string, items: unknown[]) { write(`saathi.chat.${room}.${user}`, items.slice(-60)) }

/** The language of this user's last heard (voice) turn, for picking the next filler. */
export function loadLastHeard(): Lang | undefined { return read<Lang | undefined>('saathi.last_heard', undefined) }
export function saveLastHeard(lang: Lang) { write('saathi.last_heard', lang) }

export function loadSpeaker(): boolean { return read<boolean>('saathi.speaker', true) }
export function saveSpeaker(on: boolean) { write('saathi.speaker', on) }
