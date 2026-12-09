// Chapter 6's stage (B13 ENGINE; docs/briefs/B13-the-loop.md, "The page"): one screen, everything in place.
//   The arrival (at 0): the chapter's head on the left, the dial large on the right, the ring's light travelling.
//   Beats 1 to 5: the dial docked on the left (about a quarter of the stage), the beat's title and line over its scene.
//   Beat 6: the dial large again, at the centre of the beat's drawing (kit.ts DIAL6), the scene across the whole stage.
//   The future page (at 7): S4's Future, building by itself.
//   Under 700 px wide: the head, the model's label, the six posters as a list (Posters.tsx), then the future page.
// The model's label (MODEL_LABEL) is HTML text under the dial, and over the phone's list, always.
import type { ReactNode } from 'react'
import type { ForecastResponse } from '../../../../shared/types'
import type { Source } from '../../../lib/api'
import { MODEL_LABEL } from '../../model'
import type { Thread } from './data'
import Dial, { dialReach } from './Dial'
import { useBox, SceneBox } from './engine/drawing'
import { DIAL6, viewFor } from './engine/kit'
import { useReduced } from './engine/clock'
import { FUTURE, beatOf, lineOf, loopGo, titleOf, useLoop, useLoopAt, useLoopFact } from './engine/store'
import { say } from './figs'
import Future from './Future'
import Posters from './Posters'
import './loop.css'

export interface LoopHead { num?: ReactNode; title: string; line: string; actions?: ReactNode; note?: ReactNode }

interface Box { x: number; y: number; d: number }

/** Where the dial's ring sits (px, its box's centre and side) for each screen, from the stage's size. */
function dialBox(at: number, W: number, H: number, headW: number, col: number, scene: { x: number; y: number; w: number; h: number }): Box {
  if (at === 0 || at >= FUTURE) {
    const r = dialReach(true)
    const areaW = W - headW
    const d = Math.max(160, Math.min(areaW - 2 * r.side - 32, H - r.top - r.bottom - 150))
    return { x: headW + areaW / 2, y: r.top + 40 + d / 2, d }
  }
  if (at === 6) {
    const v = viewFor(scene.w, scene.h)
    const k = scene.w / v.w
    return { x: scene.x + (DIAL6.x - v.x) * k, y: scene.y + (DIAL6.y - v.y) * k, d: DIAL6.d * k }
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

export default function LoopPanel(p: { thread: Thread; forecast?: ForecastResponse; source?: Source; head?: LoopHead }) {
  const { at, state } = useLoopAt()
  const landed = useLoopFact((s) => {
    const b = beatOf(s.at)
    return Boolean(b && b.figureAt != null && s.t >= b.figureAt)
  })
  const far = useLoopFact((s) => s.far)
  const reduced = useReduced()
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
  const col = Math.min(Math.max(W * 0.28, 330), 520)
  const mode = at === 0 ? 'arrival' : at >= FUTURE ? 'future' : at === 6 ? 'centre' : 'docked'
  const sceneLeft = mode === 'docked' ? col : 0
  const box = dialBox(at, W, H, headW, col, { x: sceneLeft, y: H - sh, w: sw || W - sceneLeft, h: sh || H * 0.8 })
  const big = mode !== 'docked'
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
        </div>
      </div>
      <div className="lp-dialwrap" style={{ left: box.x - box.d / 2, top: box.y - box.d / 2, width: box.d, height: box.d }}>
        <Dial at={at} state={state} landed={landed} far={far} hollow={mode === 'centre'} big={big} wordy={mode === 'arrival'} />
        <p className="lp-sim" style={{ top: box.d + reach.bottom, width: mode === 'docked' ? col - 32 : Math.max(box.d + 2 * reach.side - 40, 320) }}>{MODEL_LABEL}</p>
      </div>
      {at >= FUTURE && (
        <div className="lp-futurebox">
          <Future arrived still={reduced} />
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
