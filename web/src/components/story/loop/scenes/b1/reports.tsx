// Beat 1, step 1: "Three reports" (8 s). On summit night three people at BCC report three different problems.
// The camera pulls back from the far food court to the near parking road, so each report is nearer and later than the last
// (on BCC's ground plan the three places stand in the order of their times), and the hold sees all three cards above their
// places, the woman large in front under the dead lamp, her face lit only by her phone. Timeline: docs/loop2/lanes/S1.md.
import type { SummitReportId } from '../../data'
import type { SceneArgs } from '../../engine/types'
import { C, FONT_DISPLAY } from '../../engine/kit'
import { POSE, ReportCard, walk, type Pose } from '../../cast'
import { Camera, Layer, lensAt, phase, pose, track, type Shot } from '../../kit'
import { Bcc, type BccState } from './bcc'
import { CARD, DEPTH, SPOT, aim, onFrame } from './staging'

export const LEN = 8000
export const FIGURE_AT = 7200
export const KEYS = [1300, 3100, 4800]

/** The camera, right to left along the evening as its clock runs: the food court, Gate 2, in close on the woman under the
 * dead lamp (the card leaves the top of the frame), then back to see the three cards over their three places. */
export const SHOTS: Shot[] = [
  { at: 0, x: 1170, y: 640, zoom: 2.2 },
  { at: 1300, x: 1170, y: 640, zoom: 2.2 },
  { at: 2600, x: 840, y: 660, zoom: 2.2, ease: 'inOut' },
  { at: 3000, x: 840, y: 660, zoom: 2.2 },
  { at: 4300, x: SPOT.woman.x + 20, y: 690, zoom: 4, ease: 'inOut' },
  { at: 5900, x: SPOT.woman.x + 20, y: 690, zoom: 4 },
  { at: 7200, x: 790, y: 580, zoom: 1.3, ease: 'inOut' },
]

/** Each card's moments: the dip off the phone, the rise and its length, and where it starts (the phone, in its layer). */
const FLIGHT: Record<SummitReportId, { dip: number; rise: number; dur: number; from: [number, number] }> = {
  garbage: { dip: 1240, rise: 1360, dur: 500, from: [SPOT.manBack.x + 10, SPOT.manBack.y - 70] },
  traffic: { dip: 3000, rise: 3120, dur: 320, from: [SPOT.auto.x - 30, SPOT.auto.y - 70] },
  dark: { dip: 5500, rise: 5620, dur: 600, from: [SPOT.woman.x + 12, SPOT.woman.y - 72] },
}
/** When each card has landed. */
export const LANDED: Record<SummitReportId, number> = {
  garbage: FLIGHT.garbage.rise + FLIGHT.garbage.dur,
  traffic: FLIGHT.traffic.rise + FLIGHT.traffic.dur,
  dark: FLIGHT.dark.rise + FLIGHT.dark.dur,
}

/** A stride added over a pose (CAST's walk), faded by `amount`. */
function striding(p: Pose, phaseRad: number, amount: number): Pose {
  if (amount <= 0) return p
  const w = walk(phaseRad, amount)
  const base: Pose = { armF: 6, elbowF: 8, armB: -6, elbowB: 6 }
  const out: Pose = { ...p }
  for (const k in w) out[k] = (out[k] ?? base[k] ?? 0) + w[k]
  return out
}

/** The evening at t (step 1's ms). Step 2 reads it at LEN for the world it rises from. */
export function evening(t: number, life: number, view: BccState['view']): BccState {
  const stride = 2 * Math.PI * ((Math.min(t, 3800) - 2900) / 1000 + Math.max(0, Math.min(t, 4300) - 3800) / 1400)
  const going = t < 2900 ? 0 : 1 - phase(t, 3900, 400, 'out')
  const flick = (t >= 3950 && t < 4010) || (t >= 4110 && t < 4170) ? 0.5 : 0
  const man = pose(t, [
    [0, { lean: 0, phone: 0, glow: 0, brow: 0, mouth: 0, eyes: 0, legF: 0, legB: 0, armF: 6, elbowF: 8, armB: -6, elbowB: 6 }],
    [200, {}],
    [380, { lean: 6 }, 'in'],
    [500, { brow: 0.8, mouth: -0.7, eyes: 0.6 }, 'snap'],
    [800, { ...POSE.recoil, brow: 0.8, mouth: -0.7 }, 'snap'],
    [920, { phone: 0 }],
    [1240, { phone: 1, glow: 1, eyesY: 0.6, tilt: 6 }, 'snap'],
    [1600, { lean: -4 }, 'inOut'],
  ], { elbowF: 80, tilt: 60 })
  const passenger = pose(t, [
    [0, { lean: 0, phone: 0, glow: 0, brow: 0, mouth: 0 }],
    [2300, {}],
    [2500, { lean: -4 }, 'in'],
    [2620, { brow: 0.6, mouth: -0.4 }, 'snap'],
    [3000, { ...POSE.leanOut }, 'snap'],
  ], { elbowB: 80 })
  const woman = pose(t, [
    [0, { turn: 0, eyes: 0, shrug: 0, brow: 0, mouth: 0.1, hip: 0, tilt: 0, phone: 0, glow: 0, eyesY: 0 }],
    [3800, {}],
    [4300, { shrug: 0.3, brow: 0.3, mouth: 0 }, 'inOut'],
    [4420, { brow: 1, mouth: -0.5 }, 'snap'],
    [4800, { ...POSE.lookBack }, 'snap'],
    [5100, {}],
    [5500, { ...POSE.phoneInDark, turn: 0, eyes: 0, hip: 0 }, 'snap'],
  ], { turn: 60, tilt: 90, shrug: 120 })
  return {
    night: phase(t, 0, 6000, 'smooth'),
    lamp: flick,
    heap: 1,
    roll: 0,
    life,
    view,
    man: { pose: man, dx: track(t, [[380, SPOT.man.x - 45 - SPOT.bins.x], [800, SPOT.manBack.x - SPOT.bins.x, 'snap']]) },
    passenger: { pose: passenger, dx: track(t, [[2300, 0], [2500, -4, 'in'], [3000, 10, 'snap']]) },
    woman: { pose: striding(woman, stride, going), dx: track(t, [[2900, SPOT.womanFrom.x - SPOT.woman.x], [3800, -70, 'linear'], [4300, 0, 'out']]) },
  }
}

/** Where card `id` is at t (step 1's ms) in its own layer, its size on the frame and its tilt; null before it leaves. */
export function cardAt(id: SummitReportId, t: number): { x: number; y: number; s: number; r: number } | null {
  const f = FLIGHT[id]
  if (t < f.dip) return null
  const to = CARD[id]
  const dip = t < f.rise ? 6 * Math.sin(Math.PI * Math.min(1, (t - f.dip) / (f.rise - f.dip))) : 0
  const p = phase(t, f.rise, f.dur, 'snap')
  const [x0, y0] = f.from
  const lift = Math.hypot(to.x - x0, to.y - y0) * 0.3
  const cx = (x0 + to.x) / 2, cy = Math.min(y0, to.y) - lift
  const u = 1 - p
  const x = u * u * x0 + 2 * u * p * cx + p * p * to.x
  const y = u * u * y0 + 2 * u * p * cy + p * p * to.y + dip
  const vx = 2 * u * (cx - x0) + 2 * p * (to.x - cx)
  const r = p >= 1 ? 0 : Math.max(-8, Math.min(8, (vx / 500) * 8 * (1 - p)))
  return { x, y, s: 0.1 + 0.9 * phase(t, f.rise, f.dur * 0.8, 'out'), r }
}

/** The cards at t, each in its place's layer, kept the same size on the frame while the camera moves. */
export function Cards({ t, shots, view, o = 1 }: { t: number; shots: Shot[]; view: SceneArgs['view']; o?: number }) {
  const lens = lensAt(t, shots, view)
  return (
    <>
      {(['garbage', 'traffic', 'dark'] as const).map((id) => {
        const c = cardAt(id, t)
        if (!c) return null
        const z = onFrame(lens, CARD[id].depth, 0, 0).z
        const landed = phase(t, LANDED[id], 260, 'out')
        return (
          <Layer key={id} depth={CARD[id].depth}>
            {landed > 0 && (
              <path d={`M${CARD[id].x - 120 / z} ${CARD[id].y + 70 / z} L${CARD[id].to[0]} ${CARD[id].to[1]}`} stroke={C.agent[id === 'garbage' ? 'sanitation' : id === 'traffic' ? 'traffic' : 'women_safety']} strokeWidth={3 / z} strokeDasharray={`${2 / z} ${9 / z}`} strokeLinecap="round" opacity={0.85 * landed * o} />
            )}
            <ReportCard id={id} x={c.x} y={c.y} s={c.s / z} r={c.r} o={o} />
          </Layer>
        )
      })}
    </>
  )
}

export function ThreeReports(a: SceneArgs) {
  const t = a.t
  const named = Math.min(phase(t, 200, 500, 'out'), 1 - phase(t, 3000, 500, 'in'))
  return (
    <g>
      <Camera t={t} view={a.view} shots={SHOTS} life={a.life} drift={t >= FIGURE_AT ? 3 : 0}>
        <Bcc {...evening(t, a.life, a.view)} />
        <Cards t={t} shots={SHOTS} view={a.view} />
      </Camera>
      {named > 0 && (
        <g opacity={named} fontFamily={FONT_DISPLAY}>
          <text x={64} y={214} fontWeight={900} fontSize={46} fill={C.fg}>{a.say('place')}</text>
          <text x={64} y={258} fontWeight={700} fontSize={30} fill={C.accent2}>{a.say('date')}</text>
        </g>
      )}
      <text x={1560} y={876} textAnchor="end" fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={28} fill={C.muted} opacity={phase(t, 1500, 400)}>{a.say('sample')}</text>
    </g>
  )
}
