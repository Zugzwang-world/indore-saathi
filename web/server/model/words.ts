// B9 LEARN: the model's fixed lines in English and Hindi (no AI): the decision cards' wording and "because" lines, and
// the chief's "Tonight's risk" post. Every number is handed in by code from the model's predictions.
import type { AgentId, DayType, Decision, ForecastResponse, HourBand } from '../../shared/types.js'

const DAY: Record<DayType, { night_en: string; night_hi: string; most_en: string; most_hi: string }> = {
  weekday: { night_en: 'a weekday night', night_hi: 'सामान्य दिन की रात', most_en: 'weekdays', most_hi: 'सामान्य दिनों में' },
  weekend: { night_en: 'a weekend night', night_hi: 'सप्ताहांत की रात', most_en: 'weekends', most_hi: 'सप्ताहांत पर' },
  festival: { night_en: 'a festival night', night_hi: 'त्योहार की रात', most_en: 'festival nights', most_hi: 'त्योहार की रातों में' },
  event_night: { night_en: 'an event night', night_hi: 'आयोजन की रात', most_en: 'event nights', most_hi: 'आयोजन की रातों में' },
}
export const dayWords = (dt: DayType) => DAY[dt]

/** What each agent prepares for a risky slot: the action, its unit and how many (from the predicted load). */
const PREP: Record<Exclude<AgentId, 'emergency'>, { en: (p: string) => string; hi: (p: string) => string; unit_en: [string, string]; unit_hi: string; per: number; max: number; by?: boolean; with?: AgentId[] }> = {
  sanitation: { en: (p) => `An extra bin and a sweep at ${p}`, hi: (p) => `${p} पर अतिरिक्त डस्टबिन और सफ़ाई`, unit_en: ['sweeper', 'sweepers'], unit_hi: 'सफ़ाईकर्मी', per: 3, max: 3 },
  streetlights: { en: (p) => `Lights checked at ${p}`, hi: (p) => `${p} पर लाइटों की जाँच`, unit_en: ['lineman', 'linemen'], unit_hi: 'लाइनमैन', per: 4, max: 2, by: true },
  women_safety: { en: (p) => `A patrol at ${p}, with the lights checked`, hi: (p) => `${p} पर गश्त, लाइटों की जाँच के साथ`, unit_en: ['patrol', 'patrols'], unit_hi: 'गश्ती दल', per: 3, max: 2, by: true, with: ['streetlights'] },
  traffic: { en: (p) => `Marshals at ${p}`, hi: (p) => `${p} पर ट्रैफ़िक मार्शल`, unit_en: ['marshal', 'marshals'], unit_hi: 'मार्शल', per: 2, max: 4 },
  roads: { en: (p) => `A road crew checks ${p}`, hi: (p) => `${p} पर सड़क दल की जाँच`, unit_en: ['road crew', 'road crews'], unit_hi: 'सड़क दल', per: 4, max: 2 },
  water: { en: (p) => `A water crew on standby near ${p}`, hi: (p) => `${p} के पास पानी का दल तैयार`, unit_en: ['water crew', 'water crews'], unit_hi: 'पानी दल', per: 4, max: 2 },
  event_ops: { en: (p) => `Volunteers at ${p} for the crowd`, hi: (p) => `${p} पर भीड़ के लिए स्वयंसेवक`, unit_en: ['volunteer', 'volunteers'], unit_hi: 'स्वयंसेवक', per: 2, max: 6 },
}

const start = (s: HourBand) => `${s.slice(0, 2)}:00`

export function decisionWords(agent: AgentId, place: { en: string; hi: string }, slot: HourBand, demand: number) {
  const p = PREP[agent === 'emergency' ? 'event_ops' : agent]
  const crew = Math.max(1, Math.min(p.max, Math.ceil(demand / p.per)))
  return {
    what_en: p.en(place.en),
    what_hi: p.hi(place.hi),
    crew_size: crew,
    unit_en: p.unit_en[crew === 1 ? 0 : 1],
    unit_hi: p.unit_hi,
    from_time: start(slot),
    by: Boolean(p.by),
    with: p.with,
  }
}

const RISK: Record<AgentId, { en: string; hi: string }> = {
  sanitation: { en: 'a garbage report', hi: 'कचरे की रिपोर्ट' },
  streetlights: { en: 'a streetlight report', hi: 'स्ट्रीटलाइट की रिपोर्ट' },
  women_safety: { en: 'a women-safety report', hi: 'महिला सुरक्षा की रिपोर्ट' },
  traffic: { en: 'a traffic report', hi: 'ट्रैफ़िक की रिपोर्ट' },
  roads: { en: 'a road report', hi: 'सड़क की रिपोर्ट' },
  water: { en: 'a water report', hi: 'पानी की रिपोर्ट' },
  event_ops: { en: 'an event-crowd report', hi: 'आयोजन की भीड़ की रिपोर्ट' },
  emergency: { en: 'an emergency', hi: 'आपात स्थिति' },
}

export function becauseRisk(o: { agent: AgentId; expected: number; pct: number; from: string; rank: number; of: number; yours: boolean }): { en: string; hi: string } {
  const r = RISK[o.agent]
  return {
    en: `The model expects about ${o.expected} reports here from ${o.from} tonight: a ${o.pct}% chance of ${r.en} or more. Rank ${o.rank} of ${o.of} on the chief's score.${o.yours ? ' Your report is counted in.' : ''}`,
    hi: `मॉडल के अनुसार आज रात ${o.from} से यहाँ लगभग ${o.expected} रिपोर्ट: ${r.hi} आने की संभावना ${o.pct}%। मुख्य सहायक की सूची में ${o.of} में से ${o.rank}वाँ।${o.yours ? ' आपकी रिपोर्ट भी इसमें गिनी गई है।' : ''}`,
  }
}

/** When a card's task starts: "before 21:00" or "from 22:00". */
export const whenWords = (d: Decision, l: 'en' | 'hi') =>
  l === 'hi' ? (d.by ? `${d.from_time} से पहले` : `${d.from_time} से`) : d.by ? `before ${d.from_time}` : `from ${d.from_time}`

/** The chief's fourth unasked post, "Tonight's risk": the cards in a line each, numbers from the forecast. */
export function riskLines(f: ForecastResponse, l: 'en' | 'hi'): string {
  const d = DAY[f.tonight.day_type]
  const slot = new Map(f.slots.map((s) => [s.key, s]))
  const lines = f.decisions.map((x) => {
    const what = l === 'hi' ? (x.what_hi ?? x.what_en) : x.what_en
    const s = slot.get(x.slot_key)
    const pct = s ? Math.round(s.p_any * 100) : null
    const risk = RISK[x.agent]
    if (l === 'hi') return `• ${what}, ${whenWords(x, 'hi')}${pct !== null ? `: ${risk.hi} की संभावना ${pct}%` : ''}${x.includes_your_issue ? ' (आपकी रिपोर्ट इसमें है)' : ''}`
    return `• ${what}, ${whenWords(x, 'en')}${pct !== null ? `: a ${pct}% chance of ${risk.en}` : ''}${x.includes_your_issue ? ' (includes your issue)' : ''}`
  })
  return l === 'hi'
    ? [`आज रात के लिए कदम (${d.night_hi}; सिम्युलेटेड इतिहास पर सीखे मॉडल से):`, ...lines, 'किसी कार्ड को मंज़ूर करें, उसके काम City Ops में बन जाएँगे।'].join('\n')
    : [`Actions for tonight (${d.night_en}; from the model learned on simulated history):`, ...lines, 'Approve a card to create its tasks.'].join('\n')
}
