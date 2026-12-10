// The people's acting (B14 CAST-P): each beat's moments as a Pose at time t, from STUDY.md moves 7 and 9 (anticipation,
// late joints, breathing on holds). A scene reads its own clock and calls these with t (ms since the act began) and life;
// the figures themselves never read a clock. Every key names every joint it moves, so nothing is back-filled.
import { pose, sway, type PoseKey } from '../../kit'
import type { Pose } from '../things/base'
import { POSE, walk } from './poses'

/** Late joints (STUDY 9): the head 60 ms, hands 80, hair 120, the dupatta 170. */
const LATE = { turn: 60, tilt: 60, phone: 80, cloth: 170 }

/** Breathing and a weight shift for a hold, from `life` (3 to 4 s a breath, 1.5 units). 0 under reduced motion. */
export function idle(life: number, seed = 1): Pose {
  if (!life) return {}
  const b = 0.5 + 0.5 * Math.sin((life / 3600) * Math.PI * 2 + seed * 1.7)
  return { breath: b, hip: 0.35 * sway(seed * 13 + 5, life, 0.12), blink: blinkAt(life, seed) }
}

/** A blink now and then (about every 4 s, 140 ms long), from life. */
export function blinkAt(life: number, seed = 1): number {
  const period = 3000 + ((Math.abs(seed) * 410) % 2000) // ART: every 3 to 5 s, 120 ms
  const u = ((life + Math.abs(seed) * 977) % period) / 120
  return u < 1 ? Math.sin(u * Math.PI) : 0
}

/** Merge poses, later ones winning; numbers in `add` are added instead (breath, hip). */
export const with_ = (p: Pose, add: Pose): Pose => {
  const out = { ...p }
  for (const k in add) out[k] = (out[k] ?? 0) + add[k]
  return out
}

/** How far a walker has gone (body units at s 1) with the stride's phase and amount at t: one cycle is two steps, ~146 units. */
export function strideOf(t: number, keys: [at: number, period: number, amount: number][]): { phase: number; amount: number; x: number } {
  let phase = 0
  let x = 0
  const N = 60
  const end = Math.max(0, t)
  const at = (u: number) => {
    let per = keys[0][1]
    let amt = keys[0][2]
    for (let i = 1; i < keys.length; i++) {
      const [a0, p0, m0] = keys[i - 1]
      const [a1, p1, m1] = keys[i]
      if (u >= a1) { per = p1; amt = m1; continue }
      if (u >= a0) { const k = (u - a0) / Math.max(1, a1 - a0); per = p0 + (p1 - p0) * k; amt = m0 + (m1 - m0) * k }
      break
    }
    return [per, amt]
  }
  for (let i = 0; i < N; i++) {
    const u = ((i + 0.5) / N) * end
    const [per, amt] = at(u)
    const dphase = ((end / N) / per) * Math.PI * 2
    phase += dphase
    x += (dphase / (Math.PI * 2)) * 146 * amt
  }
  return { phase, amount: at(end)[1], x }
}

const REST_W: Pose = { hip: 0, phone: 0, glow: 0, turn: 0, eyes: 0, eyesY: 0, shrug: 0, brow: 0, mouth: 0, jaw: 0, tilt: 0, lean: 0, y: 0, armB: -6, elbowB: 6, cloth: 0, lid: 0 }

/**
 * Beat 1 step 1, the parking road (STUDY 7): she walks (a stride of 1,000 ms), slows (to 1,400 ms) and stops under the
 * dead lamp at 2,400; her head turns back in 450 ms and holds 300, her shoulders rise; she turns forward, dips, and lifts
 * her phone in 420 ms from 3,700; its screen lights her face from 3,900. `x` is how far she has walked (times s).
 */
export function roadWoman(t: number, life = 0): { pose: Pose; x: number } {
  const st = strideOf(t, [[0, 1000, 1], [1600, 1000, 1], [2400, 1400, 0]])
  const keys: PoseKey[] = [
    [0, { ...REST_W, ...POSE.wary, shrug: 0.15, brow: 0.35, mouth: -0.2, cloth: 14 }],
    [1600, { ...REST_W, ...POSE.wary, shrug: 0.35, brow: 0.55, mouth: -0.3, cloth: 12 }],
    [2400, { ...REST_W, ...POSE.wary, shrug: 0.45, brow: 0.7, mouth: -0.3, cloth: -9 }, 'out'],
    [2850, { ...REST_W, ...POSE.lookBack, cloth: 7 }, 'out'],
    [3150, { ...REST_W, ...POSE.lookBack, cloth: 2 }],
    [3500, { ...REST_W, ...POSE.wary, shrug: 0.9, brow: 1, mouth: -0.4, turn: 0.15, cloth: -3 }, 'out'],
    [3700, { ...REST_W, ...POSE.wary, shrug: 0.95, brow: 1, mouth: -0.4, turn: 0.1, y: 3, lean: -2, cloth: 0 }],
    [4120, { ...REST_W, ...POSE.phoneInDark, glow: 0.15, cloth: 0 }, 'out'],
    [4500, { ...REST_W, ...POSE.phoneInDark, cloth: 0 }],
  ]
  const p = pose(t, keys, LATE)
  const w = walk(st.phase, st.amount)
  return { pose: with_({ ...p, ...(st.amount > 0.001 ? w : {}), cloth: (p.cloth ?? 0) + st.amount * 8 }, t > 4500 ? idle(life, 3) : {}), x: st.x }
}

/**
 * Beat 5 step 2: the same woman walking in the light beside the patrol. Until `easeAt` she is still wary; then over
 * 600 ms her shoulders drop, her brows ease and she smiles, turning a little towards the patrol. A stride of 1,100 ms.
 */
export function roadWomanAtEase(t: number, easeAt = 0, life = 0): { pose: Pose; x: number } {
  const st = strideOf(t, [[0, 1100, 0.85]])
  const p = pose(t, [
    [0, { ...REST_W, ...POSE.wary, shrug: 0.6, brow: 0.7, cloth: 10 }],
    [easeAt, { ...REST_W, ...POSE.wary, shrug: 0.6, brow: 0.7, cloth: 10 }],
    [easeAt + 600, { ...REST_W, ...POSE.atEase, cloth: 10 }, 'out'],
  ], LATE)
  return { pose: with_({ ...p, ...walk(st.phase, st.amount) }, { breath: idle(life, 3).breath ?? 0 }), x: st.x }
}

/**
 * Beat 1 step 1, the food court (STUDY 7): he stands by the bins, notices (400 ms), leans back 6 degrees in 180 ms
 * (580 to 760) with a step back, holds, then lifts his phone in 420 ms (from 1,400); its screen lights from 1,600.
 */
export function foodcourtMan(t: number, life = 0): Pose {
  const keys: PoseKey[] = [
    [0, { ...REST_W, ...POSE.stand, turn: 0.2, legF: 0, legB: 0, armF: 6, elbowF: 8 }],
    [400, { ...REST_W, ...POSE.stand, turn: 0.2, brow: 0.35, lid: 0.3, mouth: -0.3, legF: 0, legB: 0, armF: 6, elbowF: 8 }],
    [580, { ...REST_W, ...POSE.recoil, lean: -6, legF: 8, legB: -8 }, 'out'],
    [760, { ...REST_W, ...POSE.recoil }, 'out'],
    [1400, { ...REST_W, ...POSE.recoil, lean: -5, tilt: -4 }],
    [1820, { ...REST_W, ...POSE.recoil, ...POSE.phoneUp, glow: 0.4, lean: -2, mouth: -0.5, brow: 0.5, lid: 0.15, armF: 6, elbowF: 8 }, 'out'],
    [2100, { ...REST_W, ...POSE.recoil, ...POSE.phoneUp, lean: -2, mouth: -0.5, brow: 0.5, lid: 0.15, armF: 6, elbowF: 8 }],
  ]
  return with_(pose(t, keys, LATE), t > 2100 ? idle(life, 1) : {})
}

/**
 * Beat 1 step 1, Gate 2: the passenger sits back in the auto, pulls back a little (300 to 480), leans out over 620 ms
 * looking at the jam, then lifts his phone in 420 ms (from 1,100).
 */
export function autoPassenger(t: number, life = 0): Pose {
  const keys: PoseKey[] = [
    [0, { ...REST_W, lean: 0, turn: 0.2, armB: -6, elbowB: 6 }],
    [300, { ...REST_W, lean: 0, turn: 0.3, brow: 0.3 }],
    [480, { ...REST_W, lean: -4, turn: 0.3, brow: 0.4 }, 'out'],
    [1100, { ...REST_W, ...POSE.leanOut, phone: 0, glow: 0, turn: 0.7, eyes: 0.8, jaw: 0.2 }, 'out'],
    [1520, { ...REST_W, ...POSE.leanOut, glow: 0.5, turn: 0.4, eyesY: 0.6, eyes: 0.8 }, 'out'],
    [1800, { ...REST_W, ...POSE.leanOut, turn: 0.4, eyesY: 0.6, eyes: 0.8 }],
  ]
  return with_(pose(t, keys, LATE), t > 1800 ? idle(life, 2) : {})
}

/** The electrician on the ladder: phase in radians; one foot up a rung, the other hand reaching for the next. */
export function climb(phase: number): Pose {
  const a = Math.sin(phase)
  return { legF: 40 + 30 * a, kneeF: -70 - 20 * a, legB: 40 - 30 * a, kneeB: -70 + 20 * a, armF: 160 + 14 * a, elbowF: 10, armB: 150 - 14 * a, elbowB: 16, eyesY: -1, tilt: -10, lean: 4 }
}

/** Traffic police waving the cars on: the arm sweeps from high to forward, phase in radians. */
export function beckon(phase: number): Pose {
  const a = 0.5 + 0.5 * Math.sin(phase)
  return { ...POSE.wave, armF: 70 + 80 * a, elbowF: 40 - 30 * a, turn: 0.4, mouth: 0.4, brow: -0.2 }
}

/** Sanitation's crew tipping a bin into the cart: lift (0..0.5), tip (0.5..1). */
export function tipBin(k: number): Pose {
  const lift = Math.min(1, k * 2)
  const tip = Math.max(0, k * 2 - 1)
  return { ...POSE.liftBin, armF: 70 + 60 * lift + 20 * tip, armB: 60 + 55 * lift + 20 * tip, elbowF: 40 - 20 * lift, elbowB: 50 - 25 * lift, lean: 10 - 4 * lift + 10 * tip, mouth: 0.1, brow: 0.1 }
}

/**
 * The vendor at his stall, on a loop of life: he stirs the pot on the counter in small circles, eyes down; every five
 * seconds or so he looks up at the people with a smile, then back to the pot. Faces the pot (see VendorAtStall).
 */
export function vendorWork(life: number, seed = 1): Pose {
  const a = (life / 900) * Math.PI * 2
  const T = 5200 + seed * 300
  const u = ((life + seed * 1700) % T) / T
  // the look up: in over 300 ms, held, back over 400 ms (a window near the end of each loop)
  const up = u < 0.7 ? 0 : u < 0.76 ? (u - 0.7) / 0.06 : u < 0.9 ? 1 : u < 0.98 ? 1 - (u - 0.9) / 0.08 : 0
  const k = up * up * (3 - 2 * up)
  const stir = 1 - 0.7 * k
  return {
    lean: 8 - 4 * k, armF: 92 + 7 * Math.sin(a) * stir, elbowF: 24 + 14 * Math.cos(a) * stir, armB: 20, elbowB: 70,
    eyesY: 0.9 * (1 - k), eyes: 0.4 - 0.8 * k, turn: -0.5 * k, tilt: 8 * (1 - k) - 2 * k, brow: -0.1 - 0.5 * k, mouth: 0.2 + 0.7 * k,
    breath: 0.5 + 0.5 * Math.sin((life / 3600) * Math.PI * 2 + seed), blink: blinkAt(life, seed + 40), hip: 0.3 * sway(seed * 9, life, 0.1),
  }
}
