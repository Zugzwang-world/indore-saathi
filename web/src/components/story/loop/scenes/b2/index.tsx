// Beat 2: "Each report becomes signals" (B14 S2; docs/loop2/lanes/S2.md has the timelines). Inside the machine's first
// bay: five vessels in their niches, the report's card above them, and the city's window at the right. Step 1 takes the
// dark road's report apart (apart.tsx); step 2 does the same, faster, for the bins and the jam and lines each report's
// 18 signals up as a row (same18.tsx). The card and its pieces (card.tsx) and every bead (beads.tsx) run through both.
import type { SceneArgs, SceneModule } from '../../engine/types'
import { Bucket } from '../../cast'
import { stepsOf } from '../../figs'
import { Camera, Lights } from '../../kit'
import { MachineSet } from '../../sets'
import { Apart, dimAt, windowAt } from './apart'
import { BeadLights, Beads, beadsAt } from './beads'
import { PassCard, Perch, readsAt } from './card'
import { CARD, JARS, ROW, STEP1_END, STEP2_END, WINDOW } from './model'
import { CityWindow, Label, MUTED } from './props'
import { Same18 } from './same18'

const ids = stepsOf(2).map((s) => s.id)

function Scene({ t, life, view, say, summit: sm, uid }: SceneArgs) {
  const dim = dimAt(t)
  const win = windowAt(t, sm)
  const inJar = new Map<string, number>()
  for (const b of beadsAt(t, sm)) if (b.s > 0.95) inJar.set(b.c.bucket, (inJar.get(b.c.bucket) ?? 0) + 1)
  // the camera: locked in step 1; in step 2 a slow push of 3 % into the rows as they stack
  const shots = [
    { at: 0, x: 800, y: 450, zoom: 1 },
    { at: STEP1_END + 600, x: 800, y: 450, zoom: 1 },
    { at: STEP2_END - 2000, x: 780, y: 440, zoom: 1.03, ease: 'inOut' as const },
  ]
  return (
    <g>
      <Camera t={t} view={view} shots={shots} life={life} drift={3}>
        <MachineSet part="buckets" view={view} uid={uid} />
        <g opacity={dim}>
          {JARS.map((j) => (
            <g key={j.id}>
              <Bucket x={j.x} y={760 - 10} id={j.id} lit={0.3 + 0.12 * (inJar.get(j.id) ?? 0)} />
              <Label x={j.x} y={812} text={say(j.id)} size={30} fill={MUTED} />
            </g>
          ))}
          <CityWindow x={WINDOW.x} y={WINDOW.y} tip={win.tip} ticks={win.ticks} uid={uid} life={life} />
          <Perch t={t} dim={1} />
        </g>
        <Same18 t={t} say={say} />
        {(['garbage', 'traffic', 'dark'] as const).map((id) => (
          <PassCard key={id} t={t} id={id} sm={sm} reads={readsAt(t, id)} show={id === 'dark' || t >= 8000 ? 1 : 0} />
        ))}
        <Beads t={t} life={life} sm={sm} />
        <Apart t={t} sm={sm} say={say} />
        <Label x={40} y={872} text={say('sample')} size={30} anchor="start" fill={MUTED} o={0.9} />
        <Lights blur={10} strength={0.9}>
          <BeadLights t={t} sm={sm} />
        </Lights>
      </Camera>
    </g>
  )
}

const beat: SceneModule = {
  steps: [
    { id: ids[0] ?? 'taken-apart', end: STEP1_END, keys: [1200, 4100, STEP1_END], figureAt: 6000 },
    { id: ids[1] ?? 'same-18', end: STEP2_END, keys: [9400, 11400, STEP2_END], figureAt: 12000 },
  ],
  Scene,
  handIn: { x: CARD.x, y: CARD.y, s: CARD.s },
  handOut: { x: ROW.x, y: ROW.y.traffic, s: 1 },
}
export default beat
