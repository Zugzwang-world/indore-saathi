// Beat 2's room furniture (B14 S2): the five vessels with their names, and what the city knows in SETS's window. Drawn
// by beat 2, and by beat 3 as it pans away (so the hand-off is the same picture). `fill` counts the beads resting in each
// vessel (its glass warms with them); `dim` is the staging light; `win` the window's acting.
import { Bucket } from '../../cast'
import { JARS, WINDOW, headY } from './model'
import { CityWindow, Label, MUTED } from './props'

export function Room({ say, life, uid, dim = 1, fill, win = { tip: 0, ticks: 1 }, names = 1, held = 1 }: {
  say: (k: string) => string; life: number; uid: string; dim?: number; fill?: Map<string, number>; win?: { tip: number; ticks: number; moon?: number }; names?: number; held?: number
}) {
  return (
    <g>
      <g opacity={dim}>
        {JARS.map((j) => (
          // the report's three vessels lead; the city's two (its calendar, its weather) are held back for its own act
          <g key={j.id} opacity={j.id === 'calendar' || j.id === 'weather' ? held : 1}>
            <Bucket x={j.x} y={760 - 10} id={j.id} lit={0.3 + 0.12 * (fill?.get(j.id) ?? 0)} />
            <Label x={j.x} y={headY(j.id)} text={say(j.id)} size={j.id === 'calendar' || j.id === 'weather' ? 34 : 38} weight={800} o={names} />
          </g>
        ))}
        <CityWindow x={WINDOW.x} y={WINDOW.y} tip={win.tip} ticks={win.ticks} moon={win.moon} />
      </g>
    </g>
  )
}
