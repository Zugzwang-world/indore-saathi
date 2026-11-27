// B7: small fixed words for City Ops lines (no AI): kind names and place names in English and Hindi, units, and the
// light grammar fixes the templates need around the number 1.
import type { Kind, Lang, Pin } from '../../shared/types.js'
import { PLACE_BY_ID } from '../content.js'
import { lineLang } from './store.js'

const KIND_EN: Record<Kind, string> = {
  garbage: 'garbage', safety: 'safety', water: 'water', road: 'road', crowd: 'crowd', event: 'event', place: 'facility', emergency: 'emergency', other: 'other',
}
const KIND_HI: Record<Kind, string> = {
  garbage: 'कचरा', safety: 'सुरक्षा', water: 'पानी', road: 'सड़क', crowd: 'भीड़', event: 'आयोजन', place: 'सुविधा', emergency: 'आपातकाल', other: 'अन्य',
}
export const kindName = (k: Kind, lang: Lang | undefined) => (lineLang(lang) === 'hi' ? KIND_HI[k] : KIND_EN[k])

/** A place's name in the line's language: our list's Hindi name for a listed place, else the stored name. */
export function placeName(placeId: string | undefined, fallback: string, lang: Lang | undefined): string {
  const p = placeId ? PLACE_BY_ID.get(placeId) : undefined
  const hi = lineLang(lang) === 'hi'
  if (p) return hi ? p.name_hi || p.name_en : p.name_en
  // A pin placed by a shared location is named "Near <place>" or "Shared location": readable after "at" and "to".
  const near = /^Near (.+)$/.exec(fallback)
  if (near) {
    const q = [...PLACE_BY_ID.values()].find((x) => x.name_en === near[1])
    return hi ? `${q?.name_hi || near[1]} के पास` : `a spot near ${near[1]}`
  }
  if (fallback === 'Shared location') return hi ? 'साझा की गई लोकेशन' : 'a shared location'
  return fallback
}
export const pinPlace = (pin: Pick<Pin, 'place_id' | 'place_name'>, lang: Lang | undefined) => placeName(pin.place_id, pin.place_name, lang)

const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** A pin's summary for a line that names the place itself ("{summary} at {place}"): a trailing "at <the place>" in the
 *  summary is dropped, for the place, its aliases and its venue ("Dustbins overflowing near the food court at Brilliant
 *  Convention Centre" at BCC Food Court → "Dustbins overflowing near the food court"). */
export function summaryWithoutPlace(summary: string, pin: Pick<Pin, 'place_id' | 'place_name'>): string {
  const p = pin.place_id ? PLACE_BY_ID.get(pin.place_id) : undefined
  const venue = p?.id.includes('-') ? PLACE_BY_ID.get(p.id.split('-')[0]) : undefined
  const names = [pin.place_name, p?.name_en, ...(p?.aliases ?? []), venue?.name_en, ...(venue?.aliases ?? [])]
    .filter((x): x is string => !!x && /[a-z]/i.test(x))
    .sort((a, b) => b.length - a.length)
  let s = summary.trim().replace(/[.।]+$/, '')
  if (!names.length) return s
  const re = new RegExp(`\\s+(?:at|near|on|in|outside|by)\\s+(?:the\\s+)?(?:${names.map(escRe).join('|')})$`, 'i')
  for (let k = 0; k < 2 && re.test(s); k++) s = s.replace(re, '').trim()
  return s || summary.trim().replace(/[.।]+$/, '')
}

const PLAIN_HI: Record<Kind, string> = {
  garbage: 'कचरे की शिकायत', safety: 'सुरक्षा की चिंता', water: 'पानी की समस्या', road: 'सड़क की समस्या', crowd: 'भीड़ की शिकायत',
  event: 'आयोजन की सूचना', place: 'सुविधा की समस्या', emergency: 'आपात स्थिति', other: 'रिपोर्ट',
}
/** A Hindi line for a pin with no Hindi summary (seeded pins written only in English). */
export const plainSummaryHi = (k: Kind) => PLAIN_HI[k]

/** "on" for a road, "at" otherwise (the memory's rules use the same). */
export function placePrep(placeId: string | undefined): 'on' | 'at' {
  return placeId && PLACE_BY_ID.get(placeId)?.type === 'road' ? 'on' : 'at'
}

const UNIT_HI: Record<string, string> = {
  sweeper: 'सफ़ाईकर्मी', patrol: 'गश्ती दल', volunteer: 'स्वयंसेवक', marshal: 'मार्शल', responder: 'सहायक', coordinator: 'समन्वयक', worker: 'कर्मचारी',
  plumber: 'प्लंबर', electrician: 'इलेक्ट्रीशियन',
}
const singular = (unit: string) => unit.replace(/s$/, '')
/** "sweeper" for 1, "sweepers" otherwise (the plan's units are English count nouns). */
export function unitFor(unit: string, n: number): string {
  const base = singular(unit.trim())
  return n === 1 ? base : `${base}s`
}
export function unitHi(unit: string): string {
  return UNIT_HI[singular(unit.trim())] ?? unit
}

/** A summary in the middle of a sentence: lower-case first letter, unless it starts an acronym or a name such as BCC. */
export function midSentence(s: string): string {
  const t = s.trim().replace(/[.।]+$/, '')
  if (!t) return t
  if (/^[A-Z][A-Z]/.test(t)) return t
  return t[0].toLowerCase() + t.slice(1)
}
/** The English templates say "{n} things", "{count} reports", "{n} tasks": make 1 singular. */
export function fixOne(s: string): string {
  return s
    .replace(/\b1 things need\b/g, '1 thing needs')
    .replace(/\b1 (report|task|thing|day|event)s\b/g, '1 $1')
}

/** " from 22:00" in English, " 22:00 बजे से" in Hindi, or "" when there is no time. */
export function fromWords(from: string | undefined, lang: Lang | undefined): string {
  if (!from) return ''
  return lineLang(lang) === 'hi' ? ` ${from} बजे से` : ` from ${from}`
}
