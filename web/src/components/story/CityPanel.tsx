// Chapter 5's live panel (B9, B11 CITY): one row of flows above the City Ops phone (R11: the chapter's only hands-on
// controls), the phone itself, larger (the chief and the department agents: one tap opens an agent's whole chat), and
// beside it the chosen flow's close in the reporter's chat with the honest label. The steps that used to be a checklist
// here now sit on the tree (R13, FlowSteps in CityGraphic), from the same store. The phone follows a running flow to the
// agent that acts; the ops poll's changes go onto the activity bus, so the tree blinks with every act. Loaded only when
// chapter 5 comes near.
import { useEffect } from 'react'
import '../tour/tour.css'
import type { ChatMessage, OpsStateResponse } from '../../../shared/types'
import type { OwnReport } from '../../lib/story'
import { OpsChat } from '../ops/OpsChat'
import { FlowButtons } from './ops/CityGraphic'
import { FlowClose } from './ops/FlowSide'
import { setOurPin, useFlows } from './ops/flowStore'
import { useOpsActivity } from './ops/useOpsActivity'
import './ops/city.css'

export default function CityPanel({ room, gen, onState, ops, fixed, sheet, open, onClose, ourPinId, mine, arrived }: {
  room: string
  gen: number
  onState: (s: OpsStateResponse) => void
  ops: OpsStateResponse | null
  /** Your own chat's last line from officials: "Fixed", with the crew's photo. */
  fixed?: ChatMessage
  /** Phone: City Ops opens as a full-screen sheet; the flows and the close stay on the page. */
  sheet: boolean
  open: boolean
  onClose: () => void
  ourPinId?: string
  /** B12 (contract): every report the presenter made in this room, in order (StoryState.mine). */
  mine?: OwnReport[]
  /** B12 (contract): chapter 5 has been the chapter on screen; the chief's chat opens (and posts its brief) then. */
  arrived?: boolean
  /** B11: no longer shown (R11, the flows are the chapter's only controls; the sanitation flow speaks the approve). Kept
   *  in the props so StoryPage needs no change. */
  onSayApprove?: () => void
  sayBusy?: boolean
  canSay?: boolean
}) {
  const flows = useFlows()
  useOpsActivity(ops, room)
  void mine; void arrived
  useEffect(() => { setOurPin(ourPinId) }, [ourPinId])
  const phoneFrame = (
    <div className="s-ops cp-ops">
      {sheet && (
        <div className="cp-sheetbar">
          <button type="button" className="s-tab-close cp-close" onClick={onClose} aria-label="Close City Ops and go back to the story">Story</button>
        </div>
      )}
      <div className="phone"><div className="phone-screen">
        <OpsChat key={`ops-${gen}`} room={room} lang="en" onState={onState} focus={flows.focus} className="tour-opschat" />
      </div></div>
    </div>
  )
  return (
    <div className="s-city cp">
      <FlowButtons room={room} />
      <div className="cp-stage">
        {sheet ? <div className="s-sheet ops" hidden={!open} role="dialog" aria-modal={open} aria-label="City Ops">{phoneFrame}</div> : phoneFrame}
        <div className="s-city-side cp-side">
          <FlowClose ops={ops} fixedMsg={fixed} />
        </div>
      </div>
    </div>
  )
}
