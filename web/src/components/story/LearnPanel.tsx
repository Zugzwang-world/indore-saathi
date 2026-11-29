// Chapter 6's live panel: "Tonight in central Indore" from GET /api/model/forecast (the MODEL lane's model, code, no AI):
// the risk layer on the map, the three decision cards (Approve creates tasks in City Ops), "Updated from your issue",
// time to fix by area and the backtest. Everything here is from the forecast response, labelled simulated.
import type { DecideResponse, ForecastResponse, PublicPin } from '../../../shared/types'
import type { Source } from '../../lib/api'
import { BacktestCard, DecisionCards, LearnedCard, TtfByArea } from '../model'
import StoryMap from './StoryMap'

export default function LearnPanel({ room, forecast, source, ourPin, onApproved, error }: {
  room: string
  forecast?: ForecastResponse
  source?: Source
  ourPin?: PublicPin
  onApproved: (r: DecideResponse) => void
  error?: string
}) {
  if (!forecast) {
    return (
      <div className="s-learn wait-box" role="status">
        {error ? <p className="s-note error">The forecast did not load ({error}). Do it for me tries again.</p> : <p className="wait">Reading tonight’s forecast</p>}
      </div>
    )
  }
  return (
    <div className="s-learn">
      <header className="s-learn-head">
        <h3>{forecast.tonight.label}</h3>
        <span className="honest-tag">{forecast.label}{source === 'fixture' ? ' (sample data)' : ''}</span>
      </header>
      <div className="s-learn-grid">
        <div className="s-mapbox risk">
          <StoryMap pins={ourPin ? [ourPin] : []} risk={forecast.slots} wide label="Tonight's risk in central Indore, from the simulated history and this room's reports" />
        </div>
        <div className="s-cards">
          {/* `slots` gives each card its chance meter (the MODEL lane's prop; spread so this builds before it lands). */}
          <DecisionCards room={room} decisions={forecast.decisions} onApproved={onApproved} {...({ slots: forecast.slots } as object)} />
        </div>
      </div>
      <div className="s-learn-row">
        <div className="s-learned"><LearnedCard learned={forecast.learned} />{!forecast.learned && <p className="s-muted">Report the bins in chapter 3, and this shows how your issue changed tonight’s risk.</p>}</div>
        <div><TtfByArea rows={forecast.ttf} /></div>
        <div><BacktestCard backtest={forecast.backtest} /></div>
      </div>
    </div>
  )
}
