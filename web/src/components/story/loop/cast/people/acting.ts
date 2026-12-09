// Acting (B14 CAST-P, the lead's 01:37 task): poses that read at 1280 for the scenes' asks, each a pure function of t
// (ms since the moment began) and life, with anticipation, a pause, late head and elbows, a settle; and `alive`, the
// small life of a held figure (a breath, a blink, a weight shift, a glance), never in step with its neighbours.
import { hash, pose, sway, type PoseKey } from '../../kit'
import type { Pose } from '../things/base'
import { blinkAt, strideOf, with_ } from './acts'
import { POSE } from './poses'

const LATE = { turn: 70, tilt: 70, eyes: -40, elbowF: 60, elbowB: 60, cloth: 170, shrug: 40 }
/** Every joint these moves touch, at rest. */
const R: Pose = {
  lean: 0, y: 0, hip: 0, legF: 0, kneeF: 0, legB: 0, kneeB: 0, armF: 6, elbowF: 8, armB: -6, elbowB: 6, phone: 0, glow: 0,
  turn: 0, tilt: 0, eyes: 0, eyesY: 0, brow: 0, mouth: 0, jaw: 0, shrug: 0, lid: 0, cloth: 0,
}

/**
 * A held figure's small life, added over any pose: a breath (its own 3.2 to 4.4 s), a blink every 3 to 5 s, a slow
 * weight shift and a glance now and then. `seed` keeps neighbours out of step (any number; a scene can pass the x).
 */
export function alive(p: Pose, life: number, seed = 1): Pose {
  const h = hash(seed, 77)
  const breath = 0.5 + 0.5 * Math.sin((life / (3200 + h * 1200)) * Math.PI * 2 + h * 6.28)
  const out = with_(p, { hip: 0.4 * sway(seed * 13 + 5, life, 0.1), turn: 0.18 * sway(seed * 7 + 2, life, 0.05), eyes: 0.35 * sway(seed * 7 + 2, life, 0.05), tilt: 1.5 * sway(seed * 3 + 9, life, 0.05) })
  out.breath = p.breath ?? breath
  out.blink = Math.max(p.blink ?? 0, blinkAt(life, Math.round(seed * 31 + 7)))
  return out
}

/**
 * The vendor recoils from an overflowing bin (bin in front of him, the way he faces): he looks down at it (0 to 300),
 * a sniff (300 to 450, the wind-up: in and down), then the recoil (450 to 750): leans back, a hand up over his nose, head away,
 * nose wrinkled, shoulders up; held to 1,500; settles to a wary lean by 2,200, then life.
 */
export function recoilFromBin(t: number, life = 0): Pose {
  const keys: PoseKey[] = [
    [0, { ...R, eyes: 0.6, eyesY: 0.9, tilt: 10, lean: 2, brow: 0.2 }],
    [300, { ...R, eyes: 0.7, eyesY: 1, tilt: 14, lean: 6, brow: 0.5, mouth: -0.2 }, 'inOut'],
    [450, { ...R, eyes: 0.7, eyesY: 1, tilt: 16, lean: 9, brow: 0.6, mouth: -0.3, shrug: 0.2 }, 'in'],
    [750, { ...R, lean: -13, hip: -0.8, legF: 10, legB: -12, armF: 58, elbowF: 118, armB: -24, elbowB: 30, turn: -0.75, eyes: -0.2, eyesY: 0.4, tilt: -7, brow: 1, mouth: -0.9, jaw: 0.15, lid: 0.45, shrug: 1 }, 'out'],
    [1500, { ...R, lean: -12, hip: -0.8, legF: 10, legB: -12, armF: 56, elbowF: 116, armB: -22, elbowB: 32, turn: -0.7, eyes: -0.3, eyesY: 0.4, tilt: -6, brow: 1, mouth: -0.85, jaw: 0.12, lid: 0.4, shrug: 0.9 }],
    [2200, { ...R, lean: -6, hip: -0.5, legF: 6, legB: -8, armF: 40, elbowF: 40, armB: -12, elbowB: 20, turn: -0.3, eyes: 0.4, eyesY: 0.6, tilt: 4, brow: 0.8, mouth: -0.6, lid: 0.2, shrug: 0.5 }, 'inOut'],
  ]
  const p = pose(t, keys, LATE)
  return t > 2200 ? alive(p, life, 21) : p
}

/**
 * The woman's glance back over her shoulder before she types (beat 1.1): phone low and lit; at 250 her eyes flick
 * back first, then head and shoulders turn (400 to 800, the far arm swinging forward with the shoulder, a step of
 * weight); she holds the look (the pause, to 1,700); back to the phone (1,700 to 2,100) and types from 2,300 (thumb taps).
 */
export function glanceBack(t: number, life = 0): Pose {
  const phone = { ...R, ...POSE.phoneInDark, glow: 1 }
  const back = { ...R, ...POSE.phoneInDark, glow: 1, phone: 0.55, turn: -1, eyes: -1, eyesY: -0.1, tilt: -6, hip: -1, lean: -6, armB: 34, elbowB: 40, shrug: 1, brow: 1, mouth: -0.5, jaw: 0.14, cloth: 8 }
  const keys: PoseKey[] = [
    [0, phone],
    [250, phone],
    [360, { ...phone, eyes: -1, brow: 1 }, 'out'],
    [800, back, 'inOut'],
    [1700, { ...back, turn: -0.95, eyes: -0.9 }],
    [2100, { ...phone, brow: 0.7, mouth: -0.2 }, 'inOut'],
  ]
  let p = pose(t, keys, LATE)
  if (t > 2300) p = with_(p, { elbowF: 4 * Math.max(0, Math.sin(((t - 2300) / 180) * Math.PI)) })
  return life ? alive(p, life, 5) : p
}

/**
 * Pointing (from `at`): the hand draws back and the eyes go first (the wind-up, 0 to 220), the arm sweeps out to
 * `angle` (degrees from hanging, 90 level, 120 up) by 520, overshoots a touch and settles; the head follows late, leaning in.
 */
export function pointAt(t: number, angle = 92, life = 0, at = 0): Pose {
  const u = t - at
  const keys: PoseKey[] = [
    [0, { ...R }],
    [220, { ...R, armF: -14, elbowF: 70, lean: -2, eyes: 1, eyesY: (90 - angle) / 60, brow: 0.3 }, 'inOut'],
    [520, { ...R, armF: angle + 5, elbowF: -4, lean: 5, turn: 0.25, eyes: 1, eyesY: (90 - angle) / 60, tilt: (90 - angle) / 5, brow: 0.2, mouth: 0.3 }, 'out'],
    [800, { ...R, armF: angle, elbowF: 0, lean: 4, turn: 0.2, eyes: 1, eyesY: (90 - angle) / 60, tilt: (90 - angle) / 5, brow: 0, mouth: 0.4 }, 'inOut'],
  ]
  const p = pose(u, keys, LATE)
  return life ? alive(p, life, 9) : p
}

/** A nod, then a point: two nods (down 10, up, down 6, up, 0 to 700), then pointAt from 650. */
export function nodAndPoint(t: number, angle = 92, life = 0): Pose {
  const nod: PoseKey[] = [
    [0, { tilt: 0, mouth: 0.2 }],
    [180, { tilt: 12, mouth: 0.5 }, 'out'],
    [360, { tilt: -2, mouth: 0.6 }, 'inOut'],
    [520, { tilt: 7, mouth: 0.6 }, 'inOut'],
    [700, { tilt: 0, mouth: 0.5 }, 'inOut'],
  ]
  const n = pose(t, nod)
  const p = pointAt(t, angle, life, 650)
  return { ...p, tilt: (p.tilt ?? 0) + (n.tilt ?? 0), mouth: Math.max(p.mouth ?? 0, n.mouth ?? 0) }
}

/** A shrug: a small dip (0 to 200), then shoulders and both palms up, head tilted, brows up (to 500), held to 1,100, down by 1,500. */
export function shrugAt(t: number, life = 0): Pose {
  const up = { ...R, y: -2, armF: 24, elbowF: 84, armB: -22, elbowB: 112, tilt: 12, turn: 0.45, eyes: 0.5, brow: -0.9, mouth: -0.45, jaw: 0.05, lid: 0.15, lean: -4, hip: 0.4 }
  const keys: PoseKey[] = [
    [0, { ...R }],
    [200, { ...R, y: 2, tilt: -3, lean: 2, armF: 2, armB: -2 }, 'inOut'],
    [500, up, 'out'],
    [1100, { ...up, tilt: 9 }],
    [1500, { ...R, mouth: -0.2, brow: -0.3 }, 'inOut'],
  ]
  const p = pose(t, keys, LATE)
  return life ? alive(p, life, 15) : p
}

/**
 * A crew member carrying a ladder at the hip, walking (one stride every 1,150 ms): the front hand holds the lower
 * rail at the waist (the face stays clear), the far arm swinging. Returns the pose and x (units from where he set off). Draw
 * CarriedLadder with the same x, y, s, pose and flip.
 */
export function carryLadder(t: number, life = 0): { pose: Pose; x: number } {
  const st = strideOf(t, [[0, 1150, 0.8]])
  const sw = Math.sin(st.phase) * st.amount
  const cw = Math.cos(st.phase)
  const p: Pose = {
    ...R, lean: 4, armF: 20, elbowF: 70, armB: 16 * sw, elbowB: 14, legF: 24 * sw, kneeF: -Math.max(0, -cw) * 30 * st.amount,
    legB: -24 * sw, kneeB: -Math.max(0, cw) * 30 * st.amount, y: -Math.abs(cw) * 4 * st.amount, tilt: -3, eyes: 0.3, cloth: -sw * 6,
    brow: 0.1, mouth: 0.1,
  }
  return { pose: life ? alive(p, life, 33) : p, x: st.x }
}

/**
 * Turning toward a light (the sunrise, a lamp coming on), from `at`: the eyes find it first, the head turns (`toward`
 * 1 the way they face, -1 behind them: then the shoulders turn too), the chin lifts, the eyes narrow in the glare
 * (600), then ease into a smile (1,400). Add it over any pose with `with_` or use it as the pose.
 */
export function turnToLight(t: number, toward = 1, life = 0, at = 0): Pose {
  const u = t - at
  const b = toward < 0
  const keys: PoseKey[] = [
    [0, { turn: 0, eyes: 0, eyesY: 0, tilt: 0, lid: 0, mouth: 0, brow: 0, hip: 0, armB: -6, elbowB: 6 }],
    [160, { turn: 0, eyes: toward, eyesY: -0.3, tilt: 0, lid: 0, mouth: 0, brow: 0.2, hip: 0, armB: -6, elbowB: 6 }, 'out'],
    [600, { turn: b ? -1 : 0.7, eyes: toward, eyesY: -0.5, tilt: -9, lid: 0.45, mouth: 0.1, brow: 0.3, hip: b ? -0.6 : 0.2, armB: b ? 22 : -6, elbowB: b ? 30 : 6 }, 'inOut'],
    [1400, { turn: b ? -0.95 : 0.65, eyes: toward * 0.9, eyesY: -0.4, tilt: -7, lid: 0.15, mouth: 0.85, brow: -0.6, hip: b ? -0.5 : 0.2, armB: b ? 18 : -6, elbowB: b ? 26 : 6 }, 'inOut'],
  ]
  const p = pose(u, keys, LATE)
  return life ? alive({ ...R, ...p }, life, 41) : { ...R, ...p }
}

/** How a member of a crowd at x turns to a light at lightX from `at`: a ripple out from the light (0.5 ms a unit) with a seeded lag. */
export function turnLag(x: number, lightX: number, seed: number): number {
  return Math.abs(lightX - x) * 0.5 + hash(seed, 91) * 350
}

