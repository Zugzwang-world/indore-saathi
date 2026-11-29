// B8 MODEL: the model's fixed lines in English and Hindi (no AI): the decision cards' wording and "because" lines, and
// the chief's "Tonight's risk" post. Every number is handed in by code (the slot's chance, the counted plan's items).
import type { CityEvent, DayType, Decision, ForecastResponse } from '../../shared/types.js'
import { PLACE_BY_ID } from '../content.js'
import type { RuledItem } from '../memory/rules.js'
import { istDateLabel } from '../memory/time.js'

const DAY: Record<DayType, { night_en: string; night_hi: string; most_en: string; most_hi: string }> = {
  weekday: { night_en: 'a weekday night', night_hi: 'सामान्य दिन की रात', most_en: 'weekdays', most_hi: 'सामान्य दिनों में' },
  weekend: { night_en: 'a weekend night', night_hi: 'सप्ताहांत की रात', most_en: 'weekends', most_hi: 'सप्ताहांत पर' },
  festival: { night_en: 'a festival night', night_hi: 'त्योहार की रात', most_en: 'festival nights', most_hi: 'त्योहार की रातों में' },
  event_night: { night_en: 'an event night', night_hi: 'आयोजन की रात', most_en: 'event nights', most_hi: 'आयोजन की रातों में' },
}
export const dayWords = (dt: DayType) => DAY[dt]

const cleanName = (s: string) => s.replace(/\s*\((simulated|simulated data)\)\s*$/i, '').trim()
/** "the TiE Summit" for the Demo Day event, else the event's own name. */
export function eventShort(e: CityEvent): string {
  return /\bTiE\b/.test(e.name) ? 'the TiE Summit' : cleanName(e.name)
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

const placeOf = (id?: string) => (id ? PLACE_BY_ID.get(id) : undefined)
const at = (id?: string) => {
  const p = placeOf(id)
  return p ? `${p.type === 'road' ? 'on' : 'at'} ${p.name_en}` : ''
}
const hiName = (id?: string) => placeOf(id)?.name_hi || placeOf(id)?.name_en || ''

/** One plan item, short, for the card (the counted number, never the official's edit: the counts stay counted). */
function itemEn(i: RuledItem): string {
  if (i.kind === 'safety') return `lights checked ${at(i.place_id)} and 1 patrol from ${i.from}`
  return i.text
}
function itemHi(i: RuledItem): string {
  const p = hiName(i.place_id)
  if (i.kind === 'garbage') return `${p} पर ${i.number} अतिरिक्त सफ़ाईकर्मी, ${i.from} से`
  if (i.kind === 'safety') return `${p} पर लाइटों की जाँच और 1 गश्ती दल, ${i.from} से`
  if (i.kind === 'road') return `${p} पर ट्रैफ़िक के लिए ${i.number} मार्शल, ${i.from} से`
  return `${p} पर ${i.number} स्वयंसेवक, ${i.from} से`
}
export const extensionWhat = (i: RuledItem) => itemEn(i)

export function eventWhat(next: CityEvent, items: RuledItem[], ext: RuledItem | undefined, tonight: boolean): { en: string; hi: string } {
  const venue = placeOf(next.place_id)
  const when = tonight ? '' : `, ${istDateLabel(next.starts_at).replace(/ \d{4}$/, '')}`
  const head = `${cap(eventShort(next))} plan ${venue ? `at ${venue.type === 'venue' && venue.id === 'bcc' ? 'BCC' : venue.name_en}` : ''}${when}`
  const en = `${head}: ${[...items.map(itemEn), ...(ext ? [`plus ${itemEn(ext)} (similar events)`] : [])].join('; ')}`
  const headHi = `${venue?.id === 'bcc' ? 'BCC' : hiName(next.place_id)} पर ${/\bTiE\b/.test(next.name) ? 'TiE समिट' : cleanName(next.name)} की योजना${tonight ? '' : ` (${istDateLabel(next.starts_at).replace(/ \d{4}$/, '')})`}`
  const hi = `${headHi}: ${[...items.map(itemHi), ...(ext ? [`साथ में ${itemHi(ext)} (मिलते-जुलते आयोजनों से)`] : [])].join('; ')}`
  return { en, hi }
}

export function becauseLane(o: { pct: number; n: number; share: number; days: number; most: DayType }): { en: string; hi: string } {
  const d = DAY[o.most]
  return {
    en: `Dark-spot and women-safety reports in this lane come from 21:00 to 24:00 (${o.share}% of them), most on ${d.most_en}: a ${o.pct}% chance of a report or more tonight. ${o.n} such reports in ${o.days} simulated days.`,
    hi: `इस गली में अंधेरे और महिलाओं की सुरक्षा की रिपोर्ट रात 21:00 से 24:00 के बीच आती हैं (${o.share}%), ${d.most_hi} सबसे ज़्यादा: आज रात ऐसी रिपोर्ट आने की संभावना ${o.pct}%। ${o.days} सिम्युलेटेड दिनों में ${o.n} ऐसी रिपोर्ट।`,
  }
}

export function becauseStalls(o: { pct: number; expected: number; from: string; most: DayType; yours: boolean }): { en: string; hi: string } {
  const d = DAY[o.most]
  return {
    en: `Garbage by the food stalls peaks from ${o.from}, most on ${d.most_en}: a ${o.pct}% chance tonight, about ${o.expected} reports expected.${o.yours ? ' Your report is counted in.' : ''}`,
    hi: `खाने के ठेलों के पास कचरे की रिपोर्ट ${o.from} के बाद सबसे ज़्यादा आती हैं, ${d.most_hi} सबसे अधिक: आज रात संभावना ${o.pct}%, लगभग ${o.expected} रिपोर्ट।${o.yours ? ' आपकी रिपोर्ट भी इसमें गिनी गई है।' : ''}`,
  }
}

const SIZE_HI = { small: 'छोटे', medium: 'मध्यम', large: 'बड़े' } as const
export function becauseEvent(o: { past: CityEvent; pastN: number; k: number; size: 'small' | 'medium' | 'large'; venue: string; match: string; ext?: { text: string; avg: number } }): { en: string; hi: string } {
  const venueEn = o.venue === 'Brilliant Convention Centre' ? 'BCC' : o.venue
  const where = o.match === 'venue_and_size' || o.match === 'venue' ? ` at ${venueEn}` : ''
  const sim = o.k ? ` and ${o.k} similar ${o.size} event nights${where} in the simulated history` : ''
  const ext = o.ext ? `, which add ${o.ext.text} (${o.ext.avg} reports a night on average)` : ''
  const simHi = o.k ? ` और सिम्युलेटेड इतिहास की ${o.k} मिलती-जुलती ${SIZE_HI[o.size]} आयोजन रातों${where ? ` (${venueEn})` : ''} से` : ''
  return {
    en: `Counted from ${cleanName(o.past.name)} (${o.pastN} reports)${sim}${ext}.`,
    hi: `${cleanName(o.past.name)} (${o.pastN} रिपोर्ट)${simHi} गिना गया${o.ext ? `; औसतन ${o.ext.avg} रिपोर्ट प्रति रात` : ''}।`,
  }
}

/** When a card's task starts: "before 21:00" or "from 22:00". */
export const whenWords = (d: Decision, l: 'en' | 'hi') =>
  l === 'hi' ? (d.by ? `${d.from_time} से पहले` : `${d.from_time} से`) : d.by ? `before ${d.from_time}` : `from ${d.from_time}`

const KIND_RISK: Record<string, { en: string; hi: string }> = {
  safety: { en: 'a dark-spot or women-safety report', hi: 'अंधेरे या महिला सुरक्षा की रिपोर्ट' },
  garbage: { en: 'a garbage report', hi: 'कचरे की रिपोर्ट' },
}

/** The chief's fourth unasked post, "Tonight's risk": the three cards in a line each, numbers from the forecast. */
export function riskLines(f: ForecastResponse, l: 'en' | 'hi'): string {
  const d = DAY[f.tonight.day_type]
  const slot = new Map(f.slots.map((s) => [s.key, s]))
  const lines = f.decisions.map((x) => {
    const what = l === 'hi' ? (x.what_hi ?? x.what_en) : x.what_en
    if (x.source === 'similar_events') return `• ${what}`
    const s = slot.get(x.slot_key)
    const pct = s ? Math.round(s.p_any * 100) : null
    const risk = KIND_RISK[x.kind] ?? { en: 'a report', hi: 'रिपोर्ट' }
    if (l === 'hi') return `• ${what}, ${whenWords(x, 'hi')}${pct !== null ? `: ${risk.hi} की संभावना ${pct}%` : ''}${x.includes_your_issue ? ' (आपकी रिपोर्ट इसमें है)' : ''}`
    return `• ${what}, ${whenWords(x, 'en')}${pct !== null ? `: a ${pct}% chance of ${risk.en}` : ''}${x.includes_your_issue ? ' (includes your issue)' : ''}`
  })
  return l === 'hi'
    ? [`आज रात के लिए कदम, मध्य इंदौर (${d.night_hi}; सिम्युलेटेड इतिहास से):`, ...lines, 'किसी कार्ड को मंज़ूर करें, उसके काम City Ops में बन जाएँगे।'].join('\n')
    : [`Actions for tonight in central Indore (${d.night_en}; from simulated history):`, ...lines, 'Approve a card to create its tasks.'].join('\n')
}
