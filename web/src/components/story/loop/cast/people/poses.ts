// Named poses for the people (B14 CAST-T's stub; CAST-P owns this folder from about 00:30 IST): every pose a beat asks
// for, as plain numbers, so a scene can key between them with KIT's pose(). Joint names: docs/loop2/lanes/CAST-T.md.
import type { Pose } from '../things/base'

/** A stride: phase in radians (KIT's stride, or t * speed), amount 0..1. Legs swing, knees fold on the back swing,
 * arms swing against the legs, the body bobs. Merge it over a pose: { ...POSE.worried, ...walk(ph) }. */
export function walk(phase: number, amount = 1): Pose {
  const sw = Math.sin(phase) * amount
  const cw = Math.cos(phase)
  return {
    legF: 24 * sw,
    kneeF: -Math.max(0, -cw) * 30 * amount,
    legB: -24 * sw,
    kneeB: -Math.max(0, cw) * 30 * amount,
    armF: -16 * sw,
    elbowF: 10,
    armB: 16 * sw,
    elbowB: 10,
    y: -Math.abs(cw) * 4 * amount,
  }
}

/** Every pose a beat asks for (the brief's steps, B14). */
export const POSE: Record<string, Pose> = {
  /** Standing, at rest. */
  stand: {},
  /** Breathing in (life): blend 0..1 against stand. */
  breathe: { breath: 1 },
  /** Weight on the back foot, hip out. */
  shift: { hip: 1, legF: 6, legB: -2 },

  // beat 1, the food court: the man steps back from the overflowing bins, then reports
  recoil: { lean: -9, legF: 14, legB: -10, armF: 34, elbowF: 112, armB: -24, elbowB: 26, brow: 0.8, mouth: -0.75, lid: 0.35, tilt: -7, turn: -0.15, eyes: 0.8 },
  phoneUp: { phone: 1, glow: 1, eyes: 0.8, eyesY: 0.7, tilt: 7, brow: 0.2 },
  phoneDown: { phone: 0, glow: 0, mouth: 0.2 },

  // beat 1, Gate 2: the passenger leans out of the auto and reports
  leanOut: { lean: 16, armB: 40, elbowB: 40, phone: 1, glow: 1, eyes: 0.5, brow: 0.6, mouth: -0.4 },

  // beat 1, the parking road: she slows under the dead lamp, looks behind her, lifts her phone
  wary: { shrug: 0.6, brow: 0.8, mouth: -0.4, armB: 8, elbowB: 30 },
  lookBack: { turn: -1, eyes: -1, shrug: 1, brow: 1, mouth: -0.5, jaw: 0.12, hip: -0.6, tilt: -4, armB: 10, elbowB: 62 },
  phoneInDark: { phone: 1, glow: 1, shrug: 0.8, brow: 0.9, mouth: -0.3, eyes: 0.9, eyesY: 0.7, tilt: 8, armB: 12, elbowB: 74 },

  // beat 5 and 6: the same woman, at ease in the light, beside the patrol
  atEase: { brow: -0.7, mouth: 0.8, shrug: 0, turn: 0.3, eyes: -0.4 },

  // beat 5: the crews at work
  sweep: { lean: 14, armF: 40, elbowF: 30, armB: 30, elbowB: 40, legF: 10, legB: -8 },
  liftBin: { lean: 10, armF: 70, elbowF: 40, armB: 60, elbowB: 50, legF: 12, kneeF: -14, legB: -6, kneeB: -10, mouth: -0.2 },
  reachUp: { armF: 168, elbowF: 6, armB: 20, elbowB: 30, eyesY: -1, tilt: -14, mouth: 0.2 },
  wave: { armF: 150, elbowF: 30, armB: 10, mouth: 0.3, brow: -0.3 },
  stopHand: { armF: 95, elbowF: -10, mouth: 0, brow: 0.2 },
  point: { armF: 92, elbowF: 0, eyes: 1, mouth: 0.2 },
  torch: { armF: 70, elbowF: 10, eyes: 0.6 },

  // beat 6: in place before the first report; the crowd arrives, phones in pockets
  ready: { mouth: 0.5, brow: -0.4, armB: -8, armF: 8 },
  guide: { armF: 80, elbowF: 20, mouth: 0.6, brow: -0.3, turn: 0.4 },
  smile: { mouth: 1, brow: -0.6 },
  chat: { mouth: 0.6, jaw: 0.4, turn: -0.4, armF: 30, elbowF: 60, brow: -0.2 },
}
