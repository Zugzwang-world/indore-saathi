// The Data lane's content files, bundled at build time. Both may be stubs or empty while that lane works.
import placesRaw from '../../content/places.json'
import fillersRaw from '../../content/fillers.json'
import type { Lang, Place } from '../../shared/types'

export interface Filler { id: string; lang: Lang; text: string; src: string }

export const places = placesRaw as unknown as Place[]
export const fillers = (fillersRaw as unknown as Filler[]).filter((f) => f && typeof f.src === 'string' && f.src)

export function placeById(id: string): Place | undefined {
  return places.find((p) => p.id === id)
}

/** One filler, preferring a language when there is one in it. */
export function pickFiller(lang?: Lang): Filler | undefined {
  const pool = (lang && fillers.filter((f) => f.lang === lang).length ? fillers.filter((f) => f.lang === lang) : fillers)
  return pool.length ? pool[Math.floor(Math.random() * pool.length)] : undefined
}
