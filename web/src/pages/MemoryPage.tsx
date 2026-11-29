// `/memory?room=` the city remembers (B2 item 2): the replay of the past event, then the plan for the next one, with
// Accept. The view lives in components/memory/ so the tour's chapter 5 can embed it.
// B8 MODEL: a second view, `?view=model`: tonight's risk from the learning model (components/model/ModelView.tsx).
import { useRoom, useLocation, navigate, withRoom } from '../lib/router'
import { MemoryView } from '../components/memory/MemoryView'
import { ModelView } from '../components/model/ModelView'
import { PageBar } from '../components/officials/PageBar'
import '../components/model/model.css'

export default function MemoryPage() {
  const room = useRoom()
  const { search } = useLocation()
  const model = search.get('view') === 'model'
  const go = (v: 'event' | 'model') => navigate(withRoom('/memory', room, v === 'model' ? { view: 'model' } : {}))
  return (
    <div className="page-fill mp-page">
      <PageBar title="The city remembers" room={room} path="/memory" />
      <div className="mp-body">
        <nav className="mp-tabs" role="tablist" aria-label="Memory views">
          <button type="button" role="tab" aria-selected={!model} className={!model ? 'on' : ''} onClick={() => go('event')}>The last event</button>
          <button type="button" role="tab" aria-selected={model} className={model ? 'on' : ''} onClick={() => go('model')}>Tonight: the learning model</button>
        </nav>
        <div className={`mp-view${model ? ' scroll' : ''}`}>
          {model ? <ModelView key={room} room={room} /> : <MemoryView key={room} room={room} />}
        </div>
      </div>
    </div>
  )
}
