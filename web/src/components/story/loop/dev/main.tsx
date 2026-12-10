// The loop's development page (B14 ENGINE; run command, ports and URLs in ./README.md). Never part of the production build.
//   ?beat=N[&step=K]          beat N on the stage as chapter 6 shows it, step K playing (K from 1); a scrub bar over the whole
//                             beat, the step marks, Play, the keys (→ ← PageDown PageUp)
//      &still                 the step's end frame, held        &bare  the drawing alone, filling the window
//      &capture               the capture's clocks (no bar)    &nowords  the band's words hidden
//      &noskin[=grain|edge]  the stage's grain and edge off, or one of them (to compare)
//   ?board                    every screen's end frame in one grid: the arrival, the 14 steps, the closing page
//   ?board&keys               the storyboard: each step's first two key poses and its end frame in a row (&w= tile px)
//   ?cast                     cast/sheet.tsx's CastSheet, if it exports one
//   ?sets                     BccSet at dusk, night and dawn; CitySet; MachineSet in its three parts
//   ?ring                     the Ring at k 0, 0.5 and 1, and the Arrival
//   ?kit                      loop/kit/demo.tsx's default export, if present
//   ?trial[=dN&frame=a&t=ms]  loop/trial/d1..d3's TrialFrame, side by side; or one, filling the window
//   ?chapter                  chapter 6's stage from the arrival, stepped by the keys
//   ?script                   ART's colour script (loop/art/script.tsx's ColourScript), if present; also a strip above ?board
import { StrictMode, useEffect, type ComponentType, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import '../../../../styles.css'
import '../../story.css'
import '../loop.css'
import { CHAPTERS } from '../../../../lib/story'
import Arrival from '../Arrival'
import { CAPTURE, URL_STILL } from '../engine/clock'
import { SAFE_H, SAFE_W } from '../engine/kit'
import {
  BeatDrawing, CLOSING, LoopStage, RING_STAGE, beatOf, holdLife, lengthOf, lineOf, loopGo, loopNext, loopPrev, loopSeek, playLoop, spanOf,
  stageView, titleOf, toPx, useLife, useLoop, yearsOf, EdgeBox, GrainBox, edgeOf, ringK, ringMove, ringBox, ringQuiet, ringScale, ringYears, ringYearsLit,
} from '../engine/stage'
import { EDGE } from '../art'
const EDGE_O = EDGE.o
import Future from '../Future'
import { stageMeasures } from '../LoopPanel'
import { Ring } from '../ring'
import { BEATS, LANDED } from '../scenes'
import { BccSet, CitySet, MachineSet } from '../sets'
import './dev.css'

const q = new URLSearchParams(location.search)
const c6 = CHAPTERS[5]
/** Chapter 6's head as StoryPage gives it (its "Do it for me" plays the loop here). */
const HEAD = {
  num: <p className="s-num"><span>6</span>{c6.side ?? c6.name}</p>,
  title: c6.title,
  line: c6.line,
  actions: <button type="button" className="btn primary s-do-btn" onClick={() => void playLoop()}>Do it for me</button>,
}
// A test of a step's ring settings before its lane sets them: &ring=6.1~{"scale":1.25,"years":false} (several: join with
// "|"). Patched into the step's ring here, on the dev page only.
for (const spec of (q.get('ring') ?? '').split('|').filter(Boolean)) {
  const [id, json] = spec.split('~')
  const [n, k] = id.split('.').map(Number)
  const st = BEATS[n - 1]?.steps?.[k - 1]
  try { if (st && json) st.ring = { large: false, ...st.ring, ...JSON.parse(json) } } catch { console.warn(`dev: ring=${spec} is not JSON`) }
}
// &rail[=N]: the story's rail as the site has it (--s-rail, 148 px): the stage stands N px from the window's left edge and
// a rail covers that strip, so the scene reaches back under it as on the site.
if (q.has('rail')) {
  const n = Number(q.get('rail')) || 148
  document.documentElement.classList.add('dv-railed')
  document.documentElement.style.setProperty('--dv-rail', `${n}px`)
}
if (q.has('nowords')) document.documentElement.classList.add('dv-nowords')
if (q.has('noskin')) { const v = q.get('noskin'); document.documentElement.classList.add(v === 'grain' ? 'dv-nograin' : v === 'edge' ? 'dv-noedge' : 'dv-noskin') }

// Optional pieces other lanes add: found by glob, so the page never breaks while they are missing.
const castMods = import.meta.glob<{ CastSheet?: ComponentType<{ page?: number }>; SHEET_PAGES?: number }>('../cast/sheet.tsx', { eager: true })
const kitMods = import.meta.glob<{ default?: ComponentType }>('../kit/demo.tsx', { eager: true })
type TrialFrame = ComponentType<{ frame: 'a' | 'b'; t: number; life: number }>
const trialMods = import.meta.glob<{ default?: TrialFrame; TrialFrame?: TrialFrame }>('../trial/d*/index.tsx', { eager: true })
// ART's colour script (loop/art/script.tsx: ColourScript, COLOUR_SCRIPT): ?script, and a strip above ?board.
const scriptMods = import.meta.glob<{ ColourScript?: ComponentType<Record<string, unknown>>; default?: ComponentType<Record<string, unknown>> }>('../art/script.tsx', { eager: true })
const ColourScript = (() => { const m = Object.values(scriptMods)[0]; return m?.ColourScript ?? m?.default })()
// B16: KIT's infographic sheet (loop/kit/info.dev.tsx, default export InfoSheet({ t })): ?info[&t=ms]. Found by glob, so the
// page never breaks while it is missing.
const infoMods = import.meta.glob<{ default?: ComponentType<{ t: number }> }>('../kit/info.dev.tsx', { eager: true })
const InfoSheet = Object.values(infoMods)[0]?.default
function InfoPage() {
  const t = Number(q.get('t') ?? 60000)
  return InfoSheet ? <div className="dv-board" style={{ background: '#16122a' }}><svg viewBox="0 0 1600 900" style={{ width: '100%', display: 'block' }}><InfoSheet t={t} /></svg></div> : <p className="dv-note">No loop/kit/info.dev.tsx yet.</p>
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
/** The life clock runs on this page (the stage holds it itself; the other pages ask). */
function useLifeOn() {
  useEffect(() => { holdLife(true); return () => holdLife(false) }, [])
  return useLife()
}

const stage = (children: ReactNode) => <div className="dv-stage story"><section className="s-ch s-ch-6"><div className="lp-chapter">{children}</div></section></div>

/** ?beat=N&step=K: the beat on the stage, with a scrub bar, its steps and the keys (none of it under &capture). */
function BeatPage({ n }: { n: number }) {
  const b = beatOf(n)
  useArrows()
  const s = useLoop()
  if (!b) return <p className="dv-note">No beat {n}. Beats are 1 to 6.</p>
  const bare = q.has('bare')
  const len = lengthOf(n)
  const here = s.at === n
  const t = here ? s.t : len
  return (
    <div className={`dv-beat${CAPTURE ? ' dv-cap' : ''}`}>
      {bare ? <div className="dv-bare"><BareBeat n={n} /></div> : stage(<LoopStage head={HEAD} />)}
      {!CAPTURE && (
        <div className="dv-bar">
          <button type="button" onClick={() => loopGo(n, here ? s.step : 0, true)}>Play step</button>
          <input type="range" min={0} max={len} step={10} value={t} onChange={(e) => { if (!here) loopGo(n, 0, false); loopSeek(Number(e.target.value)) }} aria-label="Scrub" />
          <span className="dv-t">{(t / 1000).toFixed(2)} s / {(len / 1000).toFixed(1)} s · step {here ? s.step + 1 : '-'} of {b.steps.length} · {s.state}{LANDED[n - 1] ? '' : ' · stub'}</span>
          {b.steps.map((st, i) => (
            <span key={i} className="dv-steps">
              <button type="button" className={here && s.step === i ? 'on' : ''} onClick={() => loopGo(n, i, true)} title={st.id}>{i + 1}</button>
              {st.keys.map((k, j) => <button key={j} type="button" onClick={() => { if (!here) loopGo(n, i, false); loopSeek(k) }}>{(k / 1000).toFixed(1)}</button>)}
            </span>
          ))}
          {[1, 2, 3, 4, 5, 6].map((i) => <a key={i} href={`?beat=${i}${bare ? '&bare' : ''}`} className={i === n ? 'on' : ''}>{i}</a>)}
          <a href="?board">board</a>
          <a href="?chapter">chapter</a>
        </div>
      )}
    </div>
  )
}

function BareBeat({ n }: { n: number }) {
  const s = useLoop()
  const life = useLifeOn()
  const h = innerHeight - (CAPTURE ? 0 : 56)
  const { view } = stageView(innerWidth, h)
  return (
    <div className="dv-barebox">
      <BeatDrawing at={n} t={s.at === n ? s.t : lengthOf(n)} step={s.at === n ? s.step : 0} life={life} view={view} uid={`bare${n}`} className="dv-svg" />
      <EdgeBox k={s.at === n ? edgeOf(s) : EDGE_O} />
      <GrainBox />
    </div>
  )
}

/** One screen as the stage shows it held, drawn at 1280x720 (then scaled by its tile): the scene, the band, the label. */
function StillScreen({ at, step, t: tAt }: { at: number; step: number; t?: number }) {
  const W = 1280, H = 720
  const m = stageMeasures(W, H)
  if (at === 0) {
    return (
      <div className="dv-screen lp-stage" style={{ width: W, height: H, ['--lp-foot' as string]: `${m.foot}px` }}>
        <div className="lp-arrivalbox" style={{ left: m.headW }}><Arrival life={0} years={1} /><EdgeBox k={1} /></div>
        <GrainBox />
        <div className="lp-head" style={{ width: m.headW }}><div className="s-copy lp-copy">{HEAD.num}<h2>{HEAD.title}</h2><p className="s-line">{HEAD.line}</p></div></div>
      </div>
    )
  }
  if (at >= CLOSING) {
    return <div className="dv-screen" style={{ width: W, height: H }}><div className="lp-futurebox" style={{ bottom: m.foot }}><Future arrived={false} still /><EdgeBox k={1} /></div><GrainBox /></div>
  }
  const { view, s } = stageView(W, H, { l: 12, t: m.band, b: m.foot })
  const [, stepEnd] = spanOf(at, step)
  const end = tAt ?? stepEnd
  const held = { at, step, state: 'held' as const, t: end, far: at, again: false }
  // The ring where the stage has it at this moment (k a picture of t inside a beat: thumbnail 0, large 1).
  const k = ringK(held, 0)
  const [rx, ry] = toPx(view, W, RING_STAGE.x, RING_STAGE.y)
  const rd = 2 * RING_STAGE.r * s
  const tb = { x: 18 + m.thumb / 2, y: m.band / 2, d: m.thumb }
  const rb = ringBox(tb, { x: rx, y: ry, d: rd * ringScale(held) }, ringMove(held, 0))
  const years = yearsOf(held)
  return (
    <div className="dv-screen lp-stage" style={{ width: W, height: H, ['--lp-band' as string]: `${m.band}px`, ['--lp-thumb' as string]: `${m.thumb}px`, ['--lp-foot' as string]: `${m.foot}px` }}>
      <div className="lp-scenebox" style={{ left: 0, width: W }}><BeatDrawing at={at} t={end} step={step} life={0} view={view} uid={`st${at}-${step}`} /><EdgeBox k={edgeOf({ at, step, t: end })} /></div>
      <GrainBox />
      <div className="lp-band"><div className="lp-band-words"><h3 className="lp-title">{titleOf(at, step)}</h3><p className="lp-line">{lineOf(at, step)}</p></div></div>
      <div className="lp-ring" style={{ left: rb.x - rb.d / 2, top: rb.y - rb.d / 2, width: rb.d, height: rb.d }}><Ring k={k} at={at <= 5 ? at : 6} state="held" life={0} years={years} yearsLit={ringYearsLit(held)} quiet={ringQuiet(held)} yearRow={ringYears(held)} /></div>
    </div>
  )
}

/** A 1280x720 screen scaled into a tile `w` px wide. */
function Tile({ w, children, label, href }: { w: number; children: ReactNode; label: string; href?: string }) {
  const k = w / 1280
  return (
    <figure className="dv-tile" style={{ width: w }}>
      <div className="dv-tile-in" style={{ width: w, height: 720 * k }}><div style={{ transform: `scale(${k})`, transformOrigin: '0 0' }}>{children}</div></div>
      <figcaption>{href ? <a href={href}>{label}</a> : label}</figcaption>
    </figure>
  )
}

/** ?board: every screen's end frame, in the presenter's order: the colour script's check. */
function Board() {
  const w = Number(q.get('w') ?? 340)
  const tiles: ReactNode[] = [<Tile key="a" w={w} label="The arrival" href="?chapter"><StillScreen at={0} step={0} /></Tile>]
  BEATS.forEach((b, i) => b.steps.forEach((st, j) => tiles.push(
    <Tile key={`${i}-${j}`} w={w} label={`${i + 1}.${j + 1} ${st.id}${LANDED[i] ? '' : ' (stub)'} · ${((st.end - (j > 0 ? b.steps[j - 1].end : 0)) / 1000).toFixed(1)} s`} href={`?beat=${i + 1}&step=${j + 1}`}>
      <StillScreen at={i + 1} step={j} />
    </Tile>,
  )))
  tiles.push(<Tile key="c" w={w} label="The closing page"><StillScreen at={CLOSING} step={0} /></Tile>)
  return (
    <div className="dv-board">
      {!CAPTURE && <h1>The board: every screen's end frame</h1>}
      {ColourScript && <div className="dv-script-strip"><ColourScript /></div>}
      <div className="dv-grid">{tiles}</div>
    </div>
  )
}

/** The first two of a step's keys (inside the step, before its end), filled with even thirds when it names fewer. */
function keyTimes(at: number, step: number): { t: number; key: boolean }[] {
  const [start, end] = spanOf(at, step)
  const keys = [...new Set(beatOf(at)?.steps[step]?.keys ?? [])].filter((x) => x > start && x < end).sort((a, b) => a - b).slice(0, 2)
  const out = keys.map((t) => ({ t, key: true }))
  for (const f of [1 / 3, 2 / 3]) if (out.length < 2) out.push({ t: Math.round(start + f * (end - start)), key: false })
  return out.sort((a, b) => a.t - b.t)
}

/** ?board&keys: the storyboard, each step's first two key poses and its end frame side by side, one row a step; the
 *  arrival and the closing page as single frames; the colour script's strip above. */
function KeyBoard() {
  const w = Number(q.get('w') ?? 600)
  const rows: ReactNode[] = [<div key="a" className="dv-keyrow"><Tile w={w} label="The arrival" href="?chapter"><StillScreen at={0} step={0} /></Tile></div>]
  BEATS.forEach((b, i) => b.steps.forEach((st, j) => {
    const at = i + 1
    const [start, end] = spanOf(at, j)
    const name = `${at}.${j + 1} ${st.id}${LANDED[i] ? '' : ' (stub)'}`
    const sec = (t: number) => `${((t - start) / 1000).toFixed(2)} s`
    rows.push(
      <div key={`${i}-${j}`} className="dv-keyrow">
        {keyTimes(at, j).map((x, n) => (
          <Tile key={n} w={w} label={`${name} · ${x.key ? `key ${n + 1}` : `(no key) ${n + 1}`} · ${sec(x.t)}`} href={`?beat=${at}&step=${j + 1}`}>
            <StillScreen at={at} step={j} t={x.t} />
          </Tile>
        ))}
        <Tile w={w} label={`${name} · end · ${sec(end)}`} href={`?beat=${at}&step=${j + 1}&still`}><StillScreen at={at} step={j} /></Tile>
      </div>,
    )
  }))
  rows.push(<div key="c" className="dv-keyrow"><Tile w={w} label="The closing page"><StillScreen at={CLOSING} step={0} /></Tile></div>)
  return (
    <div className="dv-board">
      {!CAPTURE && <h1>The storyboard: each step's two key poses and its end frame</h1>}
      {ColourScript && <div className="dv-script-strip"><ColourScript /></div>}
      {rows}
    </div>
  )
}

/** ?cast: the cast sheet, if CAST's sheet exports one. */
function Cast() {
  const m = Object.values(castMods)[0]
  const Sheet = m?.CastSheet
  if (!Sheet) return <p className="dv-note">No CastSheet in loop/cast/sheet.tsx yet.</p>
  const pages = Array.from({ length: Math.max(1, m?.SHEET_PAGES ?? 1) }, (_, i) => i)
  return (
    <div className="dv-board">
      <h1>The cast</h1>
      {pages.map((p) => (
        <section key={p}>
          <h2>Page {p + 1} of {pages.length}</h2>
          <div className="dv-sizes">
            {[1280, 640, 320].map((w) => (
              <figure key={w} style={{ width: w }}>
                <svg viewBox={`0 0 ${SAFE_W} ${SAFE_H}`} className="dv-svg dv-safe"><Sheet page={p} /></svg>
                <figcaption>{w} px wide</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

/** ?sets: the three places, each at 16:9 with the stage's framing. */
function Sets() {
  const W = 1280, H = 720
  const m = stageMeasures(W, H)
  const { view } = stageView(W, H, { l: 12, t: m.band, b: m.foot })
  const vb = `${view.x} ${view.y} ${view.w} ${view.h}`
  const one = (name: string, el: ReactNode) => (
    <figure key={name} className="dv-set"><svg viewBox={vb} className="dv-svg">{el}<rect x={0} y={0} width={SAFE_W} height={SAFE_H} fill="none" stroke="rgba(255,236,220,0.25)" strokeDasharray="12 10" strokeWidth={2} /></svg><figcaption>{name}</figcaption></figure>
  )
  return (
    <div className="dv-board">
      {!CAPTURE && <h1>The sets</h1>}
      <div className="dv-sets">
        {one('BccSet, dusk', <BccSet time="dusk" view={view} />)}
        {one('BccSet, night', <BccSet time="night" view={view} />)}
        {one('BccSet, dawn', <BccSet time="dawn" view={view} />)}
        {one('CitySet, night', <CitySet time="night" view={view} />)}
        {one('MachineSet, buckets', <MachineSet part="buckets" view={view} />)}
        {one('MachineSet, history', <MachineSet part="history" view={view} />)}
        {one('MachineSet, grove', <MachineSet part="grove" view={view} />)}
      </div>
    </div>
  )
}

/** ?ring: the Ring at three sizes of k, and the Arrival. */
function RingPage() {
  const life = useLifeOn()
  return (
    <div className="dv-board">
      {!CAPTURE && <h1>The loop</h1>}
      <div className="dv-rings">
        {[0, 0.5, 1].map((k) => {
          const d = 100 + (560 - 100) * k
          return <figure key={k}><div style={{ width: d, height: d }}><Ring k={k} at={k === 0 ? 2 : k === 1 ? 0 : 6} state="held" life={life} years={k === 1 ? 1 : 2} /></div><figcaption>k {k}</figcaption></figure>
        })}
      </div>
      <div className="dv-arrival"><Arrival life={life} years={1} hook="(the hook)" /></div>
    </div>
  )
}

/** ?kit: KIT's demo, if present. */
function KitPage() {
  const Demo = Object.values(kitMods)[0]?.default
  return Demo ? <Demo /> : <p className="dv-note">No loop/kit/demo.tsx yet.</p>
}

/** ?trial: the three directions' frames. */
function TrialPage() {
  const life = useLifeOn()
  const dirs = Object.entries(trialMods).map(([path, m]) => ({ id: path.split('/').slice(-2)[0], F: m.default ?? m.TrialFrame })).filter((d) => d.F).sort((a, b) => a.id.localeCompare(b.id))
  const one = q.get('trial')
  const tq = q.get('t')
  const t = tq !== null ? Number(tq) : life
  if (one) {
    const d = dirs.find((x) => x.id === one)
    if (!d?.F) return <p className="dv-note">No trial {one}.</p>
    const F = d.F
    return <div className="dv-trial-one"><F frame={(q.get('frame') as 'a' | 'b') ?? 'a'} t={t} life={life} /></div>
  }
  if (!dirs.length) return <p className="dv-note">No trial directions yet (loop/trial/d1..d3/index.tsx).</p>
  return (
    <div className="dv-trial">
      {dirs.map(({ id, F }) => F && (
        <section key={id}>
          <h2>{id}</h2>
          <div className="dv-pair">
            {(['a', 'b'] as const).map((f) => <figure key={f}><div className="dv-trial-box"><F frame={f} t={t} life={life} /></div><figcaption><a href={`?trial=${id}&frame=${f}`}>{id}, frame {f}</a></figcaption></figure>)}
          </div>
        </section>
      ))}
    </div>
  )
}

/** ?chapter: chapter 6's stage from the arrival, stepped by the keys. */
function Chapter() {
  useArrows()
  return <div className="dv-chapter">{stage(<LoopStage head={HEAD} />)}</div>
}

function Index() {
  return (
    <div className="dv-board">
      <h1>The loop, development</h1>
      <ul className="dv-links">
        {BEATS.map((b, i) => (
          <li key={i}>
            <a href={`?beat=${i + 1}`}>Beat {i + 1}: {titleOf(i + 1)}</a>{LANDED[i] ? '' : ' (stub)'} · steps{' '}
            {b.steps.map((st, j) => <span key={j}><a href={`?beat=${i + 1}&step=${j + 1}`}>{j + 1}</a> (<a href={`?beat=${i + 1}&step=${j + 1}&still`}>end</a>){' '}</span>)}
            · <a href={`?beat=${i + 1}&bare`}>bare</a>
          </li>
        ))}
        <li><a href="?board">The board (?board)</a> · <a href="?script">The colour script (?script)</a>{ColourScript ? '' : ' (not yet)'}</li>
        <li><a href="?chapter">Chapter 6 from the arrival (?chapter)</a></li>
        <li><a href="?ring">The loop (?ring)</a> · <a href="?sets">The sets (?sets)</a> · <a href="?cast">The cast (?cast)</a> · <a href="?kit">The kit (?kit)</a> · <a href="?trial">The trial (?trial)</a></li>
      </ul>
    </div>
  )
}

function Dev() {
  const beat = q.get('beat')
  if (beat !== null) return <BeatPage n={Number(beat) || 1} />
  if (q.has('board')) return q.has('keys') ? <KeyBoard /> : <Board />
  if (q.has('script')) return ColourScript ? <div className="dv-board"><ColourScript /></div> : <p className="dv-note">No loop/art/script.tsx yet.</p>
  if (q.has('cast')) return <Cast />
  if (q.has('sets')) return <Sets />
  if (q.has('ring')) return <RingPage />
  if (q.has('kit')) return <KitPage />
  if (q.has('info')) return <InfoPage />
  if (q.has('trial')) return <TrialPage />
  if (q.has('chapter')) return <Chapter />
  return <Index />
}

// Where the stage starts, before the first render.
{
  const beat = q.get('beat')
  if (beat !== null) {
    const n = Number(beat) || 1
    const k = Math.max(0, (Number(q.get('step')) || 1) - 1)
    if (URL_STILL) loopGo(n, k, false)
    else if (CAPTURE) loopGo(n, k, true)
    else loopGo(n, k, true)
  } else if (q.has('chapter')) loopGo(0, 0, false)
}

createRoot(document.getElementById('root')!).render(<StrictMode><Dev /></StrictMode>)
