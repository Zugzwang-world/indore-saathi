// Frame 7 (B12 LEARN): the same question on day 1 and day 90. The question, then the first sentence of each stored
// answer (decisions.json), set large, with each day's two numbers (busiest spots called right, from eval.json's curve;
// the chief's hours to fix, from its replay). The full answers are one tap away. No model name here (frames 8 and 9).
import type { WrittenDecision } from '../../../../shared/types'
import { DECISIONS, EVAL, fix1, pointAt } from '../../model/files'
import { CountUp, Frame, useFrame } from './Frame'

const firstSentence = (t: string) => (t.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? t).trim()

export function QuestionFrame() {
  const c = DECISIONS.chief
  if (!c?.day1 || !c?.day90) return null
  return (
    <Frame id="question" title="The same question, day 1 and 90" sim steps={2}>
      <QuestionBody />
    </Frame>
  )
}

function Answer({ d, at, tone }: { d: WrittenDecision; at: number; tone: 'dim' | 'bright' }) {
  const p = pointAt(EVAL.curve, d.checkpoint)
  const r = EVAL.replay.find((x) => x.checkpoint === d.checkpoint)
  return (
    <article className={`lf7-a ${tone}`}>
      <p className="lf7-day">Day {d.checkpoint}</p>
      <p className="lf7-text">{firstSentence(d.text_en)}</p>
      <dl className="lf7-k">
        {p && <div><dt>busiest spots called right, of {p.model.of}</dt><dd><CountUp to={p.model.hits} ms={1200} at={at} delay={300} /></dd></div>}
        {r && <div><dt>hours to fix, with the chief</dt><dd><CountUp to={r.chief.avg_ttf_h} from={r.fcfs.avg_ttf_h} ms={1200} at={at} delay={300} fmt={(n) => fix1(n)} /></dd></div>}
      </dl>
      <details className="lf7-full"><summary>The full answer</summary><p>{d.text_en}</p></details>
    </article>
  )
}

function QuestionBody() {
  const c = DECISIONS.chief
  const { step } = useFrame()
  return (
    <div className="lf7">
      <p className="lf7-q">“{c.question}”</p>
      <div className="lf7-two">
        <Answer d={c.day1} at={0} tone="dim" />
        {step >= 1 ? <Answer d={c.day90} at={1} tone="bright" /> : <div className="lf7-wait" aria-hidden="true" />}
      </div>
    </div>
  )
}
