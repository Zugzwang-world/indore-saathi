// Beat 3, step 2: "The history" (8,000 to 16,000 ms). One first, then many, then tonight.
//   One row, large (8,500; named by 10,450): its three coordinates named with their real values (a place, a time slot,
//   a night: row.ts's THE_ROW, from FIGS), its 18 signals, the reports there that night. Then it shrinks into the first
//   strip of the sheet (sheet.tsx) as the camera pulls back, and the sheet fills strip by strip while the counts run.
//   Tonight's three rows land at the foot (index.tsx).
import type { Summit } from '../../data'
import { say as sayBeat } from '../../figs'
import { Count, countText, phase } from '../../kit'
import { cellDx } from '../b2/model'
import { Bead, INK, Label, MUTED } from '../b2/props'
import { Rail } from '../b2/rows'
import { STRIP, STRIP_N, stripAt } from './sheet'
import { LIFT, PIN_D, PIN_HOLE, PIN_WHITE, THE_ROW, U, beadState, dayOf, slotOf } from './row'

/** The one row: where the pour lands (its rail's middle line). */
export const UNIT = { at: 8500, x: 800, y: U.y }
/** Step 2's pour (put-in.tsx draws it): each ingredient on its own arc and speed, straight into its group of the one
 *  row's slots (`cell`: the group's middle): the places into Recent, the festivals and the events into the calendar,
 *  the rain into Weather, how a city behaves and its people and crews into the city right now. */
export const POUR = [
  { at: 8100, dur: 460, lift: 0.3, cell: 2.5 }, { at: 8210, dur: 520, lift: 0.18, cell: 10 }, { at: 8320, dur: 440, lift: 0.36, cell: 13 },
  { at: 8430, dur: 500, lift: 0.24, cell: 9 }, { at: 8540, dur: 560, lift: 0.14, cell: 16 }, { at: 8650, dur: 480, lift: 0.3, cell: 15 },
]
const end = (i: number) => POUR[i].at + POUR[i].dur
/** When bead i of the one row lights: as the pour into its group lands (the time slot's three last, from the slot). */
const beadOn = (i: number) => (i < 6 ? end(0) : i < 9 ? 9600 : i < 12 ? Math.min(end(1), end(3)) : i < 15 ? end(2) : Math.min(end(4), end(5))) + (i % 6) * 30
/** That night's rows, stacked: the stack's rail centre x, first row y, pitch, scale; then the fold into the window. */
/** The one row, named, shrinks into the sheet's first strip as the camera pulls back; then the sheet fills strip by
 *  strip, the ribbon of nights and the counts with it. */
export const SHRINK = { at: 11700, dur: 800 }
/** BCC's pin: up off the street, planted in the road (its tip at PLANT), the row unrolling out of it, then rising. */
export const PLANT = { at: 8000, up: 260, down: 240, x: 800, y: 500, unroll: 620, riseAt: 8900, rise: 600 }
const planted = PLANT.at + PLANT.up + PLANT.down
export const unitY = (t: number) => PLANT.y + (U.y - PLANT.y) * phase(t, PLANT.riseAt, PLANT.rise, 'inOut')
export const FILL = { at: SHRINK.at + SHRINK.dur, dur: 1700 }
/** The sheet's fill at t: its first strip (the one row) lit as the shrink ends, all of it by FILL's end. */
/** The block starts at about a fifth of the half year (list 8: it grows about five times as the nights tick), there as
 *  the one row shrinks into it, so the wall fills its half of the frame from the first. */
const F0 = 0.2
export const fillAt = (t: number) => (t < SHRINK.at ? 0 : F0 + (1 - F0) * phase(t, FILL.at, FILL.dur, 'linear'))
/** Tonight's rows stay hidden until the sheet is full. */
export const TONIGHT_AT = FILL.at + FILL.dur + 100
export { LIFT }

const lerp = (a: number, b: number, p: number) => a + (b - a) * p


/** The one row drawn large (U's layout), its rail's centre at (cx, cy), scale f; each part's own opacity. */
function NamedRow({ say, cx, cy, f, parts, beads, signals, chip, words, span = 1 }: {
  say: (k: string) => string; cx: number; cy: number; f: number; parts: number[]; beads: (i: number) => number; signals: number; chip: number; words: number
  /** How far the rail has unrolled out of the pin (0 to 1). */
  span?: number
}) {
  const y = U.y
  const lines = [
    { key: 'unit_place', value: THE_ROW.place },
    { key: 'unit_slot', value: slotOf(THE_ROW.slot) },
    { key: 'unit_night', value: dayOf(THE_ROW.date) },
  ]
  const x0 = U.rx + U.rs * (cellDx(0) - 18), x1 = U.rx + U.rs * (cellDx(17) + 18)
  return (
    <g transform={`translate(${cx} ${cy}) scale(${f}) translate(${-U.rx} ${-y})`}>
      <g transform={span < 1 ? `translate(${PLANT.x} 0) scale(${Math.max(0.001, span).toFixed(4)} 1) translate(${-PLANT.x} 0)` : undefined}><Rail x={U.rx} y={y} s={U.rs} /></g>
      {THE_ROW.x.map((v, i) => {
        const bx = U.rx + U.rs * cellDx(i)
        const reach = span >= 1 ? 1 : Math.min(1, Math.max(0, (span * Math.max(PLANT.x - x0, x1 - PLANT.x) - Math.abs(bx - PLANT.x)) / 24))
        return <Bead key={i} x={bx} y={y} s={0.72 * U.rs} state={beadState(v, i)} o={beads(i) * reach} />
      })}
      <g opacity={words}>
        {/* the three coordinates, braced into the row */}
        <path d={`M${U.brace - 8} ${y - U.pitch - 18}H${U.brace}V${y + U.pitch + 18}H${U.brace - 8}M${U.brace} ${y}H${x0 - 6}`} fill="none" stroke="#C9A25C" strokeWidth={3} strokeLinecap="round" opacity={0.7 * parts[2]} />
        {lines.map((p, k) => (
          <g key={p.key} opacity={parts[k]}>
            <Label x={U.names} y={y + (k - 1) * U.pitch + 11} text={say(p.key)} size={32} anchor="end" fill={MUTED} />
            <Label x={U.value} y={y + (k - 1) * U.pitch + 12} text={p.value} size={34} anchor="start" weight={800} />
          </g>
        ))}
        {/* its 18 signals */}
        <g opacity={signals}>
          <path d={`M${x0} ${y - 30}V${y - 38}H${x1}V${y - 30}`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
          <Label x={(x0 + x1) / 2} y={y - 52} text={sayBeat(2, 'signals')} size={34} />
        </g>
        {/* the reports there that night: FIGS's count */}
        <g opacity={chip}>
          <rect x={U.chip - 36} y={y - 26} width={72} height={52} rx={12} fill="#1D1636" />
          <Label x={U.chip} y={y + 12} text={String(THE_ROW.y ?? 0)} size={34} weight={800} />
          <Label x={U.chip + 36} y={y + 74} text={say('col')} size={30} anchor="end" fill={MUTED} />
        </g>
      </g>
    </g>
  )
}

/** The one row, large and named. As the stack forms it shrinks into its place in the stack. */
function Unit({ t, say }: { t: number; say: (k: string) => string }) {
  const span = phase(t, planted, PLANT.unroll, 'out')
  const e = phase(t, SHRINK.at, SHRINK.dur, 'inOut')
  if (t < PLANT.at || t >= SHRINK.at + SHRINK.dur) return null
  const s0 = stripAt(0)
  const at = (k: number) => phase(t, 9800 + k * 250, 320, 'out')
  return (
    <g>
      <BccPin t={t} />
      <NamedRow say={say} cx={lerp(U.rx, s0.x, e)} cy={lerp(unitY(t), s0.y, e)} f={lerp(1, STRIP.s / U.rs, e)} span={span}
        parts={[at(0), at(1), at(2)]} beads={(i) => phase(t, beadOn(i), 200, 'out')}
        signals={phase(t, 10500, 320, 'out')} chip={phase(t, 10750, 320, 'out')} words={1 - phase(t, SHRINK.at - 300, 300, 'in')} />
    </g>
  )
}

/** BCC's pin, handed on from the street: up, then planted in the road; it goes as the row rises out of the road. */
function BccPin({ t }: { t: number }) {
  const o = 1 - phase(t, PLANT.riseAt, 300, 'inOut')
  if (t < PLANT.at || o <= 0) return null
  const up = phase(t, PLANT.at, PLANT.up, 'out'), down = phase(t, PLANT.at + PLANT.up, PLANT.down, 'in')
  const y = PLANT.y - 60 * up + 60 * down
  return (
    <g opacity={o} transform={`translate(${PLANT.x} ${y.toFixed(1)}) scale(1.5)`}>
      <path d={PIN_D} fill={PIN_WHITE} />
      <circle cx={0} cy={-18} r={4} fill={PIN_HOLE} />
    </g>
  )
}

/** The one row, now one hairline in its slot of the sheet, flashes once. */
function Hairline({ t }: { t: number }) {
  const u = (t - (SHRINK.at + SHRINK.dur)) / 520
  if (u <= 0 || u >= 1) return null
  const s0 = stripAt(0)
  const w = STRIP.colW * 0.92
  return <rect x={s0.x - w / 2} y={s0.y - 2.5} width={w} height={5} rx={2.5} fill="#FFE2A8" opacity={Math.sin(Math.PI * u)} />
}

const daysAt = (to: string, k: number) => {
  const c = countText(to, k)
  return c.before + (c.num?.shown ?? '') + c.after
}

export function History({ t, say }: { t: number; say: (k: string) => string; sm: Summit }) {
  if (t < 8000) return null
  const k = fillAt(t)
  return (
    <g>
      <Unit t={t} say={say} />
      <Hairline t={t} />
      {k > 0 && (
        <g opacity={phase(t, SHRINK.at + 300, 400, 'out')}>
          {/* only the nights tick as the sheet fills; the places stand; the reports land once, when it is full */}
          {/* the headline (M7 #6): large */}
          {/* the nights in proportion to the block: the count is the block's own share of the half year */}
          <Label x={390} y={234} text={daysAt(say('days'), k)} size={62} weight={800} />
          <Count to={say('places')} k={1} x={800} y={234} size={62} anchor="middle" />
          {k >= 1 && <g opacity={phase(t, FILL.at + FILL.dur, 350, 'out')}><Count to={say('reports')} k={1} x={1240} y={234} size={62} anchor="middle" /></g>}
        </g>
      )}
    </g>
  )
}
