// B8 stubs with fixed props (the MODEL lane builds them; the SITE lane's chapter 6 and /memory use them). Each takes
// the parts of ForecastResponse it shows; numbers come only from the response (the model's counts), never typed.
import type { BacktestSummary, DecideResponse, Decision, LearnedDelta, TtfRow } from '../../../shared/types'

/** The three decision cards, each with its "because" line and Approve (POST /api/model/decide via lib/api decide()). */
export function DecisionCards(props: { room: string; decisions: Decision[]; readOnly?: boolean; onApproved?: (r: DecideResponse) => void }) {
  return (
    <ul className="model-stub">
      {props.decisions.map((d) => <li key={d.id}><b>{d.what_en}</b> <span>{d.because_en}</span></li>)}
    </ul>
  )
}

/** "Updated from your issue": before → after of the slot's risk and the area's time to fix. */
export function LearnedCard(props: { learned?: LearnedDelta }) {
  if (!props.learned) return null
  const l = props.learned
  return <p className="model-stub">{l.place_name}: {Math.round(l.before.p_any * 100)}% → {Math.round(l.after.p_any * 100)}%</p>
}

/** Time to fix by area, the slowest flagged. */
export function TtfByArea(props: { rows: TtfRow[] }) {
  return <ul className="model-stub">{props.rows.map((r) => <li key={r.area + r.kind}>{r.area}: {r.median_h} h</li>)}</ul>
}

/** The backtest: "N of M" against the baseline, and the small chart of forecasts getting sharper with more history. */
export function BacktestCard(props: { backtest: BacktestSummary }) {
  const b = props.backtest
  return <p className="model-stub">{b.hits_model} of {b.of} (baseline {b.hits_baseline}). {b.label}</p>
}
