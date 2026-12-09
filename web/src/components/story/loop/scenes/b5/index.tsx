// Beat 5. Crews go out before the complaints (B14, lane S1; stop: Act). Tonight's forecast shows where a report is likely
// and how likely, the chief places crews there first, and what they fix goes back into the loop. Two steps: "Tonight's
// forecast" (8 s) and "Crews, placed first" (8 s). Timelines: docs/loop2/lanes/S1.md.
import type { SceneArgs, SceneModule } from '../../engine/types'
import { CrewsFirst, FIGURE_AT as F2, KEYS as K2, LEN as L2 } from './crews'
import { FIGURE_AT as F1, KEYS as K1, LEN as L1, TonightsForecast } from './forecast'

function Scene(a: SceneArgs) {
  return a.step === 0 || a.t < L1 ? <TonightsForecast {...a} /> : <CrewsFirst {...a} />
}

const beat: SceneModule = {
  steps: [
    { id: 'forecast', end: L1, keys: K1, figureAt: F1 },
    { id: 'crews', end: L1 + L2, keys: K2.map((k) => L1 + k), figureAt: L1 + F2 },
  ],
  Scene,
  // The lanterns come down from beat 4 at the top of the frame; BCC's evening, whole, goes on to beat 6.
  handIn: { x: 800, y: 200, s: 1 },
  handOut: { x: 800, y: 450, s: 1 },
}

export default beat
