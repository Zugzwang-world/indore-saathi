// The voice guide's ask (B3 item 2a): "Hear its story" sends "Tell me about Rajwada" to the chat, in the judge's
// language. The server answers with the place's sourced story from places.json (intent place_story); the AI never
// writes history. Shared by the live map (/map), the story and the chat's ?ask= link.
import type { Lang, Place } from '../../../shared/types'
import { places } from '../../lib/content'
import { loadLastHeard } from '../../lib/store'

/** Hindi in Devanagari, Hinglish by its common words, else English. */
export const langOf = (text: string): Lang =>
  /[ऀ-ॿ]/.test(text) ? 'hi' : /\b(hai|hain|ke|ki|ka|nahi|bahut|gaye|raha|rahi|paas|pe|mein|me)\b/i.test(text) ? 'hinglish' : 'en'

/** The ask, as a citizen would say it. */
export function storyAsk(place: Pick<Place, 'name_en' | 'name_hi'>, lang: Lang): string {
  if (lang === 'hi') return `${place.name_hi} के बारे में बताइए`
  if (lang === 'hinglish') return `${place.name_en} ke baare mein batao`
  return `Tell me about ${place.name_en}`
}

/** This browser's language: its last heard voice turn, or the text given (the judge's own report), else English. */
export function storyLang(said?: string): Lang {
  if (said) return langOf(said)
  return loadLastHeard() ?? 'en'
}

/** A `/chat?ask=` link sends only these: the story asks for the places with a story, in any of the three languages. */
export function isStoryAsk(text: string): boolean {
  return places.some((p) => p.story_en && (['hi', 'hinglish', 'en'] as Lang[]).some((l) => storyAsk(p, l) === text))
}
