// Beat 1, step 1: "Three reports" (8 s). On summit night three people at BCC report three different problems.
// The camera travels right to left along BCC's near ground with the evening's clock: the food court (19:10), Gate 2 (21:40),
// then in close on the woman under the dead lamp (22:05); then back to the hold, where the three cards hang over their three
// places. Each report leaves its phone's glow as a light, flies on an arc and opens into its card beside the one who wrote
// it; in the pull back each card glides to its place in the hold, tied to its phone by a thread of light. The woman is the
// near, warm focal point (the stage cheat, CHEAT). Timeline: docs/loop2/lanes/S1.md.
import type { SummitReportId } from '../../data'
import type { SceneArgs } from '../../engine/types'
import { LIGHT, Label, PHONE, REPORT_LIGHT } from '../../art'
import { AGENT_COLOR, POSE, ReportCard, walk, type Pose } from '../../cast'
import { Camera, Glow, Layer, lensAt, phase, pose, sway, track, type Shot } from '../../kit'
import { Bcc, type BccState } from './bcc'
import { Carry } from './carry'
import { CARD, FRAME, SPOT } from './staging'

/** The agent each report goes to (the dark road's goes to two; its card glows in Women safety's colour). */
const AGENT_OF = { garbage: 'sanitation', traffic: 'traffic', dark: 'women_safety' } as const

export const LEN = 8000
export const FIGURE_AT = 7350
export const KEYS = [1000, 2950, 4900]
const IDS = ['garbage', 'traffic', 'dark'] as const

const shot = (at: number, f: { x: number; y: number; zoom: number }, ease?: Shot['ease']): Shot => ({ at, ...f, ease })
/** Right to left with the clock, in close on her, back for the three. */
export const SHOTS: Shot[] = [
  shot(0, FRAME.food), shot(1800, FRAME.food), shot(2800, FRAME.gate, 'inOut'), shot(3600, FRAME.gate),
  shot(4700, FRAME.close, 'inOut'), shot(6300, FRAME.close), shot(7350, FRAME.hold, 'inOut'),
]
/** The pull back to the hold: the cards glide to their places as it runs. */
const BACK = { at: 6300, dur: 1050 }

/** Each report's light: it leaves the phone (dip, then rise), flies `dur` on an arc, and opens into its card. */
const FLIGHT: Record<SummitReportId, { dip: number; rise: number; dur: number }> = {
  garbage: { dip: 1000, rise: 1080, dur: 450 },
  traffic: { dip: 2950, rise: 3030, dur: 350 },
  dark: { dip: 5450, rise: 5530, dur: 420 },
}
const OPEN = 260
export const OPENED: Record<SummitReportId, number> = {
  garbage: FLIGHT.garbage.rise + FLIGHT.garbage.dur + OPEN,
  traffic: FLIGHT.traffic.rise + FLIGHT.traffic.dur + OPEN,
  dark: FLIGHT.dark.rise + FLIGHT.dark.dur + OPEN,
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
  // She walks in at a stride of 1,000 ms, slowing to 1,400 under the dead lamp.
  const stride = 2 * Math.PI * ((Math.min(Math.max(t, 3300), 4100) - 3300) / 1000 + Math.max(0, Math.min(t, 4500) - 4100) / 1400)
  const going = t < 3300 ? 0 : 1 - phase(t, 4100, 400, 'out')
  const flick = (t >= 4200 && t < 4260) || (t >= 4330 && t < 4390) ? 0.5 : 0
  const man = pose(t, [
    [0, { lean: 0, phone: 0, glow: 0, brow: 0, mouth: 0, eyes: 0, legF: 0, legB: 0, armF: 6, elbowF: 8, armB: -6, elbowB: 6 }],
    [150, {}],
    [300, { lean: 6 }, 'in'],
    [380, { brow: 0.8, mouth: -0.7, eyes: 0.6 }, 'snap'],
    [650, { ...POSE.recoil, brow: 0.8, mouth: -0.7 }, 'snap'],
    [700, { phone: 0 }],
    [1000, { phone: 1, glow: 1, eyesY: 0.6, tilt: 6 }, 'snap'],
    [1400, { lean: -4 }, 'inOut'],
  ], { elbowF: 80, tilt: 60 })
  const passenger = pose(t, [
    [0, { lean: 0, phone: 0, glow: 0, brow: 0, mouth: 0 }],
    [2400, {}],
    [2550, { lean: -4 }, 'in'],
    [2640, { brow: 0.6, mouth: -0.4 }, 'snap'],
    [2950, { ...POSE.leanOut }, 'snap'],
  ], { elbowB: 80 })
  const woman = pose(t, [
    [0, { turn: 0, eyes: 0, shrug: 0, brow: 0, mouth: 0.1, hip: 0, tilt: 0, phone: 0, glow: 0, eyesY: 0 }],
    [4100, {}],
    [4500, { shrug: 0.3, brow: 0.3, mouth: 0 }, 'inOut'],
    [4600, { brow: 1, mouth: -0.5 }, 'snap'],
    [4900, { ...POSE.lookBack }, 'snap'],
    [5150, {}],
    [5450, { ...POSE.phoneInDark, turn: 0, eyes: 0, hip: 0 }, 'snap'],
  ], { turn: 60, tilt: 90, shrug: 120 })
  return {
    night: phase(t, 0, 6200, 'smooth'),
    lamp: flick,
    heap: 1,
    roll: 0,
    life,
    view,
    man: { pose: man, dx: track(t, [[300, SPOT.man.x - 45 - SPOT.bins.x], [650, SPOT.manBack.x - SPOT.bins.x, 'snap']]) },
    passenger: { pose: passenger, dx: track(t, [[2400, 0], [2550, -4, 'in'], [2950, 10, 'snap']]) },
    woman: { pose: { ...striding(woman, stride, going), cloth: 10 * going + 4 * Math.sin(stride) * going }, dx: track(t, [[3300, SPOT.womanFrom.x - SPOT.woman.x], [4100, -60, 'linear'], [4500, 0, 'out']]) },
  }
}

/** Card `id` at t: its light (`bead`, 0..1 while it flies) and its card (where, its size on the frame, tilt, how open). */
export function cardAt(id: SummitReportId, t: number) {
  const f = FLIGHT[id]
  if (t < f.dip) return null
  const c = CARD[id]
  const [x0, y0] = c.phone
  const dip = t < f.rise ? 5 * Math.sin(Math.PI * Math.min(1, (t - f.dip) / (f.rise - f.dip))) : 0
  const p = phase(t, f.rise, f.dur, 'snap')
  const lift = Math.hypot(c.near.x - x0, c.near.y - y0) * 0.3
  const cx = (x0 + c.near.x) / 2, cy = Math.min(y0, c.near.y) - lift
  const u = 1 - p
  let x = u * u * x0 + 2 * u * p * cx + p * p * c.near.x
  let y = u * u * y0 + 2 * u * p * cy + p * p * c.near.y + dip
  const open = phase(t, f.rise + f.dur, OPEN, 'snap')
  const back = phase(t, BACK.at, BACK.dur, 'inOut')
  x += (c.x - c.near.x) * back
  y += (c.y - c.near.y) * back
  const vx = 2 * u * (cx - x0) + 2 * p * (c.near.x - cx)
  const r = open >= 1 ? 0 : Math.max(-8, Math.min(8, (vx / 500) * 8 * (1 - open)))
  return { x, y, s: c.near.s + (c.s - c.near.s) * back, r, open, bead: p < 1 ? 1 : 1 - open }
}

/** The three report lights and cards at t, in the near ground's layer, the same size on the frame whatever the camera. */
export function Cards({ t, shots, view, life, o = 1 }: { t: number; shots: Shot[]; view: SceneArgs['view']; life: number; o?: number }) {
  const z = lensAt(t, shots, view).zoom
  return (
    <Layer depth={0.5}>
      <defs>
        <filter id="s1-card-dim" colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncR type="linear" slope={0.8} />
            <feFuncG type="linear" slope={0.78} />
            <feFuncB type="linear" slope={0.82} />
          </feComponentTransfer>
        </filter>
      </defs>
      {IDS.map((id) => {
        const c = cardAt(id, t)
        if (!c) return null
        const col = REPORT_LIGHT[id]
        const [px, py] = CARD[id].phone
        const g = { w: 400 * c.s / z, h: 206 * c.s / z }
        const thread = phase(t, OPENED[id] - 120, 300, 'out')
        const bottom = { x: c.x - g.w * 0.28, y: c.y + g.h / 2 }
        const bow = (bottom.y - py) * 0.3
        const pulse = 0.75 + 0.25 * sway(60 + id.length, life, 0.4)
        return (
          <g key={id} opacity={o}>
            {/* The phone's warm light; hers, on the dark road, is the warmest thing in the hold. */}
            <Glow x={px} y={py} r={(LIGHT.glow.phone.r * (id === 'dark' ? 2.2 : 1)) / z} color={PHONE.onFace} k={LIGHT.glow.phone.k * Math.max(c.bead, (id === 'dark' ? 0.9 : 0.5) * thread)} />
            {/* A message of light: its agent's colour glowing softly behind the card (ART's drift check, 00:35). */}
            {c.open > 0 && <Glow x={c.x} y={c.y} r={(300 * c.s) / z} color={AGENT_COLOR[AGENT_OF[id]]} k={0.5 * c.open} />}
            {thread > 0 && (
              <g fill="none" strokeLinecap="round" opacity={thread * pulse}>
                <path d={`M${px} ${py} Q${px + (bottom.x - px) * 0.2} ${bottom.y + bow} ${bottom.x} ${bottom.y}`} stroke={col} strokeWidth={10 / z} opacity={0.18} />
                <path d={`M${px} ${py} Q${px + (bottom.x - px) * 0.2} ${bottom.y + bow} ${bottom.x} ${bottom.y}`} stroke={col} strokeWidth={2.6 / z} />
              </g>
            )}
            {c.bead > 0 && (
              <g opacity={c.bead}>
                <Glow x={c.x} y={c.y} r={(LIGHT.glow.spark.r * 3) / z} color={col} k={LIGHT.glow.spark.k} />
                <circle cx={c.x} cy={c.y} r={9 / z} fill={PHONE.screen} />
              </g>
            )}
            {/* The paper dimmed (to 0.8), so the phones and the lamps lead and the cards are not the brightest whites. */}
            {c.open > 0 && <g filter="url(#s1-card-dim)"><ReportCard id={id} x={c.x} y={c.y} s={(c.s / z) * (0.2 + 0.8 * c.open)} r={c.r} o={c.open} /></g>}
          </g>
        )
      })}
    </Layer>
  )
}

/** The sparks and the phones' screens as light sources, for the set's one bloom (Bcc's glow). */
export function CardSparks({ t, shots, view }: { t: number; shots: Shot[]; view: SceneArgs['view'] }) {
  const z = lensAt(t, shots, view).zoom
  return (
    <Layer depth={0.5}>
      {IDS.map((id) => {
        const c = cardAt(id, t)
        if (!c) return null
        const [px, py] = CARD[id].phone
        return (
          <g key={id}>
            {c.bead > 0 && <circle cx={c.x} cy={c.y} r={12 / z} fill={REPORT_LIGHT[id]} opacity={c.bead} />}
            <circle cx={px} cy={py} r={8 / z} fill={PHONE.screen} opacity={Math.max(c.bead, 0.4)} />
          </g>
        )
      })}
    </Layer>
  )
}

export function ThreeReports(a: SceneArgs) {
  const t = a.t
  const named = Math.min(phase(t, 200, 500, 'out'), 1 - phase(t, 2600, 500, 'in'))
  return (
    <g>
      <Camera t={t} view={a.view} shots={SHOTS} life={a.life} drift={t >= FIGURE_AT ? 3 : 0}>
        <Bcc {...evening(t, a.life, a.view)} glow={<CardSparks t={t} shots={SHOTS} view={a.view} />} />
        <Cards t={t} shots={SHOTS} view={a.view} life={a.life} />
      </Camera>
      <Carry t={t} life={a.life} view={a.view} shots={SHOTS} dips={{ garbage: FLIGHT.garbage.dip, traffic: FLIGHT.traffic.dip, dark: FLIGHT.dark.dip }} />
      {named > 0 && (
        <g>
          <Label x={64} y={214} text={a.say('place')} size={46} o={named} />
          <Label x={64} y={262} text={a.say('date')} size={32} tone="amber" o={named} />
        </g>
      )}
      <Label x={1560} y={874} text={a.say('sample')} size={30} anchor="end" o={0.85 * phase(t, 1500, 400)} />
    </g>
  )
}
