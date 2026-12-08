// B12 BUILT: chapter 6's last two frames (docs/briefs/B12-stage-round-1.md, "BUILT: how it is built, and the
// closing"). Frame 8, how it is built (R38): one report's journey as a path (Path.tsx), the AI stops' chips, the rest
// of the stack in one quiet row, and the details under the hood. Frame 9, the closing: R18's statement as the last
// frame, built line by line each time it comes on screen, its three links small. LEARN renders both last.
import { Fragment, useState, type JSX } from 'react'
import { Frame } from '../Frame'
import { reducedMotion } from '../reveal'
import { CLEAN_SOURCE } from '../Closing'
import { WRITER } from '../Stack'
import { EVAL } from '../../../model/files'
import { STEPS } from '../journey/steps'
import { CHIPS, fullName, useModels } from './models'
import { Path } from './Path'
import numbersRaw from '../../../../../content/numbers.json'
import './tech.css'

const NUM = numbersRaw as unknown as Record<string, string | undefined>

/** C7: the two measured times only with their date and "ElevenLabs direct" (the 27 Nov run called ElevenLabs
 *  itself; production now speaks through fal). A later benchmark has another date, and then this line stays out. */
const MEASURED = NUM.BENCH_DATE === '27 Nov 2026' && NUM.BENCH_N && NUM.TIME_TO_PIN_MEDIAN_S && NUM.TIME_TO_FIRST_AUDIO_MEDIAN_S
  ? `Measured on ${NUM.BENCH_N} synthetic-voice notes, 27 Nov 2026, ElevenLabs direct: a median ${NUM.TIME_TO_PIN_MEDIAN_S} s from voice note to pin, ${NUM.TIME_TO_FIRST_AUDIO_MEDIAN_S} s to Saathi’s spoken reply. Production now runs the voice through fal; these times are not re-measured.`
  : null

function Hood() {
  const { models, source } = useModels()
  return (
    <details className="bt-hood">
      <summary>Under the hood</summary>
      <div className="bt-hood-body">
        <p>
          AI reads and words; code places, merges, routes and checks every number the AI words. The model is trained
          offline: LightGBM on {EVAL.history.days} simulated days, exported as trees and run live on every request; {WRITER}.
        </p>
        {MEASURED && <p>{MEASURED}</p>}
        <dl>
          <dt>Speech to text</dt><dd>{fullName(models.stt)} (<code>{models.stt.id}</code>)</dd>
          <dt>Understanding, photo check</dt><dd>{models.understand.name} (<code>{models.understand.id}</code>), effort {STEPS.find((s) => s.id === 'understood')?.effort ?? 'medium'}</dd>
          <dt>Saathi’s reply</dt><dd>{models.reply.name} words it (effort low); {fullName(models.tts_live)} speaks it (<code>{models.tts_live.id}</code>)</dd>
          <dt>The chief</dt><dd>{models.plan.name}, effort {STEPS.find((s) => s.id === 'chief')?.effort ?? 'medium'}; the department agents’ lines are templates</dd>
          {CHIPS.stack.map((s) => <Fragment key={s.name}><dt>{s.name}</dt><dd>{s.role}</dd></Fragment>)}
        </dl>
        <p>{source === 'live' ? 'The model names were read from this site’s health check just now.' : 'The health check did not answer here: the model names are what production runs on 8 Dec 2026.'}</p>
      </div>
    </details>
  )
}

/** Frame 8: how it is built. One step per stop. */
export function BuiltFrame(): JSX.Element {
  const [still] = useState(reducedMotion)
  return (
    <Frame id="built" title="How one report travels" line="Your bins report, from your voice to tonight’s forecast." steps={STEPS.length}>
      <div className={`bt${still ? ' bt-still' : ''}`}>
        <Path />
        <div className="bt-foot">
          <p className="bt-key"><i className="ai" />AI<i className="code" />Plain code</p>
          <ul className="bt-stack" aria-label="The rest of the stack">
            {CHIPS.stack.map((s) => (
              <li key={s.name} title={s.role}><span className="bt-logo" data-logo={s.logo ?? ''} aria-hidden="true">{s.mono}</span>{s.name}</li>
            ))}
          </ul>
          <Hood />
        </div>
      </div>
    </Frame>
  )
}

/** Frame 9: the closing. `room` only picks the live map's link; it defaults to the story's demo room. */
export function ClosingFrame({ room = 'demo' }: { room?: string } = {}): JSX.Element {
  const [still] = useState(reducedMotion)
  return (
    <Frame id="closing" title="Indore Saathi: the closing">
      <section id="ln-close" data-beat="c6-close" className={`bt-fin${still ? ' bt-still' : ''}`} aria-label="The closing">
        <p className="bt-fin-1">Indore showed India what a clean city looks like.</p>
        <p className="bt-fin-2">Now Indore can do it again.</p>
        <h3 className="bt-fin-name">Indore Saathi</h3>
        <p className="bt-fin-tag">A city that listens, acts and learns.</p>
        <div className="bt-fin-small">
          <p>Built for The Rise of New India.</p>
          <p className="bt-fin-src">{CLEAN_SOURCE}</p>
          <p className="bt-fin-links">
            <a className="link" href={`/map${room === 'demo' ? '?room=demo' : ''}`}>The live city map</a>
            <a className="link" href="/memory?view=model">The model view</a>
            <a className="link" href="https://github.com/Zugzwang-world/indore-saathi" target="_blank" rel="noopener">The code</a>
          </p>
        </div>
      </section>
    </Frame>
  )
}
