// The six beats in order (B14 ENGINE). Each scene lane adds its beat as a folder with an index.tsx whose default export is a
// SceneModule (loop/scenes/b1/index.tsx ... b6/index.tsx): found here by glob, so no lane edits this file. A beat not yet
// there is a stub with its steps at their natural lengths (the brief's "The steps") and the step ids from loop.json.
import { words } from '../figs'
import type { SceneModule, Step } from '../engine/types'
import { stubBeat, stubSteps } from './stub'

const found = import.meta.glob<{ default?: SceneModule }>('./b*/index.tsx', { eager: true })

/** Natural lengths (ms, at rate 1) and fallback ids for each beat's steps (appendix A). */
const STUBS: { name: string; lens: number[]; ids: string[] }[] = [
  { name: 'Summit night at BCC', lens: [8000, 7000], ids: ['three-reports', 'one-chief'] },
  // B15: beats 2 and 3 are one step each, beat 4 two (docs/briefs/B15-loop-round-3.md, "The chapter, press by press").
  { name: 'Each report becomes signals', lens: [13000], ids: ['signals'] },
  { name: 'Six months of Indore, simulated', lens: [16000], ids: ['history'] },
  // B16: beat 4 the tree read and the climb; beat 5 the answer and the crews; beat 6 the loop closed, the result, 2036
  // (docs/briefs/B16-loop-round-4.md, "The chapter, press by press"). Beats 5 and 6 are composed from parts
  // (engine/parts.tsx), so these stand-ins only show if an index.tsx is missing.
  { name: 'Decision trees learn the patterns', lens: [20000, 10000], ids: ['one-tree', 'climb'] },
  { name: 'Crews go out before the complaints', lens: [20000, 16000], ids: ['answers', 'crews'] },
  { name: 'The loop closes', lens: [20000, 18000, 8000], ids: ['closes', 'result', 'aim'] },
]

const W = words as unknown as { beats?: { steps?: { id?: string }[] }[] }

function stub(n: number): SceneModule {
  const s = STUBS[n - 1]
  const ids = s.ids.map((id, i) => W.beats?.[n - 1]?.steps?.[i]?.id || id)
  const steps = stubSteps(s.lens, ids)
  // Beat 6 step 1: the loop grows large at the stage's centre for the closing lap (the lead's Step.ring).
  if (n === 6) steps[0] = { ...steps[0], ring: { large: true, at: 12000, dur: 1200 } }
  return stubBeat(n, s.name, steps)
}

/** Whether beat n (1 to 6) is its lane's own, not the stub. */
export const LANDED: boolean[] = [1, 2, 3, 4, 5, 6].map((n) => Boolean(found[`./b${n}/index.tsx`]?.default?.steps?.length))

/** B18: loop.json's steps (one a block) for beat n. A beat module whose steps do not match them in number (a round 4 beat not
 *  yet rebuilt) is cut to fit: when it has one step per screen, each screen's step is cut into that screen's blocks; else
 *  its whole length is cut evenly. The scene still draws as it did, with the module's own step, so the chapter steps one
 *  press a block from the start. A rebuilt beat's steps match and are used as they are. */
function fit(n: number, m: SceneModule): SceneModule {
  const want = (W.beats?.[n - 1]?.steps ?? []) as { id?: string; screen?: string }[]
  if (!want.length || want.length === m.steps.length) return m
  const screens: number[][] = []
  want.forEach((w, i) => {
    const last = screens[screens.length - 1]
    if (last && want[last[0]].screen === w.screen) last.push(i)
    else screens.push([i])
  })
  const oldOf: number[] = []
  const steps: Step[] = []
  if (screens.length === m.steps.length) {
    screens.forEach((sc, k) => {
      const start = k > 0 ? m.steps[k - 1].end : 0
      const len = m.steps[k].end - start
      sc.forEach((wi, j) => {
        const end = j === sc.length - 1 ? m.steps[k].end : Math.round(start + (len * (j + 1)) / sc.length)
        steps.push({ ...m.steps[k], id: want[wi].id ?? m.steps[k].id, end, keys: [end], ...(j > 0 && m.steps[k].ring ? { ring: { large: m.steps[k].ring!.large } } : {}) })
        oldOf.push(k)
      })
    })
  } else {
    const total = m.steps[m.steps.length - 1].end
    want.forEach((w, i) => {
      const end = i === want.length - 1 ? total : Math.round((total * (i + 1)) / want.length)
      steps.push({ id: w.id ?? `step-${i + 1}`, end, keys: [end] })
      let k = m.steps.findIndex((s) => end <= s.end)
      if (k < 0) k = m.steps.length - 1
      oldOf.push(k)
    })
  }
  const Scene = m.Scene
  return { ...m, steps, Scene: (a) => Scene({ ...a, step: oldOf[a.step] ?? 0 }) }
}

export const BEATS: SceneModule[] = [1, 2, 3, 4, 5, 6].map((n) => {
  const m = found[`./b${n}/index.tsx`]?.default
  return m && m.steps?.length ? fit(n, m) : stub(n)
})
