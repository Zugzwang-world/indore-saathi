// Beat 1. Summit night at BCC (B14, lane S1; stop: Report). On summit night three people at BCC report three different
// problems, and one chief hands each to the right AI agents. Two steps: "Three reports" (8 s) and "One chief, four agents"
// (7 s). Timelines: docs/loop2/lanes/S1.md.
import type { SceneArgs, SceneModule } from '../../engine/types'
import { FIGURE_AT as F2, KEYS as K2, LEN as L2, OneChief, handOut } from './chief'
import { FIGURE_AT as F1, KEYS as K1, LEN as L1, ThreeReports } from './reports'

function Scene(a: SceneArgs) {
  return a.step === 0 || a.t < L1 ? <ThreeReports {...a} /> : <OneChief {...a} />
}

const beat: SceneModule = {
  steps: [
    { id: 'three-reports', end: L1, keys: K1, figureAt: F1 },
    { id: 'one-chief', end: L1 + L2, keys: K2.map((k) => L1 + k), figureAt: L1 + F2 },
  ],
  Scene,
  handOut: handOut(),
}

export default beat
