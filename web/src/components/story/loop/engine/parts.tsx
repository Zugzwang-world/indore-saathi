// B16 (the lead, T+0): a beat drawn as parts, each in its own lane's folder (b5/answers/, b5/cover/, b6/closes/,
// b6/result/, b6/aim/). A part's `t` is ms from its own start; the beat's index composes the parts in order with
// `beatOfParts`. A part may draw past its own length while the next step plays on ("hold": false).
//
// B18 (the lead, T+5; docs/briefs/B18-final-polish.md, "What the lead lays down first"): a part is one SCREEN, cut into
// BLOCKS, one press each (R99). `blocks` lists each block's id (loop.json's step id) and its `end` in ms from the screen's
// start; the last block's end is the screen's `len`. Every block is an engine Step: loopNext, loopPrev and playLoop step
// blocks exactly as they stepped round 4's steps. The screen keeps one scene and one timeline: its Scene gets `t` in ms
// from the SCREEN's start and `step` = the block on screen (0 = the first block of this screen). A part without `blocks`
// is one block (its `id`, its `len`). The read-time rule is retired inside a block: `figureAt` is optional and unchecked.
import type { ReactElement } from 'react'
import type { Anchor, SceneArgs, SceneModule, Step } from './types'
import { words } from '../figs'

/** One block of a screen: one press. */
export interface Block {
  /** loop.json's step id for this block. */
  id: string
  /** Where the block ends and holds, ms from the screen's start. The last block's end is the screen's `len`. */
  end: number
  /** The engine's Step.ring for this block (times from the block's start). */
  ring?: Step['ring']
}

export interface Part {
  /** loop.json's id for the screen's first block (and the screen's id when it has no `blocks`). */
  id: string
  /** The screen's length at rate 1 (ms): its cue sheet's `len` (= the last block's end). */
  len: number
  /** Storyboard moments, ms from the screen's start. Optional with blocks: each block's end is its key. */
  keys?: number[]
  /** Unused since B18 (the read-time rule is retired); kept so round 4's parts still compile. */
  figureAt?: number
  /** The engine's Step.ring for the screen's first block; later blocks hold large, scale, quiet and years as they stand,
   *  unless their own Block.ring says otherwise. */
  ring?: Step['ring']
  /** B18: the screen's blocks in order, one press each. Absent: one block. */
  blocks?: Block[]
  /** A picture of the screen: `t` is ms from the screen's start, `step` the block on screen (from 0). */
  Scene: (a: SceneArgs) => ReactElement
}

/** A part's blocks: its own, or one block of its whole length. */
export const blocksOf = (p: Part): Block[] => (p.blocks?.length ? p.blocks : [{ id: p.id, end: p.len, ...(p.ring ? { ring: p.ring } : {}) }])

/** A beat from its parts, in order: each step's end is the sum of the lengths so far; the scene on screen is the part of
 *  the step on screen (or, when `t` runs past it, the part `t` falls in), drawn with its own `t`. */
export function beatOfParts(parts: Part[], extra?: { handIn?: Anchor; handOut?: Anchor }): SceneModule {
  const starts: number[] = []
  const ends: number[] = []
  /** For each engine step: its part and its block inside that part. */
  const owner: { part: number; block: number }[] = []
  const steps: Step[] = []
  let base = 0
  parts.forEach((p, pi) => {
    starts.push(base)
    const bl = blocksOf(p)
    let prev = 0
    bl.forEach((b, bi) => {
      // A later block holds the screen's ring as it stands: large, scale, quiet and years repeat (the store holds a value
      // equal to the block before's still); the timed one-offs (at, dur, year, yearsLit, react) stay on the first block.
      const held = p.ring ? { large: p.ring.large, ...(p.ring.scale !== undefined ? { scale: typeof p.ring.scale === 'number' ? p.ring.scale : { at: 0, dur: 1, k: p.ring.scale.k } } : {}), ...(p.ring.quiet ? { quiet: { at: 0, k: p.ring.quiet.k } } : {}), ...(p.ring.years === false ? { years: false } : {}) } : undefined
      const ring = b.ring ?? (bi === 0 ? p.ring : held)
      const mid = Math.round(base + (prev + b.end) / 2)
      steps.push({ id: b.id, end: base + b.end, keys: [mid, base + b.end], figureAt: base + b.end, ...(ring ? { ring } : {}) })
      owner.push({ part: pi, block: bi })
      prev = b.end
    })
    base += p.len
    ends.push(base)
  })
  const partAt = (t: number, step: number) => {
    const o = owner[step]
    if (o && t >= starts[o.part] && t <= ends[o.part]) return o.part
    for (let i = 0; i < parts.length; i++) if (t <= ends[i]) return i
    return parts.length - 1
  }
  function Scene(a: SceneArgs): ReactElement {
    const i = partAt(a.t, a.step)
    const o = owner[a.step]
    // The block on screen inside this part: the step's own when it belongs here, else the block `t` falls in.
    let block = o && o.part === i ? o.block : 0
    if (!o || o.part !== i) {
      const bl = blocksOf(parts[i])
      const lt = a.t - starts[i]
      block = Math.max(0, bl.findIndex((b) => lt <= b.end))
    }
    const P = parts[i].Scene
    return <P {...a} t={a.t - starts[i]} step={block} />
  }
  return { steps, Scene, ...(extra ?? {}) }
}

/** A stand-in screen (the lead): its name, the block on screen and a progress bar on the dark backdrop, until its lane
 *  lands it. `ids`: its blocks' ids; each block is `blockMs` long. */
export function stubScreen(ids: string[], name: string, blockMs = 1500, ring?: Step['ring']): Part {
  const blocks: Block[] = ids.map((id, i) => ({ id, end: (i + 1) * blockMs }))
  const len = blocks[blocks.length - 1].end
  function Scene({ t, step, view: v }: SceneArgs): ReactElement {
    const k = Math.max(0, Math.min(1, t / len))
    return (
      <g>
        <rect x={v.x} y={v.y} width={v.w} height={v.h} fill="#1b1530" />
        <text x={800} y={380} textAnchor="middle" fontFamily="Nunito, system-ui, sans-serif" fontWeight={800} fontSize={64} fill="#f4e9d8">{name}</text>
        <text x={800} y={450} textAnchor="middle" fontFamily="Nunito, system-ui, sans-serif" fontWeight={600} fontSize={34} fill="rgba(244,233,216,0.55)">{blocks[step]?.id ?? ''} (being built)</text>
        <rect x={400} y={520} width={800} height={10} rx={5} fill="rgba(244,233,216,0.18)" />
        <rect x={400} y={520} width={800 * k} height={10} rx={5} fill="#f2b24c" />
      </g>
    )
  }
  return { id: ids[0], len, blocks, ...(ring ? { ring } : {}), Scene }
}

/** A stand-in part (the lead, B16 T+0): the step's name and a progress bar on the dark backdrop, until its lane lands it. */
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
  return { id, len, keys: [Math.round(len * 0.4), len], ...(ring ? { ring } : {}), Scene }
}

// ---- B18: a screen's blocks from loop.json ---------------------------------------------------------------------------

const LW = words as unknown as { beats?: { steps?: { id?: string; screen?: string }[] }[] }

/** loop.json's block ids for screen `screen` of beat `beat` (1 to 6), in order. */
export function screenIds(beat: number, screen: string): string[] {
  return (LW.beats?.[beat - 1]?.steps ?? []).filter((s) => s.screen === screen).map((s) => s.id ?? '')
}

/** A lane's part as screen `screen` of beat `beat`: kept as it is when its blocks already match loop.json's ids for that
 *  screen; otherwise (a round 4 part not yet rebuilt) its whole length is cut into equal blocks with loop.json's ids, so
 *  the chapter steps one press a block from the start (the lead's stand-in until the lane lands). */
export function asScreen(p: Part, beat: number, screen: string): Part {
  const ids = screenIds(beat, screen)
  if (!ids.length) return p
  const own = p.blocks ?? []
  if (own.length === ids.length && own.every((b, i) => b.id === ids[i])) return p
  if (own.length === ids.length) return { ...p, blocks: own.map((b, i) => ({ ...b, id: ids[i] })) }
  const step = p.len / ids.length
  const blocks: Block[] = ids.map((id, i) => ({ id, end: i === ids.length - 1 ? p.len : Math.round(step * (i + 1)), ...(i === 0 && p.ring ? { ring: p.ring } : {}) }))
  const Scene = p.Scene
  return { ...p, id: ids[0], blocks, Scene: (a: SceneArgs) => <Scene {...a} step={0} /> }
}
