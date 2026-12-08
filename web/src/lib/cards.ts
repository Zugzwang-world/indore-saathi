// B9: the shared motion card system's builders (contract/README.md, B9, "The motion cards"; web/shared/types.ts
// MotionCard). CITIZEN owns it; OPS and the standalone /chat, /ops and /crew use it. Pure functions: a card is built in
// the browser from what already arrives (TurnEvents, the thread's notices, OpsMessages, Tasks), so no route changes.
// The components that draw them are in web/src/components/cards/.
//
// Ids are stable per moment (`<turn>:<kind>`, `<task id>:<kind>`), so a later event updates its card in place
// (upsertCards): the photo's "checking" becomes "verified", the parameter card fills in photo_verified.
import type {
  AgentConfig, AgentId, AgentsFile, ChatMessage, Kind, Lang, MotionCard, MotionCardKind, OpsMessage, ReportParams, Signal, Task, TurnEvent,
} from '../../shared/types'
import agentsJson from '../../content/agents.json'

const AGENTS_FILE = agentsJson as unknown as AgentsFile
const AGENT_BY_ID = new Map<AgentId, AgentConfig>(AGENTS_FILE.agents.map((a) => [a.id, a]))

// ---- Words ----

/** An agent's look: its name, colour and 16x16 icon path (web/content/agents.json). */
export interface AgentLook { id: AgentId | 'chief'; name: string; name_hi: string; color: string; icon: string }
export function agentLook(id: AgentId | 'chief'): AgentLook {
  if (id === 'chief') return { id, name: AGENTS_FILE.chief.name_en, name_hi: AGENTS_FILE.chief.name_hi, color: AGENTS_FILE.chief.color, icon: AGENTS_FILE.chief.icon }
  const a = AGENT_BY_ID.get(id)
  return a ? { id, name: a.name_en, name_hi: a.name_hi, color: a.color, icon: a.icon } : { id, name: id, name_hi: id, color: '#CDBFD3', icon: '' }
}
export const agentWord = (id: AgentId, lang: Lang = 'en') => (lang === 'hi' ? agentLook(id).name_hi : agentLook(id).name)

/** "Sonnet 5.5" from "claude-sonnet-5-5"; "Scribe v3" from "scribe_v3"; other ids as they are. */
export function modelLabel(id?: string | null): string | undefined {
  if (!id) return undefined
  const c = /^claude-([a-z]+)-(\d+)-(\d+)/.exec(id)
  if (c) return `${c[1][0].toUpperCase()}${c[1].slice(1)} ${c[2]}.${c[3]}`
  const s = /^scribe_v(\d+)/.exec(id)
  if (s) return `Scribe v${s[1]}`
  if (id.startsWith('eleven_')) return 'ElevenLabs'
  return id
}
/** "Sonnet 5.5, medium effort", for the cards an AI step made. B12 (R20): a model is named only when asked,
 *  `byLine(model, effort, { tech: true })`: chapter 6's last frames, /how and the chat's layers drawer. Every other
 *  caller gets undefined, so no model, effort or partner name reaches chapters 1 to 5, the chat's cards, /ops or /crew. */
export function byLine(model?: string, effort?: string, opts?: { tech?: boolean }): string | undefined {
  if (!opts?.tech) return undefined
  const m = modelLabel(model)
  if (!m) return undefined
  return effort ? `${m}, ${effort} effort` : m
}

/** A report's categories as words, primary first: "Sanitation", "Women safety and Streetlights". */
export function categoryWords(agents: AgentId[], lang: Lang = 'en'): string {
  const n = agents.map((a) => agentWord(a, lang))
  return n.length > 1 ? `${n.slice(0, -1).join(', ')} and ${n[n.length - 1]}` : n[0] ?? ''
}

/** One report's kind as a word (the parameter card's kind field). */
export const KIND_WORD: Record<Kind, string> = {
  garbage: 'garbage', safety: 'safety', water: 'water', road: 'road', crowd: 'crowd', event: 'event', place: 'place', emergency: 'emergency', other: 'other',
}
export const SIGNAL_WORD: Record<Signal, string> = {
  women_safety: 'women’s safety', dark_spot: 'dark spot', congestion: 'congestion', blocked_road: 'blocked road',
  venue_crowd: 'venue crowd', medical: 'medical', fire: 'fire', accident: 'accident',
}
export const LANG_WORD: Record<Lang, string> = { hi: 'Hindi', en: 'English', hinglish: 'Hinglish' }

/** Each kind's moment glyph and tone (the components draw the glyph; the tone colours the badge). */
export const CARD_TONE: Record<MotionCardKind, NonNullable<MotionCard['tone']>> = {
  understood: 'info', placed: 'info', pin: 'info', voice: 'info', photo_verified: 'ok', category: 'info', params: 'info',
  routed: 'info', merged: 'ok', assigned: 'info', fixed: 'ok', rejected: 'warn', tracked: 'urgent',
}

const nowIso = () => new Date().toISOString()
const card = (id: string, kind: MotionCardKind, title: string, extra: Partial<MotionCard> = {}): MotionCard => ({
  id, kind, at: nowIso(), title, tone: CARD_TONE[kind], ...extra,
})
const str = (v: unknown): string | undefined => (typeof v === 'string' && v ? v : undefined)

// ---- From a turn (the citizen's chat: /api/turn's NDJSON) ----

export interface TurnCtx {
  /** A key for this turn (stable while it runs): the chat's own id for the citizen's message. */
  turn: string
  via?: 'voice' | 'text' | 'location' | 'photo'
}

/** The cards one TurnEvent makes (0 or more). Feed them through upsertCards: later events update earlier cards. */
export function cardsFromTurn(e: TurnEvent, ctx: TurnCtx): MotionCard[] {
  const t = ctx.turn
  switch (e.type) {
    case 'heard':
      return ctx.via === 'voice' ? [card(`${t}:voice`, 'voice', 'Voice note heard', { detail: LANG_WORD[e.lang] })] : []
    case 'step': {
      const s = e.step
      const d = s.detail ?? {}
      if (s.step === 'transcribe' && s.ok) return [card(`${t}:voice`, 'voice', 'Voice note heard', { model: s.model })]
      if (s.step === 'understand' && d.is_report !== false && str(d.kind) && d.intent !== 'place_story') {
        const kind = d.kind as Kind
        const signals = (str(d.signals) ?? '').split(',').map((x) => x.trim()).filter(Boolean) as Signal[]
        const rules = d.sorter === 'rules'
        // B12 (R26): the category's own name, as it will be routed ("Understood: Women safety"), never the kind's code.
        return [card(`${t}:understood`, 'understood', `Understood: ${categoryWords(routeOf(kind, signals))}`, {
          detail: signals.length ? signals.map((x) => SIGNAL_WORD[x] ?? x).join(', ') : rules ? 'sorted by the keyword rules' : undefined,
          ...(rules ? {} : { model: s.model, effort: s.effort }),
          tone: kind === 'emergency' ? 'urgent' : 'info',
        })]
      }
      if (s.step === 'place' && s.ok && str(d.place)) return [card(`${t}:placed`, 'placed', `Placed: ${d.place}`)]
      if (s.step === 'route' && s.ok && str(d.agent)) {
        const primary = d.agent as AgentId
        const withs = (str(d.with) ?? '').split(',').map((x) => x.trim()).filter(Boolean) as AgentId[]
        return [card(`${t}:routed`, 'routed', `Sent to ${agentWord(primary)}`, {
          agents: [primary, ...withs], detail: withs.length ? `with ${withs.map((a) => agentWord(a)).join(' and ')}` : undefined,
        })]
      }
      return []
    }
    case 'pin': {
      const p = e.pin
      const people = p.reporters ?? p.count
      const out: MotionCard[] = [card(`${t}:pin`, 'pin', 'On the map', { detail: !e.merged && p.count === 1 ? `${p.place_name} · first to report` : p.place_name, pin_id: p.id, count: p.count, people })]
      if (e.merged && p.count > 1) {
        out.push(card(`${t}:merged`, 'merged', `Joined: ${p.count} reports`, {
          detail: `${people} ${people === 1 ? 'person' : 'people'} on one pin`, pin_id: p.id, count: p.count, people,
        }))
      }
      return out
    }
    case 'photo': {
      const m = e.check.matches
      return [card(`${t}:photo`, 'photo_verified', m === 'yes' ? 'Photo verified' : m === 'no' ? 'Photo did not match' : 'Photo not confirmed', {
        tone: m === 'yes' ? 'ok' : 'warn', pin_id: e.pin.id, model: e.check.model,
        detail: m === 'yes' ? (e.public ? 'live photo, shown on the issue' : 'kept for officials only') : undefined,
      })]
    }
    case 'params':
      return cardsFromParams(e.params, t)
    default:
      return []
  }
}

/** The category tags (primary agent first) and the parameter card, from one ReportParams. */
export function cardsFromParams(p: ReportParams, turn = p.report_id): MotionCard[] {
  const [lead, ...rest] = p.categories
  return [
    card(`${turn}:category`, 'category', rest.length ? `${agentWord(lead)} and ${rest.map((a) => agentWord(a)).join(' and ')}` : agentWord(lead), {
      agents: p.categories, pin_id: p.pin_id, tone: p.urgency === 'high' ? 'urgent' : 'info',
      ...(p.understood_by ? { model: p.understood_by.model, effort: p.understood_by.effort } : {}),
    }),
    card(`${turn}:params`, 'params', 'What the city learns from it', { params: p, pin_id: p.pin_id, people: p.people }),
  ]
}

/** The client's own moment when a photo goes with a turn: "Checking the photo", with its thumbnail. */
export function photoSentCard(turn: string, thumb?: string, sample?: boolean): MotionCard {
  return card(`${turn}:photo`, 'photo_verified', 'Checking the photo', { tone: 'info', image_url: thumb, detail: sample ? 'sample photo' : 'taken live' })
}

// ---- From the citizen's thread (officials' notices: assigned, Fixed with the photo) ----

/** An official's notice as a card: "Fixed" (with the crew's verified photo) or "Assigned". Null for other lines. */
export function cardFromNotice(m: ChatMessage): MotionCard | null {
  if (m.from !== 'official') return null
  const text = m.text.trim()
  const fixed = Boolean(m.image_url) || /^fixed\b/i.test(text)
  if (fixed) {
    const rest = text.replace(/^fixed\s*[:.]?\s*/i, '')
    return { id: `${m.id}:fixed`, kind: 'fixed', at: m.at, title: 'Fixed', detail: rest || undefined, tone: 'ok', image_url: m.image_url, pin_id: m.pin_id }
  }
  return { id: `${m.id}:assigned`, kind: 'assigned', at: m.at, title: 'Assigned', detail: text, tone: 'info', pin_id: m.pin_id }
}

// ---- From City Ops (OPS: the group and the crew chats) ----

/** The moments in one City Ops message: a crew photo's verdict (fixed or rejected), an emergency tracked. */
export function cardsFromOps(m: OpsMessage): MotionCard[] {
  const agent = m.channel !== 'group' ? m.channel : (AGENT_BY_ID.has(m.from as AgentId) ? (m.from as AgentId) : undefined)
  const agents = agent ? [agent] : undefined
  if (m.verdict) {
    const v = m.verdict
    if (v.result === 'fixed') return [{ id: `${m.id}:fixed`, kind: 'fixed', at: m.at, title: 'Fixed', detail: 'verified by photo check', tone: 'ok', image_url: m.photo_url, agents, pin_id: m.pin_id }]
    return [{ id: `${m.id}:rejected`, kind: 'rejected', at: m.at, title: v.result === 'unsure' ? 'Photo unclear' : 'Photo not accepted', detail: v.reason, tone: 'warn', image_url: m.photo_url, agents, pin_id: m.pin_id }]
  }
  if (agent === 'emergency' && m.from === 'emergency' && m.type !== 'proposal') {
    return [{ id: `${m.id}:tracked`, kind: 'tracked', at: m.at, title: 'Tracked', detail: 'the citizen was told to call 112', tone: 'urgent', agents, pin_id: m.pin_id }]
  }
  return []
}

/** A task's moment at its status: assigned (dispatched or acknowledged), rejected (a photo turned down), fixed
 *  (verified or closed), tracked (Emergency, never "fixed" by us). With `prev`, only a change makes a card. */
export function cardsFromTask(t: Task, prev?: Task): MotionCard[] {
  if (prev && prev.status === t.status && (prev.attempts ?? 0) === (t.attempts ?? 0)) return []
  const name = agentWord(t.agent)
  const agents = [t.agent, ...(t.with ?? [])]
  const base = { at: nowIso(), agents, pin_id: t.pin_id, count: t.crew_size }
  if (t.agent === 'emergency') return [{ id: `${t.id}:tracked`, kind: 'tracked', title: 'Tracked', detail: `${name}: the 112 reply was given`, tone: 'urgent', ...base }]
  if (t.status === 'verified' || t.status === 'closed') return [{ id: `${t.id}:fixed`, kind: 'fixed', title: 'Fixed', detail: `${name}, verified at ${t.place_name}`, tone: 'ok', ...base }]
  if (t.verify && t.verify.result !== 'fixed') return [{ id: `${t.id}:rejected:${t.attempts ?? 1}`, kind: 'rejected', title: 'Photo not accepted', detail: t.verify.reason, tone: 'warn', ...base }]
  if (t.status === 'dispatched' || t.status === 'acknowledged' || t.status === 'done') {
    return [{ id: `${t.id}:assigned`, kind: 'assigned', title: t.status === 'dispatched' ? 'Assigned' : 'On the way', detail: `${name}: ${t.crew_size} ${t.unit_en} to ${t.place_name}`, tone: 'info', ...base }]
  }
  return []
}

// ---- Keeping a list ----

/** Add cards to a list: a card with a known id updates in place (its first time and position stay). */
export function upsertCards(list: MotionCard[], add: MotionCard[]): MotionCard[] {
  if (!add.length) return list
  const out = [...list]
  for (const c of add) {
    const i = out.findIndex((x) => x.id === c.id)
    if (i < 0) out.push(c)
    else out[i] = { ...out[i], ...stripUndef(c), at: out[i].at }
  }
  return out
}
function stripUndef(c: MotionCard): Partial<MotionCard> {
  return Object.fromEntries(Object.entries(c).filter(([, v]) => v !== undefined)) as Partial<MotionCard>
}

/** What a card list may keep in localStorage: no large data: images. */
export function storableCards(list: MotionCard[]): MotionCard[] {
  return list.map((c) => (c.image_url?.startsWith('data:') && c.image_url.length > 60_000 ? { ...c, image_url: undefined } : c))
}

// ---- Routing, as the server does it (web/server/ops/route.ts), for views that only have a public pin ----

/** Kind plus signals → the agents, primary first (the same rows of agents.json as the server's route()). */
export function routeOf(kind: Kind, signals: Signal[] = []): AgentId[] {
  const has = new Set(signals)
  let best: { id: AgentId; score: number } | null = null
  const secondary: AgentId[] = []
  for (const a of AGENTS_FILE.agents) {
    for (const h of a.handles) {
      if (!h.kinds.includes(kind)) continue
      const bySignal = h.signals.length > 0 && h.signals.some((s) => has.has(s))
      if (h.signals.length > 0 && !bySignal) continue
      if (h.as === 'secondary') { if (bySignal && !secondary.includes(a.id)) secondary.push(a.id); continue }
      const score = bySignal ? 2 : 1
      if (!best || score > best.score) best = { id: a.id, score }
    }
  }
  const primary = best?.id ?? AGENTS_FILE.agents.find((a) => a.handles.some((h) => h.as === 'primary' && h.kinds.includes(kind)))?.id ?? 'event_ops'
  return [primary, ...secondary.filter((s) => s !== primary)]
}
