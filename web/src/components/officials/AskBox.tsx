// Ask the dashboard (POST /api/official/ask): three suggested questions, the answer, and the tool calls it made, so an
// official sees which numbers came from code. Claude Sonnet 5.5 at effort high on the server; every number in the
// answer is checked against the tool results there.
import { useState, type FormEvent } from 'react'
import type { AskResponse } from '../../../shared/types'
import type { Source } from '../../lib/api'
import { askOfficial } from '../../lib/officials'
import { fmtMs } from '../../lib/look'
import { Icon } from '../bits'

export const SUGGESTED = [
  'What is urgent near the venue?',
  'How many garbage reports came from the food court after 10 pm at the last event?',
  'पार्किंग रोड पर अभी कितनी शिकायतें खुली हैं?',
]

const hasDevanagari = (s: string) => /[ऀ-ॿ]/.test(s)

function inputText(input: Record<string, unknown>): string {
  const parts = Object.entries(input).filter(([, v]) => v !== undefined && v !== null && v !== '')
  return parts.length ? parts.map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : String(v)}`).join(', ') : 'no filters'
}

export function AskBox({ room, mode, compact = false, onPin }: { room: string; mode?: Source; compact?: boolean; onPin?: (id: string) => void }) {
  const [text, setText] = useState('')
  const [asked, setAsked] = useState<string>()
  const [busy, setBusy] = useState(false)
  const [answer, setAnswer] = useState<AskResponse>()
  const [error, setError] = useState<string>()

  const ask = async (question: string) => {
    const qn = question.trim()
    if (!qn || busy) return
    setAsked(qn)
    setBusy(true)
    setError(undefined)
    setAnswer(undefined)
    try {
      const r = await askOfficial(room, qn, mode)
      setAnswer(r.data)
    } catch (e) {
      setError(`The question did not go through: ${e instanceof Error ? e.message : 'no answer'}. Ask it again.`)
    } finally {
      setBusy(false)
    }
  }
  const submit = (e: FormEvent) => { e.preventDefault(); void ask(text) }
  const step = answer?.trace.find((s) => s.step === 'ask') ?? answer?.trace[0]

  return (
    <section className="ask" aria-label="Ask about this room">
      <form className="ask-form" onSubmit={submit}>
        <label className="sr-only" htmlFor={`ask-${room}`}>Ask about this room’s reports</label>
        <input id={`ask-${room}`} className="ask-input" value={text} onChange={(e) => setText(e.target.value)}
          placeholder="Ask about this room’s reports" lang={hasDevanagari(text) ? 'hi' : undefined} autoComplete="off" maxLength={500} />
        <button type="submit" className="btn ask-go" disabled={busy || !text.trim()}>Ask</button>
      </form>
      <div className="ask-chips" role="group" aria-label="Suggested questions">
        {(compact ? SUGGESTED.slice(0, 1) : SUGGESTED).map((s) => (
          <button key={s} type="button" className="ask-chip" lang={hasDevanagari(s) ? 'hi' : undefined} disabled={busy}
            onClick={() => { setText(s); void ask(s) }}>{s}</button>
        ))}
      </div>

      {(busy || answer || error) && (
        <div className="ask-answer" aria-live="polite">
          {asked && <p className="ask-q" lang={hasDevanagari(asked) ? 'hi' : undefined}>{asked}</p>}
          {busy && <p className="ask-busy"><span className="ask-dots" aria-hidden="true"><i /><i /><i /></span>Reading the room’s reports through its tools</p>}
          {error && <p className="ask-error" role="alert">{error}</p>}
          {answer && (
            <>
              <p className="ask-a" lang={hasDevanagari(answer.answer) ? 'hi' : undefined}>{answer.answer}</p>
              {answer.tool_calls.length > 0 && (
                <ol className="ask-tools" aria-label="Tool calls, run in code over this room">
                  {answer.tool_calls.map((c, i) => {
                    const id = typeof c.input.id === 'string' ? c.input.id : undefined
                    return (
                      <li key={i} className="ask-tool">
                        <p className="ask-tool-call"><code className="ask-tool-name">{c.name}</code><span className="ask-tool-in">{inputText(c.input)}</span></p>
                        <p className="ask-tool-out">
                          <span className="ask-tool-gave">gave</span>{c.result_summary}
                          {id && onPin && <button type="button" className="ask-tool-pin" onClick={() => onPin(id)}>Show the pin</button>}
                        </p>
                      </li>
                    )
                  })}
                </ol>
              )}
              <p className="ask-meta">
                {step?.model && <span><code>{step.model}</code>{step.effort ? `, effort ${step.effort}` : ''}, {fmtMs(step.ms)}</span>}
                <span>Tools run in code; every number in the answer is checked against their results.</span>
              </p>
              <button type="button" className="ask-clear" onClick={() => { setAnswer(undefined); setAsked(undefined); setText('') }}>
                <Icon name="x" size={14} />Clear the answer
              </button>
            </>
          )}
        </div>
      )}
    </section>
  )
}
