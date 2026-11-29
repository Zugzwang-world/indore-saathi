// Chapter 5's live panel (B9): the City Ops phone (the chief and the department agents, with the big agent row: one tap
// opens an agent's whole chat) and, on the right, the chosen flow's live checklist and its close in the reporter's chat.
// No City Ops / crew toggle: the phone follows a running flow to the agent that acts. The ops poll's changes go onto
// the activity bus, so the tree on the left blinks with every act. Loaded only when chapter 5 comes near.
import '../tour/tour.css'
import type { ChatMessage, OpsStateResponse } from '../../../shared/types'
import { OpsChat } from '../ops/OpsChat'
import { FlowSide } from './ops/FlowSide'
import { useFlows } from './ops/flowStore'
import { useOpsActivity } from './ops/useOpsActivity'
import './ops/city.css'

export default function CityPanel({ room, gen, onState, ops, fixed, sheet, open, onClose, ourPinId, onSayApprove, sayBusy, canSay }: {
  room: string
  gen: number
  onState: (s: OpsStateResponse) => void
  ops: OpsStateResponse | null
  /** Your own chat's last line from officials: "Fixed", with the crew's photo. */
  fixed?: ChatMessage
  /** Phone: City Ops opens as a full-screen sheet; the checklist stays on the page. */
  sheet: boolean
  open: boolean
  onClose: () => void
  ourPinId?: string
  onSayApprove: () => void
  sayBusy: boolean
  canSay: boolean
}) {
  const flows = useFlows()
  useOpsActivity(ops, room)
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
    <div className="s-city">
      {sheet ? <div className="s-sheet ops" hidden={!open} role="dialog" aria-modal={open} aria-label="City Ops">{phoneFrame}</div> : phoneFrame}
      <div className="s-city-side cp-side">
        <FlowSide room={room} ops={ops} ourPinId={ourPinId} fixedMsg={fixed} onSayApprove={onSayApprove} sayBusy={sayBusy} canSay={canSay} />
      </div>
    </div>
  )
}
