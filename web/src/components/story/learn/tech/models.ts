// B12 BUILT (C8): the models frame 8 names are the ones running now, read once per page from GET /api/health
// (`models`). When the route does not answer (fixtures, a plain Vite server) the names come from chips.json's
// `fallback`, which is what production runs today (DECISIONS 246). A model id the file does not know shows as its id.
import { useEffect, useState } from 'react'
import { getHealth } from '../../../../lib/api'
import chipsRaw from './chips.json'

export type Slot = 'understand' | 'reply' | 'plan' | 'stt' | 'tts_live'

export interface Named {
  id: string
  /** The model's own name ("Claude Sonnet 5.5"). */
  name: string
  /** The chip's name, beside the logo slot ("Sonnet 5.5"). */
  short: string
  /** Who makes it ("ElevenLabs"): the logo slot's owner. */
  maker: string
  /** The monogram the logo slot shows this round. */
  mono: string
  /** Round 2: a file under web/public/logos/. Null this round. */
  logo: string | null
  /** The gateway it runs through, when not the maker's own API ("fal"). */
  via?: string
}

interface ModelEntry { name: string; short: string; maker: string; mono: string; logo: string | null; via?: string }
interface StackEntry { name: string; role: string; mono: string; logo: string | null }
interface ChipsFile {
  models: Record<string, ModelEntry>
  fallback: Record<Slot, string>
  via_fal_when_stt: string
  ai: { stop: string; model: Slot; role: string; below?: boolean }[]
  stack: StackEntry[]
}

export const CHIPS = chipsRaw as unknown as ChipsFile

function named(id: string, viaFal: boolean, slot: Slot): Named {
  const m = CHIPS.models[id]
  if (!m) return { id, name: id, short: id, maker: '', mono: id.slice(0, 2).toUpperCase(), logo: null }
  // The voice runs through the same gateway as speech to text (web/server/eleven.ts: one switch for both).
  const via = m.via ?? (viaFal && slot === 'tts_live' ? 'fal' : undefined)
  return { id, name: m.name, short: m.short || m.name, maker: m.maker, mono: m.mono, logo: m.logo, via }
}

function resolve(ids: Record<Slot, string>): Record<Slot, Named> {
  const viaFal = ids.stt === CHIPS.via_fal_when_stt
  const out = {} as Record<Slot, Named>
  for (const s of Object.keys(ids) as Slot[]) out[s] = named(ids[s], viaFal, s)
  return out
}

/** "ElevenLabs Scribe v2, through fal" */
export const fullName = (n: Named) => `${n.name}${n.via ? `, through ${n.via}` : ''}`

const FILE = resolve(CHIPS.fallback)
let live: Promise<Record<Slot, Named> | null> | null = null

function readLive() {
  if (!live) {
    live = getHealth().then((h) => {
      const m = h?.models
      if (!m || !m.stt || !m.understand) return null
      return resolve({ understand: m.understand, reply: m.reply || m.understand, plan: m.plan || m.understand, stt: m.stt, tts_live: m.tts_live || CHIPS.fallback.tts_live })
    }).catch(() => null)
  }
  return live
}

/** The running models, by slot; `source` says whether /api/health answered. */
export function useModels(): { models: Record<Slot, Named>; source: 'live' | 'file' } {
  const [state, setState] = useState<{ models: Record<Slot, Named>; source: 'live' | 'file' }>({ models: FILE, source: 'file' })
  useEffect(() => {
    let off = false
    void readLive().then((m) => { if (!off && m) setState({ models: m, source: 'live' }) })
    return () => { off = true }
  }, [])
  return state
}
