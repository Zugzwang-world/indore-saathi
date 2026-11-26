// `/official?room=` the officials' dashboard (B2 item 1): the queue with the plan on top, the room's map, Assign and
// Close, and the Ask box. The view itself lives in components/officials/ so the tour's chapter 4 can embed it.
import { useLocation, useRoom } from '../lib/router'
import { OfficialsView } from '../components/officials/OfficialsView'
import { PageBar } from '../components/officials/PageBar'

export default function OfficialPage() {
  const room = useRoom()
  const { search } = useLocation()
  return (
    <div className="page-fill">
      <PageBar title="Officials’ dashboard" room={room} path="/official" />
      <OfficialsView key={room} room={room} focusPinId={search.get('pin') ?? undefined} />
    </div>
  )
}
