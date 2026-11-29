// B9 (CITIZEN): what chapters 3 and 4's map and step captions mirror: the chat's motion cards, turn by turn (live from
// the chat, and from this browser's saved chat after a reload), and the activity bus for chapter 5's tree.
import type { ActorId, AgentId, MotionCard, MotionCardKind } from '../../../../shared/types'
import { emitActivity } from '../../../lib/activity'
import { loadChat } from '../../../lib/store'

export type TurnCards = Record<string, MotionCard[]>

/** The cards of every turn this browser's chat keeps (its 'cards' items), in order. */
export function storedTurnCards(room: string, user: string): TurnCards {
  const out: TurnCards = {}
  for (const it of loadChat<{ t: string; turn?: string; cards?: MotionCard[] }>(room, user)) {
    if (it.t === 'cards' && it.turn && Array.isArray(it.cards)) out[it.turn] = it.cards
  }
  return out
}

export interface Mirror {
  /** The pin your turns made (the first one, as the story keeps it). */
  pinId?: string
  voice: boolean
  photo?: string
  photoState?: 'checking' | 'yes' | 'no' | 'unsure'
  /** "Placed: Rajwada food stalls" from the place step. */
  placed?: string
}

/** The map's mirror of the phone: for the turns on `pinId` (or all, before there is a pin), was a voice note heard,
 *  did a photo go (its thumbnail), and what did its check say. */
export function mirrorOf(turns: TurnCards, pinId?: string): Mirror {
  const m: Mirror = { voice: false, pinId }
  for (const cards of Object.values(turns)) {
    const pin = cards.find((c) => c.kind === 'pin')?.pin_id
    if (!m.pinId && pin) m.pinId = pin
    const mine = !pinId || !pin || pin === pinId
    if (!mine) continue
    if (cards.some((c) => c.kind === 'voice')) m.voice = true
    const ph = cards.find((c) => c.kind === 'photo_verified')
    if (ph) {
      if (ph.image_url) m.photo = ph.image_url
      m.photoState = ph.tone === 'ok' ? 'yes' : ph.title.startsWith('Checking') ? 'checking' : ph.title.includes('did not') ? 'no' : 'unsure'
    }
    const placed = cards.find((c) => c.kind === 'placed')
    if (placed) m.placed = placed.title
  }
  return m
}

/** The newest turn's cards (the one the captions follow). */
export function latestTurn(turns: TurnCards): MotionCard[] {
  const all = Object.values(turns)
  return all[all.length - 1] ?? []
}

/** One caption per moment, in the order they happened. */
export interface Caption { id: string; kind: MotionCardKind; text: string; sub?: string; color?: string }

// ---- The activity bus: the citizen's report moving through Saathi to its agents (chapter 5's tree listens) ----

const sent = new Set<string>()
/** Emit each card's act once (understood, placed, routed, merged, photo verified). */
export function emitCardActivity(cards: MotionCard[], pinId?: string) {
  for (const c of cards) {
    const key = `${c.id}:${c.title}`
    if (sent.has(key)) continue
    let a: { actor: ActorId; to?: ActorId[]; verb: Parameters<typeof emitActivity>[0]['verb']; agent?: AgentId } | null = null
    if (c.kind === 'voice') a = { actor: 'citizen', to: ['saathi'], verb: 'report' }
    else if (c.kind === 'understood') a = { actor: 'saathi', to: ['saathi'], verb: 'understand' }
    else if (c.kind === 'routed' && c.agents?.length) a = { actor: 'saathi', to: c.agents, verb: 'route', agent: c.agents[0] }
    else if (c.kind === 'merged') a = { actor: 'citizen', to: ['saathi'], verb: 'merge' }
    else if (c.kind === 'photo_verified' && c.tone === 'ok') a = { actor: 'saathi', verb: 'verify' }
    else if (c.kind === 'params') a = { actor: 'saathi', to: ['model'], verb: 'learn' }
    if (!a) continue
    sent.add(key)
    emitActivity({ ...a, label: c.title, pin_id: c.pin_id ?? pinId })
  }
}
