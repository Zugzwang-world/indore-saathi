// Beat 2's room furniture (B14 S2): the five vessels with their names, and what the city knows in SETS's window. Drawn
// by beat 2, and by beat 3 as it pans away (so the hand-off is the same picture). `fill` counts the beads resting in each
// vessel (its glass warms with them); `dim` is the staging light; `win` the window's acting.
import { Bucket } from '../../cast'
import type { BucketId } from '../../data'
import { Text } from '../b3/ledger'
import { JARS, WINDOW, headY } from './model'
import { CityWindow, Label, MUTED } from './props'

/** A vessel's name on one line, or two when it is long (so the five stand apart above their columns). */
function lines(name: string): string[] {
  const w = name.split(' ')
  if (w.length < 3) return [name]
  const h = Math.ceil(w.length / 2)
  return [w.slice(0, h).join(' '), w.slice(h).join(' ')]
}

export function Room({ say, life, uid, dim = 1, fill, win = { tip: 0, ticks: 1 }, names = 1, held = 1, arrive, winO = 1, gulp, place }: {
  /** Where each vessel stands (its feet) and its scale; on the counter when omitted. */
  place?: (id: BucketId) => { x: number; y: number; s: number }
  say: (k: string) => string; life: number; uid: string; dim?: number; fill?: Map<string, number>; win?: { tip: number; ticks: number; moon?: number }; names?: number; held?: number; winO?: number
  /** The vessel's own squash as a piece lands in it (0..1, kit impact-shaped). */
  gulp?: (id: string) => number
  /** 0..1 per vessel: it rises into its niche as it is about to receive (omit: all there). */
  arrive?: (id: string) => number
}) {
  return (
    <g>
      <g opacity={dim}>
        {JARS.map((j) => {
          const a = arrive ? arrive(j.id) : 1
          const o = j.id === 'calendar' || j.id === 'weather' ? held : 1
          return (
            // the report's three vessels lead; the city's two (its calendar, its weather) are held back for its own act
            <g key={j.id}>
              <g opacity={o * a} transform={a < 1 ? `translate(0 ${30 * (1 - a)})` : undefined}>
                <Bucket x={place ? place(j.id).x : j.x} y={place ? place(j.id).y : 760 - 10} s={place ? place(j.id).s : 1} id={j.id} lit={0.3 + 0.12 * (fill?.get(j.id) ?? 0)} gulp={gulp ? gulp(j.id) : 0} />
              </g>
              {/* its name comes up as it lands, at its final size and place (list 8): never flies on its own */}
              <Text x={j.x} y={headY(j.id)} lines={lines(say(j.id))} size={34} o={names * o * Math.max(0, (a - 0.85) / 0.15)} lead={38 / 34} />
            </g>
          )
        })}
        {winO > 0 && <g opacity={winO}><CityWindow x={WINDOW.x} y={WINDOW.y} tip={win.tip} ticks={win.ticks} moon={win.moon} /></g>}
      </g>
    </g>
  )
}
