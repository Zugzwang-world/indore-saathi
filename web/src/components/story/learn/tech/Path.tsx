// B12 BUILT, frame 8 (R38): one report's journey as a single path across the screen. Two rows joined by a turn on
// the right, so the twelve stops of journey/steps.ts read left to right, then back. The report's dot travels it:
// the frame's step is the stop. Left alone, it moves on by itself (about 20 s for all twelve); the presenter's own
// key takes over and it then waits for him. An AI stop is a sand diamond with its model's chip (a logo slot, a
// monogram this round); a code stop is a ring. A stop's line shows only while the dot is on it. Everything is drawn
// in code; positions are computed in CSS pixels from the measured box, so the type keeps its size at every screen.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { CountUp, framesNext, useFrame } from '../Frame'
import { G } from '../../glyphs'
import { reducedMotion } from '../reveal'
import { STEPS, beatId, type JourneyStep } from '../journey/steps'
import { CHIPS, fullName, useModels, type Named, type Slot } from './models'
import numbersRaw from '../../../../../content/numbers.json'

const NUM = numbersRaw as unknown as Record<string, string | undefined>
const N = STEPS.length
const HOP_MS = 650
const AUTO_MS = 650
const LEAD = 56
/** Half the width of the voice chip under "Heard" ("Eleven v4 Turbo" at 18 px with its logo slot). */
const VOICE_HALF = 100

interface Geo { W: number; H: number; x0: number; xR: number; sp: number; y1: number; y2: number; r: number; arc: number; total: number }

function geo(W: number, H: number): Geo {
  const y1 = Math.round(Math.min(H * 0.3, 176))
  const y2 = Math.round(H * 0.72)
  const r = (y2 - y1) / 2
  // Wide enough on the left for the voice chip under "Heard".
  const x0 = Math.round(Math.max(VOICE_HALF + 8, Math.min(124, W * 0.08)))
  const xR = Math.round(W - r - 28)
  const sp = (xR - x0) / 5
  const arc = Math.PI * r
  return { W, H, x0, xR, sp, y1, y2, r, arc, total: LEAD + 5 * sp + arc + 5 * sp }
}

/** The distance along the path to stop i (-1: the path's start, where the report comes in). */
const lenAt = (g: Geo, i: number) => (i < 0 ? 0 : i < 6 ? LEAD + i * g.sp : LEAD + 5 * g.sp + g.arc + (i - 6) * g.sp)

function pointAt(g: Geo, L: number): [number, number] {
  const a = LEAD + 5 * g.sp
  if (L <= a) return [g.x0 - LEAD + L, g.y1]
  if (L <= a + g.arc) {
    const t = (L - a) / g.r
    return [g.xR + g.r * Math.sin(t), g.y1 + g.r - g.r * Math.cos(t)]
  }
  return [g.xR - (L - a - g.arc), g.y2]
}

const stopXY = (g: Geo, i: number) => pointAt(g, lenAt(g, i))

/** The chips at each AI stop (chips.json `ai`), by stop id, nearest the stop first. Saathi's spoken voice sits with
 *  "Heard" (the voice that answers): none of the twelve stops is the reply itself (the lead's fix, 14:20). */
const CHIPS_AT = new Map<string, typeof CHIPS.ai>()
for (const c of CHIPS.ai) CHIPS_AT.set(c.stop, [...(CHIPS_AT.get(c.stop) ?? []), c])

function who(s: JourneyStep, m: Record<Slot, Named>): string | null {
  switch (s.id) {
    case 'heard': {
      const both = m.stt.via && m.stt.via === m.tts_live.via
      return both
        ? `${m.stt.name} hears you, ${m.tts_live.name} speaks Saathi’s answer, both through ${m.stt.via}.`
        : `${fullName(m.stt)} hears you; ${fullName(m.tts_live)} speaks Saathi’s answer.`
    }
    case 'understood':
    case 'photo': return `${m.understand.name}, ${s.effort ?? 'medium'} effort`
    case 'chief': {
      // steps.ts: "medium, high to edit the plan"
      const [first, ...rest] = (s.effort ?? 'medium').split(', ')
      return `${m.plan.name}, ${first} effort${rest.length ? `, ${rest.join(', ')}` : ''}. The agents’ own lines are plain code.`
    }
    case 'model': return s.ids ?? null
    default: return null
  }
}

/** The sorter's measured result (numbers.json), shown at the "understood" stop; null when a number is missing. */
const SORT = NUM.SORT_RIGHT_N && NUM.SORT_N && NUM.BENCH_DATE ? { right: Number(NUM.SORT_RIGHT_N), n: Number(NUM.SORT_N), date: NUM.BENCH_DATE } : null

function useBox<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [box, setBox] = useState<{ w: number; h: number } | null>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const read = () => { const r = el.getBoundingClientRect(); if (r.width > 0) setBox((b) => (b && Math.abs(b.w - r.width) < 1 && Math.abs(b.h - r.height) < 1 ? b : { w: r.width, h: r.height })) }
    read()
    if (typeof ResizeObserver !== 'function') return
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, box] as const
}

/** Most of the frame is on screen (so the frame's keys act on it): the auto-run may step it. */
function onScreen(el: Element | null) {
  const f = el?.closest('[data-frame]')
  if (!f) return false
  const r = f.getBoundingClientRect()
  const vh = window.innerHeight || 1
  return Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0)) / Math.min(vh, Math.max(1, r.height)) >= 0.6
}

export function Path() {
  const { active, step, done } = useFrame()
  const { models } = useModels()
  const [ref, box] = useBox<HTMLDivElement>()
  const dotRef = useRef<HTMLDivElement>(null)
  const trailRef = useRef<SVGPathElement>(null)
  const [still] = useState(reducedMotion)
  const at = Math.min(N - 1, Math.max(0, step))
  const shown = useRef<number | null>(null)
  const expect = useRef<number | null>(null)
  const [manual, setManual] = useState(still)
  // A phone (C12): every stop as a list, every line shown; the path needs a stage-sized box.
  const narrow = !!box && (box.w < 700 || box.h < 300)
  const g = box && !narrow ? geo(box.w, box.h) : null

  // Any step the auto-run did not ask for (his key, his back key, "Do it for me") hands the frame to him.
  const seenStep = useRef(step)
  useEffect(() => {
    if (step === seenStep.current) return
    seenStep.current = step
    if (expect.current !== step) setManual(true)
    expect.current = null
  }, [step])

  // The dot travels from the stop it showed to the frame's stop, along the path; the travelled part lights.
  useEffect(() => {
    if (!g || !dotRef.current || !trailRef.current) return
    const from = shown.current
    shown.current = at
    const dot = dotRef.current
    const trail = trailRef.current
    const L1 = lenAt(g, at)
    const [x1, y1] = pointAt(g, L1)
    dot.style.transform = `translate(${x1}px, ${y1}px)`
    trail.style.strokeDasharray = `${g.total} ${g.total}`
    trail.style.strokeDashoffset = `${g.total - L1}`
    if (still || from === at || typeof dot.animate !== 'function') return
    const L0 = lenAt(g, from === null ? -1 : from)
    const frames: Keyframe[] = []
    const n = 18
    for (let k = 0; k <= n; k++) {
      const [x, y] = pointAt(g, L0 + ((L1 - L0) * k) / n)
      frames.push({ transform: `translate(${x}px, ${y}px)` })
    }
    const ms = from === null ? HOP_MS + 250 : HOP_MS
    const ease = 'cubic-bezier(.45,0,.2,1)'
    const a = dot.animate(frames, { duration: ms, easing: ease, delay: from === null ? 700 : 0, fill: 'backwards' })
    const b = trail.animate([{ strokeDashoffset: `${g.total - L0}` }, { strokeDashoffset: `${g.total - L1}` }], { duration: ms, easing: ease, delay: from === null ? 700 : 0, fill: 'backwards' })
    return () => { a.cancel(); b.cancel() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, g?.W, g?.H, still])

  // Left alone, the report moves on by itself; the last stop waits for his key.
  useEffect(() => {
    if (!active || !done || manual || still || narrow || !box || at >= N - 1) return
    const t = window.setTimeout(() => {
      if (!onScreen(ref.current)) return
      expect.current = at + 1
      if (!framesNext()) expect.current = null
    }, AUTO_MS)
    return () => window.clearTimeout(t)
  }, [active, done, manual, still, narrow, box, at, ref])

  const cur = STEPS[at]
  const end = at === N - 1
  const [cx, cy] = g ? stopXY(g, at) : [0, 0]
  const row1 = at < 6
  const lineStyle: CSSProperties | undefined = g
    ? {
        // Left of the turn on the right, so the line never crosses the path.
        // ...and clear of the voice chip under "Heard" for the stops whose line would sit over it.
        left: Math.max(at === 0 || at === N - 1 ? g.x0 + VOICE_HALF + 16 : 0, Math.min(g.xR - 16 - Math.min(620, g.W * 0.48), cx - 40)),
        ...(row1 ? { top: g.y1 + 40 } : { bottom: g.H - g.y2 + (end ? 92 : 40) }),
        width: Math.min(620, g.W * 0.48),
      }
    : undefined
  const w = who(cur, models)
  const back = g ? (() => {
    const [ax, ay] = stopXY(g, N - 1)
    const [bx] = stopXY(g, 9)
    const h = Math.min(70, (g.y2 - g.y1) * 0.36)
    return `M ${ax} ${ay - 22} C ${ax} ${ay - h - 22}, ${bx} ${ay - h - 22}, ${bx} ${ay - 24}`
  })() : ''

  return (
    <div ref={ref} className={`bt-path${narrow ? ' bt-narrow' : ''}`} aria-label="One report’s journey, stop by stop">
      {narrow && (
        <ol className="bt-list">
          {STEPS.map((s) => {
            const line = who(s, models)
            return (
              <li key={s.id} className={`bt-${s.kind}${s.id === 'model' ? ' bt-model' : ''}`}>
                <span className="bt-node"><G name={s.icon} size={18} /></span>
                <span>
                  <b>{s.title}</b>
                  {(CHIPS_AT.get(s.id) ?? []).map((c) => { const m = models[c.model]; return <span key={c.model} className="bt-chip"><span className="bt-logo" aria-hidden="true">{m.mono}</span>{m.short}</span> })}
                  <span className="bt-list-l">{s.line}</span>
                  {line && <span className="bt-list-w">{line}</span>}
                </span>
              </li>
            )
          })}
        </ol>
      )}
      {g && (
        <>
          <svg className="bt-svg" width={g.W} height={g.H} viewBox={`0 0 ${g.W} ${g.H}`} aria-hidden="true">
            <path className="bt-base" d={`M ${g.x0 - LEAD} ${g.y1} L ${g.xR} ${g.y1} A ${g.r} ${g.r} 0 0 1 ${g.xR} ${g.y2} L ${g.x0} ${g.y2}`}
              style={{ strokeDasharray: g.total, '--len': g.total } as CSSProperties} />
            <path ref={trailRef} className="bt-trail" d={`M ${g.x0 - LEAD} ${g.y1} L ${g.xR} ${g.y1} A ${g.r} ${g.r} 0 0 1 ${g.xR} ${g.y2} L ${g.x0} ${g.y2}`} />
            {end && <path className="bt-back" d={back} />}
          </svg>

          <ol className="bt-stops">
            {STEPS.map((s, i) => {
              const [x, y] = stopXY(g, i)
              const state = i === at ? ' is-at' : i < at ? ' is-past' : ''
              return (
                <li key={s.id} data-beat={beatId(s.id)} className={`bt-stop bt-${s.kind}${s.id === 'model' ? ' bt-model' : ''}${i < 6 ? ' bt-up' : ' bt-down'}${state}`}
                  style={{ left: x, top: y, '--i': i } as CSSProperties} aria-current={i === at ? 'step' : undefined}>
                  <span className="bt-node"><G name={s.icon} size={i === at ? 24 : 20} /></span>
                  <span className="bt-lab" style={{ width: Math.max(120, g.sp - 14) }}>
                    <b>{s.title}</b>
                    {(CHIPS_AT.get(s.id) ?? []).filter((c) => !c.below).map((c) => {
                      const m = models[c.model]
                      return (
                        <span key={c.model} className="bt-chip" title={`${fullName(m)}: ${c.role}`}>
                          <span className="bt-logo" data-logo={m.logo ?? ''} aria-hidden="true">{m.mono}</span>
                          {m.short}
                        </span>
                      )
                    })}
                  </span>
                  {/* Saathi's voice: the answer goes back out from "Heard", so its chip hangs under the stop on a stem. */}
                  {(CHIPS_AT.get(s.id) ?? []).filter((c) => c.below).map((c) => {
                    const m = models[c.model]
                    return (
                      <span key={c.model} className="bt-under">
                        <span className="bt-chip bt-chip-voice" title={`${fullName(m)}: ${c.role}`}>
                          <span className="bt-logo" data-logo={m.logo ?? ''} aria-hidden="true">{m.mono}</span>
                          {m.short}
                        </span>
                      </span>
                    )
                  })}
                </li>
              )
            })}
          </ol>

          <div ref={dotRef} className="bt-dot" aria-hidden="true" />

          <div key={at} className={`bt-say${row1 ? ' bt-say-1' : ' bt-say-2'}`} style={lineStyle} aria-live="polite">
            <p className="bt-say-l">{cur.line}</p>
            {w && <p className="bt-say-w">{w}</p>}
            {cur.id === 'understood' && SORT && (
              <p className="bt-say-n"><b><CountUp to={SORT.right} ms={900} /></b> of {SORT.n} test notes sorted right ({SORT.date})</p>
            )}
          </div>
          {end && (
            <p className="bt-backline" style={{ left: stopXY(g, 9)[0] + 36, top: g.y2 - 74 }}>
              Then back to the chief, who ranks tomorrow’s crews.
            </p>
          )}
        </>
      )}
    </div>
  )
}
