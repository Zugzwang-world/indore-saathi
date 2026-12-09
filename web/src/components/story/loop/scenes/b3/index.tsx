// Beat 3: "Six months of Indore, simulated" (B14 S2; docs/loop2/lanes/S2.md has the timelines). The camera leaves the
// vessels and pans along the arcade to the great arch, carrying tonight's three rows (b2/rows.tsx draws them exactly as
// beat 2 built them). Step 1, "What we put in": the six ingredients arrive in the great arch's opening, each with its
// small action (put-in.tsx). Step 2, "The history": they pour into one row, named; it flies into its night's window as
// the wall of nights comes up; the wall lights night by night; tonight's rows land below, amber (history.tsx).
// The geometry S3's beat 4 picks up is geom.ts's SHEET_OUT.
import type { SceneArgs, SceneModule } from '../../engine/types'
import { say as sayBeat, stepsOf } from '../../figs'
import { Camera, Lights, phase } from '../../kit'
import { MachineLights, MachineSet } from '../../sets'
import { ROW, SHOTS as B2_SHOTS, onStage } from '../b2/model'
import { BeadDefs, Label, MUTED } from '../b2/props'
import { CarriedRow } from '../b2/rows'
import { Room } from '../b2/room'
import { SignalsFig } from '../b2/same18'
import { B3_LAST_SHOT, TONIGHT_ROWS } from './geom'
import { History, LIFT, TONIGHT_AT, UNIT, Wall } from './history'
import { slotOf } from './row'
import { PutIn } from './put-in'

const ids = stepsOf(3).map((s) => s.id)
export const STEP1_END = 8000
export const STEP2_END = 16000
/** Out of beat 2's bay into the great arch's: the camera pulls back while the arch's bay comes up through the same near
 *  arcade (both bays sit in it alike, so the piers hold still): no pan, nothing sweeps the frame. */
const XF = { at: 450, dur: 750 }
const PULL = { at: 150, dur: 1250 }
const IDS = ['garbage', 'traffic', 'dark'] as const
const B2_END = B2_SHOTS[B2_SHOTS.length - 1]
const sayB2 = (k: string) => sayBeat(2, k)

/** Beat 3's camera: from beat 2's last shot, along the arcade to the arch; in on the one row; back for the many. */
export const SHOTS = [
  { at: 0, x: B2_END.x, y: B2_END.y, zoom: B2_END.zoom },
  { at: PULL.at, x: B2_END.x, y: B2_END.y, zoom: B2_END.zoom },
  { at: PULL.at + PULL.dur, x: 800, y: 470, zoom: 1.12, ease: 'inOut' as const },
  { at: 8800, x: 800, y: 470, zoom: 1.12 },
  { at: 9500, x: 800, y: 430, zoom: 1.25, ease: 'inOut' as const },
  { at: 12350, x: 800, y: 430, zoom: 1.25 },
  { at: 13300, x: 800, y: 540, zoom: 1.2, ease: 'inOut' as const },
  { at: TONIGHT_AT, x: 800, y: 540, zoom: 1.2 },
  { at: STEP2_END - 1200, ...B3_LAST_SHOT, ease: 'inOut' as const },
]

/** Where tonight's rows are at t: beat 2's three leave with its bay; they come back only when the wall is done, rising
 *  into place below it, each named by its place and its time slot like every other row. */
function rowsAt(t: number, i: number) {
  const id = IDS[i]
  const leave = 1 - phase(t, 0, 380, 'in')
  if (leave > 0) return { x: ROW.x, y: ROW.y[id], s: ROW.s, o: leave, warm: 0, named: 0 }
  const land = phase(t, TONIGHT_AT + i * 120, 650, 'out')
  return { x: TONIGHT_ROWS.x, y: TONIGHT_ROWS.y[id] + 60 * (1 - land), s: TONIGHT_ROWS.s, o: land, warm: phase(t, TONIGHT_AT + 400 + i * 120, 400, 'out'), named: phase(t, TONIGHT_AT + 300 + i * 120, 350, 'out') }
}

function Scene({ t, life, view, say, summit: sm, uid }: SceneArgs) {
  const xf = phase(t, XF.at, XF.dur, 'inOut')
  const signals = 1 - phase(t, 0, 320, 'in')
  const railL = TONIGHT_ROWS.x - 394 * TONIGHT_ROWS.s, railR = TONIGHT_ROWS.x + 394 * TONIGHT_ROWS.s
  const wallO = phase(t, 12150, 450, 'out') * (1 - 0.45 * phase(t, LIFT.at, 500, 'inOut'))
  return (
    <g>
    <BeadDefs />
    <Camera t={t} view={view} shots={SHOTS} life={life} drift={3}>
      {xf < 1 && (
        <MachineSet part="buckets" view={view} uid={`${uid}-b2`}>
          <Room say={sayB2} life={life} uid={`${uid}-b2r`} />
        </MachineSet>
      )}
      {xf > 0 && (
        <g opacity={xf}>
          <MachineSet part="history" view={view} uid={uid}>
            {/* the wall of nights comes up as the one row flies into its window */}
            {wallO > 0 && <g opacity={wallO}><Wall t={t} sm={sm} /></g>}
          </MachineSet>
        </g>
      )}
      <PutIn t={t} life={life} say={say} />
      <History t={t} say={say} sm={sm} />
      {IDS.map((id, i) => {
        const r = rowsAt(t, i)
        const rep = sm.reports.find((q) => q.id === id)
        return (
          <g key={id}>
            <CarriedRow id={id} sm={sm} x={r.x} y={r.y} s={r.s} o={r.o} warm={r.warm} chip={r.named > 0 ? 0 : 1} cols={t < 400} />
            {r.named > 0 && rep && (
              <g opacity={r.named}>
                <Label x={railL - 18} y={r.y + 11} text={rep.place} size={32} anchor="end" weight={800} />
                <Label x={railR + 18} y={r.y + 11} text={slotOf(rep.slot)} size={32} anchor="start" fill={MUTED} />
              </g>
            )}
          </g>
        )
      })}
      {/* beat 2's figure, leaving */}
      <SignalsFig k={1} o={signals} text={sayBeat(2, 'signals')} />
      <Label x={railR + 18} y={TONIGHT_ROWS.y.garbage - 46} text={say('tonight')} size={36} anchor="start" fill="#FFB547" weight={800}
        o={phase(t, TONIGHT_AT + 700, 400, 'out')} />
      {/* the honest label, cut into the arch's plinth: always in view, never under tonight's rows */}
      <Label x={300} y={746} text={say('label')} size={30} anchor="start" fill={MUTED} long o={phase(t, XF.at + XF.dur, 400, 'out')} />
      <Lights blur={12} strength={0.9} mode="screen">
        {xf < 1 && <g opacity={1 - xf}><MachineLights part="buckets" /></g>}
        {xf > 0 && <g opacity={xf}><MachineLights part="history" /></g>}
      </Lights>
    </Camera>
    </g>
  )
}

const last = SHOTS[SHOTS.length - 1]
const beat: SceneModule = {
  steps: [
    { id: ids[0] ?? 'put-in', end: STEP1_END, keys: [900, 3200, STEP1_END], figureAt: 5800 },
    { id: ids[1] ?? 'history', end: STEP2_END, keys: [11000, 12100, STEP2_END], figureAt: 14400 },
  ],
  Scene,
  handIn: onStage({ x: ROW.x, y: ROW.y.traffic, s: ROW.s }, B2_END),
  handOut: onStage({ x: TONIGHT_ROWS.x, y: TONIGHT_ROWS.y.traffic, s: TONIGHT_ROWS.s }, { at: 0, x: last.x, y: last.y, zoom: last.zoom }),
}
export default beat
