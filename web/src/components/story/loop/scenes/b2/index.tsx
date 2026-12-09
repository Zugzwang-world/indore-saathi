// Beat 2: "Each report becomes signals" (B14 S2; docs/loop2/lanes/S2.md has the timelines). Inside the machine's first
// bay: five vessels in their niches, the report's card above them, and the city's window at the right. Step 1 takes the
// dark road's report apart (apart.tsx); step 2 does the same, faster, for the bins and the jam and lines each report's
// 18 signals up as a row (same18.tsx). The card and its pieces (card.tsx) and every bead (beads.tsx) run through both.
import type { SceneArgs, SceneModule } from '../../engine/types'
import { Bucket } from '../../cast'
import { stepsOf } from '../../figs'
import { Camera, Lights, phase } from '../../kit'
import { MachineSet } from '../../sets'
import { Apart, dimAt, windowAt } from './apart'
import { BeadLights, Beads, beadsAt } from './beads'
import { PassCard, readsAt } from './card'
import { CARD, CARD2, JARS, LANTERN, ROW, SHOTS, STEP1_END, STEP2_END, WINDOW, onStage } from './model'
import { CityWindow, Label, Lantern, LanternLight, MUTED } from './props'
import { Same18 } from './same18'

const ids = stepsOf(2).map((s) => s.id)

function Scene({ t, life, view, say, summit: sm, uid }: SceneArgs) {
  const dim = dimAt(t)
  const win = windowAt(t, sm)
  const inJar = new Map<string, number>()
  for (const b of beadsAt(t, sm)) if (b.s > 0.95) inJar.set(b.c.bucket, (inJar.get(b.c.bucket) ?? 0) + 1)
  return (
    <g>
      <Camera t={t} view={view} shots={SHOTS} life={life} drift={3}>
        <MachineSet part="buckets" view={view} uid={uid} />
        <Lantern x={LANTERN.x} y={LANTERN.y} k={0.9 + 0.1 * Math.sin(life / 1300)} cone={dim} coneH={600} uid={`${uid}-lt`} />
        <g opacity={dim}>
          {JARS.map((j) => (
            <g key={j.id}>
              <Bucket x={j.x} y={760 - 10} id={j.id} lit={0.3 + 0.12 * (inJar.get(j.id) ?? 0)} />
              <Label x={j.x} y={798} text={say(j.id)} size={30} fill={MUTED} />
            </g>
          ))}
          <CityWindow x={WINDOW.x} y={WINDOW.y} tip={win.tip} ticks={win.ticks} uid={uid} life={life} />
        </g>
        <Same18 t={t} say={say} />
        {(['garbage', 'traffic', 'dark'] as const).map((id) => (
          <PassCard key={id} t={t} id={id} sm={sm} reads={readsAt(t, id)} show={id === 'dark' || t >= 8000 ? 1 : 0} />
        ))}
        <Beads t={t} life={life} sm={sm} />
        <Apart t={t} sm={sm} say={say} />
        {/* honest: these are sample reports; the label stays beside whichever card is in play */}
        <Label x={CARD.x + 260} y={124} text={say('sample')} size={30} anchor="end" fill={MUTED} o={0.9 * (1 - phase(t, STEP1_END, 400, 'inOut'))} />
        <Label x={CARD2.x + 190} y={66} text={say('sample')} size={30} anchor="end" fill={MUTED} o={0.9 * phase(t, STEP1_END + 400, 400, 'inOut')} />
        <Lights blur={12} strength={0.9} mode="screen">
          <LanternLight x={LANTERN.x} y={LANTERN.y} k={0.9} />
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
  // on the stage, through the first and the last shot
  handIn: onStage({ x: CARD.x, y: CARD.y, s: CARD.s }, SHOTS[0]),
  handOut: onStage({ x: ROW.x, y: ROW.y.traffic, s: 1 }, SHOTS[SHOTS.length - 1]),
}
export default beat
