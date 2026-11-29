// Code-only text work: scrubbing personal details, the at-cap rules sorter, language guessing and the fixed lines.
import { KINDS, type Kind, type Lang } from '../shared/types.js'
import { RULES } from './content.js'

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

/** The at-cap sorter, exactly as the reference scripts/seed/rules_eval.py: NFC and lower-case the text and every keyword
 *  (web/content/rules.json); a keyword counts once when it occurs anywhere in the text (plain substring); the kind with
 *  the most distinct keywords wins; a tie goes to the kind first in KINDS. Null when no keyword occurs ('other'). */
export function rulesSort(text: string): { kind: Kind; hits: number } | null {
  const norm = (s: string) => s.normalize('NFC').toLowerCase()
  const t = norm(text)
  let best: { kind: Kind; hits: number } | null = null
  for (const kind of KINDS) {
    const hits = new Set((RULES[kind] ?? []).map(norm).filter((k) => k && t.includes(k))).size
    if (hits > (best?.hits ?? 0)) best = { kind, hits }
  }
  return best
}

/** When a transcript cannot be trusted: empty or nearly so, written mostly in a script none of Hindi, English or
 *  Hinglish uses (Scribe wrote Hindi speech in noise as invented Urdu-script text), or Scribe itself unsure (mean word
 *  log probability below -0.35: clear speech scored 0 to -0.10 across the hard set's noise clips, the invented
 *  transcript about -0.55; or a language probability below 0.5). Returns the reason, or null when the words are usable. */
export function unclearTranscript(h: { text: string; meanLogprob: number | null; languageProbability: number | null }): string | null {
  const letters = h.text.match(/\p{L}/gu) ?? []
  if (letters.length < 3) return h.text.trim() ? 'short' : 'empty'
  const ours = h.text.match(/[\p{Script=Latin}\p{Script=Devanagari}]/gu) ?? []
  if ((letters.length - ours.length) / letters.length > 0.3) return 'script'
  if (h.meanLogprob !== null && h.meanLogprob < -0.35) return 'low_confidence'
  if (h.languageProbability !== null && h.languageProbability < 0.5) return 'language'
  return null
}

/** The reply to a voice note that could not be heard clearly: Hindi first, then English, since the language is unknown. */
export const UNCLEAR_REPLY =
  'हम ठीक से सुन नहीं पाए। कृपया फ़ोन के थोड़ा पास से फिर से बोलिए, या लिखकर भेजिए। ' +
  "I couldn't hear that clearly. Please say it again, a little closer to the phone, or type it."

/** The spend-cap notice (contract/README.md, Spend caps). */
export const CAP_NOTICE = "Saathi has used its demo budget, so this reply is short. Your report is on the map."
const CAP_NOTICE_NO_PIN = "Saathi has used its demo budget, so this reply is short. Please type your report, with a landmark nearby."
const CAP_NOTICE_TOUR = 'This tour room has used its 30 turns for today. Open a new tour to keep going.'
export const capNotice = (pinned: boolean) => (pinned ? CAP_NOTICE : CAP_NOTICE_NO_PIN)
export const TOUR_LIMIT_NOTICE = CAP_NOTICE_TOUR

/** Ask for a place (contract: "Where is this? Share your location, or name a landmark nearby."), in the citizen's language. */
export function askPinText(lang: Lang): string {
  if (lang === 'hi') return 'यह कहाँ है? अपनी लोकेशन शेयर कीजिए, या पास का कोई लैंडमार्क बताइए।'
  if (lang === 'hinglish') return 'Yeh kahan hai? Apni location share kijiye, ya paas ka koi landmark bataiye.'
  return 'Where is this? Share your location, or name a landmark nearby.'
}

/** A plain reply when the AI reply cannot run (an error or a refusal). Numbers come from code only. Saathi is
 *  gender-neutral (DECISIONS 39): no Hindi or Hinglish line here gives Saathi a gendered first-person verb form. */
export function templateReply(lang: Lang, o: { outcome: string; place?: string; count?: number; reason?: string; second?: string }): string {
  const base = templateReplyBase(lang, o)
  if (!o.second || (o.outcome !== 'merged' && o.outcome !== 'new_pin')) return base
  // Only the first problem was filed: ask for the second as its own message, never as if both were on the map.
  if (lang === 'hi') return `${base} कृपया ${o.second} के बारे में अलग संदेश भेजिए, ताकि उसका अपना पिन बने।`
  if (lang === 'hinglish') return `${base} Kripya ${o.second} ke baare mein alag message bhejiye, taaki uska apna pin bane.`
  return `${base} Please send the ${o.second} as a separate message, so it gets its own pin.`
}

function templateReplyBase(lang: Lang, o: { outcome: string; place?: string; count?: number; reason?: string }): string {
  const place = o.place ?? ''
  // B8: `count` is people (distinct reporters). The same person again adds to their own report.
  if (o.outcome === 'merged' && (o.count ?? 0) < 2) {
    if (lang === 'hi') return `धन्यवाद। आपकी बात ${place} वाली आपकी रिपोर्ट में जोड़ दी गई है, यह नक्शे पर है।`
    if (lang === 'hinglish') return `Shukriya. Aapki baat ${place} wali aapki report mein jod di gayi hai, yeh map par hai.`
    return `Thank you. This is added to your report at ${place}; it is on the map.`
  }
  if (o.outcome === 'merged' && o.count) {
    if (lang === 'hi') return `धन्यवाद। ${place} पर अब ${o.count} लोगों ने यह बताया है, यह नक्शे पर है।`
    if (lang === 'hinglish') return `Shukriya. ${place} par ab ${o.count} logon ne yeh bataya hai, yeh map par hai.`
    return `Thank you. ${o.count} people have now reported this at ${place}; it is on the map.`
  }
  if (o.outcome === 'new_pin') {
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

/** B7: the reply to an emergency (contract/README.md, City Ops: emergency is never an AI emergency line). A fixed
 *  text, no AI, in the citizen's language, that first says to call 112 now; the chat shows a tap-to-call button. When
 *  the report still waits for its place, only the first sentence is said (the ask for a place follows). */
export function emergencyReply(lang: Lang, placed = true): string {
  if (lang === 'hi') {
    return placed ? 'कृपया अभी 112 पर कॉल करें। आपकी रिपोर्ट शहर के आपातकालीन डेस्क तक पहुँच गई है, वहाँ इस पर नज़र रखी जा रही है।' : 'कृपया अभी 112 पर कॉल करें।'
  }
  if (lang === 'hinglish') {
    return placed ? 'Abhi 112 par call kijiye. Aapki report sheher ke Emergency desk tak pahunch gayi hai, wahan ise track kiya ja raha hai.' : 'Abhi 112 par call kijiye.'
  }
  return placed ? "Please call 112 now. Your report has reached the city's Emergency desk, which is tracking it." : 'Please call 112 now.'
}

/** The tap-to-call button under an emergency reply. Only tel: links. */
export function call112Action(lang: Lang): { label: string; href: string }[] {
  return [{ label: lang === 'hi' ? '112 पर कॉल करें' : 'Call 112', href: 'tel:112' }]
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
    emergency: 'Emergency reported',
    other: 'Report',
  }
  return place ? `${what[kind]} at ${place}` : what[kind]
}

/** B8: a photo sent with no words found the user's latest report (within 10 minutes) and joined it. */
export function photoJoinedLine(lang: Lang, place: string): string {
  if (lang === 'hi') return `फ़ोटो मिल गई। इसे ${place} वाली आपकी रिपोर्ट में जोड़ दिया है।`
  if (lang === 'hinglish') return `Photo mil gayi. Ise ${place} wali aapki report mein jod diya hai.`
  return `Got the photo. It is added to your report at ${place}.`
}
/** B8: a photo sent with no words and no recent report: it waits 10 minutes for the next one. */
export function photoWaitLine(lang: Lang): string {
  if (lang === 'hi') return 'फ़ोटो मिल गई। अब बताइए वहाँ क्या समस्या है, यह फ़ोटो आपकी रिपोर्ट के साथ जाएगी।'
  if (lang === 'hinglish') return 'Photo mil gayi. Ab bataiye wahan kya samasya hai, yeh photo aapki report ke saath jayegi.'
  return 'Got the photo. Now tell me what is wrong there, and it goes with your report.'
}
