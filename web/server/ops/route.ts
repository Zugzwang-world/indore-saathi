// B7 routing, code first (contract/README.md, City Ops, Agents): a pin's kind plus its signals pick the primary agent
// and any secondary ones from the `handles` rows of web/content/agents.json. A row matches when the kind is in its
// kinds and either it names no signals or one of its signals is present; a row that matched on a signal beats a plain
// kind row. Signals come from the understand step plus the keyword rules here (`signal_words`); seeds and the at-cap
// path get them from these rules only.
import { SIGNALS, type AgentId, type Kind, type Pin, type Report, type Signal, type Urgency } from '../../shared/types.js'
import { AGENTS_FILE } from './store.js'

const LATIN = /[a-z]/

function norm(s: string): string {
  return s.normalize('NFC').toLowerCase()
}

/** Keyword rules: a Latin word matches at the start of a word ("harass" in "harassment", never "line" in "online");
 *  a Devanagari word matches anywhere (its letters carry vowel signs a word boundary would split). */
const WORD_RULES: { signal: Signal; test: (t: string) => boolean }[] = SIGNALS.flatMap((signal) =>
  (AGENTS_FILE.signal_words[signal] ?? []).map((w) => {
    const word = norm(w).trim()
    if (!word) return { signal, test: () => false }
    if (LATIN.test(word)) {
      const re = new RegExp(`(^|[^a-z])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`)
      return { signal, test: (t: string) => re.test(t) }
    }
    return { signal, test: (t: string) => t.includes(word) }
  }),
)

/** The signals the keyword rules find in a text. */
export function signalsFromText(text: string): Signal[] {
  const t = norm(text)
  const out = new Set<Signal>()
  for (const r of WORD_RULES) if (!out.has(r.signal) && r.test(t)) out.add(r.signal)
  return SIGNALS.filter((s) => out.has(s))
}

/** The union of several signal lists, in the contract's order. */
export function unionSignals(...lists: (Signal[] | undefined | null)[]): Signal[] {
  const seen = new Set<Signal>()
  for (const l of lists) for (const s of l ?? []) if (SIGNALS.includes(s)) seen.add(s)
  return SIGNALS.filter((s) => seen.has(s))
}

/** Signal words that make the at-cap path call a report an emergency. */
export const EMERGENCY_SIGNALS: Signal[] = ['medical', 'fire', 'accident']

/** Code's rule on urgency: an emergency, or a safety report with a women's-safety signal, is high. (signal_words
 *  holds bare "ladki" for recall, so a garbage report that mentions girls stays as it was.) */
export function urgencyWith(kind: Kind, signals: Signal[], u: Urgency): Urgency {
  return kind === 'emergency' || (kind === 'safety' && signals.includes('women_safety')) ? 'high' : u
}

export interface Route {
  primary: AgentId
  secondary: AgentId[]
  /** Whether the primary row matched on a signal (true) or on the kind alone. */
  by_signal: boolean
}

/** Kind plus signals → the primary agent and the secondary ones. At no match the kind's first primary row in the file
 *  wins, and Event operations takes what nothing handles. */
export function route(kind: Kind, signals: Signal[] = []): Route {
  const has = new Set(signals)
  let best: { id: AgentId; score: number } | null = null
  const secondary: AgentId[] = []
  for (const a of AGENTS_FILE.agents) {
    for (const h of a.handles) {
      if (!h.kinds.includes(kind)) continue
      const bySignal = h.signals.length > 0 && h.signals.some((s) => has.has(s))
      if (h.signals.length > 0 && !bySignal) continue
      if (h.as === 'secondary') {
        if (bySignal && !secondary.includes(a.id)) secondary.push(a.id)
        continue
      }
      const score = bySignal ? 2 : 1
      if (!best || score > best.score) best = { id: a.id, score }
    }
  }
  const fallback = AGENTS_FILE.agents.find((a) => a.handles.some((h) => h.as === 'primary' && h.kinds.includes(kind)))?.id ?? 'event_ops'
  const primary = best?.id ?? fallback
  return { primary, secondary: secondary.filter((s) => s !== primary), by_signal: (best?.score ?? 0) === 2 }
}

/** A pin's signals: stored on it, else counted from its reports' words (seeded pins). */
export function pinSignals(pin: Pin, reports: Report[] = []): Signal[] {
  if (pin.signals?.length) return pin.signals
  return unionSignals(...reports.map((r) => r.signals ?? signalsFromText(r.text)))
}

export function routePin(pin: Pin, reports: Report[] = []): Route {
  return route(pin.kind, pinSignals(pin, reports))
}

/** A plan item's agents (the memory's rules make three kinds of items): garbage → Sanitation; safety (lights checked
 *  and a patrol) → Women safety with Streetlights; crowd → Traffic. Through the same routing rows. */
export function routePlanItem(kind: Kind): Route {
  if (kind === 'safety') return route('safety', ['women_safety', 'dark_spot'])
  return route(kind, [])
}
