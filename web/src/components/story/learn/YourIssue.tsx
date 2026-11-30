// Plate: "Updated from your issue", live from GET /api/model/forecast (ForecastResponse.update). Your report and your
// fix change real features (the counts, the backlog, the verified share, the recent time to fix) and the same trees run
// again: before is the model on tonight's state alone, after is the state plus this room. The card the chief proposes
// for your place sits under it, with Approve.
import type { CSSProperties } from 'react'
import type { DecideResponse, ForecastResponse, LiveUpdate } from '../../../../shared/types'
import type { Source } from '../../../lib/api'
import { AGENT_BY_ID } from '../../../lib/ops'
import { DecisionCards } from '../../model'
import { G } from '../glyphs'
import { useTween } from './reveal'
import { Hood } from './Plate'
import { AGENT_SHORT, FEATURE, featWord, hoursOf } from './words'

const pctOf = (p: number) => Math.round(p * 100)

function Big({ before, after }: { before: number; after: number }) {
  const v = useTween(after)
  return (
    <div className="ln-big" role="img" aria-label={`Chance of at least one report: ${pctOf(before)}% before, ${pctOf(after)}% after`}>
      <span className="ln-big-b">{pctOf(before)}%</span>
      <svg className="ln-big-arrow" viewBox="0 0 48 16" aria-hidden="true"><path d="M2 8h40M36 2l7 6-7 6" /></svg>
      <span className="ln-big-a">{Math.round(v * 100)}%</span>
      <span className="ln-big-l">chance of a report</span>
    </div>
  )
}

function Pair({ label, before, after, fmt, good }: { label: string; before: number | null; after: number | null; fmt: (v: number) => string; good?: 'up' | 'down' }) {
  if (before === null || after === null) return null
  const moved = before !== after
  const dir = after > before ? 'up' : 'down'
  return (
    <div className={`ln-pair${moved ? ' moved' : ''}`}>
      <dt>{label}</dt>
      <dd><span>{fmt(before)}</span><i aria-hidden="true">→</i><b className={moved && good ? (dir === good ? 'good' : 'warn') : ''} key={after}>{fmt(after)}</b></dd>
    </div>
  )
}

function Features({ u }: { u: LiveUpdate }) {
  if (!u.features.length) return null
  return (
    <ul className="ln-feat-d" aria-label="The features your issue changed">
      {u.features.map((f) => {
        const d = Math.round((f.after - f.before) * 100) / 100
        return (
          <li key={f.name} title={`${f.name}: ${FEATURE[f.name] ?? featWord(f.name)}`}>
            <span className="ln-fd-p">{featWord(f.name)}</span>
            <code className="ln-fd-w">{f.name}</code>
            <span className={`ln-fd-d ${d > 0 ? 'up' : 'down'}`} key={`${f.name}:${f.after}`} aria-hidden="true">{d > 0 ? '+' : '−'}{Math.abs(d)}</span>
            <span className="ln-fd-v">{f.before} <i>→</i> <b key={f.after}>{f.after}</b></span>
          </li>
        )
      })}
    </ul>
  )
}

export function YourIssue({ room, forecast, source, error, reported, fixed, onReport, onApproved }: {
  room: string
  forecast?: ForecastResponse
  source?: Source
  error?: string
  reported: boolean
  fixed: boolean
  onReport: () => void
  onApproved: (r: DecideResponse) => void
}) {
  const u = forecast?.update
  const a = u ? AGENT_BY_ID.get(u.agent) : undefined
  const card = forecast?.decisions.filter((d) => d.includes_your_issue).slice(0, 1) ?? []
  return (
    <section data-beat="c6-yours" className={`ln-you${u ? ' has' : ''}`} aria-labelledby="ln-you-h" style={{ '--c': a?.color ?? 'var(--accent)' } as CSSProperties}>
      <header className="ln-you-head">
        <h3 id="ln-you-h"><span className="ln-live" aria-hidden="true" />Updated from your issue</h3>
        <ol className="ln-steps" aria-label="Your issue">
          <li className={reported ? 'done' : ''}><G name={reported ? 'check' : 'pin'} size={15} />Your report</li>
          <li className={fixed ? 'done' : ''}><G name={fixed ? 'check' : 'fixed'} size={15} />Your fix</li>
        </ol>
      </header>
      {!forecast ? (
        <p className="ln-wait" role="status">{error ? `The forecast did not load (${error}). Do it for me tries again.` : 'Running the model on this room…'}</p>
      ) : !u ? (
        <div className="ln-you-empty">
          <p>Report the bins in chapter 3, and the model reruns on your report.</p>
          <button type="button" className="btn ghost" onClick={onReport}><G name="mic" size={17} />Report in chapter 3</button>
        </div>
      ) : (
        <>
          <p className="ln-you-where"><i aria-hidden="true" />{u.place_name}, {AGENT_SHORT[u.agent]}, {hoursOf(u.slot)}</p>
          <Big before={u.p_any.before} after={u.p_any.after} />
          <dl className="ln-pairs two">
            <Pair label="reports expected" before={u.demand.before} after={u.demand.after} fmt={(v) => v.toFixed(2)} />
            <Pair label="the chief’s rank" before={u.rank.before} after={u.rank.after} fmt={(v) => `#${v}`} />
          </dl>
          <Hood label="Under the hood: what your report changed">
            <Features u={u} />
            <dl className="ln-pairs one">
              <Pair label="hours to fix a new one here (the model’s estimate for the next report)" before={u.ttf_h.before} after={u.ttf_h.after} fmt={(v) => v.toFixed(1)} />
            </dl>
          </Hood>
          {card.length > 0 && <div className="ln-you-card"><DecisionCards room={room} decisions={card} slots={forecast.slots} onApproved={onApproved} heading={false} /></div>}
        </>
      )}
      <p className="ln-you-foot" title={forecast?.model ? `Model ${forecast.model.version}` : undefined}>
        {forecast?.model ? `The model was trained on ${forecast.model.trained_on.days} simulated days. ` : ''}
        {source === 'fixture' ? 'Sample data: the API is not running here.' : 'Live: your report and your fix update the model’s inputs, and its forecast reruns.'}
      </p>
    </section>
  )
}
