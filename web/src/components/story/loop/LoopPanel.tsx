// Chapter 6's stage (B14 ENGINE; docs/briefs/B14-loop-round-2.md, "The page", R53): one screen, everything in place.
//   The arrival (at 0): the chapter's head on the left ("Start" bright, "Do it for me" quiet), LOOP's Arrival on the right.
//   Beats 1 to 5 (and 6): a band at the top (the loop as a thumbnail, the beat's title, the step's line, a mark per step,
//   a hairline for what is left of the step); under it the scene takes the whole stage, edge to edge, running behind the
//   band and under the story's rail so the picture meets the window's left edge. The scene box clips.
//   The closing page (at 7): LOOP's Future, building by itself.
//   The model's label (MODEL_LABEL): HTML text, one line at the foot of the stage, on every screen.
//   Under 700 px wide: the head, the label, the six beats' last frames as a list (Posters.tsx), then the closing page.
// The loop is one Ring for the whole chapter: ENGINE places its box and drives `k` (0 the thumbnail, 1 large), so the move
// between the arrival and beat 1, beat 6's growth and the closing page are one picture of k. No frame shows two loops: when
// Arrival or Future draw their own ring (marked data-loop-ring, or LOOP's svg), the floating one hides once k reaches 1 and
// theirs hides while k moves.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { MODEL_LABEL } from '../../model'
import Arrival from './Arrival'
import { useReduced } from './engine/clock'
import { BeatDrawing, stageView, toPx, useBox } from './engine/drawing'
import { EdgeBox, GrainBox, edgeOf } from './engine/skin'
import { setArrivalGeom } from './engine/arrival'
import { setStageGeom } from './engine/ringstop'
import { ringBox } from './engine/flight'
import {
  CLOSING, HANDOFF_MS, WORDS_OUT_MS, beatOf, handoffOf, holdLife, ringWords, ringQuiet, ringScale, ringStop, ringYears, yearsOf, lengthOf, lifeVisible, lineOf, loopGo, spanOf, titleOf, useLife, useLoop, useLoopAt,
  useLoopFact, useRingK, useRingMove,
} from './engine/store'
import type { View } from './engine/kit'
import { RING_STAGE } from './engine/types'
import { say, words } from './figs'
import Future from './Future'
import Posters from './Posters'
import { Ring } from './ring'
import './loop.css'

export interface LoopHead { num?: ReactNode; title: string; line: string; actions?: ReactNode; note?: ReactNode }

interface Box { x: number; y: number; d: number }
/** The stage's measures, in px, from its size. */
export function stageMeasures(W: number, H: number) {
  const band = Math.round(Math.min(H / 7, 140))
  const thumb = Math.round(band * 0.78)
  const foot = 44
  const headW = Math.min(Math.max(W * 0.38, 380), 620)
  return { band, thumb, foot, headW }
}

const W8 = words as unknown as { arrival?: { hook?: string }; labels?: Record<string, string> }
const hookOf = () => {
  const h = W8.arrival?.hook
  return typeof h === 'string' ? h : undefined
}
const startWord = () => {
  try { return say(0, 'start') || 'Start' } catch { return 'Start' }
}

/** The ring element LOOP's Arrival or Future draw, if any. */
const ringIn = (el: HTMLElement | null): HTMLElement | null =>
  (el?.querySelector('[data-loop-ring]') as HTMLElement | null) ?? (el?.querySelector('svg[aria-label="The loop"]') as HTMLElement | null)

/** The beat's drawing, re-rendered every frame while it plays and on the life clock while it holds. */
function LiveScene({ w, h, inset }: { w: number; h: number; inset: { l: number; t: number; b: number } }) {
  const s = useLoop()
  const life = useLife()
  if (!beatOf(s.at) || w <= 0) return null
  const { view } = stageView(w, h, inset)
  const hand = handoffOf(s)
  return (
    <>
      <BeatDrawing key={s.at} at={s.at} t={s.t} step={s.step} life={life} view={view} uid={`lp${s.at}`} />
      {hand !== null && <Leaving from={s.at - 1} to={s.at} p={hand} life={life} view={view} w={w} />}
      <EdgeBox k={edgeOf(s)} />
    </>
  )
}

/**
 * The hand-off (B14 ENGINE): beat `from`'s end frame over beat `to`'s first 300 ms, fading out; a picture of `t`, so the
 * capture films it exactly. When both beats name their anchors (from's handOut, to's handIn) the frame also moves and
 * scales so the thing it ends on lands where the next beat takes it up. It sits in the scene box, under the band.
 */
function Leaving({ from, to, p, life, view, w }: { from: number; to: number; p: number; life: number; view: View; w: number }) {
  // Its words leave first, gone WORDS_OUT_MS in, before the pictures cross: the pictures (words hidden) fade over the
  // whole hand-off, and a copy of the frame with only its words over the first WORDS_OUT_MS. The copy is the browser's
  // clone of the drawing made once on the first frame (its life held there), not a second React drawing on every frame.
  const pics = useRef<HTMLDivElement>(null)
  const words = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const svg = pics.current?.querySelector('svg')
    if (svg && words.current) words.current.replaceChildren(svg.cloneNode(true))
  }, [from])
  const a = beatOf(from)
  const b = beatOf(to)
  if (!a || !b) return null
  const e = p * p * (3 - 2 * p)
  const wq = Math.min(1, (p * HANDOFF_MS) / WORDS_OUT_MS)
  const we = 1 - wq * wq * (3 - 2 * wq)
  const layers = (
    <>
      <div ref={pics} className="lp-leaving-pics">
        <BeatDrawing at={from} t={lengthOf(from)} step={a.steps.length - 1} life={life} view={view} uid={`lpl${from}`} />
      </div>
      <div ref={words} className="lp-leaving-words" style={we > 0.001 ? { opacity: we } : { display: 'none' }} />
    </>
  )
  let transform: string | undefined
  if (a.handOut && b.handIn) {
    const [ox, oy] = toPx(view, w, a.handOut.x, a.handOut.y)
    const [ix, iy] = toPx(view, w, b.handIn.x, b.handIn.y)
    const sc = a.handOut.s > 0 ? 1 + (b.handIn.s / a.handOut.s - 1) * e : 1
    transform = `translate(${((ix - ox) * e).toFixed(1)}px, ${((iy - oy) * e).toFixed(1)}px) scale(${sc.toFixed(4)})`
    return (
      <div className="lp-leaving" style={{ opacity: 1 - e, transform, transformOrigin: `${ox.toFixed(1)}px ${oy.toFixed(1)}px` }} aria-hidden="true">
        {layers}
      </div>
    )
  }
  return (
    <div className="lp-leaving" style={{ opacity: 1 - e }} aria-hidden="true">
      {layers}
    </div>
  )
}

/** LOOP's arrival on the life clock. */
function LiveArrival() {
  const life = useLife()
  return <Arrival life={life} years={1} onStop={(n) => loopGo(n, 0, true)} hook={hookOf()} />
}

/** One small mark per step, and the hairline: how much of the step is left. */
function Marks({ at }: { at: number }) {
  const s = useLoop()
  const b = beatOf(at)
  if (!b) return null
  const [start, end] = spanOf(at, s.step)
  const left = s.state === 'playing' && end > start ? Math.max(0, Math.min(1, (end - s.t) / (end - start))) : 0
  return (
    <>
      <ol className="lp-marks" aria-label={`Step ${s.step + 1} of ${b.steps.length}`}>
        {b.steps.map((_, i) => <li key={i} className={i < s.step ? 'done' : i === s.step ? (s.state === 'held' ? 'done on' : 'on') : ''} />)}
      </ol>
      <div className="lp-hair" aria-hidden="true"><i style={{ transform: `scaleX(${left.toFixed(4)})` }} /></div>
    </>
  )
}

/** The one Ring, placed between its thumbnail box and its large box by k. */
function FloatingRing(p: { thumb: Box; large: Box; at: number; own: HTMLElement | null }) {
  const k = useRingK()
  const move = useRingMove()
  const life = useLife()
  const { state } = useLoopAt()
  const lit = useLoopFact((s) => ringStop(s))
  const years = useLoopFact((s) => yearsOf(s))
  const quiet = useLoopFact((s) => ringQuiet(s))
  const scale = useLoopFact((s) => ringScale(s))
  const yearsShown = useLoopFact((s) => ringYears(s))
  const named = useLoopFact((s) => ringWords(s))
  const settled = k >= 0.999
  // On the arrival and the closing page their own ring is the loop once k has landed. A closing page with no ring of its
  // own (round 1's Future) gets none: the loop never sits over its words.
  const hidden = ((p.at === 0 || p.at >= CLOSING) && settled && Boolean(p.own)) || (p.at >= CLOSING && !p.own)
  // Their own ring hides while ours moves (no frame shows two loops).
  useLayoutEffect(() => {
    if (p.own) p.own.style.visibility = (p.at === 0 || p.at >= CLOSING) && !settled ? 'hidden' : ''
  }, [p.own, p.at, settled])
  if (hidden) return null
  // The box on its path (flight.ts): an arc with an overshoot and a settle, or a growth in place inside a beat.
  // A step's ring.scale sizes the large loop about its centre (inside the beats; 1 by default).
  const large = scale === 1 ? p.large : { ...p.large, d: p.large.d * scale }
  const { x, y, d, o } = ringBox(p.thumb, large, move)
  const small = k < 0.5
  // Flying into the closing page, the ring's own year row stays off from the first frame: the closing page's column heads
  // take the years (LOOP flies its three year marks there), so the years never show twice.
  // A step's ring.years false fades the row out (LOOP's Ring takes its opacity, 0 to 1).
  const yearRow = p.at >= CLOSING ? 0 : yearsShown * named >= 1 ? undefined : yearsShown * named
  return (
    <div className={`lp-ring${small ? ' small' : ''}${named < 1 ? ' lp-wout' : ''}`}
      style={{ left: x - d / 2, top: y - d / 2, width: d, height: d, opacity: o < 1 ? o : undefined, ['--lp-w' as string]: named < 1 ? named.toFixed(3) : undefined }}
      onClick={small ? () => loopGo(0, 0, false) : undefined} role={small ? 'button' : undefined} aria-label={small ? 'Back to the loop' : undefined}>
      <Ring k={k} at={lit} state={state} life={life} years={years} yearRow={yearRow} quiet={quiet} onStop={k > 0.9 ? (n) => loopGo(n, 0, true) : undefined} />
    </div>
  )
}

export default function LoopPanel(p: { head?: LoopHead }) {
  const { at, step, state } = useLoopAt()
  const again = useLoopFact((s) => s.again)
  const reduced = useReduced()
  const [ref, [W, H]] = useBox<HTMLDivElement>()
  const root = useRef<HTMLDivElement | null>(null)
  const [railL, setRailL] = useState(0)
  const arrRef = useRef<HTMLDivElement | null>(null)
  const futRef = useRef<HTMLDivElement | null>(null)
  const [own, setOwn] = useState<HTMLElement | null>(null)
  const [arrBox, setArrBox] = useState<Box | null>(null)
  const [futBox, setFutBox] = useState<Box | null>(null)
  const narrow = W > 0 && W < 700

  // Life runs while the chapter is mounted and in view.
  useEffect(() => {
    holdLife(true)
    const el = root.current
    let io: IntersectionObserver | undefined
    if (el && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver((e) => lifeVisible(e.some((x) => x.isIntersecting)), { threshold: 0.05 })
      io.observe(el)
    }
    return () => { holdLife(false); io?.disconnect() }
  }, [])

  // How far the stage stands from the window's left edge (the rail): the scene reaches back to it.
  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const l = Math.max(0, Math.round(el.getBoundingClientRect().left + (window.scrollX || 0)))
    setRailL((v) => (v === l ? v : l))
  }, [W, H])

  // Where the arrival's and the closing page's own ring stand (the large box the floating ring moves to and from).
  useLayoutEffect(() => {
    const host = at === 0 ? arrRef.current : at >= CLOSING ? futRef.current : null
    const el = ringIn(host)
    setOwn(el)
    const r0 = root.current?.getBoundingClientRect()
    if (el && r0) {
      const r = el.getBoundingClientRect()
      const box = { x: r.left - r0.left + r.width / 2, y: r.top - r0.top + r.height / 2, d: Math.min(r.width, r.height) }
      if (box.d > 0) (at === 0 ? setArrBox : setFutBox)((b) => (b && Math.abs(b.x - box.x) < 1 && Math.abs(b.y - box.y) < 1 && Math.abs(b.d - box.d) < 1 ? b : box))
    }
  }, [at, W, H])

  const setRoot = (el: HTMLDivElement | null) => { root.current = el; ref(el) }

  if (W === 0) return <div ref={setRoot} className="lp-root" />
  if (narrow) {
    return (
      <div ref={setRoot} className="lp-root lp-narrow">
        {p.head && <Head head={p.head} />}
        <p className="lp-sim">{MODEL_LABEL}</p>
        <Posters />
        <div className="lp-narrow-future"><Future arrived={false} still /></div>
      </div>
    )
  }

  const m = stageMeasures(W, H)
  const beat = Boolean(beatOf(at))
  const mode = at === 0 ? 'arrival' : at >= CLOSING ? 'closing' : 'beat'
  // The scene box: the whole stage plus the strip under the rail.
  const sceneW = W + railL
  const inset = { l: railL + 12, t: m.band, b: m.foot }
  const sv = stageView(sceneW, H, inset)
  const [rcx, rcy] = toPx(sv.view, sceneW, RING_STAGE.x, RING_STAGE.y)
  const stageRing: Box = { x: rcx - railL, y: rcy, d: 2 * RING_STAGE.r * sv.s }
  const thumb: Box = { x: 18 + m.thumb / 2, y: m.band / 2, d: m.thumb }
  const arrFallback: Box = { x: m.headW + (W - m.headW) / 2, y: (H - m.foot) * 0.46, d: Math.min(W - m.headW - 48, (H - m.foot) * 0.72) }
  // The large box: the arrival's ring for the arrival and beat 1's first step (it shrinks from there), the closing page's
  // ring there, and the stage's own place (RING_STAGE) inside a beat.
  const large = at === 0 || (at === 1 && step === 0) ? arrBox ?? arrFallback : at >= CLOSING ? futBox ?? stageRing : stageRing
  // Where the large ring's box stands on beat 1's first frame, in the scene box's px, with beat 1's view: the arrival's
  // three report lights map from it into beat 1's units (engine/arrival.ts, arrivalLightsOnStage).
  if (at === 0 || (at === 1 && step === 0)) setArrivalGeom({ x: large.x + railL, y: large.y, d: large.d, view: sv.view, boxW: sceneW })
  // The ring's boxes and the beat's view, for ringStopOnStage (engine/ringstop.ts): where any stop stands in a beat's units.
  setStageGeom({ thumb, large, railL, view: sv.view, boxW: sceneW })

  return (
    <div ref={setRoot} className={`lp-root lp-stage lp-${mode}`} data-at={at} data-step={step} data-state={state}
      style={{ ['--lp-band' as string]: `${m.band}px`, ['--lp-thumb' as string]: `${m.thumb}px`, ['--lp-foot' as string]: `${m.foot}px` }}>
      {beat && (
        <div className="lp-scenebox" style={{ left: -railL, width: sceneW }}>
          <LiveScene w={sceneW} h={H} inset={inset} />
        </div>
      )}
      {/* The grain, once over the whole stage (and the strip under the rail), under the band, the ring and the words. */}
      <GrainBox style={{ left: -railL, width: sceneW }} />
      {beat && (
        <div className="lp-band" key={`band${at}`}>
          <div className="lp-band-words" key={`w${at}`}>
            <h3 className="lp-title">{titleOf(at)}</h3>
            <BandLine at={at} step={step} />
          </div>
          <Marks at={at} />
        </div>
      )}
      {at === 0 && (
        <>
          {p.head && (
            <div className="lp-head" style={{ width: m.headW }}>
              <Head head={p.head} start={() => loopGo(1, 0, true)} />
            </div>
          )}
          <div ref={arrRef} className="lp-arrivalbox" style={{ left: m.headW }}>
            <LiveArrival />
            <EdgeBox k={1} />
          </div>
        </>
      )}
      {at >= CLOSING && (
        <div ref={futRef} className="lp-futurebox">
          <Future arrived={!again} still={reduced || again} />
          <EdgeBox k={1} />
        </div>
      )}
      <FloatingRing thumb={thumb} large={large} at={at} own={own} />
      <p className="lp-foot">{MODEL_LABEL}</p>
    </div>
  )
}

/**
 * The step's line under the beat's title. A beat change brings the whole band in (keyed by the beat); a step change inside
 * a beat keeps the title still and crosses only the line: the last step's line fades out where the new one fades in.
 */
function BandLine({ at, step }: { at: number; step: number }) {
  const last = useRef({ at, step })
  const prev = useRef<{ at: number; step: number } | null>(null)
  if (last.current.at !== at || last.current.step !== step) {
    prev.current = last.current.at === at ? last.current : null
    last.current = { at, step }
  }
  const p = prev.current
  return (
    <div className="lp-lines">
      {p && <p className="lp-line lp-line-out" key={`o${p.step}`} aria-hidden="true">{lineOf(p.at, p.step)}</p>}
      <p className="lp-line lp-line-in" key={`i${step}`}>{lineOf(at, step)}</p>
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
        {start && <button type="button" className="btn primary lp-start" onClick={start}>{startWord()}</button>}
        {head.actions}
      </div>
      {head.note}
    </div>
  )
}
