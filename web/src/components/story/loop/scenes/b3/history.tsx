// Beat 3, step 2: "The history" (8,000 to 16,000 ms). One first, then many.
//   One row, large (9,200): its three coordinates named with their real values (a place, a time slot, a night: FIGS's
//   history row with the most reports on the night with the most sample rows), its 18 signals, the reports there that
//   night. Then that night's other rows stack under it, place by place and slot by slot ("every place, every time
//   slot"); the stack folds into its night's window as the wall of nights comes up. Then the wall lights night by night
//   while the counts run; last, tonight's window lights amber and tonight's three rows land on the floor below it.
import type { Summit } from '../../data'
import { NightTile, Pin } from '../../cast'
import { figs, say as sayBeat, type FigRow } from '../../figs'
import { Count, phase } from '../../kit'
import { cellDx } from '../b2/model'
import { Bead, INK, Label, MUTED } from '../b2/props'
import { Rail } from '../b2/rows'
import { NIGHT, TONIGHT_WIN, WINDOWS } from './geom'

/** The one row: where the pour lands (x, y its middle line), and its parts' places (history bay's frame). */
export const UNIT = { at: 9200, x: 800, y: 430 }
const U = { names: 352, icon: 388, value: 416, brace: 668, rx: 997, rs: 0.8, chip: 1378, pitch: 48 }
/** That night's rows, stacked: the stack's rail centre x, first row y, pitch, scale; then the fold into the window. */
const STACK = { at: 11500, morph: 450, x: 798, y0: 300, pitch: 50, s: 0.75, ghosts: 3, fold: 12350, foldDur: 600 }
export const WALL_LIGHT = { at: 12950, dur: 1350 }
export const TONIGHT_AT = 14200

const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
const lerp = (a: number, b: number, p: number) => a + (b - a) * p
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/** FIGS's '2026-09-27' as '27 Sep', and '18-21' as '18:00–21:00': the digits are FIGS's, only the dress is ours. */
const dayOf = (d: string) => `${Number(d.slice(8, 10))} ${MONTHS[Number(d.slice(5, 7)) - 1] ?? ''}`
const slotOf = (s: string) => s.split('-').map((h) => `${h.padStart(2, '0')}:00`).join('–')

/** FIGS's history rows carry their night's date in loop.figs.json; FigRow's type does not name it yet (asked of FIGS). */
type HRow = FigRow & { date: string }
const H_ROWS = figs.history.rows as HRow[]
/** The night shown: the one with the most sample rows (the latest if tied); its rows in slot order; the one row is the
 *  one with the most reports that night. */
const NIGHT_ROWS: HRow[] = (() => {
  const by = new Map<string, HRow[]>()
  for (const r of H_ROWS) by.set(r.date, [...(by.get(r.date) ?? []), r])
  let best: HRow[] = []
  for (const g of by.values()) if (g.length >= best.length) best = g
  return [...best].sort((a, b) => a.slot.localeCompare(b.slot) || a.place.localeCompare(b.place))
})()
const THE_ROW: HRow = NIGHT_ROWS.reduce((a, b) => ((b.y ?? 0) > (a.y ?? 0) ? b : a), NIGHT_ROWS[0] ?? H_ROWS[0])
const ROW_IN_STACK = Math.max(0, NIGHT_ROWS.indexOf(THE_ROW))
const GHOSTS: HRow[] = H_ROWS.filter((r) => r.date !== THE_ROW.date).slice(0, STACK.ghosts)
/** The night's window on the wall (its place in the calendar). */
const NIGHT_I = (() => {
  const i = figs.history.calendar.findIndex((d) => d.date === THE_ROW.date)
  return i >= 0 ? i : figs.history.calendar.length - 1
})()

/** The words that name a row's parts. Asked of FIGS for loop.json (beat 3: unit_place, unit_slot, unit_night, stack);
 *  until then the plain words. */
function sayOr(say: (k: string) => string, key: string, plain: string) {
  try { return say(key) || plain } catch { return plain }
}

/** What kind of night each of the 180 is (the calendar's festivals and monsoon, BCC's event nights). */
function kinds(sm: Summit): ('plain' | 'festival' | 'event' | 'rain')[] {
  const ev = new Set((sm.history.events ?? []).map((e) => e.date))
  return figs.history.calendar.map((d) => (d.festival ? 'festival' : ev.has(d.date) ? 'event' : d.monsoon ? 'rain' : 'plain'))
}

const beadState = (v: number, i: number) => (v > 0 || i === 6 || i === 7 ? 'lit' : 'dark') as 'lit' | 'dark'
const clock = (s = 1) => (
  <g transform={`scale(${s})`}>
    <circle r={17} fill="#C8943E" /><circle r={13} fill="#FFF3E6" />
    <path d="M0 0V-9M0 0L7 4" stroke="#3A1F10" strokeWidth={2.6} strokeLinecap="round" />
  </g>
)

/** The wall of nights at t: dark windows, lit in time order; behind them a warm wash that grows as they light (one
 *  gradient instead of a light per window: the frame budget). */
export function Wall({ t, sm }: { t: number; sm: Summit }) {
  const ks = kinds(sm)
  const lit = c01((t - WALL_LIGHT.at) / WALL_LIGHT.dur) * 180
  const unitLit = phase(t, STACK.fold + 3 * 50 + STACK.foldDur - 100, 260, 'out')
  const tonight = phase(t, TONIGHT_AT + 300, 500, 'out')
  const wash = 0.15 + 0.6 * (lit / 180)
  return (
    <g>
      <defs>
        <radialGradient id="s2-wall-wash"><stop offset="0" stopColor="#FFD9A0" stopOpacity={0.5} /><stop offset="1" stopColor="#FFD9A0" stopOpacity={0} /></radialGradient>
      </defs>
      <ellipse cx={800} cy={490} rx={520} ry={260} fill="url(#s2-wall-wash)" opacity={wash} />
      {WINDOWS.map((w) => {
        if (w.i === TONIGHT_WIN) return <NightTile key={w.i} x={w.x} y={w.y} s={NIGHT.s} kind="tonight" lit={tonight} o={0.5 + 0.5 * tonight} />
        const k = w.i === NIGHT_I ? Math.max(unitLit, c01(lit - w.i)) : c01(lit - w.i)
        return <NightTile key={w.i} x={w.x} y={w.y} s={NIGHT.s} kind={k > 0.05 ? ks[w.i] ?? 'plain' : 'plain'} lit={k} o={0.8 + 0.2 * k} />
      })}
    </g>
  )
}

/** The one row, large and named. As the stack forms it shrinks into its place in the stack. */
function Unit({ t, say }: { t: number; say: (k: string) => string }) {
  const show = phase(t, UNIT.at, 500, 'out')
  const e = phase(t, STACK.at, STACK.morph, 'inOut')
  if (show <= 0 || t >= STACK.at + STACK.morph) return null
  const words = 1 - c01(e * 2.5)
  const y = UNIT.y
  // into the stack: the rail's centre and scale go to the stack row's
  const f = lerp(1, STACK.s / U.rs, e)
  const cx = lerp(U.rx, STACK.x, e), cy = lerp(y, STACK.y0 + ROW_IN_STACK * STACK.pitch, e)
  const at = (k: number) => phase(t, UNIT.at + 200 + k * 250, 320, 'out')
  const parts = [
    { key: 'unit_place', plain: 'A place', value: THE_ROW.place, icon: <Pin x={0} y={12} s={0.62} /> },
    { key: 'unit_slot', plain: 'A time slot', value: slotOf(THE_ROW.slot), icon: clock(0.95) },
    { key: 'unit_night', plain: 'A night', value: dayOf(THE_ROW.date), icon: <NightTile x={0} y={0} s={0.7} kind="plain" lit={1} /> },
  ]
  const x0 = U.rx + U.rs * (cellDx(0) - 18), x1 = U.rx + U.rs * (cellDx(17) + 18)
  return (
    <g opacity={show}>
      <g transform={`translate(${cx} ${cy}) scale(${f}) translate(${-U.rx} ${-y})`}>
        <Rail x={U.rx} y={y} s={U.rs} />
        {THE_ROW.x.map((v, i) => <Bead key={i} x={U.rx + U.rs * cellDx(i)} y={y} s={0.72 * U.rs} state={beadState(v, i)} o={phase(t, UNIT.at + 800 + i * 18, 200, 'out')} />)}
        <g opacity={words}>
          {/* the three coordinates, braced into the row */}
          <path d={`M${U.brace - 8} ${y - U.pitch - 18}H${U.brace}V${y + U.pitch + 18}H${U.brace - 8}M${U.brace} ${y}H${x0 - 6}`} fill="none" stroke="#C9A25C" strokeWidth={3} strokeLinecap="round" opacity={0.7 * at(2)} />
          {parts.map((p, k) => (
            <g key={p.key} opacity={at(k)}>
              <g transform={`translate(${U.icon} ${y + (k - 1) * U.pitch})`}>{p.icon}</g>
              <Label x={U.names} y={y + (k - 1) * U.pitch + 11} text={sayOr(say, p.key, p.plain)} size={32} anchor="end" fill={MUTED} />
              <Label x={U.value} y={y + (k - 1) * U.pitch + 12} text={p.value} size={34} anchor="start" weight={800} />
            </g>
          ))}
          {/* its 18 signals */}
          <g opacity={phase(t, UNIT.at + 1000, 320, 'out')}>
            <path d={`M${x0} ${y - 30}V${y - 38}H${x1}V${y - 30}`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
            <Label x={(x0 + x1) / 2} y={y - 52} text={sayBeat(2, 'signals')} size={34} />
          </g>
          {/* the reports there that night: FIGS's count */}
          <g opacity={phase(t, UNIT.at + 1250, 320, 'out')}>
            <rect x={U.chip - 36} y={y - 26} width={72} height={52} rx={12} fill="#1D1636" />
            <Label x={U.chip} y={y + 12} text={String(THE_ROW.y ?? 0)} size={34} weight={800} />
            <Label x={U.chip + 36} y={y + 74} text={say('col')} size={30} anchor="end" fill={MUTED} />
          </g>
        </g>
      </g>
    </g>
  )
}

/** One row of the stack (no words: the one row taught its parts): a pin, a clock, its rail and beads, its reports as dots. */
function StackRow({ r, x, y, s, o }: { r: HRow; x: number; y: number; s: number; o: number }) {
  if (o <= 0) return null
  const n = Math.min(4, Math.round(r.y ?? 0))
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <g transform="translate(-478 0)"><Pin x={0} y={12} s={0.55} /></g>
      <g transform="translate(-432 0)">{clock(0.8)}</g>
      <Rail x={0} y={0} s={1} />
      {r.x.map((v, i) => <Bead key={i} x={cellDx(i)} y={0} s={0.72} state={beadState(v, i)} />)}
      <g transform="translate(446 0)">
        <rect x={-30} y={-20} width={60} height={40} rx={10} fill="#1D1636" />
        {Array.from({ length: n }, (_, i) => <circle key={i} cx={-11 + (i % 2) * 22} cy={-7 + Math.floor(i / 2) * 14} r={5} fill="#FFE7B8" />)}
      </g>
    </g>
  )
}

/** That night's rows, stacked under the one row; then folded into its window. */
function Stack({ t, say }: { t: number; say: (k: string) => string }) {
  if (t < STACK.at || t > STACK.fold + 1200) return null
  const rows = [...NIGHT_ROWS, ...GHOSTS]
  const w = WINDOWS[NIGHT_I]
  const yOf = (j: number) => STACK.y0 + j * STACK.pitch
  const head = phase(t, STACK.at + 350, 350, 'out') * (1 - phase(t, STACK.fold, 300, 'in'))
  return (
    <g>
      {rows.map((r, j) => {
        const ghost = j >= NIGHT_ROWS.length
        const appear = j === ROW_IN_STACK ? (t >= STACK.at + STACK.morph ? 1 : 0) : phase(t, STACK.at + 200 + Math.abs(j - ROW_IN_STACK) * 90, 380, 'out')
        const fy = lerp(yOf(ROW_IN_STACK), yOf(j), appear)
        const f = c01((t - (STACK.fold + j * 50)) / STACK.foldDur)
        const u = f * f
        const x = lerp(STACK.x, w.x, u), y = lerp(fy, w.y, u) - Math.sin(Math.PI * f) * 40
        const o = appear * (ghost ? 0.5 - 0.14 * (j - NIGHT_ROWS.length) : 1) * (1 - c01((f - 0.8) / 0.2))
        return <StackRow key={j} r={r} x={x} y={y} s={lerp(STACK.s, 0.03, u)} o={o} />
      })}
      {/* the night they share, and what the stack is */}
      <g opacity={head}>
        <NightTile x={318} y={STACK.y0 - 56} s={0.8} kind="plain" lit={1} />
        <Label x={346} y={STACK.y0 - 44} text={dayOf(THE_ROW.date)} size={34} anchor="start" weight={800} />
        <Label x={1290} y={STACK.y0 - 44} text={sayOr(say, 'stack', 'Every place, every time slot')} size={32} anchor="end" fill={MUTED} />
      </g>
      {/* the night's name stays by its window a moment */}
      <Label x={w.x} y={w.y - 34} text={dayOf(THE_ROW.date)} size={30} o={phase(t, STACK.fold + 500, 300, 'out') * (1 - phase(t, WALL_LIGHT.at + 300, 400, 'in'))} />
    </g>
  )
}

export function History({ t, say }: { t: number; say: (k: string) => string; sm: Summit }) {
  if (t < 8000) return null
  const days = phase(t, WALL_LIGHT.at, WALL_LIGHT.dur, 'linear')
  return (
    <g>
      <Unit t={t} say={say} />
      <Stack t={t} say={say} />
      {days > 0 && (
        <g>
          <Count to={say('days')} k={days} x={520} y={284} size={36} anchor="middle" />
          <Count to={say('places')} k={phase(t, WALL_LIGHT.at + 300, 1300, 'linear')} x={800} y={274} size={36} anchor="middle" />
          <Count to={say('reports')} k={phase(t, WALL_LIGHT.at + 500, 1100, 'linear')} x={1080} y={284} size={36} anchor="middle" />
        </g>
      )}
    </g>
  )
}
