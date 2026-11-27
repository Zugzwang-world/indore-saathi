// The tour's City Ops pieces (B7). Chapter 4: the steps as a checklist on the card, and as one line over the phone
// on a phone. Chapter 5: the chief's plan and lessons, built from the City Ops group's messages with part 'plan' and
// 'lessons' and the plan's tasks (the official's edit shown next to the counted number).
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { OpsMessage, OpsStateResponse, Task } from '../../../shared/types'
import { AGENT_BY_ID, CHIEF, getOpsState, openOps, TASK_WORD } from '../../lib/ops'
import { Icon } from '../bits'
import { AgentGlyph } from '../crew/CrewChat'

export interface Step4 {
  id: string
  title: string
  done: boolean
  /** Shown under the current step only. */
  detail?: ReactNode
  action?: ReactNode
}

/** The index of the step to do now; steps.length when all are done. */
export const currentStep = (steps: Step4[]) => {
  const i = steps.findIndex((s) => !s.done)
  return i < 0 ? steps.length : i
}

export function OpsSteps({ steps, finale }: { steps: Step4[]; finale?: ReactNode }) {
  const cur = currentStep(steps)
  // All done: the outcome first (on a phone the card is short), then the ticked steps.
  return (
    <>
      {cur === steps.length && finale}
      <ol className="ops-steps" aria-label="What to do">
        {steps.map((s, i) => (
          <li key={s.id} className={s.done ? 'done' : i === cur ? 'current' : 'todo'} aria-current={i === cur ? 'step' : undefined}>
            <span className="os-mark" aria-hidden="true">{s.done ? <Icon name="check" size={14} /> : i + 1}</span>
            <div className="os-body">
              <p className="os-title">{s.title}</p>
              {i === cur && s.detail && <div className="os-detail">{s.detail}</div>}
              {i === cur && s.action && <div className="os-act">{s.action}</div>}
            </div>
          </li>
        ))}
      </ol>
    </>
  )
}

/** On a phone, over the full-screen chat: the step to do now, with its action. */
export function OpsStrip({ steps, finale }: { steps: Step4[]; finale?: ReactNode }) {
  const cur = currentStep(steps)
  const s = steps[cur]
  return (
    <div className="ops-strip" role="status" aria-live="polite">
      {s ? (
        <>
          <p><b>{cur + 1} of {steps.length}</b>{s.title}</p>
          {s.action && <div className="os-act">{s.action}</div>}
        </>
      ) : finale}
    </div>
  )
}

// ---- Chapter 5: the chief's plan and lessons ----

const lines = (ms: OpsMessage[]) => ms.flatMap((m) => m.text.split('\n')).map((l) => l.trim()).filter(Boolean)
const bullet = (l: string) => l.replace(/^([•\-–*]|\d+[.)])\s*/, '')

/** The group's plan and lessons. City Ops is opened once here when the judge skipped chapter 4 (the chief posts its
 *  brief, plan and lessons unasked, counted in code). */
export function ChiefMemo({ room }: { room: string }) {
  const [s, setS] = useState<OpsStateResponse | null>(null)
  const [error, setError] = useState<string>()

  useEffect(() => {
    let live = true
    void (async () => {
      try {
        let { data } = await getOpsState(room)
        if (!data.opened || !data.group.some((m) => m.part === 'plan')) {
          let failed: string | undefined
          await openOps(room, 'en', false, (e) => { if (e.type === 'error') failed = e.message })
          data = (await getOpsState(room)).data
          if (failed && !data.group.some((m) => m.part === 'plan' || m.part === 'lessons')) throw new Error(failed)
        }
        if (live) setS(data)
      } catch (e) {
        if (live) setError(e instanceof Error ? e.message : String(e))
      }
    })()
    return () => { live = false }
  }, [room])

  const memo = useMemo(() => {
    if (!s) return null
    const planMsgs = s.group.filter((m) => m.part === 'plan')
    const lessonMsgs = s.group.filter((m) => m.part === 'lessons')
    const propId = planMsgs.find((m) => m.proposal_id)?.proposal_id
    const prop = s.proposals.find((p) => p.id === propId) ?? s.proposals.find((p) => p.source === 'plan')
    const tasks: Task[] = prop ? prop.task_ids.map((id) => s.tasks.find((t) => t.id === id)).filter((t): t is Task => Boolean(t)).sort((a, b) => a.order - b.order) : []
    const planHead = lines(planMsgs)[0] ?? prop?.title_en
    const ls = lines(lessonMsgs)
    const head = ls[0]?.endsWith(':') ? ls[0] : undefined
    return { planHead, tasks, lessonsHead: head ?? 'Two lessons from stored reports:', lessons: (head ? ls.slice(1) : ls).map(bullet) }
  }, [s])

  // A failure, or a room where City Ops has posted no plan or lessons: one plain line, never an empty card.
  const empty = memo && !memo.tasks.length && !memo.lessons.length
  if (error || empty) {
    return (
      <p className="chief-memo cm-fail tc-note error" role="alert">
        {error ? `City Ops did not answer (${error}), so the chief’s plan and lessons cannot be shown. Next carries on.`
          : 'City Ops has not posted a plan or lessons in this sandbox yet. Next carries on.'}
      </p>
    )
  }

  return (
    <section className="chief-memo" aria-labelledby="cm-h">
      <header className="cm-head" style={{ ['--agent' as string]: CHIEF.color }}>
        <span className="cm-avatar" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="20" height="20" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round"><path d={CHIEF.icon} /></svg>
        </span>
        <div>
          <p className="cm-kicker">From City Ops, posted unasked</p>
          <h2 id="cm-h">The chief’s plan and lessons</h2>
        </div>
      </header>
      {!memo && <p className="wait">Reading City Ops</p>}
      {memo && (
        <>
          {memo.planHead && <p className="cm-sub">{memo.planHead}</p>}
          <ul className="cm-plan">
            {memo.tasks.map((t) => {
              const a = AGENT_BY_ID.get(t.agent)
              return (
                <li key={t.id} style={{ ['--agent' as string]: a?.color ?? 'var(--accent)' }}>
                  <span className="cm-n">{t.crew_size}</span>
                  <div className="cm-body">
                    <p className="cm-what">{t.what_en}{t.from_time ? `, from ${t.from_time}` : ''}</p>
                    <p className="cm-meta">
                      <span className="cm-agent"><AgentGlyph agent={t.agent} size={13} />{a?.name_en ?? t.agent}</span>
                      {t.edited_by_official && t.counted_size !== undefined && <span className="cm-edit">edited by the official · counted {t.counted_size}</span>}
                      <span className="cm-status">{TASK_WORD[t.status]}</span>
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
          {memo.lessons.length > 0 && (
            <>
              <p className="cm-sub">{memo.lessonsHead}</p>
              <ul className="cm-lessons">{memo.lessons.map((l) => <li key={l}>{l}</li>)}</ul>
            </>
          )}
          <p className="cm-honest">Every number is counted in code from this room’s stored reports. Learning from outcomes is on the roadmap.</p>
        </>
      )}
    </section>
  )
}
