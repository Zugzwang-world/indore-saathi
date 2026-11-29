// Chapter 3's live panel: the real Saathi chat (pages/ChatPage's Chat), with the place handed from the mission ("You're
// at Rajwada, by the food stalls"), the camera and the labelled sample photo, and the story's three lines. On a phone it
// opens as a full-screen sheet. Loaded only when chapter 3 comes near.
import type { PublicPin, TurnEvent } from '../../../shared/types'
import { STORY_CHIP, STORY_PLACE_ID } from '../../../shared/types'
import type { Source, streamTurn } from '../../lib/api'
import type { StoredTurn } from '../../lib/store'
import { STORY_LINES } from '../../lib/story'
import { Chat } from '../../pages/ChatPage'
import { Icon } from '../bits'

export interface ReportPanelProps {
  room: string
  user: string
  chatKey: string
  ask?: { text: string; n: number; photoSample?: boolean }
  /** Sends a turn (the page's wrapper on the tour's send, which lights chapter 3's path). */
  send: typeof streamTurn
  onTurnEvent: (e: TurnEvent, source: Source) => void
  onTurnSaved?: (t: StoredTurn) => void
  onPinLink?: (pin: PublicPin) => void
  /** Phone: the chat is a full-screen sheet. */
  sheet: boolean
  open: boolean
  onClose: () => void
}

export default function ReportPanel({ room, user, chatKey, ask, send, onTurnEvent, onTurnSaved, onPinLink, sheet, open, onClose }: ReportPanelProps) {
  const chat = (
    <Chat key={chatKey} room={room} user={user} suggestions={STORY_LINES} send={send} ask={ask}
      onTurnEvent={onTurnEvent} onTurnSaved={onTurnSaved} onPinLink={onPinLink} showMapLink={false}
      subtitle="At Rajwada, on your own sandbox map" placeHint={{ place_id: STORY_PLACE_ID, chip: STORY_CHIP }} allowPhoto />
  )
  if (!sheet) {
    return (
      <div className="s-phone">
        <div className="phone"><div className="phone-screen">{chat}</div></div>
      </div>
    )
  }
  return (
    <div className="s-sheet" hidden={!open} role="dialog" aria-modal={open} aria-label="Saathi chat">
      <button type="button" className="s-sheet-close" onClick={onClose} aria-label="Close the chat and go back to the story">
        <Icon name="close" size={18} /><span>Story</span>
      </button>
      <div className="phone"><div className="phone-screen">{chat}</div></div>
    </div>
  )
}
