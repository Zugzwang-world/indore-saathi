// B8 MODEL, B9 LEARN: the model view on /memory (?view=model): tonight's risk layer on the map, the decision cards with
// Approve, what this room's reports changed (the features and the trees' before and after), time to fix by area from the
// time-to-fix models, and the learning curve's day-90 check. All from the B9 model (web/server/model/). Polls the forecast every 6 s while
// the tab is visible (it is code over the simulated history plus the room's reports: no AI spend).
import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react'
import type { DayType, ForecastResponse, HourBand } from '../../../shared/types'
import { getForecast, type Source } from '../../lib/api'
import { kindVar } from '../../lib/look'
import { isReadOnlyRoom } from '../../lib/officials'
import { pollVisible } from '../../lib/poll'
import { SourceNote } from '../bits'
import { RoomMap } from '../officials/RoomMap'
import { BacktestCard, DecisionCards, LearnedCard, MODEL_LABEL, riskKindWord, TtfByArea } from './index'
import './model.css'

const NIGHT: Record<DayType, string> = { weekday: 'a weekday night', weekend: 'a weekend night', festival: 'a festival night', event_night: 'an event night' }
const dateWords = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' })
const bandWords = (b: HourBand) => `${b.slice(0, 2)}:00 to ${b.slice(3, 5)}:00`
const VIEW = { center: [75.863, 22.727] as [number, number], zoom: 12.5, pitch: 30 }

export function ModelView({ room }: { room: string }) {
  const [f, setF] = useState<ForecastResponse>()
  const [source, setSource] = useState<Source>()
  const [error, setError] = useState<string>()

  const load = useCallback(async () => {
    try {
      const r = await getForecast(room)
      setF(r.data)
      setSource(r.source)
      setError(undefined)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The forecast did not load.')
    }
  }, [room])
  useEffect(() => pollVisible(load, 6000), [load])

  const top = useMemo(() => (f?.slots ?? []).slice(0, 8), [f])
  const kinds = useMemo(() => [...new Map(top.map((s) => [riskKindWord(s.kind, s.signals), s])).values()], [top])

  if (!f) {
    return (
      <div className="mdv">
        <div className="mdv-col"><p className="md-note">{error ?? 'Reading tonight’s forecast…'}</p></div>
      </div>
    )
  }
  return (
    <div className="mdv">
      <div className="mdv-map">
        <div className="mdv-mapbox">
          <RoomMap marks={[]} risk={f.slots} view={VIEW} label="Tonight's risk in central Indore, from simulated history" />
        </div>
        <div className="mdv-legend" aria-label="Glow colours">
          {kinds.map((s) => (
            <span key={s.key} style={{ '--k': s.kind === 'road' && s.signals?.includes('congestion') ? kindVar('crowd') : kindVar(s.kind) } as CSSProperties}>
              <i />{riskKindWord(s.kind, s.signals)}
            </span>
          ))}
          <span>Brighter: more likely tonight. No complaints shown.</span>
        </div>
        <h3 className="mdv-list-head">Top risks tonight, ranked</h3>
        <ul className="mdv-list" aria-label="Top risks tonight, ranked">
          {top.map((s) => (
            <li key={s.key} style={{ '--k': s.kind === 'road' && s.signals?.includes('congestion') ? kindVar('crowd') : kindVar(s.kind) } as CSSProperties}>
              <i />
              <span>{s.place_name} · {riskKindWord(s.kind, s.signals)} · {bandWords(s.hour_band)}{s.live_reports > 0 && <span className="live"> · your reports counted</span>}</span>
              <b>{Math.round(s.p_any * 100)}%</b>
            </li>
          ))}
        </ul>
      </div>
      <div className="mdv-col">
        <div className="mdv-head">
          <h2>Tonight in central Indore</h2>
          <p>{dateWords(f.tonight.date)}, {NIGHT[f.tonight.day_type]}. {MODEL_LABEL}.</p>
          {f.model && <p className="mdv-model">Model {f.model.version}: gradient-boosted trees per agent, trained on {f.model.trained_on.days} simulated days ({f.model.trained_on.from} to {f.model.trained_on.to}). <a className="link" href="/?chapter=6">How it learns</a></p>}
          <SourceNote source={source} />
        </div>
        <DecisionCards room={room} decisions={f.decisions} slots={f.slots} readOnly={isReadOnlyRoom(room)} onApproved={() => void load()} />
        <LearnedCard learned={f.learned} ttf={f.ttf} update={f.update} />
        <TtfByArea rows={f.ttf} />
        <BacktestCard backtest={f.backtest} />
      </div>
    </div>
  )
}
