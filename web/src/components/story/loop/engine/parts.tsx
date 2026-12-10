// B16 (the lead, T+0): a beat drawn as parts, one per step, each in its own lane's folder (b5/answers/, b5/cover/,
// b6/closes/, b6/result/, b6/aim/). A part's `t` is ms from its own step's start; the beat's index composes the parts in
// order with `beatOfParts`. A part may draw past its own length while the next step plays on ("hold": false).
import type { ReactElement } from 'react'
import type { Anchor, SceneArgs, SceneModule, Step } from './types'

export interface Part {
  /** loop.json's id for the step. */
  id: string
  /** The step's length at rate 1 (ms): its cue sheet's `len`. */
  len: number
  /** Two to four storyboard moments, ms from the step's start (the last is usually `len`). */
  keys: number[]
  /** When the step's figure has landed, ms from the step's start: at least 2000 ms before `len`. */
  figureAt: number
  /** The engine's Step.ring for this step (its times are already from the step's start). */
  ring?: Step['ring']
  /** A picture of the step: `t` is ms from the step's start. */
  Scene: (a: SceneArgs) => ReactElement
}

/** A beat from its parts, in order: each step's end is the sum of the lengths so far; the scene on screen is the part of
 *  the step on screen (or, when `t` runs past it, the part `t` falls in), drawn with its own `t`. */
export function beatOfParts(parts: Part[], extra?: { handIn?: Anchor; handOut?: Anchor }): SceneModule {
  const starts: number[] = []
  let end = 0
  const steps: Step[] = parts.map((p) => {
    const start = end
    starts.push(start)
    end += p.len
    return { id: p.id, end, keys: p.keys.map((k) => start + k), figureAt: start + p.figureAt, ...(p.ring ? { ring: p.ring } : {}) }
  })
  const partAt = (t: number, step: number) => {
    if (step >= 0 && step < parts.length && t >= starts[step] && t <= steps[step].end) return step
    for (let i = 0; i < parts.length; i++) if (t <= steps[i].end) return i
    return parts.length - 1
  }
  function Scene(a: SceneArgs): ReactElement {
    const i = partAt(a.t, a.step)
    const P = parts[i].Scene
    return <P {...a} t={a.t - starts[i]} step={i} />
  }
  return { steps, Scene, ...(extra ?? {}) }
}

/** A stand-in part (the lead, T+0): the step's name and a progress bar on the dark backdrop, until its lane lands it. */
export function stubPart(id: string, len: number, name: string, ring?: Step['ring']): Part {
  function Scene({ t, view: v }: SceneArgs): ReactElement {
    const k = Math.max(0, Math.min(1, t / len))
    return (
      <g>
        <rect x={v.x} y={v.y} width={v.w} height={v.h} fill="#1b1530" />
        <text x={800} y={380} textAnchor="middle" fontFamily="Nunito, system-ui, sans-serif" fontWeight={800} fontSize={64} fill="#f4e9d8">{name}</text>
        <text x={800} y={450} textAnchor="middle" fontFamily="Nunito, system-ui, sans-serif" fontWeight={600} fontSize={34} fill="rgba(244,233,216,0.55)">{id} (being built)</text>
        <rect x={400} y={520} width={800} height={10} rx={5} fill="rgba(244,233,216,0.18)" />
        <rect x={400} y={520} width={800 * k} height={10} rx={5} fill="#f2b24c" />
      </g>
    )
  }
  return { id, len, keys: [Math.round(len * 0.4), len], figureAt: len - 2000, ...(ring ? { ring } : {}), Scene }
}
