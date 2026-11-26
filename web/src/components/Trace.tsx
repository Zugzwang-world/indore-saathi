// One turn's trace as a timeline: each step's bar starts where the previous one ended, AI steps in saffron and code
// steps in ink, with the two moments that matter marked across it: the pin on the map and the first spoken word.
import type { TraceStep } from '../../shared/types'
import { fmtMs, STEP_NAME } from '../lib/look'
import type { StoredTurn } from '../lib/store'

function detailText(d: TraceStep['detail']): string[] {
  if (!d) return []
  return Object.entries(d)
    .filter(([, v]) => v !== null && v !== '')
    .map(([k, v]) => `${k.replace(/_/g, ' ')}: ${typeof v === 'boolean' ? (v ? 'yes' : 'no') : v}`)
}

export function TraceTimeline({ turn, compact = false }: { turn: StoredTurn; compact?: boolean }) {
  const steps = turn.trace
  const sum = steps.reduce((n, s) => n + s.ms, 0)
  const total = Math.max(turn.timings.total_ms ?? 0, sum, 1)
  let offset = 0
  const pinAt = turn.timings.to_pin_ms
  const audioAt = turn.timings.to_first_audio_ms

  return (
    <div className={compact ? 'trace compact' : 'trace'}>
      <p className="trace-moments">
        {pinAt !== undefined && <>The pin was on the map <strong>{fmtMs(pinAt)}</strong> after Saathi got the {turn.via === 'voice' ? 'voice note' : 'message'}</>}
        {pinAt !== undefined && audioAt !== undefined && <>; </>}
        {audioAt !== undefined && <>{pinAt === undefined ? 'The' : 'the'} first spoken word played at <strong>{fmtMs(audioAt)}</strong></>}
        {pinAt === undefined && audioAt === undefined && <>The whole turn took <strong>{fmtMs(total)}</strong></>}
        .
      </p>
      <ol className="trace-steps">
        {steps.map((s, i) => {
          const left = (offset / total) * 100
          const width = Math.max((s.ms / total) * 100, 0.8)
          offset += s.ms
          const ai = Boolean(s.model)
          return (
            <li key={`${s.step}-${i}`} className={ai ? 'step ai' : 'step code'}>
              <div className="step-head">
                <span className="step-name">
                  <code>{s.step}</code>
                  {!compact && <span className="step-says">{STEP_NAME[s.step] ?? ''}</span>}
                </span>
                <span className="step-ms">
                  {s.ok ? '' : <span className="step-fail">failed </span>}
                  {fmtMs(s.ms)}
                </span>
              </div>
              <div className="step-model">
                {ai ? <><code>{s.model}</code>{s.effort && <span className="effort">effort {s.effort}</span>}</> : <span className="is-code">code, no model</span>}
              </div>
              <div className="bar-track" aria-hidden="true">
                <span className="bar" style={{ left: `${left}%`, width: `${width}%` }} />
                {pinAt !== undefined && <span className="mark-line pin" style={{ left: `${Math.min(pinAt / total, 1) * 100}%` }} />}
                {audioAt !== undefined && <span className="mark-line audio" style={{ left: `${Math.min(audioAt / total, 1) * 100}%` }} />}
              </div>
              {!compact && detailText(s.detail).length > 0 && (
                <ul className="step-detail">{detailText(s.detail).map((d) => <li key={d}>{d}</li>)}</ul>
              )}
            </li>
          )
        })}
      </ol>
      <div className="trace-legend" aria-hidden="true">
        <span><i className="lg ai" />AI step</span>
        <span><i className="lg code" />Code step</span>
        {pinAt !== undefined && <span><i className="lg pin" />Pin on the map</span>}
        {audioAt !== undefined && <span><i className="lg audio" />First spoken word</span>}
      </div>
    </div>
  )
}
