// Beat 2: "Each report becomes signals" (B14 S2; docs/loop2/lanes/S2.md has the timelines). Inside the machine's first
// bay: five vessels in their niches, the report's card above them, and the city's window at the right. Step 1 takes the
// dark road's report apart (apart.tsx); step 2 does the same, faster, for the bins and the jam and lines each report's
// 18 signals up as a row (same18.tsx). The card and its pieces (card.tsx) and every bead (beads.tsx) run through both.
import type { SceneArgs, SceneModule } from '../../engine/types'
import { stepsOf } from '../../figs'
import { Camera, Lights, phase } from '../../kit'
import { MachineSet } from '../../sets'
import { ReportCard } from '../../cast'
import { Depth } from '../../sets/common'
import { LAMP } from '../../art'
import { Apart, dimAt, windowAt } from './apart'
import { BeadLights, Beads, beadsAt } from './beads'
import { PassCard, readsAt } from './card'
import { ARRIVE, CARD, COUNT_AT, JARS, PASSES, ROW, SHOTS, SIGNALS_AT, STEP1_END, STEP2_END, WINDOW, colDx, onStage, rowHead, TARGET, flyEnd } from './model'
import { BeadDefs, Label, MUTED, WindowLight } from './props'
import { Room } from './room'
import { Text } from '../b3/ledger'
import { CountRings, Same18 } from './same18'
import { Glow } from '../../kit'

const ids = stepsOf(2).map((s) => s.id)

/** Each vessel squashes as the dark road's piece lands in it: a quick catch, then settles (list 7). */
function catchK(t: number, id: string): number {
  const pc = PASSES.dark.pieces.find((p) => TARGET[p.from] === id)
  if (!pc) return 0
  const dt = t - flyEnd(pc)
  return dt <= 0 || dt >= 360 ? 0 : Math.min(1, 2.6 * Math.sin(Math.PI * (dt / 360)) * (1 - dt / 360))
}

/** Each report's place at the start of its row, as the row lands: three different reports, now comparable. */
function Places({ t, sm }: { t: number; sm: { reports: { id: string; place: string }[] } }) {
  return (
    <g>
      {(['garbage', 'traffic', 'dark'] as const).map((id) => {
        const rep = sm.reports.find((r) => r.id === id), p = PASSES[id]
        if (!rep || !p) return null
        // two lines when the place is two words, so the names stay clear of the story rail
        const name = rep.place.replace(/^BCC /, '')
        const lines = name.length > 7 && name.includes(' ') ? [name.slice(0, name.indexOf(' ')), name.slice(name.indexOf(' ') + 1)] : [name]
        return <Text key={id} x={rowHead(id).x - 60} y={ROW.y[id] + (lines.length > 1 ? 28 : 11)} lines={lines} size={32} lead={1.2} anchor="end"
          o={phase(t, Math.max(9500, p.rowAt + p.rowDur), 400, 'out')} />
      })}
    </g>
  )
}
/** The returning card, in safe-area units (outside the camera): right of the story rail, under the rows' heads. */
const END_CARD = { at: SIGNALS_AT - 300, x: 260, y: 753, s: 1.05 }
function EndCard({ t, uid }: { t: number; uid: string }) {
  const k = phase(t, END_CARD.at, 700, 'inOut')
  if (k <= 0) return null
  return (
    <g>
      <defs>
        <radialGradient id={`s2-pool-${uid}`}><stop offset="0" stopColor="#FFB547" stopOpacity={0.45} /><stop offset="1" stopColor="#FFB547" stopOpacity={0} /></radialGradient>
      </defs>
      {JARS.map((j) => <ellipse key={j.id} cx={j.x} cy={758} rx={150} ry={34} fill={`url(#s2-pool-${uid})`} opacity={k} />)}
    </g>
  )
}

/** The truth of the dark road (the lead's list 5): the lamp over the card is dead from the first frame; the card's only
 *  light is the glow of the phone it was sent from. */
const PHONE = { x: CARD.x - 150, y: CARD.y + 150 }
/** Each vessel comes in only as it is about to receive something (the dark road's pass). */
const ARRIVES: Record<string, number> = { recent: 500, time: 2100, now: 3800, calendar: PASSES.dark.city - 450, weather: PASSES.dark.city - 100 }
/** The lantern's glass, dead (SETS's lantern: its middle at 800, 94, 54 tall), painted over the lit one. */
const DEAD_GLASS = 'M783.3 67L816.7 67L812.7 110.2L787.3 110.2Z'
/** The room's lantern comes on as the camera leaves the card (ART's chapter pass): it leads, its cone and pool on the
 *  vessels' counter. Dead over the card's close-up (the dark road's truth, list 5). */
const LANTERN_ON = 2500
function Lantern({ t }: { t: number }) {
  const k = phase(t, LANTERN_ON, 700, 'inOut')
  return (
    <g>
      <path d={DEAD_GLASS} fill={LAMP.dead} />
      {k > 0 && (
        <g opacity={k}>
          <path d={DEAD_GLASS} fill={LAMP.glass} />
          <ellipse cx={800} cy={90} rx={9} ry={14} fill={LAMP.core} />
          <path d="M787 110L560 700H1040L813 110Z" fill={LAMP.warm} opacity={0.06} />
        </g>
      )}
    </g>
  )
}

function Scene({ t, life, view, say, summit: sm, uid }: SceneArgs) {
  const dim = dimAt(t)
  const win = windowAt(t, sm)
  const lamp = 0
  // the hold (M7 #8): the vessels go lower and dimmer, so the named columns and the slips lead
  const quiet = phase(t, COUNT_AT - 700, 800, 'inOut')
  const inJar = new Map<string, number>()
  for (const b of beadsAt(t, sm)) if (b.inVessel) inJar.set(b.c.bucket, (inJar.get(b.c.bucket) ?? 0) + 1)
  return (
    <g>
      <BeadDefs />
      <Camera t={t} view={view} shots={SHOTS} life={life} drift={3}>
        {/* the vessels and the window's things belong to the set: the near arcade passes in front of them */}
        <MachineSet part="buckets" view={view} uid={uid} focus={0.12 + 0.88 * lamp}>
          <g transform={quiet > 0 ? `translate(800 760) scale(${(1 - 0.16 * quiet).toFixed(4)}) translate(-800 -760)` : undefined}>
          <Room say={say} life={life} uid={uid} dim={dim * (1 - 0.45 * quiet)} fill={inJar} win={win} winO={1 - phase(t, STEP1_END + 2100, 500, 'inOut')} gulp={(id) => catchK(t, id)} names={phase(t, 700, 500, 'out') * (1 - phase(t, PASSES.dark.rowAt, 400, 'inOut'))} arrive={(id) => phase(t, ARRIVES[id] ?? 0, 450, 'out')} />
          </g>
        </MachineSet>
        <Depth depth={0.5}><Lantern t={t} /></Depth>
        <defs>
          <radialGradient id={`s2-phone-${uid}`}><stop offset="0" stopColor="#CFE0FF" stopOpacity={0.5} /><stop offset="1" stopColor="#CFE0FF" stopOpacity={0} /></radialGradient>
        </defs>
        <ellipse cx={PHONE.x} cy={PHONE.y} rx={420} ry={260} fill={`url(#s2-phone-${uid})`} opacity={0.55 * (1 - phase(t, STEP1_END, 400, 'inOut'))} />
        <Same18 t={t} say={say} />
        {(['garbage', 'traffic', 'dark'] as const).map((id) => (
          <PassCard key={id} t={t} id={id} sm={sm} reads={readsAt(t, id)} readsLabel={say('reads')} show={id === 'dark' ? 1 : phase(t, ARRIVE[id].at, 160, 'out')} />
        ))}
        <Beads t={t} life={life} sm={sm} />
        <CountRings t={t} />
        {/* the end frame (the lead's addendum): the vessels in their pools, and the dark road's card back, large, at the
            left of the rows, its words as sent, with what read them */}
        <EndCard t={t} uid={uid} />
        <Apart t={t} sm={sm} say={say} />
        <Lights blur={12} strength={0.9} mode="screen">
          {/* the window leaves in 2.2: its light goes with it (the frame budget, list 7) */}
          {t < STEP1_END + 2600 && <WindowLight x={WINDOW.x} y={WINDOW.y} k={win.light} />}
          <Glow x={800} y={700} r={260} color={LAMP.warm} k={0.5 * phase(t, LANTERN_ON, 700, 'inOut')} />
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
    { id: ids[1] ?? 'same-18', end: STEP2_END, keys: [9400, 11400, STEP2_END], figureAt: SIGNALS_AT },
  ],
  Scene,
  // on the stage, through the first and the last shot
  handIn: onStage({ x: CARD.x, y: CARD.y, s: CARD.s }, SHOTS[0]),
  handOut: onStage({ x: ROW.x, y: ROW.y.traffic, s: 1 }, SHOTS[SHOTS.length - 1]),
}
export default beat
