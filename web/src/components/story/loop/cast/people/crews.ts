// The crews' actions (B14 CAST-P, the lead's list 2): beat 5 step 2 and beat 6 step 3. Each is a picture of t (ms since
// the action began) and life: a Pose for the figure plus the few numbers the scene needs for the things it touches (a
// bin's fill, a bag in flight, a gate, a lamp, a cone). STUDY 7 and 9: anticipation before every big move, hands on
// arcs, the elbows, the head and the cloth late. Every key names every joint it moves. All lengths are body units at
// s 1 (PERSON_H 220), measured from where the crew stands at t 0, facing right; a scene multiplies them by its s.
import { pose, settle, sway, track, type PoseKey } from '../../kit'
import type { Pose } from '../things/base'
import { blinkAt, idle, strideOf, with_ } from './acts'
import { POSE } from './poses'
import { handAt } from './rig'

/** Late joints for work (STUDY 9): the elbows trail the upper arm, so a swing whips; the head and cloth as everyone's. */
const LATE_W = { turn: 60, tilt: 60, elbowF: 50, elbowB: 50, cloth: 170 }

/** Every joint a crew's action moves, at rest. */
const R: Pose = {
  lean: 0, y: 0, hip: 0, legF: 0, kneeF: 0, legB: 0, kneeB: 0, armF: 6, elbowF: 8, armB: -6, elbowB: 6,
  turn: 0, tilt: 0, eyes: 0, eyesY: 0, brow: 0, mouth: 0, jaw: 0, shrug: 0, lid: 0, cloth: 0,
}

/** A stride's swing, added over a pose (legs, arms, bob); amount 0 adds nothing. */
function strideAdd(phase: number, amount: number, arms = 1): Pose {
  if (amount < 0.001) return {}
  const sw = Math.sin(phase) * amount
  const cw = Math.cos(phase)
  return {
    legF: 24 * sw, kneeF: -Math.max(0, -cw) * 30 * amount, legB: -24 * sw, kneeB: -Math.max(0, cw) * 30 * amount,
    armF: -16 * sw * arms, armB: 16 * sw * arms, y: -Math.abs(cw) * 4 * amount, cloth: -sw * 6,
  }
}

/** A crouch for reaching low: knees fold, the hips drop by `d` units (0..1 of a deep crouch). */
const crouch = (d: number): Pose => ({ legF: 34 * d, kneeF: -58 * d, legB: 14 * d, kneeB: -46 * d, y: 20 * d })

// ---- 1. Emptying a bin (Sanitation; beat 5 step 2, beat 6 step 3) ---------------------------------------------------

const BIN_WALK: [number, number, number][] = [[0, 900, 0.85], [650, 950, 0.7], [1000, 1200, 0]]
const BIN_STOP = strideOf(1000, BIN_WALK).x

/**
 * Where to put the bin and the cart for emptyBin, from the crew's start: the bin in front of where he stops, the cart
 * behind him (he heaves the bag over his shoulder into it). Draw the CrewCart after the flying bag, so the bag drops in.
 */
export const EMPTY_BIN = { stop: BIN_STOP, bin: BIN_STOP + 66, cart: -112, done: 3900 }

/** A bin bag as the act gives it: in the hand (held) or in flight (x, y, r: its centre and turn, from the crew's start). */
export interface BagState { held: boolean; x: number; y: number; r: number; o: number }

/**
 * Sanitation's crew empties a full bin: walks up (0 to 1,000), looks in, crouches (the wind-up), pulls the bag out
 * (1,650: the bin empties), holds it at the chest, dips, heaves it up and over his shoulder (release at 2,560), the bag
 * arcs into the cart behind him (lands 3,150, the cart's load settles), follow-through, then dusts his hands, pleased.
 * binFull 1..0 for Bin's `full`; cartLoad 0..0.6 for CrewCart's `load`.
 */
export function emptyBin(t: number, life = 0): { pose: Pose; x: number; bag?: BagState; binFull: number; cartLoad: number } {
  const st = strideOf(t, BIN_WALK)
  const keys: PoseKey[] = [
    [0, { ...R, eyes: 0.4, brow: -0.1 }],
    [1000, { ...R, eyes: 0.6, eyesY: 0.5, tilt: 6 }, 'out'],
    [1300, { ...R, eyes: 0.6, eyesY: 0.9, tilt: 10, brow: 0.3, mouth: -0.4, lid: 0.25 }],
    // the wind-up: down into a crouch, both hands into the bin
    [1650, { ...R, ...crouch(1), lean: 24, armF: 52, elbowF: 18, armB: 46, elbowB: 22, eyesY: 0.9, tilt: 8, brow: 0.4, mouth: -0.5, lid: 0.3 }, 'inOut'],
    // the pull: stands, the bag up to the chest
    [2050, { ...R, ...crouch(0.15), lean: 6, armF: 112, elbowF: 34, armB: 100, elbowB: 40, eyesY: 0.3, tilt: 2, brow: 0.2, mouth: -0.2, jaw: 0.15 }, 'out'],
    // the dip before the heave
    [2300, { ...R, ...crouch(0.45), lean: 16, armF: 58, elbowF: 22, armB: 52, elbowB: 26, eyesY: 0.4, tilt: 4, brow: 0.5, mouth: -0.3, jaw: 0.2 }, 'inOut'],
    // the heave: up and over, the back arched, a look over the shoulder
    [2560, { ...R, lean: -10, y: -4, armF: 196, elbowF: 22, armB: 186, elbowB: 26, turn: -0.5, eyes: -0.8, tilt: -8, brow: 0.3, mouth: 0.1, jaw: 0.35 }, 'out'],
    // follow-through, then the arms come down
    [2800, { ...R, lean: -14, y: -2, armF: 216, elbowF: 30, armB: 206, elbowB: 34, turn: -0.7, eyes: -1, tilt: -10, brow: 0, mouth: 0.2, jaw: 0.2 }, 'out'],
    [3250, { ...R, lean: -2, armF: 20, elbowF: 70, armB: 18, elbowB: 74, turn: -0.4, eyes: -0.8, tilt: -3, brow: -0.3, mouth: 0.4 }, 'inOut'],
    // dusts his hands, pleased
    [3600, { ...R, lean: 0, armF: 34, elbowF: 88, armB: 32, elbowB: 92, turn: 0.1, eyes: 0.2, brow: -0.6, mouth: 0.8, lid: 0.15 }, 'out'],
    [3900, { ...R, lean: 0, armF: 10, elbowF: 12, armB: -6, elbowB: 8, turn: 0.15, brow: -0.6, mouth: 0.7, lid: 0.12 }],
  ]
  let p = pose(t, keys, LATE_W)
  // the dusting: two small claps
  if (t > 3300 && t < 3800) { const u = (t - 3300) / 500; p = with_(p, { elbowF: 10 * Math.sin(u * Math.PI * 4), elbowB: -10 * Math.sin(u * Math.PI * 4) }) }
  p = with_(p, strideAdd(st.phase, st.amount))
  if (t > 3900) p = with_(p, idle(life, 11))
  const binFull = 1 - track(t, [[1650, 0], [1900, 0.92, 'out']])
  // the bag: held from the pull to the release, then a parabola into the cart, turning over
  let bag: BagState | undefined
  if (t >= 1650 && t < 2560) bag = { held: true, x: 0, y: 0, r: 0, o: 1 }
  else if (t >= 2560 && t < 3150) {
    const rel = pose(2560, keys, LATE_W)
    const h = handAt({ x: st.x, y: 0, pose: rel })
    const u = (t - 2560) / 590
    const tx = EMPTY_BIN.cart, ty = -124
    const x = h.x + (tx - h.x) * u
    const y = h.y + 22 + (ty - (h.y + 22)) * u - 120 * 4 * u * (1 - u)
    bag = { held: false, x, y, r: -220 * u, o: u > 0.9 ? (1 - u) * 10 : 1 }
  }
  const cartLoad = 0.6 * settle(t, 3100, 420, 0.12)
  return { pose: p, x: st.x, bag, binFull, cartLoad }
}

// ---- 2. Opening Gate 2 with a wave (Traffic; beat 5 step 2, beat 6 step 3) ------------------------------------------

/**
 * Traffic police open Gate 2: he watches the jam, the arm dips (the wind-up), sweeps up high (700 to 1,000; the gate's
 * barrier lifts with it), then beckons the cars through: three sweeps from high to forward-low, the elbow whipping late,
 * his head following the cars past; he points the way on and lowers his arm, pleased. Face him to where the cars come
 * from. gate 0..1 (a barrier's lift, if the set has one); flow 0..1 (how far the traffic has started moving).
 */
export function openGate(t: number, life = 0): { pose: Pose; gate: number; flow: number } {
  const keys: PoseKey[] = [
    [0, { ...R, turn: 0.35, eyes: 0.6, brow: 0.3, mouth: -0.2 }],
    [400, { ...R, turn: 0.4, eyes: 0.8, brow: 0.4, mouth: -0.1 }],
    // the wind-up: the arm drops back, a little crouch
    [700, { ...R, ...crouch(0.12), lean: -4, armF: -24, elbowF: 14, armB: -10, elbowB: 10, turn: 0.4, eyes: 0.8, brow: 0.5, mouth: 0, jaw: 0.1 }, 'inOut'],
    // up high: the gate is open
    [1000, { ...R, lean: 4, armF: 172, elbowF: 18, armB: -4, elbowB: 12, turn: 0.45, eyes: 0.8, tilt: -3, brow: 0, mouth: 0.3, jaw: 0.2 }, 'out'],
    // three sweeps, high-back to forward-low, the head following the cars
    [1260, { ...R, lean: 6, armF: 82, elbowF: 58, armB: -4, elbowB: 12, turn: 0.3, eyes: 0.5, brow: -0.1, mouth: 0.4, hip: 0.3 }],
    [1520, { ...R, lean: 3, armF: 176, elbowF: 26, armB: -4, elbowB: 12, turn: 0.15, eyes: 0.3, brow: -0.1, mouth: 0.4, hip: 0.3 }],
    [1780, { ...R, lean: 6, armF: 80, elbowF: 60, armB: -4, elbowB: 12, turn: 0, eyes: 0, brow: -0.2, mouth: 0.5, hip: 0.4 }],
    [2040, { ...R, lean: 3, armF: 176, elbowF: 26, armB: -4, elbowB: 12, turn: -0.15, eyes: -0.3, brow: -0.2, mouth: 0.5, hip: 0.4 }],
    [2300, { ...R, lean: 6, armF: 80, elbowF: 60, armB: -4, elbowB: 12, turn: -0.3, eyes: -0.6, brow: -0.3, mouth: 0.5, hip: 0.4 }],
    // points the way on, then lowers the arm, pleased
    [2650, { ...R, lean: 2, armF: 96, elbowF: -6, armB: -4, elbowB: 12, turn: -0.45, eyes: -0.8, brow: -0.4, mouth: 0.6 }, 'out'],
    [3200, { ...R, lean: 2, armF: 96, elbowF: -4, armB: -4, elbowB: 12, turn: -0.4, eyes: -0.7, brow: -0.5, mouth: 0.7 }],
    [3700, { ...R, armF: 10, elbowF: 14, armB: -6, elbowB: 8, turn: 0.1, eyes: 0.2, brow: -0.5, mouth: 0.6, lid: 0.12 }, 'inOut'],
  ]
  let p = pose(t, keys, LATE_W)
  if (t > 3700) p = with_(p, idle(life, 12))
  const gate = settle(t, 700, 600, 0.06)
  const flow = track(t, [[1100, 0], [2600, 1, 'inOut']])
  return { pose: p, gate, flow }
}

// ---- 3. Climbing the ladder and relighting the lamp (Streetlights; beat 5 step 2, beat 6 step 3) ----------------------

const RUNG = 36
const RUNGS = 5
const STEP = 480
const LADDER_LEAN = 8
const CLIMB_AT = 850
const TOP_AT = CLIMB_AT + RUNGS * STEP
/** His reach above the rung he stands on at the lantern, plus the lantern's drop under the arm (body units). */
const REACH_UP = 220

/** relight's plan for a lamp whose arm is armY units above the ground (body units at the electrician's s). */
export interface RelightPlan {
  /** The Ladder: foot at x 0, leaning `lean` degrees towards the lamp, `h` long, resting on the arm. */
  ladder: { x: number; lean: number; h: number }
  /** How many rungs he climbs (36 apart, the ladder's own), and the ms a rung takes. */
  rungs: number
  step: number
  /** When he reaches the top, when the lamp comes on and when the act is done (ms). */
  top: number
  on: number
  done: number
  /** Where the ladder's top rests, from its foot (x right, y up): put the lamp's arm here. */
  rest: { x: number; y: number }
  /** CAST-T's StreetLamp, for the default arm only: its x from the ladder's foot, flipped. */
  lamp: number
  lampFlip: boolean
}

/**
 * relight's plan from the lamp's arm height: the ladder is built to rest on the arm, with rungs at their true 36, and the
 * climb is as many rungs as it takes for his hand to reach the lantern under the arm. A tall lamp climbs faster per rung
 * (never under 260 ms a rung), so the whole climb stays near 2.4 to 3.6 s. armY 400 is CAST-T's StreetLamp (RELIGHT).
 */
export function relightPlan(armY = 400): RelightPlan {
  const rungs = Math.max(1, Math.round((armY - REACH_UP) / RUNG))
  const step = Math.max(260, Math.min(STEP, 2400 / rungs))
  const top = CLIMB_AT + rungs * step
  const lean = LADDER_LEAN
  const a = (lean * Math.PI) / 180
  const h = armY / Math.cos(a)
  return { ladder: { x: 0, lean, h }, rungs, step, top, on: top + 1450, done: top + 2650, rest: { x: h * Math.sin(a), y: armY }, lamp: 178, lampFlip: true }
}

/**
 * Where to put things for relight at CAST-T's StreetLamp (armY 400), from the foot of the ladder: the Ladder at x 0
 * leaning `lean` degrees towards the lamp, `h` tall; the StreetLamp at `lamp`, flipped so its arm and lantern reach back
 * over the ladder. `on` is when the lamp comes on. For any other lamp, use relightPlan(armY) and relight(t, life, { armY }).
 */
export const RELIGHT = { ladder: { x: 0, lean: LADDER_LEAN, h: 400 }, lamp: 178, lampFlip: true, on: TOP_AT + 1450, done: TOP_AT + 2650 }

/** How high he has climbed (units) at t: a rung every step ms, each a weight shift that eases in and out. */
function climbed(t: number, rungs = RUNGS, step = STEP): number {
  const u = Math.max(0, Math.min(rungs, (t - CLIMB_AT) / step))
  const n = Math.floor(u)
  const f = u - n
  const lift = f < 0.4 ? 0 : (f - 0.4) / 0.6
  return (n + lift * lift * (3 - 2 * lift)) * RUNG
}

/**
 * The electrician relights the dead lamp: at the ladder's foot he looks up (0 to 600), dips (the wind-up), climbs the
 * rungs, a foot then the body, hands walking up the rails; at the top he leans in, pulls his hand back and reaches into
 * the lantern, works at it, and the lamp comes on (warming past full and settling, ART's 600 ms); he leans back from the
 * glare, then smiles up at it. Returns his pose, where his feet are (x, y from the ladder's foot), the lamp's level
 * 0..1.1 for StreetLamp's `on` (clamp it to 1 if the lamp wants 0..1) and the plan. Pass Electrician lift={-y} so his
 * shadow stays on the ground, and light him with inPool once the lamp is on. `armY`: the lamp's arm height above the
 * ground in his body units (scene units / his s); default 400, CAST-T's StreetLamp. Build the Ladder from plan.ladder.
 */
export function relight(t: number, life = 0, opts: { armY?: number } = {}): { pose: Pose; x: number; y: number; lamp: number; plan: RelightPlan } {
  const plan = relightPlan(opts.armY)
  const TOP_AT = plan.top
  const STEP = plan.step
  const h = climbed(t, plan.rungs, plan.step)
  const slope = Math.tan((LADDER_LEAN * Math.PI) / 180)
  const x = -16 + h * slope
  const keys: PoseKey[] = [
    [0, { ...R, armF: 70, elbowF: 46, armB: 64, elbowB: 50, eyesY: -0.6, tilt: -8, brow: 0.2 }],
    [600, { ...R, armF: 78, elbowF: 44, armB: 70, elbowB: 48, eyesY: -1, tilt: -12, brow: 0.3, mouth: 0.1 }],
    [CLIMB_AT, { ...R, ...crouch(0.18), armF: 96, elbowF: 40, armB: 84, elbowB: 46, eyesY: -0.6, tilt: -6, brow: 0.3 }, 'inOut'],
    [TOP_AT, { ...R, lean: 4, armF: 120, elbowF: 36, armB: 108, elbowB: 40, eyesY: -0.8, tilt: -10, brow: 0.2 }],
    [TOP_AT + 300, { ...R, lean: 8, armF: 128, elbowF: 40, armB: 112, elbowB: 42, eyesY: -1, tilt: -14, brow: 0.3, mouth: -0.1 }, 'out'],
    // the wind-up, then the reach into the lantern
    [TOP_AT + 600, { ...R, lean: 6, armF: 140, elbowF: 70, armB: 112, elbowB: 42, eyesY: -1, tilt: -14, brow: 0.4, mouth: -0.1 }, 'inOut'],
    [TOP_AT + 900, { ...R, lean: 10, armF: 152, elbowF: 10, armB: 114, elbowB: 42, eyesY: -1, tilt: -16, brow: 0.4, mouth: -0.2, jaw: 0.1 }, 'out'],
    [TOP_AT + 1450, { ...R, lean: 10, armF: 152, elbowF: 12, armB: 114, elbowB: 42, eyesY: -1, tilt: -16, brow: 0.3, mouth: -0.2, jaw: 0.1 }],
    // the glare: back a little, lids down
    [TOP_AT + 1700, { ...R, lean: -2, armF: 120, elbowF: 60, armB: 112, elbowB: 44, eyesY: -0.6, tilt: -10, brow: -0.2, mouth: 0.2, lid: 0.5 }, 'out'],
    [TOP_AT + 2250, { ...R, lean: 2, armF: 124, elbowF: 50, armB: 112, elbowB: 44, eyesY: -0.8, tilt: -12, brow: -0.6, mouth: 0.9, lid: 0.25 }, 'inOut'],
    [TOP_AT + 2650, { ...R, lean: 2, armF: 124, elbowF: 50, armB: 112, elbowB: 44, eyesY: -0.8, tilt: -12, brow: -0.6, mouth: 0.9, lid: 0.2 }],
  ]
  let p = pose(t, keys, LATE_W)
  // the climb itself: alternate feet up a rung, the hands walking up the rails against them
  if (t > CLIMB_AT && t < TOP_AT) {
    const u = (t - CLIMB_AT) / STEP
    const f = u - Math.floor(u)
    const side = Math.floor(u) % 2 === 0 ? 1 : -1
    const up = f < 0.45 ? Math.sin((f / 0.45) * Math.PI * 0.5) : Math.cos(((f - 0.45) / 0.55) * Math.PI * 0.5)
    const lift = { legF: 44 * up, kneeF: -78 * up }
    const lift2 = { legB: 44 * up, kneeB: -78 * up }
    p = with_(p, side > 0 ? lift : lift2)
    p = with_(p, side > 0 ? { armB: 18 * up, elbowB: -10 * up } : { armF: 18 * up, elbowF: -10 * up })
  }
  // working at the lantern
  if (t > TOP_AT + 900 && t < TOP_AT + 1450) p = with_(p, { elbowF: 9 * Math.sin(((t - TOP_AT - 900) / 550) * Math.PI * 4), armF: 3 * Math.sin(((t - TOP_AT - 900) / 550) * Math.PI * 2) })
  if (t > TOP_AT + 2650) p = with_(p, idle(life, 13))
  const lamp = settle(t, TOP_AT + 1450, 600, 0.1)
  return { pose: p, x, y: -h, lamp, plan }
}

// ---- 4. Walking beside the woman (the patrol; beat 5 step 2) --------------------------------------------------------

/**
 * The patrol walks the parking road beside the woman, on her stride (roadWomanAtEase: 1,100 ms a stride, 0.85), the
 * torch low and steady ahead; she glances across at her at `easeAt`, nods once (a dip and back, 500 ms) and smiles.
 * Put the two at the same x (the patrol a little behind in depth) and give both the same t and easeAt.
 */
export function walkBeside(t: number, easeAt = 0, life = 0): { pose: Pose; x: number } {
  const st = strideOf(t, [[0, 1100, 0.85]])
  const keys: PoseKey[] = [
    [0, { ...R, armF: 62, elbowF: 14, eyes: 0.5, eyesY: 0.3, tilt: 3, brow: 0.1 }],
    [easeAt, { ...R, armF: 62, elbowF: 14, eyes: 0.5, eyesY: 0.3, tilt: 3, brow: 0.1 }],
    [easeAt + 260, { ...R, armF: 60, elbowF: 14, turn: -0.55, eyes: -0.8, tilt: 7, brow: -0.3, mouth: 0.4 }, 'out'],
    [easeAt + 520, { ...R, armF: 60, elbowF: 14, turn: -0.5, eyes: -0.7, tilt: -2, brow: -0.5, mouth: 0.8 }, 'inOut'],
    [easeAt + 1300, { ...R, armF: 60, elbowF: 14, turn: -0.45, eyes: -0.6, tilt: 1, brow: -0.5, mouth: 0.8 }],
    [easeAt + 1900, { ...R, armF: 62, elbowF: 14, turn: 0.05, eyes: 0.4, eyesY: 0.2, tilt: 2, brow: -0.3, mouth: 0.5 }, 'inOut'],
  ]
  const p = with_(with_(pose(t, keys, LATE_W), strideAdd(st.phase, st.amount, 0.35)), { breath: idle(life, 14).breath ?? 0, blink: blinkAt(life, 14) })
  // the torch arm swings less than a free arm, and its hand stays steady
  return { pose: { ...p, armF: (p.armF ?? 0) + 4 * Math.sin(st.phase) }, x: st.x }
}

// ---- 5. Standing ready at the hall (any crew; beat 6 step 3) --------------------------------------------------------

/**
 * A crew arrives at its place and stands ready: a few steps in (to 900), plants the feet with a small settle, clasps the
 * hands in front, a nod and a smile (1,300 to 1,800), then breathes and shifts its weight on life. seed varies the
 * glance and the breathing so a row is not in step. Returns the pose and how far it walked.
 */
export function standReady(t: number, life = 0, seed = 1): { pose: Pose; x: number } {
  const st = strideOf(t, [[0, 950, 0.9], [600, 1050, 0.7], [900, 1200, 0]])
  const g = ((seed * 37) % 7) / 7 - 0.5
  const keys: PoseKey[] = [
    [0, { ...R, eyes: 0.4, brow: 0 }],
    [900, { ...R, legF: 7, legB: -6, eyes: 0.3, brow: -0.1, mouth: 0.2 }, 'out'],
    [1300, { ...R, legF: 7, legB: -6, armF: 30, elbowF: 74, armB: 28, elbowB: 80, eyes: 0, brow: -0.3, mouth: 0.4, turn: g * 0.4 }, 'inOut'],
    [1520, { ...R, legF: 7, legB: -6, armF: 30, elbowF: 74, armB: 28, elbowB: 80, tilt: 8, eyes: 0, brow: -0.5, mouth: 0.7, turn: g * 0.4 }, 'out'],
    [1800, { ...R, legF: 7, legB: -6, armF: 30, elbowF: 74, armB: 28, elbowB: 80, tilt: 0, eyes: g, brow: -0.4, mouth: 0.6, turn: g * 0.6 }, 'inOut'],
  ]
  let p = with_(pose(t, keys, LATE_W), strideAdd(st.phase, st.amount))
  // the settle on arriving: the body dips past its rest and comes back
  p = with_(p, { y: 3 * (settle(t, 850, 450, 0.6) - 1) * -1 * (t > 850 && t < 1300 ? 1 : 0) })
  if (t > 1800) p = with_(p, { ...idle(life, seed + 20), turn: 0.25 * sway(seed * 7 + 3, life, 0.08) })
  return { pose: p, x: st.x }
}

// ---- 6. A traffic officer setting a cone (Traffic; beat 6 step 3) ---------------------------------------------------

const CONE_WALK: [number, number, number][] = [[0, 900, 1], [900, 1000, 0.8], [1200, 1200, 0]]

/** The cone as the act gives it: in his hand, or set on the ground at (x, y) from his start. */
export interface ConeState { held: boolean; x: number; y: number }

/**
 * Traffic police set a cone: he walks in with it held by its tip (0 to 1,200), looks at the spot, rises a little (the
 * wind-up), bends and sets it down (2,000), gives its tip a pat, steps back, points along the lane and settles.
 * TrafficPolice's `cone` draws it in his hand while held; after that draw CAST-T's Cone at (x, y).
 */
export function setCone(t: number, life = 0): { pose: Pose; x: number; cone: ConeState } {
  const back = track(t, [[2300, 0], [2700, -26, 'inOut']])
  const st = strideOf(t, CONE_WALK)
  const keys: PoseKey[] = [
    [0, { ...R, armF: 76, elbowF: 52, eyes: 0.4, eyesY: 0.2, brow: 0.1 }],
    [1200, { ...R, armF: 76, elbowF: 50, eyes: 0.5, eyesY: 0.7, tilt: 8, brow: 0.2 }, 'out'],
    [1500, { ...R, y: -3, armF: 82, elbowF: 48, eyes: 0.5, eyesY: 0.8, tilt: 9, brow: 0.3 }, 'inOut'],
    [2000, { ...R, ...crouch(0.75), lean: 30, armF: 52, elbowF: 6, armB: 26, elbowB: 30, eyes: 0.4, eyesY: 0.9, tilt: 8, brow: 0.3, mouth: -0.1 }, 'inOut'],
    [2200, { ...R, ...crouch(0.6), lean: 26, armF: 50, elbowF: 10, armB: 24, elbowB: 30, eyes: 0.4, eyesY: 0.9, tilt: 8, brow: 0, mouth: 0.2 }],
    [2700, { ...R, lean: 0, armF: 92, elbowF: 2, armB: -6, elbowB: 8, turn: 0.2, eyes: 0.8, eyesY: 0.2, brow: -0.2, mouth: 0.4 }, 'out'],
    [3300, { ...R, lean: 0, armF: 92, elbowF: 2, armB: -6, elbowB: 8, turn: 0.25, eyes: 0.8, eyesY: 0.2, brow: -0.3, mouth: 0.5 }],
    [3700, { ...R, armF: 10, elbowF: 14, turn: 0.1, eyes: 0.2, brow: -0.4, mouth: 0.5, lid: 0.1 }, 'inOut'],
  ]
  let p = with_(pose(t, keys, LATE_W), strideAdd(st.phase, st.amount, 0.4))
  // the pat on its tip
  if (t > 2050 && t < 2250) p = with_(p, { elbowF: -10 * Math.sin(((t - 2050) / 200) * Math.PI) })
  // stepping back: the feet shuffle while the body goes back
  if (t > 2300 && t < 2700) p = with_(p, strideAdd(((t - 2300) / 400) * Math.PI * 2, 0.4, 0))
  if (t > 3700) p = with_(p, idle(life, 15))
  const set = pose(2000, keys, LATE_W)
  const h = handAt({ x: strideOf(2000, CONE_WALK).x, y: 0, pose: set })
  const cone: ConeState = t < 2000 ? { held: true, x: 0, y: 0 } : { held: false, x: h.x, y: 0 }
  return { pose: p, x: st.x + back, cone }
}

// ---- 7. Volunteers at Gate 2 (Event ops; beat 6 step 3) -------------------------------------------------------------

/**
 * A volunteer at Gate 2 guiding people in, on a loop of life (3,200 ms, offset by seed so a group is never in step):
 * looks to the people coming, the arm dips (the wind-up) and sweeps out open-palmed towards the gate, holds, smiles,
 * and comes back to rest; the head goes from the people to the gate and back.
 */
export function guideAtGate(life: number, seed = 1): Pose {
  const T = 3200
  const t = (life + seed * 1130) % T
  const keys: PoseKey[] = [
    [0, { ...R, ...POSE.ready, armF: 8, elbowF: 10, turn: -0.4, eyes: -0.6, brow: -0.2, mouth: 0.4 }],
    [700, { ...R, ...POSE.ready, armF: -10, elbowF: 30, turn: -0.4, eyes: -0.5, brow: -0.2, mouth: 0.4 }, 'inOut'],
    [1150, { ...R, ...POSE.guide, armF: 96, elbowF: 8, turn: 0.45, eyes: 0.7, brow: -0.4, mouth: 0.8, lean: 3 }, 'out'],
    [2100, { ...R, ...POSE.guide, armF: 92, elbowF: 10, turn: 0.4, eyes: 0.6, brow: -0.4, mouth: 0.7, lean: 2 }],
    [2900, { ...R, ...POSE.ready, armF: 8, elbowF: 10, turn: -0.3, eyes: -0.4, brow: -0.3, mouth: 0.5 }, 'inOut'],
    [T, { ...R, ...POSE.ready, armF: 8, elbowF: 10, turn: -0.4, eyes: -0.6, brow: -0.2, mouth: 0.4 }],
  ]
  return with_(pose(t, keys, LATE_W), { breath: idle(life, seed + 30).breath ?? 0, blink: blinkAt(life, seed + 30) })
}

