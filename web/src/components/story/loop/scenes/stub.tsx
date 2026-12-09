// The stand-in for a beat that has not landed (B14 ENGINE): its steps with their natural lengths and ids, and a picture of
// `t` that shows the stage working: the safe area's outline, the beat and step in large words, a ball crossing the safe
// area once per step on an arc, the step's progress, and a small mark breathing on the `life` clock.
import type { SceneArgs, SceneModule, Step } from '../engine/types'
import { C, FONT_DISPLAY, GROUND, SAFE_H, SAFE_W, lin, smooth } from '../engine/kit'

/** A beat of steps whose natural lengths are `lens` (ms); ids from loop.json when it has them, else `ids`. */
export function stubSteps(lens: number[], ids: string[]): Step[] {
  let end = 0
  return lens.map((len, i) => {
    const start = end
    end += len
    return { id: ids[i] ?? `step-${i + 1}`, end, keys: [start + Math.round(len * 0.3), start + Math.round(len * 0.65), end], figureAt: end - 2000 }
  })
}

export function stubBeat(n: number, name: string, steps: Step[]): SceneModule {
  const Scene = ({ t, life, step, view: v, uid }: SceneArgs) => {
    const s = steps[step] ?? steps[0]
    const start = step > 0 ? steps[step - 1].end : 0
    const len = s.end - start
    const p = lin(t, start, len)
    const q = smooth(t, start, len)
    const bx = 120 + (SAFE_W - 240) * q
    const by = GROUND - 80 - Math.sin(q * Math.PI) * 360
    const breathe = 0.5 + 0.5 * Math.sin(life / 700)
    return (
      <g>
        <defs>
          <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1d1536" />
            <stop offset="1" stopColor="#2c1f45" />
          </linearGradient>
        </defs>
        <rect x={v.x} y={v.y} width={v.w} height={v.h} fill={`url(#${uid}-sky)`} />
        <rect x={v.x} y={GROUND} width={v.w} height={v.y + v.h - GROUND} fill="#241a3a" />
        <rect x={0} y={0} width={SAFE_W} height={SAFE_H} fill="none" stroke={C.line} strokeWidth={3} strokeDasharray="14 10" />
        <text x={SAFE_W / 2} y={SAFE_H * 0.34} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={84} fill={C.fg}>Beat {n}, step {step + 1}</text>
        <text x={SAFE_W / 2} y={SAFE_H * 0.34 + 62} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={40} fill={C.muted}>{name}: {s.id}</text>
        <rect x={SAFE_W * 0.2} y={SAFE_H * 0.5} width={SAFE_W * 0.6} height={10} rx={5} fill={C.line} />
        <rect x={SAFE_W * 0.2} y={SAFE_H * 0.5} width={SAFE_W * 0.6 * p} height={10} rx={5} fill={C.accent} />
        <circle cx={bx} cy={by} r={34} fill={C.accent} />
        <circle cx={SAFE_W - 60} cy={60} r={14 + 8 * breathe} fill={C.model} opacity={0.35 + 0.4 * breathe} />
      </g>
    )
  }
  return { steps, Scene }
}
