// Beat 1 step 1's first frames (S1, the lead 00:12): the carry. The arrival leaves tonight's three reports as three lights
// over Report on the ring (bins amber, jam violet, dark road rose, left to right); the ring stops drawing them on beat 1's
// first frame, and here they go on: each on its own arc, at its own pace, from where it was to its own place (the bins,
// Gate 2, the dark road), where it waits, bobbing as it did on the ring, until its writer lifts a phone; then it sinks into
// that phone's warm light and rises from it as the report (Cards takes it from there). One carried object (STUDY 13).
// Drawn on the frame, outside the camera: it starts on the frame where the ring left it and ends on the world's place.
import { arrivalLightsOnStage } from '../../engine/arrival'
import { LIGHT } from '../../art'
import { Glow, Lights, lensAt, phase, type Shot } from '../../kit'
import type { View } from '../../engine/kit'
import { CARD, onFrame } from './staging'

const IDS = ['garbage', 'traffic', 'dark'] as const

/** Each light's own pace: the bins' is quick and near, the jam's and the dark road's go farther and take longer. */
const GO = { garbage: { at: 0, dur: 760 }, traffic: { at: 120, dur: 1250 }, dark: { at: 220, dur: 1550 } }
/** How long the light takes to sink into the phone before the report rises from it. */
const SINK = 220
/** Where each waits: over its writer's phone (the dark road's over the spot where she will stop), in the near ground's units. */
const WAIT_ABOVE = 46

export function Carry({ t, life, view, shots, dips }: { t: number; life: number; view: View; shots: Shot[]; dips: Record<(typeof IDS)[number], number> }) {
  if (t >= Math.max(dips.garbage, dips.traffic, dips.dark)) return null
  const lens = lensAt(t, shots, view)
  // ENGINE's: where the ring drew them on the arrival's last frame, in beat 1's units, at this life (they keep bobbing).
  const start = arrivalLightsOnStage(life)
  const lights = IDS.map((id, i) => {
    const dip = dips[id]
    if (t >= dip) return null
    const g = GO[id]
    const [px, py] = CARD[id].phone
    const phone = onFrame(lens, CARD[id].depth, px, py)
    const wait = onFrame(lens, CARD[id].depth, px + 6, py - WAIT_ABOVE)
    const bob = 5 * Math.sin((life / 1700 + i * 0.37) * Math.PI * 2)
    const u = phase(t, g.at, g.dur, 'inOut')
    const s0 = start[i]
    // The arc: a little lift out of the ring (never up into the band), then over and down to its place.
    const cx = s0.x + (wait.x - s0.x) * 0.35, cy = Math.max(60, Math.min(s0.y, wait.y) - 24 - 14 * i)
    const v = 1 - u
    let x = v * v * s0.x + 2 * v * u * cx + u * u * wait.x
    let y = v * v * s0.y + 2 * v * u * cy + u * u * (wait.y + bob * u)
    // Then it sinks into the phone as the phone comes up.
    const k = phase(t, dip - SINK, SINK, 'in')
    x += (phone.x - x) * k
    y += (phone.y - y) * k
    const r = s0.r + (9 - s0.r) * u
    return { id, x, y, r, o: 1 - 0.7 * k, color: s0.color }
  })
  return (
    <g>
      {lights.map((l) => l && (
        <g key={l.id} opacity={l.o}>
          <Glow x={l.x} y={l.y} r={LIGHT.glow.spark.r * 3} color={l.color} k={LIGHT.glow.spark.k} />
          <circle cx={l.x} cy={l.y} r={l.r} fill={l.color} />
          <circle cx={l.x} cy={l.y} r={l.r * 0.45} fill="#FFF6DC" opacity={0.9} />
        </g>
      ))}
      <Lights mode={LIGHT.bloom.world} blur={LIGHT.bloom.blur}>
        {lights.map((l) => l && <circle key={l.id} cx={l.x} cy={l.y} r={l.r * 1.3} fill={l.color} opacity={l.o} />)}
      </Lights>
    </g>
  )
}
