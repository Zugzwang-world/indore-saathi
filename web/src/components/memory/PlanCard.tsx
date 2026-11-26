// The plan for the next event (B2 item 2), shown unasked at the top of the officials' queue and after the replay on
// /memory. Each item leads with its number, counted in code, then the count and the rule it rests on; the AI's wording
// comes last, tagged with where it came from. Accept sets accepted_at, and every item then reads "accepted".
import { useState } from 'react'
import type { CityEvent, Plan, PlanItem } from '../../../shared/types'
import { acceptPlan } from '../../lib/memory'
import type { Source } from '../../lib/api'
import { istDate, istWhen } from '../../lib/officials'
import { fmtMs, KIND_COLOR } from '../../lib/look'
import { placeById } from '../../lib/content'
import { Icon } from '../bits'
import './memory.css'

interface Props {
  plan: Plan
  next: CityEvent
  past?: CityEvent
  /** How many reports the past event had, for the "counted from" line. */
  pastReports?: number
  source: Source
  readOnly?: boolean
  /** The queue's short form: items and Accept, with the bases and the wording behind a toggle. */
  compact?: boolean
  /** Starts as a one-tap strip (the phone's queue, so the pins stay above the fold). */
  folded?: boolean
  onAccepted?: (plan: Plan) => void
}

const longDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })
export const cleanName = (s: string) => s.replace(/\s*\((simulated|simulated data)\)\s*$/i, '')

/** The item's line without its leading number, which the card already shows large. */
function lineOf(it: PlanItem): string {
  const text = it.text ?? `${it.number} ${it.what} from ${it.from}`
  const lead = `${it.number} `
  const rest = text.startsWith(lead) ? text.slice(lead.length) : text
  return rest.charAt(0).toUpperCase() + rest.slice(1)
}

/** "23 garbage reports at BCC Food Court from 22:00 to 00:00" and the rule, from basis (and rule when the API sends it). */
function basisOf(it: PlanItem): { evidence: string; rule?: string } {
  const i = it.basis.indexOf('Rule:')
  if (i < 0) return { evidence: it.basis, rule: it.rule }
  return { evidence: it.basis.slice(0, i).trim().replace(/[.;]\s*$/, ''), rule: it.rule ?? it.basis.slice(i + 5).trim().replace(/\.$/, '') }
}

export function PlanCard({ plan, next, past, pastReports, source, readOnly, compact = false, folded = false, onAccepted }: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()
  const [open, setOpen] = useState(!compact)
  const [hindi, setHindi] = useState(false)
  const [unfolded, setUnfolded] = useState(!folded)
  const accepted = plan.accepted_at
  const step = plan.trace?.find((s) => s.step === 'plan')
  const venue = placeById(next.place_id)?.name_en

  const accept = async () => {
    setBusy(true)
    setError(undefined)
    try {
      const p = await acceptPlan(plan.room, plan.id, source)
      onAccepted?.(p)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The plan was not accepted. Try again.')
    } finally {
      setBusy(false)
    }
  }

  if (!unfolded) {
    return (
      <section className={`plan folded${accepted ? ' is-accepted' : ''}`} aria-label="Plan for the next event">
        <button type="button" className="plan-fold" aria-expanded="false" onClick={() => setUnfolded(true)}>
          <span className="plan-fold-top">
            <span className="plan-unasked">{accepted ? 'Plan accepted' : 'Ready before anyone asked'}</span>
            <span className="plan-fold-open">Open the plan</span>
          </span>
          <span className="plan-fold-title">Plan for {cleanName(next.name)}</span>
          <span className="plan-fold-nums">
            {plan.items.map((it, i) => (
              <span key={i} style={{ ['--k' as string]: it.kind ? KIND_COLOR[it.kind] : 'var(--ink)' }}><b>{it.number}</b> {it.unit}</span>
            ))}
          </span>
        </button>
      </section>
    )
  }

  return (
    <section className={`plan${compact ? ' compact' : ''}${accepted ? ' is-accepted' : ''}`} aria-label="Plan for the next event">
      <header className="plan-head">
        <p className="plan-kicker">
          <span className="plan-unasked">Ready before anyone asked</span>
          {past && <span>From {pastReports ? `${pastReports} reports at ` : ''}{cleanName(past.name)}, {istDate(past.starts_at)}</span>}
        </p>
        <h2 className="plan-title">Plan for {cleanName(next.name)}</h2>
        <p className="plan-when">{longDate(next.starts_at)}{venue ? `, ${venue}` : ''}</p>
      </header>

      <ol className="plan-items">
        {plan.items.map((it, i) => {
          const b = basisOf(it)
          return (
            <li key={i} className="plan-item" style={{ ['--k' as string]: it.kind ? KIND_COLOR[it.kind] : 'var(--ink)' }}>
              <span className="plan-num" aria-hidden="true">{it.number}</span>
              <div className="plan-body">
                <p className="plan-line"><span className="sr-only">{it.number} </span>{lineOf(it)}</p>
                {accepted && <span className="plan-ok"><Icon name="check" size={14} />accepted</span>}
                {(open || !compact) && (
                  <p className="plan-basis">
                    <span className="plan-evidence">{b.evidence}</span>
                    {b.rule && <span className="plan-rule">Rule: {b.rule}</span>}
                  </p>
                )}
              </div>
            </li>
          )
        })}
      </ol>

      {open && plan.wording && (
        <div className="plan-wording">
          <p lang={hindi && plan.wording_hi ? 'hi' : 'en'}>{hindi && plan.wording_hi ? plan.wording_hi : plan.wording}</p>
          <p className="plan-source">
            <span className={`plan-tag ${plan.wording_source === 'template' ? 'tpl' : 'ai'}`}>
              {plan.wording_source === 'template' ? 'Plain template: the AI wording failed the number check' : 'Worded by AI, numbers counted in code'}
            </span>
            {step?.model && <span className="plan-model"><code>{step.model}</code>{step.effort ? `, effort ${step.effort}` : ''}, {fmtMs(step.ms)}</span>}
            {plan.wording_hi && (
              <button type="button" className="plan-lang" onClick={() => setHindi((v) => !v)}>{hindi ? 'Read in English' : 'हिन्दी में पढ़ें'}</button>
            )}
          </p>
        </div>
      )}

      <div className="plan-foot">
        {accepted ? (
          <p className="plan-accepted" role="status"><Icon name="check" size={18} />Accepted at {istWhen(accepted)}</p>
        ) : readOnly ? (
          <p className="plan-ro">Read-only in the city room.</p>
        ) : (
          <button type="button" className="btn plan-accept" onClick={accept} disabled={busy}>{busy ? 'Accepting…' : 'Accept the plan'}</button>
        )}
        {compact && (
          <button type="button" className="plan-more" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            {open ? 'Hide the reasons' : 'Why these numbers'}
          </button>
        )}
      </div>
      {error && <p className="plan-error" role="alert">{error}</p>}
    </section>
  )
}
