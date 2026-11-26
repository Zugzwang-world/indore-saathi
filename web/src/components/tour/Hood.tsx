// Chapter 6: the judge's own report step by step (Trace.tsx), and the benchmark's measured numbers from
// web/content/numbers.json (the one source for every number shown), with its date, its N and the honest line.
import numbersRaw from '../../../content/numbers.json'
import { fixtureTrace, fixtureTurn } from '../../../shared/fixtures'
import { KIND_NAME, peopleReported } from '../../lib/look'
import type { StoredTurn } from '../../lib/store'
import { TraceTimeline } from '../Trace'

const N = numbersRaw as unknown as Record<string, string | undefined>

const heard = fixtureTurn.find((e) => e.type === 'heard')
export const SAMPLE_TURN: StoredTurn = {
  id: 'sample', at: new Date().toISOString(), room: 'city', via: 'voice',
  said: heard && heard.type === 'heard' ? heard.text : undefined,
  trace: fixtureTrace,
  timings: { to_pin_ms: 1650, to_first_audio_ms: 2780, total_ms: 2790 },
  pin: { kind: 'garbage', place_name: 'Brilliant Convention Centre', count: 4, merged: true },
  source: 'fixture',
}

export type TurnOrigin = 'judge' | 'test-note' | 'sample'

const HEAD: Record<TurnOrigin, { h: string; sub: string }> = {
  judge: { h: 'Your report, step by step', sub: 'The one you sent in chapter 2: each step, the model that ran it and its effort, and the milliseconds.' },
  'test-note': { h: 'A test note, step by step', sub: 'You skipped chapter 2, so this is the first test note from chapter 3, through the same steps.' },
  sample: { h: 'A sample report, step by step', sub: 'You skipped chapters 2 and 3, so this is a sample turn. Report something and its own steps show here.' },
}

export function TurnTrace({ turn, origin }: { turn: StoredTurn; origin: TurnOrigin }) {
  const head = HEAD[origin]
  return (
    <section className="hood-block" aria-labelledby="hood-turn">
      <h2 id="hood-turn" className="hood-h">{head.h}</h2>
      <p className="hood-sub">{head.sub}</p>
      {turn.said && <p className="hood-said" lang={/[ऀ-ॿ]/.test(turn.said) ? 'hi' : undefined}>“{turn.said}”</p>}
      {turn.pin && (
        <p className="hood-sub">
          Filed as {KIND_NAME[turn.pin.kind].toLowerCase()} at {turn.pin.place_name}; {turn.pin.merged ? peopleReported(turn.pin.count).replace('this', 'it') : 'a new pin'}
          {turn.source === 'fixture' && origin !== 'sample' ? ', played from sample data' : ''}.
        </p>
      )}
      <TraceTimeline turn={turn} />
    </section>
  )
}

/** One row of the benchmark, shown only when its numbers are in numbers.json. */
function Row({ label, value, extra }: { label: string; value?: string; extra?: string }) {
  if (!value) return null
  return (<><dt>{label}</dt><dd>{value}{extra && <small>{extra}</small>}</dd></>)
}

export function Bench() {
  const s = (k: string) => (N[k] ? `${N[k]} s` : undefined)
  const pct = (k: string) => (N[k] ? `${N[k]}%` : undefined)
  const langs = [N.HINDI_NOTES_N && `${N.HINDI_NOTES_N} Hindi`, N.ENGLISH_NOTES_N && `${N.ENGLISH_NOTES_N} English`, N.HINGLISH_NOTES_N && `${N.HINGLISH_NOTES_N} Hinglish`].filter(Boolean)
  return (
    <section className="bench" aria-labelledby="bench-h">
      <h2 id="bench-h" className="hood-h">Measured, not claimed</h2>
      <p className="bench-when">
        The benchmark ran {N.BENCH_DATE ? `on ${N.BENCH_DATE}` : 'once'}{N.BENCH_N ? ` over ${N.BENCH_N} test voice notes` : ''}
        {langs.length ? ` (${langs.join(', ')})` : ''}{N.BENCH_MODE === 'live' ? ', through the live pipeline' : ''}.
      </p>
      <dl>
        <Row label="Time to the pin on the map" value={s('TIME_TO_PIN_MEDIAN_S')} extra={N.TIME_TO_PIN_P90_S ? `median, p90 ${N.TIME_TO_PIN_P90_S} s` : 'median'} />
        <Row label="Time to the first spoken word" value={s('TIME_TO_FIRST_AUDIO_MEDIAN_S')} extra={N.TIME_TO_FIRST_AUDIO_P90_S ? `median, p90 ${N.TIME_TO_FIRST_AUDIO_P90_S} s` : 'median'} />
        <Row label="Sorted into the right kind" value={pct('SORT_ACCURACY_PCT')} />
        <Row label="Placed at the right spot" value={pct('PLACE_ACCURACY_PCT')} />
        <Row label="Merged into the right pin" value={pct('MERGE_ACCURACY_PCT')} />
        <Row label="Publishable check right" value={pct('PUBLISH_CHECK_PCT')} />
        <Row label="Cost per report" value={N.COST_PER_REPORT_USD ? `${N.COST_PER_REPORT_USD} USD` : undefined} />
      </dl>
      <p className="honest">
        The {N.BENCH_N ? `${N.BENCH_N} ` : ''}test notes’ audio is made with ElevenLabs voices and transcribed by ElevenLabs Scribe, the same
        vendor, so the transcription numbers are a best case.
      </p>
    </section>
  )
}
