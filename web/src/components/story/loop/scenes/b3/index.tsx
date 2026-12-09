// Beat 3: "Six months of Indore, simulated" (B14 S2; docs/loop2/lanes/S2.md has the timelines). The camera pans from the
// buckets' bay to the great arch, carrying tonight's three rows. Step 1, "What we put in": the six ingredients of the
// simulation stand inside the arch, one by one (put-in.tsx). Step 2, "The history": they pour in, a ribbon of 180 nights
// runs along the floor, the sheet fills with rows, and tonight's three rows land at its foot (history.tsx).
import type { SceneArgs, SceneModule } from '../../engine/types'
import { RowStrip } from '../../cast'
import { stepsOf } from '../../figs'
import { Camera, phase } from '../../kit'
import { MachineSet, SHEET_BOX } from '../../sets'
import { ROW, cellsOf } from '../b2/model'
import { Label, MUTED } from '../b2/props'
import { History, TONIGHT } from './history'
import { PutIn } from './put-in'

const ids = stepsOf(3).map((s) => s.id)
export const STEP1_END = 8000
export const STEP2_END = 16000
const PAN = { at: 200, dur: 1300 }
const REST = { x: 1330, y: 742, s: 0.42 }
const lerp = (a: number, b: number, p: number) => a + (b - a) * p
const IDS = ['garbage', 'traffic', 'dark'] as const

/** Where tonight's rows are at t: carried through the pan, resting at the foot of the bay in step 1, then into the sheet. */
function rowsAt(t: number, i: number) {
  const pan = phase(t, PAN.at, PAN.dur, 'inOut')
  const settle = phase(t, PAN.at + 300 + i * 60, 1100, 'soft')
  const land = phase(t, TONIGHT.at + i * 120, 700, 'out')
  const y0 = ROW.y[IDS[i]]
  // through the pan the rows stay in view (the carried object), drifting to their rest as the arch arrives
  let x = lerp(ROW.x - 60 * pan, REST.x, settle)
  let y = lerp(y0, REST.y + (i - 1) * 16, settle)
  let s = lerp(1, REST.s, settle)
  if (land > 0) {
    const to = TONIGHT.row(i)
    x = lerp(x, to.x, land); y = lerp(y, to.y, land) - Math.sin(Math.PI * land) * 60; s = lerp(s, to.s, land)
  }
  return { x, y, s }
}

function Scene({ t, life, view, say, summit: sm, uid }: SceneArgs) {
  const pan = phase(t, PAN.at, PAN.dur, 'inOut')
  const shots = [
    { at: 0, x: 800, y: 450, zoom: 1 },
    { at: STEP1_END + 1000, x: 800, y: 450, zoom: 1 },
    { at: STEP2_END - 1500, x: 800, y: 470, zoom: 1.05, ease: 'inOut' as const },
  ]
  return (
    <Camera t={t} view={view} shots={shots} life={life} drift={3}>
      <MachineSet part="history" view={view} at={pan} uid={uid} />
      <PutIn t={t} say={say} />
      <History t={t} say={say} sm={sm} />
      {IDS.map((id, i) => {
        const r = rowsAt(t, i)
        const moved = cellsOf(sm, id).filter((c) => c.moved).map((c) => c.i)
        return <RowStrip key={id} x={r.x} y={r.y} s={r.s} shown={18} changed={moved} />
      })}
      <Label x={SHEET_BOX.x + SHEET_BOX.w / 2} y={872} text={say('label')} size={30} fill={MUTED} o={phase(t, 1500, 400, 'out')} />
    </Camera>
  )
}

const beat: SceneModule = {
  steps: [
    { id: ids[0] ?? 'put-in', end: STEP1_END, keys: [900, 3200, STEP1_END], figureAt: 5800 },
    { id: ids[1] ?? 'history', end: STEP2_END, keys: [10200, 12600, STEP2_END], figureAt: 13600 },
  ],
  Scene,
  handIn: { x: ROW.x, y: ROW.y.traffic, s: 1 },
  handOut: { x: TONIGHT.row(1).x, y: TONIGHT.row(1).y, s: 1 },
}
export default beat
