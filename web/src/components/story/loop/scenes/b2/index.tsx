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
import { ARRIVE, CARD, JARS, PASSES, ROW, SHOTS, SIGNALS_AT, STEP1_END, STEP2_END, WINDOW, colDx, onStage, rowHead } from './model'
import { BeadDefs, Label, MUTED, WindowLight } from './props'
import { Room } from './room'
import { Same18 } from './same18'

const ids = stepsOf(2).map((s) => s.id)

/** Each report's place at the start of its row, as the row lands: three different reports, now comparable. */
function Places({ t, sm }: { t: number; sm: { reports: { id: string; place: string }[] } }) {
  return (
    <g>
      {(['garbage', 'traffic', 'dark'] as const).map((id) => {
        const rep = sm.reports.find((r) => r.id === id), p = PASSES[id]
        if (!rep || !p) return null
        return <Label key={id} x={rowHead(id).x - 80} y={ROW.y[id] + 12} text={rep.place.replace(/^BCC /, '')} size={36} weight={800} anchor="end"
          o={phase(t, p.rowAt + p.rowDur, 400, 'out')} />
      })}
    </g>
  )
}
/** The returning card, in safe-area units (outside the camera): right of the story rail, under the rows' heads. */
const END_CARD = { at: SIGNALS_AT - 300, x: 260, y: 753, s: 1.05 }
/** The one column lit down all three rows (open issues here), so the eye compares one thing. */
const COMPARE = 15
function FlatCard({ t, say, text }: { t: number; say: (k: string) => string; text: string }) {
  const k = phase(t, END_CARD.at, 700, 'inOut')
  if (k <= 0) return null
  return (
    <g opacity={k} transform={`translate(0 ${r1(24 * (1 - k))})`}>
      <ReportCard x={END_CARD.x} y={END_CARD.y} s={END_CARD.s} id="dark" words={text} time="" />
      <Label x={END_CARD.x} y={END_CARD.y - 128} text={say('reads')} size={32} weight={800} o={phase(t, END_CARD.at + 500, 400, 'out')} />
    </g>
  )
}
const r1 = (n: number) => Math.round(n * 10) / 10
function EndCard({ t, uid }: { t: number; uid: string }) {
  const k = phase(t, END_CARD.at, 700, 'inOut')
  if (k <= 0) return null
  return (
    <g>
      <defs>
        <radialGradient id={`s2-pool-${uid}`}><stop offset="0" stopColor="#FFB547" stopOpacity={0.45} /><stop offset="1" stopColor="#FFB547" stopOpacity={0} /></radialGradient>
      </defs>
      {JARS.map((j) => <ellipse key={j.id} cx={j.x} cy={758} rx={150} ry={34} fill={`url(#s2-pool-${uid})`} opacity={k} />)}
      {/* one column lit down the three rows */}
      <rect x={ROW.x + colDx(COMPARE) - 24} y={ROW.y.garbage - 26} width={48} height={ROW.y.dark - ROW.y.garbage + 40} rx={22}
        fill="#FFB547" opacity={0.22 * phase(t, END_CARD.at + 700, 500, 'out')} />
      <rect x={ROW.x + colDx(COMPARE) - 24} y={ROW.y.garbage - 26} width={48} height={ROW.y.dark - ROW.y.garbage + 40} rx={22}
        fill="none" stroke="#FFB547" strokeWidth={2.5} opacity={0.8 * phase(t, END_CARD.at + 700, 500, 'out')} />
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

function Scene({ t, life, view, say, summit: sm, uid }: SceneArgs) {
  const dim = dimAt(t)
  const win = windowAt(t, sm)
  const lamp = 0
  const inJar = new Map<string, number>()
  for (const b of beadsAt(t, sm)) if (b.inVessel) inJar.set(b.c.bucket, (inJar.get(b.c.bucket) ?? 0) + 1)
  return (
    <g>
      <BeadDefs />
      <Camera t={t} view={view} shots={SHOTS} life={life} drift={3}>
        {/* the vessels and the window's things belong to the set: the near arcade passes in front of them */}
        <MachineSet part="buckets" view={view} uid={uid} focus={0.12 + 0.88 * lamp}>
          <Room say={say} life={life} uid={uid} dim={dim} fill={inJar} win={win} names={phase(t, 700, 500, 'out')} arrive={(id) => phase(t, ARRIVES[id] ?? 0, 450, 'out')} />
        </MachineSet>
        <Depth depth={0.5}><path d={DEAD_GLASS} fill={LAMP.dead} /></Depth>
        <defs>
          <radialGradient id={`s2-phone-${uid}`}><stop offset="0" stopColor="#CFE0FF" stopOpacity={0.5} /><stop offset="1" stopColor="#CFE0FF" stopOpacity={0} /></radialGradient>
        </defs>
        <ellipse cx={PHONE.x} cy={PHONE.y} rx={420} ry={260} fill={`url(#s2-phone-${uid})`} opacity={0.55 * (1 - phase(t, STEP1_END, 400, 'inOut'))} />
        <Same18 t={t} say={say} />
        {(['garbage', 'traffic', 'dark'] as const).map((id) => (
          <PassCard key={id} t={t} id={id} sm={sm} reads={readsAt(t, id)} readsLabel={say('reads')} show={id === 'dark' ? 1 : phase(t, ARRIVE[id].at, 160, 'out')} />
        ))}
        <Beads t={t} life={life} sm={sm} />
        {/* the end frame (the lead's addendum): the vessels in their pools, and the dark road's card back, large, at the
            left of the rows, its words as sent, with what read them */}
        <Places t={t} sm={sm} />
        <EndCard t={t} uid={uid} />
        <Apart t={t} sm={sm} say={say} />
        <Lights blur={12} strength={0.9} mode="screen">
          <WindowLight x={WINDOW.x} y={WINDOW.y} k={win.light} />
          <BeadLights t={t} sm={sm} />
        </Lights>
      </Camera>
      <FlatCard t={t} say={say} text={sm.reports.find((r) => r.id === 'dark')?.text ?? ''} />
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
