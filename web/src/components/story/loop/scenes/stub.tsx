// The lead's stand-in for a beat that has not landed (B13): its number, a progress bar, five even key moments.
import type { SceneArgs, SceneModule } from '../engine/types'
import { C, FONT_DISPLAY, SAFE_H, SAFE_W, lin } from '../engine/kit'

export function stubBeat(n: number, duration: number, name: string): SceneModule {
  const Scene = ({ t }: SceneArgs) => (
    <g>
      <rect x={0} y={0} width={SAFE_W} height={SAFE_H} fill="none" stroke={C.line} strokeWidth={2} />
      <text x={SAFE_W / 2} y={SAFE_H / 2} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={56} fill={C.fg}>Beat {n}: {name}</text>
      <rect x={SAFE_W * 0.2} y={SAFE_H / 2 + 40} width={SAFE_W * 0.6 * lin(t, 0, duration)} height={8} rx={4} fill={C.accent} />
    </g>
  )
  const k = (f: number) => Math.round(duration * f)
  return { duration, Scene, keys: [k(0.1), k(0.3), k(0.5), k(0.7), duration], figureAt: duration - 2500 }
}
