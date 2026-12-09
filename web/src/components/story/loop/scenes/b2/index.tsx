// Beat 2: "Each report becomes signals" (B14 S2; docs/loop2/lanes/S2.md has the timelines). Inside the machine's first
// bay: five vessels in their niches, the report's card above them, and the city's window at the right. Step 1 takes the
// dark road's report apart (apart.tsx); step 2 does the same, faster, for the bins and the jam and lines each report's
// 18 signals up as a row (same18.tsx). The card and its pieces (card.tsx) and every bead (beads.tsx) run through both.
import type { SceneArgs, SceneModule } from '../../engine/types'
import { stepsOf } from '../../figs'
import { Camera, Lights, phase } from '../../kit'
import { MachineLights, MachineSet } from '../../sets'
import { Depth } from '../../sets/common'
import { LAMP } from '../../art'
import { Apart, dimAt, windowAt } from './apart'
import { BeadLights, Beads, beadsAt } from './beads'
import { PassCard, readsAt } from './card'
import { ARRIVE, CARD, PASSES, ROW, SHOTS, SIGNALS_AT, STEP1_END, STEP2_END, WINDOW, flyEnd, onStage } from './model'
import { BeadDefs, Label, MUTED, WindowLight } from './props'
import { Room } from './room'
import { Same18 } from './same18'

const ids = stepsOf(2).map((s) => s.id)

/** The truth of the dark road: the lamp over the card sputters and goes dark as "Street lights are off" lands, and stays
 *  dead (the lead's list 4). 1 lit, 0 dead; a fixed flicker, a picture of t. */
const WHAT = PASSES.dark.pieces.find((p) => p.from === 'words')
const DIES = WHAT ? flyEnd(WHAT) - 450 : 4600
const FLICKER = [1, 0.25, 0.85, 0.1, 0.6, 0.05, 0.3, 0]
function lampAt(t: number): number {
  const u = (t - DIES) / 640
  if (u <= 0) return 1
  if (u >= 1) return 0
  return FLICKER[Math.min(FLICKER.length - 1, Math.floor(u * FLICKER.length))]
}
/** The lantern's glass, dead (SETS's lantern: its middle at 800, 94, 54 tall), painted over the lit one. */
const DEAD_GLASS = 'M783.3 67L816.7 67L812.7 110.2L787.3 110.2Z'

function Scene({ t, life, view, say, summit: sm, uid }: SceneArgs) {
  const dim = dimAt(t)
  const win = windowAt(t, sm)
  const lamp = lampAt(t)
  const inJar = new Map<string, number>()
  for (const b of beadsAt(t, sm)) if (b.inVessel) inJar.set(b.c.bucket, (inJar.get(b.c.bucket) ?? 0) + 1)
  return (
    <g>
      <BeadDefs />
      <Camera t={t} view={view} shots={SHOTS} life={life} drift={3}>
        {/* the vessels and the window's things belong to the set: the near arcade passes in front of them */}
        <MachineSet part="buckets" view={view} uid={uid} focus={0.35 + 0.65 * lamp}>
          <Room say={say} life={life} uid={uid} dim={dim * (1 - 0.55 * phase(t, SIGNALS_AT, 600, 'inOut'))} fill={inJar} win={win} names={phase(t, 700, 500, 'out')} held={0.12 + 0.88 * phase(t, PASSES.dark.city - 600, 500, 'inOut')} />
        </MachineSet>
        {lamp < 1 && <Depth depth={0.5}><path d={DEAD_GLASS} fill={LAMP.dead} opacity={1 - lamp} /></Depth>}
        <Same18 t={t} say={say} />
        {(['garbage', 'traffic', 'dark'] as const).map((id) => (
          <PassCard key={id} t={t} id={id} sm={sm} reads={readsAt(t, id)} readsLabel={say('reads')} show={id === 'dark' ? 1 : phase(t, ARRIVE[id].at, 160, 'out')} />
        ))}
        <Beads t={t} life={life} sm={sm} />
        <Apart t={t} sm={sm} say={say} />
        <Lights blur={12} strength={0.9} mode="screen">
          {lamp > 0 && <g opacity={lamp}><MachineLights part="buckets" /></g>}
          <WindowLight x={WINDOW.x} y={WINDOW.y} k={win.light} />
          <BeadLights t={t} sm={sm} />
        </Lights>
      </Camera>
      {/* honest, once, at the foot: these are sample reports */}
      <Label x={800} y={872} text={say('sample')} size={32} fill={MUTED} o={phase(t, 300, 400, 'out')} />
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
