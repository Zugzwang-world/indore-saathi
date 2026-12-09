// Beat 3: "Six months of Indore, simulated" (B14 S2; docs/loop2/lanes/S2.md has the timelines). The camera leaves the
// vessels and pans along the arcade to the great arch, carrying tonight's three rows (b2/rows.tsx draws them exactly as
// beat 2 built them). Step 1, "What we put in": the six ingredients arrive in the great arch's opening, each with its
// small action (put-in.tsx). Step 2, "The history": they pour into one row, named; it flies into its night's window as
// the wall of nights comes up; the wall lights night by night; tonight's rows land below, amber (history.tsx).
// The geometry S3's beat 4 picks up is geom.ts's SHEET_OUT.
import type { SceneArgs, SceneModule } from '../../engine/types'
import { say as sayBeat, stepsOf } from '../../figs'
import { Camera, Lights, phase } from '../../kit'
import { MachineLights, MachineSet, SHEET_BOX } from '../../sets'
import { JARS, ROW, SHOTS as B2_SHOTS, jarAt, onStage } from '../b2/model'
import { BeadDefs, Label, MUTED } from '../b2/props'
import { CarriedRow } from '../b2/rows'
import { Room } from '../b2/room'
import { BeadKey, CountRings, Heads, SignalsFig } from '../b2/same18'
import { B3_LAST_SHOT, TONIGHT_ROWS } from './geom'
import { FILL, History, SHRINK, TONIGHT_AT, fillAt } from './history'
import { STRIP, STRIP_ROWS, Sheet } from './sheet'
import { Ledger } from './ledger'
import { slotOf } from './row'
import { PutIn } from './put-in'

const ids = stepsOf(3).map((s) => s.id)
export const STEP1_END = 8000
export const STEP2_END = 16000
/** Out of beat 2's bay into the great arch's: the camera pulls back while the arch's bay comes up through the same near
 *  arcade (both bays sit in it alike, so the piers hold still): no pan, nothing sweeps the frame. */
/** The step through: the camera closes on the shelf's front (THROUGH), the bays swap while the frame is all shelf (XF),
 *  then it pulls back onto the street. */
// into the calendar chest (list 7: it opens into the street, no dead frame)
const CHEST_X = JARS.find((j) => j.id === 'calendar')?.x ?? 925
const THROUGH = { at: 700, x: CHEST_X, y: 690, zoom: 3.0 }
const XF = { at: 560, dur: 300 }
const PULL = { at: 100, dur: 1500 }
const IDS = ['garbage', 'traffic', 'dark'] as const
/** How far the view goes into the wall to reach the ledger. */
const ZOOM_IN = 1
const B2_END = B2_SHOTS[B2_SHOTS.length - 1]
const sayB2 = (k: string) => sayBeat(2, k)

/** Beat 3's camera: from beat 2's last shot, along the arcade to the arch; in on the one row; back for the many. */
export const SHOTS = [
  { at: 0, x: B2_END.x, y: B2_END.y, zoom: B2_END.zoom },
  { at: PULL.at, x: B2_END.x, y: B2_END.y, zoom: B2_END.zoom },
  // the camera pushes through the shelf (the lead's list 5): in close on the counter's dark front, the street is behind it
  { at: THROUGH.at, x: THROUGH.x, y: THROUGH.y, zoom: THROUGH.zoom, ease: 'inOut' as const },
  { at: PULL.at + PULL.dur, x: 800, y: 478, zoom: 1.3, ease: 'out' as const },
  { at: 8800, x: 800, y: 478, zoom: 1.3 },
  { at: 9500, x: 800, y: 430, zoom: 1.25, ease: 'inOut' as const },
  // the wall fills about half the frame while the nights tick (list 8: no near-empty frame), then the view goes into it
  { at: SHRINK.at, x: 800, y: 430, zoom: 1.25 },
  { at: SHRINK.at + SHRINK.dur, x: 800, y: 460, zoom: 1.2, ease: 'inOut' as const },
  { at: FILL.at + FILL.dur - 400, x: 800, y: 460, zoom: 1.2 },
  { at: FILL.at + FILL.dur + 700, ...B3_LAST_SHOT, ease: 'inOut' as const },
]

function SheetAxes({ say, o }: { say: (k: string) => string; o: number }) {
  if (o <= 0) return null
  const lx = SHEET_BOX.x - 28, ty = SHEET_BOX.y + 24, by = SHEET_BOX.y + SHEET_BOX.h
  return (
    <g opacity={o}>
      <Label x={lx + 6} y={ty} text={say('axis_down')} size={38} weight={800} fill={MUTED} anchor="end" />
      <Label x={800} y={SHEET_BOX.y - 18} text={say('axis_line')} size={30} weight={800} anchor="middle" />
      <path d={`M${lx - 10} ${ty + 30}V${by - 20}M${lx - 18} ${by - 32}L${lx - 10} ${by - 20}L${lx - 2} ${by - 32}`} stroke={MUTED} strokeWidth={2.5} fill="none" strokeLinecap="round" />
      <Label x={SHEET_BOX.x + 4} y={by + 34} text={say('axis_across')} size={38} weight={800} fill={MUTED} anchor="start" />
      <path d={`M${SHEET_BOX.x + 470} ${by + 24}H${SHEET_BOX.x + SHEET_BOX.w}M${SHEET_BOX.x + SHEET_BOX.w - 12} ${by + 16}L${SHEET_BOX.x + SHEET_BOX.w} ${by + 24}L${SHEET_BOX.x + SHEET_BOX.w - 12} ${by + 32}`} stroke={MUTED} strokeWidth={2.5} fill="none" strokeLinecap="round" />
    </g>
  )
}

/** Where tonight's rows are at t: beat 2's three leave with its bay; they come back only when the wall is done, rising
 *  into place below it, each named by its place and its time slot like every other row. */
function rowsAt(t: number, i: number) {
  const id = IDS[i]
  const leave = 1 - phase(t, 0, 380, 'in')
  if (leave > 0) return { x: ROW.x, y: ROW.y[id], s: ROW.s, o: leave, warm: 0, named: 0 }
  const land = phase(t, TONIGHT_AT + i * 120, 650, 'out')
  // out of the sheet's newest line (its foot), growing into their own space below
  const from = SHEET_BOX.y + (STRIP_ROWS - 1) * STRIP.pitchY
  return { x: TONIGHT_ROWS.x, y: from + (TONIGHT_ROWS.y[id] - from) * land, s: TONIGHT_ROWS.s * (0.3 + 0.7 * land), o: Math.min(1, land * 3), warm: phase(t, TONIGHT_AT + 400 + i * 120, 400, 'out'), named: phase(t, TONIGHT_AT + 300 + i * 120, 350, 'out') }
}

function Scene({ t, life, view, say, fig, summit: sm, uid }: SceneArgs) {
  const xf = phase(t, XF.at, XF.dur, 'inOut')
  const signals = 1 - phase(t, 0, 320, 'in')
  const railL = TONIGHT_ROWS.x - 394 * TONIGHT_ROWS.s, railR = TONIGHT_ROWS.x + 394 * TONIGHT_ROWS.s
  // the place names' left edge (they end at railL - 18; about 0.45 em a letter at 32), so "Tonight" sits over them, left-aligned
  const nameL = railL - 18 - Math.max(...sm.reports.map((r) => r.place.length)) * 32 * 0.45
  // the end frame: the sheet's texture gives way to the ledger of real rows you can read
  const ledgerAt = FILL.at + FILL.dur - 100
  const wallO = phase(t, SHRINK.at - 200, 500, 'out') * (1 - 0.8 * phase(t, ledgerAt + 200, 600, 'inOut'))
  // list 8: no crossfade; the camera's view zooms into the wall until a few rows are legible: the wall grows Z times about
  // its middle while the ledger grows from 1 / Z to its size about the same point, so the table is the same grid, close
  const zk = phase(t, ledgerAt - 300, 1100, 'inOut')
  const zoom = 1 + (ZOOM_IN - 1) * zk
  const P = { x: SHEET_BOX.x + SHEET_BOX.w / 2, y: SHEET_BOX.y + SHEET_BOX.h / 2 }
  const about = (z: number) => (z === 1 ? undefined : `translate(${P.x} ${P.y}) scale(${z.toFixed(4)}) translate(${-P.x} ${-P.y})`)
  return (
    <g>
    <BeadDefs />
    <Camera t={t} view={view} shots={SHOTS} life={life} drift={3}>
      {xf < 1 && (
        <MachineSet part="buckets" view={view} uid={`${uid}-b2`}>
          {/* beat 2's end: its vessels lower and dimmer (M7 #8), so the cut matches */}
          <Room say={sayB2} life={life} uid={`${uid}-b2r`} names={0} place={(id) => jarAt(id, 1e9)} />
        </MachineSet>
      )}
      {xf > 0 && (
        <g opacity={xf}>
          <MachineSet part="history" view={view} uid={uid}>
            {/* the sheet of row strips comes up as the one row shrinks into its first strip */}
            <g transform={about(zoom)}><Sheet k={fillAt(t)} o={wallO} tonight={phase(t, TONIGHT_AT, 400, 'out')} hero={phase(t, SHRINK.at + 200, 400, 'out') * (1 - phase(t, FILL.at + FILL.dur - 400, 400, 'inOut'))} uid={uid} /></g>
            {/* the sheet's axes, named faintly while the counts run: nights running down, places and time slots across */}
            <SheetAxes say={say} o={0.6 * phase(t, FILL.at, 400, 'out') * (1 - phase(t, ledgerAt, 400, 'inOut'))} />
            <g transform={about(zoom / ZOOM_IN)}>
              <Ledger t={t} at={ledgerAt} tonightAt={TONIGHT_AT} names={['recent', 'time', 'calendar', 'weather', 'now'].map(sayB2)} col={say('col')}
                tonight={say('tonight')} sm={sm} fig={fig} say={say} />
            </g>
          </MachineSet>
        </g>
      )}
      <PutIn t={t} life={life} say={say} />
      <History t={t} say={say} sm={sm} />
      {/* beat 2's rows leave; tonight's rows come back as the ledger's newest lines */}
      {t < 400 && IDS.map((id, i) => {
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
      {t < 400 && <CountRings t={1e9} o={signals} />}
      {t < 400 && <BeadKey t={1e9} sm={sm} k={signals} />}
      {t < 400 && <Heads k={signals} say={sayB2} reads={sayB2('reads')} />}
      {/* beat 2's figure, leaving */}
      <SignalsFig k={1} o={signals} text={sayBeat(2, 'signals')} />
      <Label x={nameL} y={TONIGHT_ROWS.y.garbage - 46} text={say('tonight')} size={36} anchor="start" fill="#FFB547" weight={800}
        o={0} />
      <Lights blur={12} strength={0.9} mode="screen">
        {xf < 1 && <g opacity={1 - xf}><MachineLights part="buckets" /></g>}
        {xf > 0 && <g opacity={xf}><MachineLights part="history" /></g>}
      </Lights>
    </Camera>
    {/* honest, once, at the foot (off the arch's floor line) */}
    <Label x={800} y={872} text={say('label')} size={32} fill={MUTED} long o={phase(t, 600, 400, 'out')} />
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
