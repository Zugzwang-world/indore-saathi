// Beat 3, step 2: "The history" (8,000 to 16,000 ms). One first, then many. One row comes forward, large: a place, a
// time slot, a night, its 18 signals and the reports that night; it flies into its night's window. Then the wall of
// nights lights night by night (festival nights gold, event nights pink, the monsoon's nights blue), each window a night
// of such rows, while the counts run in the arch's head. Last, tonight's window lights amber and tonight's three rows land on the floor below
// it, amber. The hold: the lit wall, the three counts, tonight's rows.
import type { Summit } from '../../data'
import { NightTile, Pin } from '../../cast'
import { figs } from '../../figs'
import { Count, phase } from '../../kit'
import { cellDx } from '../b2/model'
import { Bead, Label, MUTED } from '../b2/props'
import { Rail } from '../b2/rows'
import { NIGHT, TONIGHT_WIN, WINDOWS } from './geom'

export const UNIT = { at: 9200, x: 880, y: 400, s: 1, into: 11000, intoDur: 650 }
export const WALL_LIGHT = { at: 11500, dur: 2100 }
export const TONIGHT_AT = 13000

const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
const lerp = (a: number, b: number, p: number) => a + (b - a) * p

/** What kind of night each of the 180 is (the calendar's festivals and monsoon, BCC's event nights). */
function kinds(sm: Summit): ('plain' | 'festival' | 'event' | 'rain')[] {
  const ev = new Set((sm.history.events ?? []).map((e) => e.date))
  return figs.history.calendar.map((d) => (d.festival ? 'festival' : ev.has(d.date) ? 'event' : d.monsoon ? 'rain' : 'plain'))
}

/** The unit's night: the last festival night of the half year, so its window is easy to find. */
const unitNight = () => {
  const cal = figs.history.calendar
  for (let i = cal.length - 1; i >= 0; i--) if (cal[i].festival) return i
  return cal.length - 1
}

/** The words that name a row's parts. Asked of FIGS for loop.json (beat 3: unit_place, unit_slot, unit_night); until
 *  then the plain words. */
function sayOr(say: (k: string) => string, key: string, plain: string) {
  try { return say(key) || plain } catch { return plain }
}

/** The wall of nights at t: dark windows from the start of the beat, lit in time order in step 2. */
export function Wall({ t, sm }: { t: number; sm: Summit }) {
  const ks = kinds(sm)
  const lit = c01((t - WALL_LIGHT.at) / WALL_LIGHT.dur) * 180
  const un = unitNight()
  const unitLit = phase(t, UNIT.into + UNIT.intoDur - 60, 260, 'out')
  const tonight = phase(t, TONIGHT_AT + 300, 500, 'out')
  return (
    <g>
      {WINDOWS.map((w) => {
        if (w.i === TONIGHT_WIN) return <NightTile key={w.i} x={w.x} y={w.y} s={NIGHT.s} kind="tonight" lit={tonight} o={0.5 + 0.5 * tonight} />
        const k = w.i === un ? Math.max(unitLit, c01(lit - w.i)) : c01(lit - w.i)
        // unlit, every window is the same dark pane; its kind shows as it lights
        return <NightTile key={w.i} x={w.x} y={w.y} s={NIGHT.s} kind={k > 0.05 ? ks[w.i] ?? 'plain' : 'plain'} lit={k} o={0.8 + 0.2 * k} />
      })}
    </g>
  )
}
export function WallLights({ t }: { t: number }) {
  const lit = c01((t - WALL_LIGHT.at) / WALL_LIGHT.dur) * 180
  const tonight = phase(t, TONIGHT_AT + 300, 500, 'out')
  return (
    <g>
      {WINDOWS.map((w) => {
        const k = w.i === TONIGHT_WIN ? tonight : c01(lit - w.i)
        return k > 0 ? <rect key={w.i} x={w.x - 11} y={w.y - 13} width={22} height={26} fill={w.i === TONIGHT_WIN ? '#FFB547' : '#FFE7B8'} opacity={k * (w.i === TONIGHT_WIN ? 0.9 : 0.3)} /> : null
      })}
    </g>
  )
}

/** One row, large: its three coordinates named, its 18 signals as beads, the reports that night. Then into its window. */
function Unit({ t, say }: { t: number; say: (k: string) => string }) {
  const show = phase(t, UNIT.at, 500, 'out')
  if (show <= 0) return null
  const into = c01((t - UNIT.into) / UNIT.intoDur)
  if (into >= 1) return null
  const row = figs.history.rows.find((r) => (r.y ?? 0) > 0) ?? figs.history.rows[0]
  const w = WINDOWS[unitNight()]
  const u = into * into
  const x = lerp(UNIT.x, w.x, u), y = lerp(UNIT.y, w.y, u) - Math.sin(Math.PI * into) * 60
  const s = lerp(UNIT.s, 0.04, into)
  const words = 1 - c01(into * 4)
  const heads = [
    { key: 'unit_place', plain: 'A place', dx: -600, at: UNIT.at + 300, up: true },
    { key: 'unit_slot', plain: 'A time slot', dx: -530, at: UNIT.at + 600, up: false },
    { key: 'unit_night', plain: 'A night', dx: -460, at: UNIT.at + 900, up: true },
  ]
  const reports = row?.y ?? 0
  return (
    <g opacity={show}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <Rail x={0} y={0} s={1} />
        {(row?.x ?? []).map((v, i) => <Bead key={i} x={cellDx(i)} y={0} s={0.8} state={v > 0 || i === 6 || i === 7 ? 'lit' : 'dark'} />)}
        {/* the reports that night: lit windows of a tiny count, no digit */}
        <g transform="translate(432 0)">
          <rect x={-26} y={-22} width={52} height={44} rx={10} fill="#1D1636" />
          {Array.from({ length: Math.min(4, Math.max(1, Math.round(reports))) }, (_, i) => <circle key={i} cx={-12 + (i % 2) * 24} cy={-8 + Math.floor(i / 2) * 18} r={6} fill="#FFE7B8" />)}
        </g>
        <g transform="translate(-600 0)"><Pin x={0} y={14} s={0.8} /></g>
        <g transform="translate(-530 0)">
          {/* a time slot: a small clock in brass and cream */}
          <circle r={17} fill="#C8943E" /><circle r={13} fill="#FFF3E6" />
          <path d="M0 0V-9M0 0L7 4" stroke="#3A1F10" strokeWidth={2.6} strokeLinecap="round" />
        </g>
        <g transform="translate(-460 0)"><NightTile x={0} y={0} s={1} kind="festival" lit={1} /></g>
      </g>
      {heads.map((h) => (
        <Label key={h.key} x={UNIT.x + h.dx} y={UNIT.y + (h.up ? -56 : 76)} text={sayOr(say, h.key, h.plain)} size={32}
          o={words * phase(t, h.at, 300, 'out')} />
      ))}
      <Label x={UNIT.x + 432} y={UNIT.y - 56} text={say('col')} size={30} anchor="end" fill={MUTED} o={words * phase(t, UNIT.at + 1200, 300, 'out')} />
    </g>
  )
}

export function History({ t, say }: { t: number; say: (k: string) => string; sm: Summit }) {
  if (t < 8000) return null
  const days = phase(t, WALL_LIGHT.at, WALL_LIGHT.dur, 'linear')
  return (
    <g>
      <Unit t={t} say={say} />
      {days > 0 && (
        <g>
          <Count to={say('days')} k={days} x={520} y={284} size={36} anchor="middle" />
          <Count to={say('places')} k={phase(t, WALL_LIGHT.at + 300, 1300, 'linear')} x={800} y={274} size={36} anchor="middle" />
          <Count to={say('reports')} k={phase(t, WALL_LIGHT.at + 500, 1600, 'linear')} x={1080} y={284} size={36} anchor="middle" />
        </g>
      )}
    </g>
  )
}
