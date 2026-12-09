// Beat 3, step 2: "The history" (8,000 to 16,000 ms). One first, then many, then the one again.
//   One row, large (9,200; named by 10,450, held to 11,500): its three coordinates named with their real values (a place,
//   a time slot, a night: row.ts's THE_ROW, from FIGS), its 18 signals, the reports there that night. Then that night's
//   other rows stack under it ("every place, every time slot"); the stack folds into its night's window as the wall of
//   nights comes up. The wall lights night by night while the counts run; tonight's window lights amber and tonight's
//   three rows land below. Last (14,700), the one row rises out of its window, large and named, in front of the dimmed
//   wall: the row S3's beat 4 lifts on (row.ts's LIFTED_ROW).
import type { ReactElement } from 'react'
import type { Summit } from '../../data'
import { CLOTH, LAMP, TIME, WOOD, mixLab } from '../../art'
import { NightTile } from '../../cast'
import { figs, say as sayBeat, type FigRow } from '../../figs'
import { Count, phase } from '../../kit'
import { cellDx } from '../b2/model'
import { Bead, INK, Label, MUTED } from '../b2/props'
import { Rail } from '../b2/rows'
import { NIGHT, TONIGHT_WIN, WINDOWS } from './geom'
import { STRIP, STRIP_N, stripAt } from './sheet'
import { GHOST_ROWS, LIFT, NIGHT_I, NIGHT_ROWS, ROW_IN_STACK, THE_ROW, U, beadState, dayOf, slotOf } from './row'

/** The one row: where the pour lands (its rail's middle line). */
export const UNIT = { at: 8500, x: 800, y: U.y }
/** Step 2's pour (put-in.tsx draws it): each ingredient on its own arc and speed, straight into its group of the one
 *  row's slots (`cell`: the group's middle): the places into Recent, the festivals and the events into the calendar,
 *  the rain into Weather, how a city behaves and its people and crews into the city right now. */
export const POUR = [
  { at: 8100, dur: 700, lift: 0.3, cell: 2.5 }, { at: 8260, dur: 900, lift: 0.18, cell: 10 }, { at: 8340, dur: 600, lift: 0.36, cell: 13 },
  { at: 8420, dur: 820, lift: 0.24, cell: 9 }, { at: 8480, dur: 1000, lift: 0.14, cell: 16 }, { at: 8700, dur: 760, lift: 0.3, cell: 15 },
]
const end = (i: number) => POUR[i].at + POUR[i].dur
/** When bead i of the one row lights: as the pour into its group lands (the time slot's three last, from the slot). */
const beadOn = (i: number) => (i < 6 ? end(0) : i < 9 ? 9600 : i < 12 ? Math.min(end(1), end(3)) : i < 15 ? end(2) : Math.min(end(4), end(5))) + (i % 6) * 30
/** That night's rows, stacked: the stack's rail centre x, first row y, pitch, scale; then the fold into the window. */
const STACK = { at: 11500, morph: 450, x: 798, y0: 300, pitch: 50, s: 0.75, ghosts: 3, fold: 12350, foldDur: 600 }
export const WALL_LIGHT = { at: 12950, dur: 1100 }
/** The one row, named, shrinks into the sheet's first strip as the camera pulls back; then the sheet fills strip by
 *  strip, the ribbon of nights and the counts with it. */
export const SHRINK = { at: 11700, dur: 800 }
export const FILL = { at: SHRINK.at + SHRINK.dur, dur: 1700 }
/** The sheet's fill at t: its first strip (the one row) lit as the shrink ends, all of it by FILL's end. */
export const fillAt = (t: number) => (t < FILL.at ? 0 : 1 / STRIP_N + (1 - 1 / STRIP_N) * phase(t, FILL.at, FILL.dur, 'linear'))
/** Tonight's rows stay hidden until the sheet is full. */
export const TONIGHT_AT = FILL.at + FILL.dur + 100
export { LIFT }

const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
const lerp = (a: number, b: number, p: number) => a + (b - a) * p


/** What kind of night each of the 180 is (the calendar's festivals and monsoon, BCC's event nights). */
function kinds(sm: Summit): ('plain' | 'festival' | 'event' | 'rain')[] {
  const ev = new Set((sm.history.events ?? []).map((e) => e.date))
  return figs.history.calendar.map((d) => (d.festival ? 'festival' : ev.has(d.date) ? 'event' : d.monsoon ? 'rain' : 'plain'))
}


/** NightTile's marks (cast/system), drawn for every fully lit night at once: the paths in a tile's own units. */
const MARK = mixLab(LAMP.glass, WOOD.shade, 0.6)
const MARKS: Record<'festival' | 'event' | 'rain', { id: string; d: string }[]> = {
  rain: [{ id: 'rain', d: 'M-6 -9 L-9 3 M1 -9 L-2 3 M8 -9 L5 3' }],
  // CAST-T's string of festival lights: the wire (the bulbs are BULBS below)
  festival: [{ id: 'festWire', d: 'M-16 -15 Q0 -1 16 -15' }],
  event: [{ id: 'event', d: 'M0 -6 L1.8 -1.8 L6 -1.8 L2.6 1 L3.8 5.4 L0 2.8 L-3.8 5.4 L-2.6 1 L-6 -1.8 L-1.8 -1.8 Z' }],
}
/** The five bulbs on the wire (CAST-T's recipe): at t along it, moved 2.6 down, r 2.9, in ART's cloth colours. */
const BULBS = [0.12, 0.31, 0.5, 0.69, 0.88].map((u, i) => ({
  x: 32 * u - 16, y: -15 + 28 * u * (1 - u) + 2.6, color: [CLOTH.rose.lit, CLOTH.marigold.lit, CLOTH.sky.lit, CLOTH.leaf.lit, CLOTH.rani.lit][i],
}))
const dot = (x: number, y: number, r: number) => { const f = (n: number) => Math.round(n * 10) / 10; return `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0` }
/** A path of absolute M/L/Q/Z pairs, moved to (x, y) at NIGHT.s. */
function at(d: string, x: number, y: number) {
  let i = 0
  return d.replace(/-?\d+(\.\d+)?/g, (n) => {
    const v = Number(n) * NIGHT.s + (i++ % 2 === 0 ? x : y)
    return String(Math.round(v * 10) / 10)
  }) + ' '
}

/** One NightTile pane (36 by 42, corners 4.5, at NIGHT.s) as a path, centred at (x, y). */
function pane(x: number, y: number) {
  const s = NIGHT.s, w = 36 * s, h = 42 * s, r = 4.5 * s
  const x0 = x - w / 2, y0 = y - h / 2
  const f = (n: number) => Math.round(n * 10) / 10
  return `M${f(x0 + r)} ${f(y0)}h${f(w - 2 * r)}a${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(r)}v${f(h - 2 * r)}a${f(r)} ${f(r)} 0 0 1 ${f(-r)} ${f(r)}h${f(-(w - 2 * r))}a${f(r)} ${f(r)} 0 0 1 ${f(-r)} ${f(-r)}v${f(-(h - 2 * r))}a${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(-r)}z`
}

/** The wall of nights at t: dark windows, lit in time order; behind them a warm wash that grows as they light (one
 *  gradient instead of a light per window: the frame budget). */
export function Wall({ t, sm }: { t: number; sm: Summit }) {
  const ks = kinds(sm)
  const lit = c01((t - WALL_LIGHT.at) / WALL_LIGHT.dur) * 180
  const unitLit = phase(t, STACK.fold + 3 * 50 + STACK.foldDur - 100, 260, 'out')
  const tonight = phase(t, TONIGHT_AT + 300, 500, 'out')
  const wash = 0.15 + 0.6 * (lit / 180)
  let dark = '', full = '', frames = '', mull = '', sills = ''
  const marks: Record<string, string> = { rain: '', festWire: '', event: '' }
  const bulbs = ['', '', '', '', '']
  const own: ReactElement[] = []
  const pw = 36 * NIGHT.s, ph = 42 * NIGHT.s, fr = 3, r1 = (n: number) => Math.round(n * 10) / 10
  for (const w of WINDOWS) {
    frames += `M${r1(w.x - pw / 2 - fr)} ${r1(w.y - ph / 2 - fr)}h${r1(pw + 2 * fr)}v${r1(ph + 2 * fr)}h${r1(-(pw + 2 * fr))}z`
    sills += `M${r1(w.x - pw / 2 - 5)} ${r1(w.y + ph / 2 + 2)}h${r1(pw + 10)}v3.4h${r1(-(pw + 10))}z`
    if (w.i !== TONIGHT_WIN) mull += `M${r1(w.x)} ${r1(w.y - ph / 2)}V${r1(w.y + ph / 2)}M${r1(w.x - pw / 2)} ${r1(w.y - ph / 2 + ph * 0.45)}H${r1(w.x + pw / 2)}`
    if (w.i === TONIGHT_WIN) { own.push(<NightTile key={w.i} x={w.x} y={w.y} s={NIGHT.s} kind="tonight" lit={tonight} o={0.5 + 0.5 * tonight} />); continue }
    const k = w.i === NIGHT_I ? Math.max(unitLit, c01(lit - w.i)) : c01(lit - w.i)
    const kind = ks[w.i] ?? 'plain'
    if (k <= 0) dark += pane(w.x, w.y)
    else if (k >= 1) {
      full += pane(w.x, w.y)
      if (kind !== 'plain') for (const m of MARKS[kind]) marks[m.id] += at(m.d, w.x, w.y)
      if (kind === 'festival') BULBS.forEach((b, j) => { bulbs[j] += dot(w.x + b.x * NIGHT.s, w.y + b.y * NIGHT.s, 2.9 * NIGHT.s) })
    } else own.push(<NightTile key={w.i} x={w.x} y={w.y} s={NIGHT.s} kind={k > 0.05 ? kind : 'plain'} lit={k} o={0.8 + 0.2 * k} />)
  }
  return (
    <g>
      <defs>
        <radialGradient id="s2-wall-wash"><stop offset="0" stopColor="#FFD9A0" stopOpacity={0.5} /><stop offset="1" stopColor="#FFD9A0" stopOpacity={0} /></radialGradient>
      </defs>
      <ellipse cx={800} cy={490} rx={520} ry={260} fill="url(#s2-wall-wash)" opacity={wash} />
      {/* CAST-T's NightTile, batched for the frame budget: every dark pane in one path, every fully lit plain one in
          another; a tile mid-change or with its night's mark (festival, event, rain) is drawn as its own NightTile */}
      <path d={frames} fill={WOOD.shade} />
      <path d={dark} fill={TIME.machine.far} opacity={0.8} />
      <path d={full} fill={TIME.machine.far} />
      <path d={full} fill={LAMP.glass} opacity={0.83} />
      <path d={mull} stroke={WOOD.shade} strokeWidth={2.2} fill="none" />
      <path d={sills} fill={WOOD.base} />
      <path d={marks.rain} fill="none" stroke={MARK} strokeWidth={2.2 * NIGHT.s} strokeLinecap="round" opacity={0.6} />
      <g opacity={0.9}>
        <path d={marks.festWire} fill="none" stroke={MARK} strokeWidth={1.4 * NIGHT.s} />
        {BULBS.map((b, j) => <path key={j} d={bulbs[j]} fill={b.color} />)}
      </g>
      <path d={marks.event} fill={MARK} opacity={0.7} />
      {own}
    </g>
  )
}

/** The one row drawn large (U's layout), its rail's centre at (cx, cy), scale f; each part's own opacity. */
function NamedRow({ say, cx, cy, f, parts, beads, signals, chip, words }: {
  say: (k: string) => string; cx: number; cy: number; f: number; parts: number[]; beads: (i: number) => number; signals: number; chip: number; words: number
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
      <Rail x={U.rx} y={y} s={U.rs} />
      {THE_ROW.x.map((v, i) => <Bead key={i} x={U.rx + U.rs * cellDx(i)} y={y} s={0.72 * U.rs} state={beadState(v, i)} o={beads(i)} />)}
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
  const show = phase(t, UNIT.at, 500, 'out')
  const e = phase(t, SHRINK.at, SHRINK.dur, 'inOut')
  if (show <= 0 || t >= SHRINK.at + SHRINK.dur) return null
  const s0 = stripAt(0)
  const at = (k: number) => phase(t, 9800 + k * 250, 320, 'out')
  return (
    <g opacity={show}>
      <NamedRow say={say} cx={lerp(U.rx, s0.x, e)} cy={lerp(U.y, s0.y, e)} f={lerp(1, STRIP.s / U.rs, e)}
        parts={[at(0), at(1), at(2)]} beads={(i) => phase(t, beadOn(i), 200, 'out')}
        signals={phase(t, 10500, 320, 'out')} chip={phase(t, 10750, 320, 'out')} words={1 - phase(t, SHRINK.at - 300, 300, 'in')} />
    </g>
  )
}

/** The end: the one row rises out of its night's window, large and named, in front of the dimmed wall. */
function Lifted({ t, say }: { t: number; say: (k: string) => string }) {
  const p = c01((t - LIFT.at) / LIFT.dur)
  if (p <= 0) return null
  const w = WINDOWS[NIGHT_I]
  const u = 1 - (1 - p) ** 3
  const named = phase(t, LIFT.at + LIFT.dur - 150, 350, 'out')
  return (
    <g>
      {/* the wall steps back behind it: a soft shade, so the row leads */}
      <defs>
        <radialGradient id="s2-lift-shade"><stop offset="0" stopColor="#0B0819" stopOpacity={0.85} /><stop offset="0.7" stopColor="#0B0819" stopOpacity={0.55} /><stop offset="1" stopColor="#0B0819" stopOpacity={0} /></radialGradient>
      </defs>
      <ellipse cx={800} cy={LIFT.y} rx={700} ry={150} fill="url(#s2-lift-shade)" opacity={u} />
      <NamedRow say={say} cx={lerp(w.x, LIFT.rx, u)} cy={lerp(w.y, LIFT.y, u) - Math.sin(Math.PI * p) * 50} f={lerp(0.04, LIFT.f, u)}
        parts={[named, named, named]} beads={() => Math.min(1, p * 3)} signals={named} chip={named} words={named} />
    </g>
  )
}

/** One row of the stack (no words: the one row taught its parts): its rail and beads, its reports as dots. */
function StackRow({ r, x, y, s, o }: { r: FigRow; x: number; y: number; s: number; o: number }) {
  if (o <= 0) return null
  const n = Math.min(4, Math.round(r.y ?? 0))
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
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
  const rows = [...NIGHT_ROWS, ...GHOST_ROWS(STACK.ghosts)]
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
        <Label x={1290} y={STACK.y0 - 44} text={say('stack')} size={32} anchor="end" fill={MUTED} />
      </g>
      {/* the night's name stays by its window a moment */}
      <Label x={w.x} y={w.y - 34} text={dayOf(THE_ROW.date)} size={30} o={phase(t, STACK.fold + 500, 300, 'out') * (1 - phase(t, WALL_LIGHT.at + 300, 400, 'in'))} />
    </g>
  )
}

export function History({ t, say }: { t: number; say: (k: string) => string; sm: Summit }) {
  if (t < 8000) return null
  const k = fillAt(t)
  return (
    <g>
      <Unit t={t} say={say} />
      {k > 0 && (
        <g opacity={phase(t, FILL.at - 200, 300, 'out')}>
          <Count to={say('days')} k={k} x={540} y={248} size={36} anchor="middle" />
          <Count to={say('places')} k={k} x={800} y={248} size={36} anchor="middle" />
          <Count to={say('reports')} k={k} x={1060} y={248} size={36} anchor="middle" />
        </g>
      )}
    </g>
  )
}
