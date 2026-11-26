// `/memory?room=` the city remembers (B2 item 2): the replay of the past event, then the plan for the next one, with
// Accept. The view lives in components/memory/ so the tour's chapter 5 can embed it.
import { useRoom } from '../lib/router'
import { MemoryView } from '../components/memory/MemoryView'
import { PageBar } from '../components/officials/PageBar'

export default function MemoryPage() {
  const room = useRoom()
  return (
    <div className="page-fill">
      <PageBar title="The city remembers" room={room} path="/memory" />
      <MemoryView key={room} room={room} />
    </div>
  )
}
