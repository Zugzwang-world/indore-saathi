// B9 (CITIZEN): chapter 4's dark-lane report, sent through the real pipeline (POST /api/turn) as a simulated
// neighbour: its synthetic voice note when DATA's file is there (Scribe, then Sonnet 5.5 at medium effort sorts it),
// else its text. Every event becomes the same motion cards the chat shows. Loaded only when chapter 4 runs it.
import type { MotionCard, PublicPin, ReportParams, TurnEvent } from '../../../../shared/types'
import { cardsFromTurn, upsertCards } from '../../../lib/cards'
import { noteAudio } from '../../../lib/story'
import { isMock, tourSend } from '../../../lib/tour'
import { DARK_LANE } from './darklane'

export interface DarkRun {
  status: 'sending' | 'done' | 'error'
  cards: MotionCard[]
  pin?: PublicPin
  report_id?: string
  params?: ReportParams
  /** It went as its synthetic voice note (else as text). */
  voice?: boolean
  error?: string
}

/** The neighbour's own anonymous id in this room (u- + letters and digits), so the pin counts a different person. */
export const darkUser = (room: string) => `u-sd${room.replace(/[^a-z0-9]/gi, '').slice(0, 12)}dark`

export async function runDarkLane(room: string, onUpdate: (d: DarkRun) => void, alive: () => boolean): Promise<DarkRun> {
  const turn = 'darklane'
  let run: DarkRun = { status: 'sending', cards: [] }
  onUpdate(run)
  const audio = isMock() ? undefined : await noteAudio(DARK_LANE.audio)
  const on = (via: 'voice' | 'text') => (e: TurnEvent) => {
    run = { ...run, cards: upsertCards(run.cards, cardsFromTurn(e, { turn, via })) }
    if (e.type === 'pin') run = { ...run, pin: e.pin, report_id: e.report_id }
    if (e.type === 'params') run = { ...run, params: e.params }
    if (e.type === 'error') run = { ...run, error: e.message }
    onUpdate(run)
  }
  const user = darkUser(room)
  try {
    if (audio) {
      run = { ...run, voice: true }
      await tourSend({ room, user, audio, audioName: 'darklane.mp3', voice: false, placeId: DARK_LANE.place_id }, on('voice'))
    }
    if (!run.pin && alive()) {
      run = { ...run, voice: false }
      await tourSend({ room, user, text: DARK_LANE.text, voice: false, placeId: DARK_LANE.place_id }, on('text'))
    }
  } catch (e) {
    run = { ...run, error: e instanceof Error ? e.message : String(e) }
  }
  run = { ...run, status: run.pin ? 'done' : 'error' }
  onUpdate(run)
  return run
}
