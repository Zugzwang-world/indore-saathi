// Beat 6, "Ask it about the next summit" (B14 S4): the founder's most important screen (R59). It says: tonight becomes
// one more night in the city's memory; after ninety days of nights like it, the same question gets a plan; so at the next
// summit the crews are in place first. Three steps (time.ts; docs/loop2/lanes/S4.md): memory.tsx, question.tsx,
// ready.tsx; the beat's own props in props.tsx; the cast through cast.tsx. A picture of `t` (and of `life` for idle
// motion only). Every digit through fig() or summit; every label through say().
import type { ReactElement } from 'react'
import type { SceneArgs, SceneModule, Step } from '../../engine/types'
import { FOLD, Memory, MemorySky } from './memory'
import { Question, leanOf } from './question'
import { Ready, openOf } from './ready'
import { LEAVE, ph } from './ease'
import { END, M, Q, R, START } from './time'
import { RING_SCALE } from './props'

const steps: Step[] = [
  { id: 'memory', end: END[0], keys: [M.born, M.landed + 300, M.lap + 1000, M.figure], figureAt: M.figure, ring: { large: true, at: M.ring, dur: M.ringDur, year: M.figure, quiet: { at: M.figure - 600, dur: 600, k: 0.75 }, scale: RING_SCALE, yearsLit: { at: M.figure - 200, dur: 600, to: 2 } } },
  { id: 'day1-day90', end: END[1], keys: [Q.ask, Q.day1 + 1500, Q.figure], figureAt: Q.figure, ring: { large: false, at: 100, dur: 1000 } },
  { id: 'in-place', end: END[2], keys: [R.open + 900, R.traffic + 700, R.arrive + 900, R.honest + 500, R.proof + 800], figureAt: R.figure },
]

/** Which step's picture to draw: the step on screen while t is inside it, else the one t falls in. */
function stepOf(t: number, step: number): number {
  if (step >= 0 && step < 3 && t >= START[step] && t <= END[step]) return step
  return t < END[0] ? 0 : t < END[1] ? 1 : 2
}

function Scene(a: SceneArgs): ReactElement {
  const { t, life, view, uid, fig, say, summit } = a
  const k = stepOf(t, a.step)
  if (k === 0) {
    return (
      <g>
        <MemorySky view={view} uid={uid} />
        <Memory t={t} life={life} view={view} uid={uid} />
      </g>
    )
  }
  const open = k === 2 ? openOf(t) : 0
  const away = k === 2 ? ph(t, R.open, 150, LEAVE) : 0
  return (
    <g>
      <MemorySky view={view} uid={uid} />
      <g transform={leanOf(Math.min(t, END[1]), open)}>
        <Question t={Math.min(t, k === 2 ? R.open : t)} life={life} view={view} uid={uid} fig={fig} say={say} summit={summit} away={away} step3={k === 2} />
        {k === 2 && <Ready t={t} life={life} view={view} uid={uid} fig={fig} say={say} summit={summit} />}
      </g>
    </g>
  )
}

const beat: SceneModule = {
  steps,
  Scene,
  // Beat 5's hold hands in BCC lit and calm; the evening folds at the hall's door.
  handIn: { x: FOLD.x, y: FOLD.y, s: 1 },
}

export default beat
