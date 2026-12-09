// The loop itself (B14 contract; LOOP draws it, ENGINE places it and drives `k`). The lead's stub: a plain ring with five
// stops, so ENGINE and every lane compile from T+0. LOOP replaces the drawing and keeps this export and its props.
import { C } from '../engine/kit'

export interface RingProps {
  /** 0 the thumbnail, 1 large: one component, so the move between the two sizes is one picture of k. */
  k: number
  /** The stop that glows: 0 none (the arrival), 1 to 5, 6 the whole loop turning. */
  at: number
  state: 'idle' | 'playing' | 'held'
  /** ms on the life clock: the travelling light and the stops' small pictures. */
  life: number
  /** How many of 2026, 2027 and 2036 are lit. */
  years: 1 | 2 | 3
  /** A click on a stop (1 to 5), large only. */
  onStop?: (stop: number) => void
}

/** Fills its box (viewBox -100 -100 200 200); the box sets the size. */
export function Ring(p: RingProps) {
  const R = 70
  const light = ((p.life / 6000) % 1) * Math.PI * 2 - Math.PI / 2
  return (
    <svg viewBox="-100 -100 200 200" width="100%" height="100%" role="img" aria-label="The loop">
      <circle r={R} fill="none" stroke={C.fg} strokeOpacity={0.35} strokeWidth={2 + 2 * (1 - p.k)} />
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2
        const on = p.at === i + 1 || p.at === 6
        return (
          <circle key={i} cx={R * Math.cos(a)} cy={R * Math.sin(a)} r={on ? 12 : 8} fill={on ? C.accent : C.fg} fillOpacity={on ? 1 : 0.5}
            style={{ cursor: p.k > 0.9 && p.onStop ? 'pointer' : undefined }} onClick={p.k > 0.9 && p.onStop ? () => p.onStop?.(i + 1) : undefined} />
        )
      })}
      <circle cx={R * Math.cos(light)} cy={R * Math.sin(light)} r={4} fill={C.accent} />
    </svg>
  )
}
export default Ring
