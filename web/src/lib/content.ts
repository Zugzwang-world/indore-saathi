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

/**
 * One filler for a voice turn, picked before anything is heard. Hindi and Hinglish lines by default ("Haan ji, sun
 * liya..."); an English line only when this user's last heard turn was English.
 */
export function pickFiller(lastHeard?: Lang): Filler | undefined {
  const want: Lang[] = lastHeard === 'en' ? ['en'] : ['hi', 'hinglish']
  const pool = fillers.filter((f) => want.includes(f.lang))
  const from = pool.length ? pool : fillers
  return from.length ? from[Math.floor(Math.random() * from.length)] : undefined
}
