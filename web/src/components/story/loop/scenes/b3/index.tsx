// Beat 3: "Six months of Indore, simulated" (B14 S2; docs/loop2/lanes/S2.md has the timelines). The camera leaves the
// vessels and pans along the arcade to the great arch, carrying tonight's three rows (b2/rows.tsx draws them exactly as
// beat 2 built them). The arch's opening is a wall of dark windows, one a night. Step 1, "What we put in": the six
// ingredients arrive in front of it, each with its small action (put-in.tsx). Step 2, "The history": they pour into the
// arch; one row first, named; then the wall lights night by night; tonight's rows land below, amber (history.tsx).
// The geometry S3's beat 4 picks up is geom.ts's SHEET_OUT.
import type { SceneArgs, SceneModule } from '../../engine/types'
import { say as sayBeat, stepsOf } from '../../figs'
import { Camera, Lights, phase } from '../../kit'
import { MachineSet } from '../../sets'
import { ROW, SHOTS as B2_SHOTS, onStage } from '../b2/model'
import { Label, Lantern, LanternLight, MUTED } from '../b2/props'
import { CarriedRow } from '../b2/rows'
import { Room } from '../b2/room'
import { SignalsFig } from '../b2/same18'
import { B3_LAST_SHOT, TONIGHT_ROWS } from './geom'
import { History, TONIGHT_AT, UNIT, Wall, WallLights } from './history'
import { PutIn } from './put-in'

const ids = stepsOf(3).map((s) => s.id)
export const STEP1_END = 8000
export const STEP2_END = 16000
const PAN = { at: 200, dur: 1300 }
const REST = { x: 1300, y: 770, s: 0.42 }
const lerp = (a: number, b: number, p: number) => a + (b - a) * p
const IDS = ['garbage', 'traffic', 'dark'] as const
const B2_END = B2_SHOTS[B2_SHOTS.length - 1]
const LANTERN = { x: 800, y: 150 }
const sayB2 = (k: string) => sayBeat(2, k)

/** Beat 3's camera: from beat 2's last shot, along the arcade to the arch; in on the one row; back for the many. */
export const SHOTS = [
  { at: 0, x: B2_END.x, y: B2_END.y, zoom: B2_END.zoom },
  { at: PAN.at, x: B2_END.x, y: B2_END.y, zoom: B2_END.zoom },
  { at: PAN.at + PAN.dur, x: 800, y: 470, zoom: 1.28, ease: 'inOut' as const },
  { at: 8800, x: 800, y: 470, zoom: 1.28 },
  { at: UNIT.at + 400, x: 800, y: 420, zoom: 1.42, ease: 'inOut' as const },
  { at: UNIT.into, x: 800, y: 420, zoom: 1.42 },
  { at: UNIT.into + 1300, x: 800, y: 560, zoom: 1.18, ease: 'inOut' as const },
  { at: TONIGHT_AT, x: 800, y: 560, zoom: 1.18 },
  { at: STEP2_END - 1200, ...B3_LAST_SHOT, ease: 'inOut' as const },
]

/** Where tonight's rows are at t: carried through the pan, resting at the foot of the bay in step 1, then to the floor
 *  below the wall. */
function rowsAt(t: number, i: number) {
  const id = IDS[i]
  const settle = phase(t, PAN.at + 300 + i * 60, 1200, 'soft')
  const land = phase(t, TONIGHT_AT + i * 120, 750, 'out')
  // as one group: the middle row leads, the others keep their places at the group's scale
  let x = lerp(ROW.x, REST.x, settle)
  let s = lerp(ROW.s, REST.s, settle)
  let y = lerp(ROW.y.traffic, REST.y, settle) + (ROW.y[id] - ROW.y.traffic) * (s / ROW.s)
  if (land > 0) {
    x = lerp(x, TONIGHT_ROWS.x, land); y = lerp(y, TONIGHT_ROWS.y[id], land) - Math.sin(Math.PI * land) * 70; s = lerp(s, TONIGHT_ROWS.s, land)
  }
  return { x, y, s, warm: phase(t, TONIGHT_AT + 500 + i * 120, 400, 'out') }
}

function Scene({ t, life, view, say, summit: sm, uid }: SceneArgs) {
  const pan = phase(t, PAN.at, PAN.dur, 'inOut')
  const signals = 1 - phase(t, 0, 320, 'in')
  return (
    <Camera t={t} view={view} shots={SHOTS} life={life} drift={3}>
      <MachineSet part="history" view={view} at={pan} uid={uid} />
      {pan < 1 && <g transform={`translate(${-pan * 1600} 0)`}><Room say={sayB2} life={life} uid={`${uid}-b2`} /></g>}
      <g transform={`translate(${(1 - pan) * 1600} 0)`} opacity={phase(t, PAN.at + 400, 800, 'out')}>
        <Wall t={t} sm={sm} />
        <Lantern x={LANTERN.x} y={LANTERN.y} k={0.85} cone={0.7} coneH={420} uid={`${uid}-lt`} />
      </g>
      <PutIn t={t} life={life} say={say} />
      <History t={t} say={say} sm={sm} />
      {IDS.map((id, i) => {
        const r = rowsAt(t, i)
        return <CarriedRow key={id} id={id} sm={sm} x={r.x} y={r.y} s={r.s} warm={r.warm} />
      })}
      {/* beat 2's figure, leaving */}
      <SignalsFig k={1} o={signals} text={sayBeat(2, 'signals')} />
      <Label x={TONIGHT_ROWS.x - 466 * TONIGHT_ROWS.s - 76} y={TONIGHT_ROWS.y.traffic + 12} text={say('tonight')} size={36} anchor="end" fill="#FFB547"
        o={phase(t, TONIGHT_AT + 800, 400, 'out')} />
      <Lights blur={12} strength={0.9} mode="screen">
        <g transform={`translate(${(1 - pan) * 1600} 0)`}><LanternLight x={LANTERN.x} y={LANTERN.y} k={0.8} /><WallLights t={t} /></g>
      </Lights>
    </Camera>
  )
}

/** Beat 3's whole frame: the drawing, and the honest label fixed at the stage's top left, outside the camera. */
function Frame(a: SceneArgs) {
  return (
    <g>
      <Scene {...a} />
      <Label x={60} y={852} text={a.say('label')} size={30} anchor="start" fill={MUTED} long o={phase(a.t, PAN.at + PAN.dur, 400, 'out')} />
    </g>
  )
}

const last = SHOTS[SHOTS.length - 1]
const beat: SceneModule = {
  steps: [
    { id: ids[0] ?? 'put-in', end: STEP1_END, keys: [900, 3200, STEP1_END], figureAt: 5800 },
    { id: ids[1] ?? 'history', end: STEP2_END, keys: [10200, 12600, STEP2_END], figureAt: 13600 },
  ],
  Scene: Frame,
  handIn: onStage({ x: ROW.x, y: ROW.y.traffic, s: ROW.s }, B2_END),
  handOut: onStage({ x: TONIGHT_ROWS.x, y: TONIGHT_ROWS.y.traffic, s: TONIGHT_ROWS.s }, { at: 0, x: last.x, y: last.y, zoom: last.zoom }),
}
export default beat
