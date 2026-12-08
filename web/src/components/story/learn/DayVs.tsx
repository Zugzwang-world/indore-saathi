// Plate: day 1 against day 90 (MODEL-SPEC.md, section 6). The chief's two stored answers to the same question, written
// once from the day-1 and the day-90 models' outputs, every number in them checked against the numbers they were given.
import type { WrittenDecision } from '../../../../shared/types'
import { DECISIONS, EVAL, fix1, pointAt } from '../../model/files'
import { Plate } from './Plate'

// B12: no model's name outside chapter 6's last frames, so the writer is said plainly.
const writer = (d: WrittenDecision) => (d.model === 'template' ? 'a template from the model’s numbers' : 'AI, once, from the model’s numbers')

function Answer({ d, tone, bare = false }: { d: WrittenDecision; tone: 'dim' | 'bright'; bare?: boolean }) {
  const p = pointAt(EVAL.curve, d.checkpoint)
  const r = EVAL.replay.find((x) => x.checkpoint === d.checkpoint)
  return (
    <article className={`ln-ans ${tone}`}>
      <header>
        <p className="ln-ans-day"><b>Day {d.checkpoint}</b><span>{d.checkpoint === 1 ? '1 day of reports' : `${d.checkpoint} days of reports`}</span></p>
        {p && (
          <dl className="ln-ans-k">
            <div><dt>busiest spots called right, of {p.model.top_k}</dt><dd>{p.model.hits}</dd></div>
            {r && <div><dt>chief’s fixes</dt><dd>{fix1(r.chief.avg_ttf_h)} h</dd></div>}
          </dl>
        )}
      </header>
      <p className="ln-ans-text">{d.text_en}</p>
      {!bare && <footer>Written by {writer(d)}; {d.check.ok ? `${d.check.numbers_found.length} ${d.check.numbers_found.length === 1 ? 'number' : 'numbers'}, each checked against the model` : 'number check failed'}</footer>}
    </article>
  )
}

export function DayVsPlate({ bare = false }: { bare?: boolean } = {}) {
  const c = DECISIONS.chief
  if (!c?.day1 || !c?.day90) return null
  return (
    <Plate id="dayvs" beat="c6-question" title="Same question, day 1 and day 90" bare={bare}>
      <p className="ln-q">“{c.question}”</p>
      <div className="ln-answers">
        <Answer d={c.day1} tone="dim" bare={bare} />
        <span className="ln-vs" aria-hidden="true" />
        <Answer d={c.day90} tone="bright" bare={bare} />
      </div>
    </Plate>
  )
}
