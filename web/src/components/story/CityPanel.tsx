// Chapter 5's live panel (B9, B11 CITY, B12 CITY): the chief's phone, as tall as chapter 3's, and to its right one
// column of flows (R31): Sanitation, Women safety and Traffic (named for his own reports when the room has them), then
// Emergency; the four short flows fold under "More". Under the flows, the chosen flow's close in the reporter's chat
// with the honest label. The phone is the story's chief chat (OpsChat mode="chief", R32): it opens, and posts its brief
// silent, only once chapter 5 has been the chapter on screen (`arrived`), so the brief counts what chapters 3 and 4
// made. The steps sit on the tree (FlowSteps, CityGraphic). The phone follows a running flow to the agent that acts;
// the ops poll's changes go onto the activity bus, so the tree blinks with every act. Loaded only when chapter 5 nears.
import { useEffect, useRef } from 'react'
import '../tour/tour.css'
import type { ChatMessage, OpsStateResponse } from '../../../shared/types'
import { setStorySim, type StoryCase } from '../../lib/ops'
import type { OwnReport } from '../../lib/story'
import { OpsChat } from '../ops/OpsChat'
import { FlowColumn } from './ops/CityGraphic'
import { FlowClose } from './ops/FlowSide'
import { setMine, setOurPin, setView, useFlows } from './ops/flowStore'
import { useOpsActivity } from './ops/useOpsActivity'
import './ops/city.css'

export default function CityPanel({ room, gen, onState, ops, fixed, sheet, open, onClose, ourPinId, mine, arrived }: {
  room: string
  gen: number
  onState: (s: OpsStateResponse) => void
  ops: OpsStateResponse | null
  /** Your own chat's last line from officials: "Fixed", with the crew's photo. */
  fixed?: ChatMessage
  /** Phone: the chief's chat opens as a full-screen sheet; the flows and the close stay on the page. */
  sheet: boolean
  open: boolean
  onClose: () => void
  ourPinId?: string
  /** B12 (contract): every report the presenter made in this room, in order (StoryState.mine). */
  mine?: OwnReport[]
  /** B12 (contract): chapter 5 has been the chapter on screen; the chief's chat opens (and posts its brief) then.
   *  Not given (an older page): it opens on mount, as before. */
  arrived?: boolean
  /** B11: no longer shown (R11). Kept in the props so StoryPage needs no change. */
  onSayApprove?: () => void
  sayBusy?: boolean
  canSay?: boolean
}) {
  const flows = useFlows()
  // B12 (R33, C2): on sample data the story's room starts bare and the chief's brief is about his own cases, read when
  // it is posted (at arrival). Set before the phone's first poll (a child's effect runs before this panel's).
  const cases = useRef<StoryCase[]>([])
  cases.current = (mine ?? []).filter((r) => r.pin && r.agents.length > 0).map((r) => ({
    pin_id: r.pin.id, agent: r.agents[0], with: r.agents.slice(1), kind: r.pin.kind, place_name: r.pin.place_name,
    summary: r.pin.summary, count: r.pin.count, lat: r.pin.lat, lon: r.pin.lon,
  }))
  setStorySim(room, () => cases.current)
  useOpsActivity(ops, room)
  useEffect(() => { setOurPin(ourPinId) }, [ourPinId])
  useEffect(() => { setMine(mine) }, [mine])
  const phoneFrame = (
    <div className="s-ops cp-ops">
      {sheet && (
        <div className="cp-sheetbar">
          <button type="button" className="s-tab-close cp-close" onClick={onClose} aria-label="Close the chief's chat and go back to the story">Story</button>
        </div>
      )}
      <div className="phone"><div className="phone-screen">
        <OpsChat key={`ops-${gen}`} room={room} lang="en" onState={onState} focus={flows.focus} className="tour-opschat"
          mode="chief" autoOpen={arrived ?? true} onView={setView} />
      </div></div>
    </div>
  )
  return (
    <div className="s-city cp cp-col">
      <div className="cp-stage">
        {sheet ? <div className="s-sheet ops" hidden={!open} role="dialog" aria-modal={open} aria-label="Chief">{phoneFrame}</div> : phoneFrame}
        <div className="s-city-side cp-side">
          <FlowColumn room={room} />
          <FlowClose ops={ops} fixedMsg={fixed} />
        </div>
      </div>
    </div>
  )
}
