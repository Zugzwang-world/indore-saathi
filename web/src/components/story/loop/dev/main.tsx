// The loop's development page (B13 ENGINE; run command and URLs in ./README.md). Never part of the production build.
//   ?beat=N[&still][&capture][&bare]   beat N on the stage: a scrub bar, the five key moments, play; &still its poster;
//                                      &capture the capture's clock (window.__start, __tick, __seek); &bare the drawing alone
//   ?board                             every beat's five key frames in one grid
//   ?cast                              the cast sheet (CAST's CastSheet), every page, at three sizes
//   ?trial                             the style trial (CAST's Trial), directions 1, 2 and 3 side by side
//   ?chapter[&capture]                 chapter 6's stage from the arrival (keys: → ← PageDown PageUp)
import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import '../../../../styles.css'
import '../../story.css'
import '../loop.css'
import { CastSheet, SHEET_PAGES } from '../cast/sheet'
import { Trial } from '../cast/trial'
import { threadOf } from '../data'
import { BeatDrawing, LoopStage, beatOf, lineOf, loopGo, loopNext, loopPrev, loopSeek, playLoop, titleOf, useLoop } from '../engine/stage'
import { CHAPTERS } from '../../../../lib/story'
import { CAPTURE, URL_STILL } from '../engine/clock'
import { SAFE_H, SAFE_W, viewFor } from '../engine/kit'
import { BEATS } from '../scenes'
import './dev.css'

const q = new URLSearchParams(location.search)
const thread = threadOf(undefined, undefined, undefined)
const c6 = CHAPTERS[5]
/** Chapter 6's head as StoryPage gives it (its "Do it for me" plays the loop here). */
const HEAD = {
  num: <p className="s-num"><span>6</span>{c6.side ?? c6.name}</p>,
  title: c6.title,
  line: c6.line,
  actions: <button type="button" className="btn primary s-do-btn" onClick={() => void playLoop()}>Do it for me</button>,
}

function useArrows() {
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); loopNext() }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); loopPrev() }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [])
}

/** ?beat=N: the beat on the stage, with a scrub bar and its key moments (none of it under &capture). */
function BeatPage({ n }: { n: number }) {
  const b = beatOf(n)
  useArrows()
  const s = useLoop()
  if (!b) return <p className="dv-note">No beat {n}. Beats are 1 to 6.</p>
  const bare = q.has('bare')
  return (
    <div className={`dv-beat${CAPTURE ? ' dv-cap' : ''}`}>
      {bare ? (
        <div className="dv-bare"><BareBeat n={n} t={s.at === n ? s.t : b.duration} /></div>
      ) : (
        <div className="dv-stage story"><section className="s-ch s-ch-6"><div className="lp-chapter"><LoopStage thread={thread} head={HEAD} /></div></section></div>
      )}
      {!CAPTURE && (
        <div className="dv-bar">
          <button type="button" onClick={() => loopGo(n, true)}>Play</button>
          <input type="range" min={0} max={b.duration} step={10} value={s.at === n ? s.t : 0} onChange={(e) => { if (s.at !== n) loopGo(n, false); loopSeek(Number(e.target.value)) }} aria-label="Scrub" />
          <span className="dv-t">{((s.at === n ? s.t : 0) / 1000).toFixed(2)} s / {(b.duration / 1000).toFixed(1)} s · {s.state} · at {s.at}</span>
          {b.keys.map((k, i) => (
            <button key={i} type="button" onClick={() => { if (s.at !== n) loopGo(n, false); loopSeek(k) }}>{i + 1}: {(k / 1000).toFixed(1)} s</button>
          ))}
          {[1, 2, 3, 4, 5, 6].map((i) => <a key={i} href={`?beat=${i}${bare ? '&bare' : ''}`} className={i === n ? 'on' : ''}>{i}</a>)}
          <a href="?board">board</a>
        </div>
      )}
    </div>
  )
}

function BareBeat({ n, t }: { n: number; t: number }) {
  const v = viewFor(innerWidth, innerHeight - (CAPTURE ? 0 : 56))
  return <BeatDrawing at={n} t={t} thread={thread} view={v} uid={`bare${n}`} className="dv-svg" />
}

/** ?board: every beat's five key frames, at 16:9. */
function Board() {
  const v = viewFor(1280, 720)
  return (
    <div className="dv-board">
      <h1>Storyboards</h1>
      {BEATS.map((b, i) => (
        <section key={i}>
          <h2><a href={`?beat=${i + 1}`}>Beat {i + 1}</a>: {titleOf(i + 1)} <span>{lineOf(i + 1)} · {(b.duration / 1000).toFixed(0)} s</span></h2>
          <div className="dv-row">
            {b.keys.map((k, j) => (
              <figure key={j}>
                <BeatDrawing at={i + 1} t={k} thread={thread} view={v} uid={`bd${i}${j}`} className="dv-svg" />
                <figcaption>{j + 1}: {(k / 1000).toFixed(1)} s</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

/** ?cast: every page of the cast sheet at three sizes. */
function Cast() {
  const pages = Array.from({ length: Math.max(1, SHEET_PAGES) }, (_, i) => i)
  return (
    <div className="dv-board">
      <h1>The cast</h1>
      {pages.map((p) => (
        <section key={p}>
          <h2>Page {p + 1} of {pages.length}</h2>
          <div className="dv-sizes">
            {[1200, 640, 320].map((w) => (
              <figure key={w} style={{ width: w }}>
                <svg viewBox={`0 0 ${SAFE_W} ${SAFE_H}`} className="dv-svg"><CastSheet page={p} /></svg>
                <figcaption>{w} px wide</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

/** ?trial: the style trial, three directions side by side. */
function TrialPage() {
  const names = ['1. Lamp-lit cut paper', '2. Cream line on dusk', '3. Block print']
  return (
    <div className="dv-trial">
      {([1, 2, 3] as const).map((d) => (
        <figure key={d}>
          <svg viewBox={`0 0 ${SAFE_W} ${SAFE_H}`} className="dv-svg"><Trial dir={d} /></svg>
          <figcaption>{names[d - 1]}</figcaption>
        </figure>
      ))}
    </div>
  )
}

/** ?chapter: chapter 6's stage from the arrival, stepped by the keys. */
function Chapter() {
  useArrows()
  return <div className="dv-chapter story"><section className="s-ch s-ch-6"><div className="lp-chapter"><LoopStage thread={thread} head={HEAD} /></div></section></div>
}

function Index() {
  return (
    <div className="dv-board">
      <h1>The loop, development</h1>
      <ul className="dv-links">
        {[1, 2, 3, 4, 5, 6].map((i) => <li key={i}><a href={`?beat=${i}`}>Beat {i}: {titleOf(i)}</a> · <a href={`?beat=${i}&still`}>still</a> · <a href={`?beat=${i}&bare`}>bare</a></li>)}
        <li><a href="?board">Storyboards (?board)</a></li>
        <li><a href="?cast">Cast sheet (?cast)</a></li>
        <li><a href="?trial">Style trial (?trial)</a></li>
        <li><a href="?chapter">Chapter 6 from the arrival (?chapter)</a></li>
      </ul>
    </div>
  )
}

function Dev() {
  const beat = q.get('beat')
  if (beat !== null) return <BeatPage n={Number(beat) || 1} />
  if (q.has('board')) return <Board />
  if (q.has('cast')) return <Cast />
  if (q.has('trial')) return <TrialPage />
  if (q.has('chapter')) return <Chapter />
  return <Index />
}

// Where the stage starts, before the first render.
{
  const beat = q.get('beat')
  if (beat !== null) {
    const n = Number(beat) || 1
    if (URL_STILL) loopGo(n, false)
    else if (CAPTURE) { loopGo(n, false); loopSeek(0) }
    else loopGo(n, true)
  } else if (q.has('chapter')) loopGo(0, false)
}

createRoot(document.getElementById('root')!).render(<StrictMode><Dev /></StrictMode>)
