// Code-only text work: scrubbing personal details, the at-cap rules sorter, language guessing and the fixed lines.
import type { Kind, Lang } from '../shared/types.js'
import { RULES } from './content.js'
import { normalize } from './places.js'

/** Phone numbers, emails and long digit runs removed (contract: the scrub step). */
export function scrub(text: string): { text: string; removed: number } {
  let removed = 0
  const out = text
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, () => {
      removed++
      return '[removed]'
    })
    .replace(/(\+?\d[\d\s-]{8,}\d)/g, (m) => {
      if (m.replace(/\D/g, '').length < 8) return m
      removed++
      return '[removed]'
    })
    .replace(/[0-9०-९]{6,}/g, () => {
      removed++
      return '[removed]'
    })
  return { text: out, removed }
}

const DEVANAGARI = /[ऀ-ॿ]/
const HINDI_ROMAN = /\b(hai|hain|ke|ki|ka|ko|mein|nahi|nahin|bahut|kachra|paas|raha|rahi|gaya|gaye|kar|karo|kya|yahan|wahan|sadak|paani|andhera|bheed)\b/i

/** A language guess from the words alone (used when no AI ran). */
export function guessLang(text: string, sttLanguage?: string | null): Lang {
  if (DEVANAGARI.test(text)) return 'hi'
  if (HINDI_ROMAN.test(text) || sttLanguage === 'hin' || sttLanguage === 'hi') return 'hinglish'
  return 'en'
}

/** The at-cap sorter: the kind whose keywords (web/content/rules.json) appear most often, or null when none do. */
export function rulesSort(text: string): { kind: Kind; hits: number } | null {
  const t = ` ${normalize(text)} `
  let best: { kind: Kind; hits: number } | null = null
  for (const [kind, words] of Object.entries(RULES) as [Kind, string[]][]) {
    let hits = 0
    for (const w of words ?? []) {
      const n = normalize(w)
      if (!n) continue
      // Latin keywords match whole words; Devanagari ones also inside a longer word (inflections).
      if (DEVANAGARI.test(n) ? t.includes(n) : t.includes(` ${n} `)) hits++
    }
    if (hits > 0 && (!best || hits > best.hits)) best = { kind, hits }
  }
  return best
}

/** The spend-cap notice (contract/README.md, Spend caps). */
export const CAP_NOTICE = "Saathi has used today's demo budget, so this reply is short. Your report is on the map."
const CAP_NOTICE_NO_PIN = "Saathi has used today's demo budget, so this reply is short. Please type your report, with a landmark nearby."
const CAP_NOTICE_TOUR = 'This tour room has used its 30 turns for today. Open a new tour to keep going.'
export const capNotice = (pinned: boolean) => (pinned ? CAP_NOTICE : CAP_NOTICE_NO_PIN)
export const TOUR_LIMIT_NOTICE = CAP_NOTICE_TOUR

/** Ask for a place (contract: "Where is this? Share your location, or name a landmark nearby."), in the citizen's language. */
export function askPinText(lang: Lang): string {
  if (lang === 'hi') return 'यह कहाँ है? अपनी लोकेशन शेयर कीजिए, या पास का कोई लैंडमार्क बताइए।'
  if (lang === 'hinglish') return 'Yeh kahan hai? Apni location share kijiye, ya paas ka koi landmark bataiye.'
  return 'Where is this? Share your location, or name a landmark nearby.'
}

/** A plain reply when the AI reply cannot run (an error or a refusal). Numbers come from code only. */
export function templateReply(lang: Lang, o: { outcome: string; place?: string; count?: number; reason?: string }): string {
  const place = o.place ?? ''
  if (o.outcome === 'merged' && o.count) {
    if (lang === 'hi') return `धन्यवाद। ${place} पर अब ${o.count} लोगों ने यह बताया है, यह नक्शे पर है।`
    if (lang === 'hinglish') return `Shukriya. ${place} par ab ${o.count} logon ne yeh bataya hai, yeh map par hai.`
    return `Thank you. ${o.count} people have now reported this at ${place}; it is on the map.`
  }
  if (o.outcome === 'new_pin' || o.outcome === 'placed_pending') {
    if (lang === 'hi') return `धन्यवाद। आपकी रिपोर्ट ${place} पर नक्शे पर है।`
    if (lang === 'hinglish') return `Shukriya. Aapki report ${place} par map par hai.`
    return `Thank you. Your report is on the map at ${place}.`
  }
  if (o.outcome === 'not_publishable') {
    if (lang === 'hi') return 'माफ़ कीजिए, यह संदेश नक्शे पर नहीं जा सकता। कृपया शहर की किसी समस्या के बारे में बताइए।'
    return `Sorry, this message cannot go on the map${o.reason ? `: ${o.reason}` : ''}. Please tell me about a problem in the city.`
  }
  if (lang === 'hi') return 'नमस्ते, मैं साथी हूँ। शहर की किसी भी समस्या के बारे में बोलकर या लिखकर बताइए।'
  if (lang === 'hinglish') return 'Namaste, main Saathi hoon. Sheher ki koi bhi samasya bolkar ya likhkar bataiye.'
  return 'Hello, I am Saathi. Tell me about any problem in the city, by voice or text.'
}

/** A short English summary for the map when no AI wrote one (seeds, the at-cap path). */
export function plainSummary(kind: Kind, place: string): string {
  const what: Record<Kind, string> = {
    garbage: 'Garbage reported',
    safety: 'Safety concern reported',
    water: 'Water problem reported',
    road: 'Road problem reported',
    crowd: 'Crowding reported',
    event: 'Event update',
    place: 'Problem at this place',
    other: 'Report',
  }
  return place ? `${what[kind]} at ${place}` : what[kind]
}
