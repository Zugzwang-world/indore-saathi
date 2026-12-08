// Chapter 3's live panel (B9, CITIZEN): the phone (the real Saathi chat, its moments as motion cards) and, beside it,
// the live 2D map that mirrors it in real time: the place is set and your spot shows; the report pins and the pin
// appears; a voice note attaches its badge; the photo turns it into a photo pin with its thumbnail; the city's other
// pins around it; one small callout by the pin with the two measured times (numbers.json). The steps themselves
// appear beside the phone (the page's StepTrail). On a phone the chat opens as a full-screen sheet with a strip of
// the same live map on top. Loaded only when chapter 3 comes near.
import { useMemo, useRef, useState } from 'react'
import './citizen/citizen.css'
import type { MotionCard, PublicPin, TurnEvent } from '../../../shared/types'
import { STORY_CHIP, STORY_PLACE_ID } from '../../../shared/types'
import type { Source, streamTurn } from '../../lib/api'
import type { StoredTurn } from '../../lib/store'
import { NUM, secs, STORY_LINES } from '../../lib/story'
import { Chat } from '../../pages/ChatPage'
import { Icon } from '../bits'
import LiveMap from './citizen/LiveMap'
import { mirrorOf, type TurnCards } from './citizen/mirror'
import { toLivePins } from './citizen/pins'

export interface ReportPanelProps {
  room: string
  user: string
  chatKey: string
  ask?: { text: string; n: number; photoSample?: boolean }
  /** Sends a turn (the page's wrapper on the tour's send). */
  send: typeof streamTurn
  onTurnEvent: (e: TurnEvent, source: Source) => void
  onTurnSaved?: (t: StoredTurn) => void
  onPinLink?: (pin: PublicPin) => void
  /** B9: a turn's motion cards (the page keeps them for the steps beside the phone and the map). */
  onCards: (turn: string, cards: MotionCard[]) => void
  /** B9: every turn's cards so far, and the room's pins with your own. */
  turns: TurnCards
  pins: PublicPin[]
  ourPin?: PublicPin
  /** The public photo of your report after a reload (the issue page's path), when the chat no longer has its thumb. */
  photoUrl?: string
  /** Phone: the chat is a full-screen sheet. */
  sheet: boolean
  open: boolean
  onOpen: () => void
  onClose: () => void
  /** B12 (R27): every report the presenter made in this room, in order (STAGE's OwnReport; tightened at the merge). */
  mine?: unknown[]
}

/** The two measured times, from numbers.json only. */
export function Times() {
  const pin = secs('TIME_TO_PIN_MEDIAN_S')
  const audio = secs('TIME_TO_FIRST_AUDIO_MEDIAN_S')
  if (!pin && !audio) return null
  return (
    <span className="cz-times" aria-label="Measured times">
      {pin && <span><b>{pin}</b>to the pin</span>}
      {audio && <span><b>{audio}</b>to the spoken reply</span>}
      {NUM.BENCH_N && <small>median of {NUM.BENCH_N} live runs{NUM.BENCH_DATE ? `, ${NUM.BENCH_DATE}` : ''}</small>}
    </span>
  )
}

export default function ReportPanel(props: ReportPanelProps) {
  const { room, user, chatKey, ask, send, onTurnEvent, onTurnSaved, onPinLink, onCards, turns, pins, ourPin, photoUrl, sheet, open, onOpen, onClose } = props
  const mirror = useMemo(() => mirrorOf(turns, ourPin?.id), [turns, ourPin?.id])
  const live = useMemo(() => toLivePins(pins, ourPin, mirror, { ghost: true, photoUrl }), [pins, ourPin, mirror, photoUrl])
  // B11 (R7): a report's locate button flies the map to its pin and pulses it. On a phone the chat sheet closes first,
  // so the map opens on the pin.
  const [locate, setLocate] = useState<{ pinId: string; n: number } | null>(null)
  const mapRef = useRef<HTMLDivElement>(null)
  const onLocate = (pinId: string) => {
    if (sheet && open) {
      onClose()
      setTimeout(() => mapRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 80)
    }
    setLocate({ pinId, n: Date.now() })
  }

  const chat = (
    <Chat key={chatKey} room={room} user={user} suggestions={STORY_LINES} send={send} ask={ask}
      onTurnEvent={onTurnEvent} onTurnSaved={onTurnSaved} onPinLink={onPinLink} showMapLink={false} onCards={onCards} onLocate={onLocate}
      subtitle="At Rajwada, on your own sandbox map" placeHint={{ place_id: STORY_PLACE_ID, chip: STORY_CHIP }} allowPhoto />
  )
  const map = (strip: boolean) => (
    <>
      <LiveMap pins={live} focusId={ourPin?.id ?? null} zoom={strip ? 15.5 : 15.7} locate={locate}
        callout={ourPin ? { pinId: ourPin.id, content: <Times /> } : undefined}
        label="The live map around Rajwada: it mirrors the phone. Your spot, then your pin with its voice and photo badges." />
      <div className="cz-map-head">
        <span className="cz-map-chip"><span className="live" aria-hidden="true" />Live map, mirroring the phone</span>
      </div>
      {!strip && <div className="cz-map-foot"><span className="honest-tag">Simulated background pins</span></div>}
    </>
  )

  if (!sheet) {
    return (
      <div className="cz-stage">
        <div className="s-phone cz-phone">
          <div className="phone"><div className="phone-screen">{chat}</div></div>
        </div>
        <div className="cz-mapbox" data-beat="c3-map">{map(false)}</div>
      </div>
    )
  }
  return (
    <>
      <div className="cz-stage">
        {!open && <div className="cz-mapbox" data-beat="c3-map" ref={mapRef}>{map(false)}</div>}
        <button type="button" className="cz-status" onClick={onOpen}>
          <span className="cz-ic" aria-hidden="true"><Icon name={ourPin ? 'pin' : 'mic'} size={22} /></span>
          <span>
            <b>{ourPin ? 'Your pin is on the map' : 'Tell Saathi what you see'}</b>
            <span>{ourPin ? `${ourPin.place_name}${mirror.voice ? ', voice note' : ''}${mirror.photoState === 'yes' ? ', photo verified' : ''}` : 'Hold the mic, or tap a line. You’re at Rajwada, by the food stalls.'}</span>
          </span>
        </button>
      </div>
      <div className="s-sheet" hidden={!open} role="dialog" aria-modal={open} aria-label="Saathi chat">
        <button type="button" className="s-sheet-close" onClick={onClose} aria-label="Close the chat and go back to the story">
          <Icon name="close" size={18} /><span>Story</span>
        </button>
        {open && <div className="cz-sheet-map">{map(true)}</div>}
        <div className="phone"><div className="phone-screen">{chat}</div></div>
      </div>
    </>
  )
}
