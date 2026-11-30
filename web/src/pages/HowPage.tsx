// `/how` under the hood: the last turn's trace from this browser (kept by the chat in localStorage, updated live
// from another tab), and the static architecture card.
import { useState } from 'react'
import './how.css'
import { fixtureTrace, fixtureTurn } from '../../shared/fixtures'
import { KIND_NAME, peopleReported } from '../lib/look'
import { Link, useRoom, withRoom } from '../lib/router'
import { useTurns, type StoredTurn } from '../lib/store'
import { Mark } from '../components/bits'
import { TraceTimeline } from '../components/Trace'
import { Architecture } from '../components/Architecture'

const heard = fixtureTurn.find((e) => e.type === 'heard')
const SAMPLE: StoredTurn = {
  id: 'sample', at: new Date().toISOString(), room: 'city', via: 'voice',
  said: heard && heard.type === 'heard' ? heard.text : undefined,
  trace: fixtureTrace,
  timings: { to_pin_ms: 1650, to_first_audio_ms: 2780, total_ms: 2790 },
  pin: { kind: 'garbage', place_name: 'Brilliant Convention Centre', count: 4, merged: true },
  source: 'fixture',
}

function when(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

export default function HowPage() {
  const room = useRoom()
  const turns = useTurns()
  const inRoom = turns.filter((t) => t.room === room)
  const list = inRoom.length ? inRoom : turns
  const [pick, setPick] = useState<string | null>(null)
  const turn = list.find((t) => t.id === pick) ?? list[0] ?? SAMPLE
  const isSample = turn === SAMPLE

  return (
    <div className="how-page">
      <header className="how-top">
        <Link className="brand" href={withRoom('/', room)}><Mark size={32} /><b>Indore Saathi</b></Link>
        <nav>
          <Link className="link" href={withRoom('/map', room)}>Live map</Link>
          <Link className="link" href={withRoom('/chat', room)}>Saathi chat</Link>
        </nav>
      </header>

      <main className="how-grid">
        <section className="how-turn" aria-labelledby="turn-h">
          <h1>Under the hood</h1>
          <p className="lede">Every report takes the same path. AI sorts it, finds the place words and writes the words; code places it, merges it and counts. Each step is timed.</p>

          <div className="turn-card">
            <div className="turn-card-head">
              <h2 id="turn-h">{isSample ? 'A sample turn' : list.length > 1 ? 'Your recent turns' : 'Your last turn'}</h2>
              {!isSample && room !== turn.room && <span className="hint">from room {turn.room}</span>}
            </div>

            {list.length > 1 && (
              <div className="turn-tabs" role="tablist" aria-label="Pick a turn">
                {list.map((t, i) => (
                  <button key={t.id} type="button" role="tab" aria-selected={t.id === turn.id} onClick={() => setPick(t.id)}>
                    {i === 0 ? 'Latest' : when(t.at)}
                  </button>
                ))}
              </div>
            )}

            {isSample && (
              <p className="sample-note">
                No turn from this browser yet, so this is a sample. <Link className="link" href={withRoom('/chat', room)}>Send a report in the Saathi chat</Link> and its own steps show here.
              </p>
            )}

            {turn.said && <blockquote lang={/[ऀ-ॿ]/.test(turn.said) ? 'hi' : undefined}>“{turn.said}”</blockquote>}
            <p className="turn-meta">
              {turn.via === 'voice' ? 'A voice note' : turn.via === 'location' ? 'A shared location' : 'A typed message'}
              {turn.pin && <>, filed as {KIND_NAME[turn.pin.kind].toLowerCase()} at {turn.pin.place_name}; {turn.pin.merged ? peopleReported(turn.pin.count).replace('this', 'it') : 'a new pin'}</>}
              {!isSample && <>, at {when(turn.at)}</>}
              {turn.source === 'fixture' && !isSample && <>, played from sample data</>}
              .
            </p>

            <TraceTimeline turn={turn} />
          </div>
        </section>

        <section className="how-arch" aria-labelledby="arch-h">
          <h2 id="arch-h">How it is built</h2>
          <p className="lede small">One assistant core behind every channel. The map, the officials and the memory all read the same store.</p>
          <Architecture />
        </section>
      </main>
    </div>
  )
}
