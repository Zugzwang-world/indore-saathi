// Chapter 6's stage (B13 ENGINE; docs/briefs/B13-the-loop.md, "The page"): one screen, everything in place.
//   The arrival (at 0): the chapter's head on the left, the dial large on the right, the ring's light travelling.
//   Beats 1 to 5: the dial docked on the left (about a quarter of the stage), the beat's title and line over its scene.
//   Beat 6: the scene across the whole stage; beat 6 draws its own loop, so the dial fades out where it stands.
//   The future page (at 7): S4's Future, building by itself.
//   Under 700 px wide: the head, the model's label, the six posters as a list (Posters.tsx), then the future page.
// The model's label (MODEL_LABEL) is HTML text under the dial, and over the phone's list, always.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { ForecastResponse } from '../../../../shared/types'
import type { Source } from '../../../lib/api'
import { MODEL_LABEL } from '../../model'
import type { Thread } from './data'
import Dial, { dialReach } from './Dial'
import { BeatDrawing, useBox, SceneBox } from './engine/drawing'
import { viewFor } from './engine/kit'
import { CAPTURE } from './engine/clock'
import { useReduced } from './engine/clock'
import { FUTURE, beatOf, lineOf, loopGo, loopSnap, titleOf, useLoop, useLoopAt, useLoopFact } from './engine/store'
import { say } from './figs'
import Future from './Future'
import Posters from './Posters'
import Ride, { rideTimes } from './engine/ride'
import './loop.css'

export interface LoopHead { num?: ReactNode; title: string; line: string; actions?: ReactNode; note?: ReactNode }

interface Box { x: number; y: number; d: number }

/** Where the dial's ring sits (px, its box's centre and side) for each screen, from the stage's size. */
function dialBox(at: number, W: number, H: number, headW: number, col: number): Box {
  if (at === 0 || at >= FUTURE) {
    const r = dialReach(true)
    const areaW = W - headW
    const d = Math.max(160, Math.min(areaW - 2 * r.side - 32, H - r.top - r.bottom - 150))
    const block = r.top + d + r.bottom + 56
    return { x: headW + areaW / 2, y: Math.max(16, (H - block) / 2) + r.top + d / 2, d }
  }
  const r = dialReach(false)
  const d = Math.max(130, Math.min(col - 2 * r.side - 8, H * 0.4))
  return { x: col / 2, y: Math.max(r.top + 24 + d / 2, H * 0.4), d }
}

/** The beat's drawing, re-rendered every frame while it plays (the rest of the stage re-renders only on a step). */
function LiveScene({ thread }: { thread: Thread }) {
  const s = useLoop()
  if (!beatOf(s.at)) return null
  return <SceneBox key={s.at} thread={thread} at={s.at} t={s.t} state={s.state} />
}

/**
 * The hand-off between two beats played in a row (1 to 6; reduced motion has none): the last beat's poster stays a moment
 * over the next beat's first frame and fades out in 300 ms. When both beats name their anchors (the last one's handOut,
 * the next one's handIn) and MOVES allows it, the poster also moves and scales so the thing it ends on lands where the
 * next beat takes it up. From 5 to 6 the stage changes layout: beat 5's poster fades where it stood (the scene box of the
 * docked stage, kept in stage px) while beat 6 builds across the stage, and the dial fades out where it stands.
 */
function useLeaving(at: number): [{ from: number; to: number } | null, () => void] {
  const [leaving, setLeaving] = useState<{ from: number; to: number } | null>(null)
  const prev = useRef(at)
  useEffect(() => {
    const from = prev.current
    prev.current = at
    if (at === from + 1 && at <= 6 && beatOf(from) && loopSnap().state === 'playing') {
      setLeaving({ from, to: at })
      // Ends on the layer's animationend; this is the net if no animation runs (a hidden tab). The capture holds it.
      if (CAPTURE) return
      const id = window.setTimeout(() => setLeaving(null), 1500)
      return () => window.clearTimeout(id)
    }
    setLeaving(null)
  }, [at])
  return [leaving, () => setLeaving(null)]
}

/**
 * Which hand-offs move the poster (B13 ENGINE, round 2, the lead's call to judge). 1 to 2: the sanitation agent's report
 * card lands on beat 2's card. 2 to 3: the same place, so a fade. 3 to 4: beat 3's handOut (430, 430) and beat 4's handIn
 * (the sheet, about 250, 560) are far apart and of different sizes: the whole year's sheet would slide a third of the
 * stage, so it fades in place while beat 4's sheet builds. 4 to 5: the 17 models shrink into beat 5's row of seals.
 * 5 to 6: a fade (the layout changes; see useLeaving).
 */
const MOVES: Record<number, boolean> = { 1: true, 2: true, 3: false, 4: true, 5: false }

function Leaving({ from, to, thread, w, h, done }: { from: number; to: number; thread: Thread; w: number; h: number; done: () => void }) {
  const a = beatOf(from)
  const b = beatOf(to)
  if (!a || !b || w <= 0) return null
  const v = viewFor(w, h)
  const k = w / v.w
  const P = (u: { x: number; y: number }) => [(u.x - v.x) * k, (u.y - v.y) * k]
  let style: CSSProperties | undefined
  if (MOVES[from] && a.handOut && b.handIn) {
    const [ox, oy] = P(a.handOut)
    const [ix, iy] = P(b.handIn)
    const sc = a.handOut.s > 0 ? b.handIn.s / a.handOut.s : 1
    style = { transformOrigin: `${ox.toFixed(1)}px ${oy.toFixed(1)}px`, ['--lp-to' as string]: `translate(${(ix - ox).toFixed(1)}px, ${(iy - oy).toFixed(1)}px) scale(${sc.toFixed(3)})` }
  }
  return (
    <div className={`lp-leaving${style ? ' moves' : ''}`} style={style} aria-hidden="true" onAnimationEnd={(e) => e.target === e.currentTarget && done()}>
      <BeatDrawing at={from} t={a.duration} thread={thread} view={v} uid={`lpl${from}`} />
    </div>
  )
}

export default function LoopPanel(p: { thread: Thread; forecast?: ForecastResponse; source?: Source; head?: LoopHead }) {
  const { at, state } = useLoopAt()
  const landed = useLoopFact((s) => {
    const b = beatOf(s.at)
    return Boolean(b && b.figureAt != null && s.t >= b.figureAt)
  })
  const far = useLoopFact((s) => s.far)
  const again = useLoopFact((s) => s.again)
  /** Beat 5's token is back on Report (the ride has landed, or the poster is up): Report softly lit. */
  const home = useLoopFact((s) => {
    const T = rideTimes()
    return s.at === 5 && !!T && (s.state === 'held' || s.t >= T.t2)
  })
  const reduced = useReduced()
  const [leaving, leftDone] = useLeaving(at)
  const dock = useRef<{ left: number; top: number; w: number; h: number } | null>(null)
  const [ref, [W, H]] = useBox<HTMLDivElement>()
  const [sceneRef, [sw, sh]] = useBox<HTMLDivElement>()
  const narrow = W > 0 && W < 700

  if (W === 0) return <div ref={ref} className="lp-root" />
  if (narrow) {
    return (
      <div ref={ref} className="lp-root lp-narrow">
        {p.head && <Head head={p.head} />}
        <p className="lp-sim">{MODEL_LABEL}</p>
        <Posters thread={p.thread} />
        <Future arrived={false} still />
      </div>
    )
  }

  const headW = Math.min(Math.max(W * 0.4, 380), 640)
  const col = Math.min(Math.max(W * 0.33, 360), 560)
  const mode = at === 0 ? 'arrival' : at >= FUTURE ? 'future' : at === 6 ? 'centre' : 'docked'
  const sceneLeft = mode === 'docked' ? col : 0
  const box = dialBox(at, W, H, headW, col)
  // The docked scene box in stage px, kept for beat 5's poster as beat 6 takes the whole stage.
  if (mode === 'docked' && sw > 0 && !leaving) dock.current = { left: col, top: H - sh, w: sw, h: sh }
  const wide = leaving?.to === 6 ? dock.current : null
  const big = mode === 'arrival' || mode === 'future'
  const reach = dialReach(big)
  return (
    <div ref={ref} className={`lp-root lp-stage lp-${mode}`} data-at={at} data-state={state}>
      {p.head && (
        <div className={`lp-head${at === 0 ? '' : ' aside'}`} style={{ width: headW }} inert={at !== 0}>
          <Head head={p.head} start={() => loopGo(1, true)} />
        </div>
      )}
      <div className="lp-beat" style={{ left: sceneLeft }} aria-hidden={!beatOf(at)}>
        {beatOf(at) && (
          <div className="lp-words" key={at}>
            <h3 className="lp-title">{titleOf(at)}</h3>
            <p className="lp-line">{lineOf(at)}</p>
          </div>
        )}
        <div ref={sceneRef} className="lp-scenebox">
          <LiveScene thread={p.thread} />
          {leaving && !wide && !reduced && <Leaving from={leaving.from} to={leaving.to} thread={p.thread} w={sw} h={sh} done={leftDone} />}
        </div>
        {mode === 'centre' && <p className="lp-strip">{MODEL_LABEL}</p>}
      </div>
      {mode === 'docked' && <Ride dial={box} scene={{ left: sceneLeft, top: H - sh, w: sw, h: sh }} />}
      {leaving && wide && !reduced && (
        <div className="lp-leavebox" style={{ left: wide.left, top: wide.top, width: wide.w, height: wide.h }}>
          <Leaving from={leaving.from} to={leaving.to} thread={p.thread} w={wide.w} h={wide.h} done={leftDone} />
        </div>
      )}
      <div className="lp-dialwrap" style={{ left: box.x - box.d / 2, top: box.y - box.d / 2, width: box.d, height: box.d }}>
        <Dial at={at} state={state} landed={landed} far={far} big={big} wordy={mode === 'arrival'} home={home || at === 6} />
        <p className="lp-sim" key={mode === 'docked' ? 'docked' : 'big'} style={{ top: `calc(100% + ${reach.bottom}px)`, width: mode === 'docked' ? col - 32 : Math.max(box.d + 2 * reach.side - 40, 320) }}>{MODEL_LABEL}</p>
      </div>
      {at >= FUTURE && (
        <div className="lp-futurebox">
          <Future arrived={!again} still={reduced || again} />
        </div>
      )}
    </div>
  )
}

function Head({ head, start }: { head: LoopHead; start?: () => void }) {
  return (
    <div className="s-copy lp-copy">
      {head.num}
      <h2 id="ch-6-h">{head.title}</h2>
      <p className="s-line">{head.line}</p>
      <div className="s-actions">
        {start && <button type="button" className="btn" onClick={start}>{say(0, 'start')}</button>}
        {head.actions}
      </div>
      {head.note}
    </div>
  )
}
