// Beat 2's room furniture (B14 S2): the one hanging lantern, the five vessels with their names, the city's window. Drawn
// by beat 2, and by beat 3 as it pans away (so the hand-off is the same picture). `fill` counts the beads resting in each
// vessel (its glass warms with them); `dim` is the staging light; `win` the window's acting.
import { Bucket } from '../../cast'
import { JARS, LANTERN, WINDOW } from './model'
import { CityWindow, Label, Lantern, MUTED } from './props'

export function Room({ say, life, uid, dim = 1, fill, win = { tip: 0, ticks: 1 } }: {
  say: (k: string) => string; life: number; uid: string; dim?: number; fill?: Map<string, number>; win?: { tip: number; ticks: number }
}) {
  return (
    <g>
      <Lantern x={LANTERN.x} y={LANTERN.y} k={0.9 + 0.1 * Math.sin(life / 1300)} cone={dim} coneH={600} uid={`${uid}-lt`} />
      <g opacity={dim}>
        {JARS.map((j) => (
          <g key={j.id}>
            <Bucket x={j.x} y={760 - 10} id={j.id} lit={0.3 + 0.12 * (fill?.get(j.id) ?? 0)} />
            <Label x={j.x} y={798} text={say(j.id)} size={30} fill={MUTED} />
          </g>
        ))}
        <CityWindow x={WINDOW.x} y={WINDOW.y} tip={win.tip} ticks={win.ticks} uid={uid} life={life} />
      </g>
    </g>
  )
}
