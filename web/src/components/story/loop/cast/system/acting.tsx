// The chief's and the agents' acting (B14 CAST-T, the lead's list at 01:35): pure functions of t (ms) that return the
// pose keys (and the props) a scene spreads into <Chief> or <Agent>, plus what the action throws off (a slip's flight,
// two torn halves, the chief's light reaching out, thought-dots). No clock, no randomness: a scene passes its own t and
// the moment the action starts. Every action has anticipation before it, the move, and a settle after; nothing bounces.
// The cast sheet's acting page (sheet.tsx, page 12) shows each one; docs/loop2/lanes/CAST-T.md has one line per helper.
import { useId } from 'react'
import type { AgentId } from '../../../../../../shared/types'
import { Glow, anticipate, impact, phase, settle, warmUp } from '../../kit'
import { CHIEF, LAMP } from '../../art'
import { clamp01, LOOK, mix, tf, tint, uid, type At, type Pose } from '../things/base'
import { AGENT_COLOR, chiefArm, type AgentTool } from './index'

export interface Pt { x: number; y: number }
/** Where the chief stands in the scene: his feet and his scale (as passed to <Chief>). */
export interface ChiefAt { x: number; y: number; s: number }

/** A hand of the chief, in scene units, for a pose (side 1 the front hand). */
export function chiefHandAt(c: ChiefAt, pose: Pose, side: 1 | -1 = 1): Pt {
  const a = chiefArm(side, pose[side === 1 ? 'armF' : 'armB'] ?? 12, pose.read ?? 0, pose.pull ?? 0)
  const lean = ((pose.lean ?? 0) * Math.PI) / 180
  const x = a.hx * Math.cos(lean) - a.hy * Math.sin(lean)
  const y = a.hx * Math.sin(lean) + a.hy * Math.cos(lean)
  return { x: c.x + x * c.s, y: c.y + y * c.s }
}
/** The middle of the chief's lantern head, in scene units. */
export const chiefHeadAt = (c: ChiefAt, look = 0): Pt => ({ x: c.x + look * 15 * c.s, y: c.y - 228 * c.s })

// ---- 1. the chief looks ---------------------------------------------------------------------------------------------

/**
 * The chief turns to look from `from` to `to` (−1 his left .. 1 his right, as the pose's look), starting at `start`, over
 * `dur` ms: a small turn the other way first (anticipation), the turn, a little past and home (settle). His body leans
 * a few degrees with it, so the turn reads at 1280. Returns pose keys: { look, lean }.
 */
export function chiefLook(t: number, start: number, from: number, to: number, dur = 650): Pose {
  const p = anticipate(t, start, dur * 0.75, 0.14)
  const over = 0.08 * Math.sin(Math.PI * clamp01((t - start - dur * 0.55) / (dur * 0.45)))
  const look = mix(from, to, p + over)
  return { look, lean: 3.5 * (look - from) * (t < start ? 0 : 1) }
}

// ---- 2. the chief throws a slip ---------------------------------------------------------------------------------------

/**
 * The chief throws a slip to `target` (scene units): wind-up (the arm back, the body leaning away), the throw (the arm
 * forward past his head), the release at start + 300 ms, follow-through by start + 600 and the arm home by start + 920. The slip flies from
 * his hand on an arc for `fly` ms after the release. Returns { pose, held, slip }: pass `held` to know whether to draw
 * it in his hand (holding), and draw `slip` ({ x, y, r, k }) in the scene once it is released (null before, k 0..1 along
 * the flight, 1 when it arrives). `path(u)` gives any point of the flight (u 0..1) for a trail.
 */
export function chiefThrow(t: number, start: number, c: ChiefAt, target: Pt, fly = 450) {
  const wind = phase(t, start, 220, 'inOut')
  const fwd = phase(t, start + 220, 160, 'in')
  const follow = phase(t, start + 380, 220, 'out')
  const home = phase(t, start + 600, 320, 'inOut')
  const armF = 12 - 58 * wind + (168 + 58) * fwd - 100 * follow - 68 * home
  const lean = -5 * wind + 9 * fwd - 6 * follow + 2 * home
  const dir = Math.sign(target.x - c.x) || 1
  const pose: Pose = { armF, lean: lean * dir, look: 0.8 * dir * Math.max(wind, fwd) * (1 - 0.5 * home), brow: 0.4 * fwd * (1 - home) }
  const rel = start + 300
  const from = chiefHandAt(c, { armF: 12 - 58 + (168 + 58) * phase(rel, start + 220, 160, 'in'), lean: pose.lean })
  const lift = 0.28 * Math.hypot(target.x - from.x, target.y - from.y) + 40 * c.s
  const path = (u: number): Pt & { r: number } => {
    const x = mix(from.x, target.x, u)
    const y = mix(from.y, target.y, u) - lift * 4 * u * (1 - u)
    return { x, y, r: dir * 300 * u * (1 - 0.35 * u) }
  }
  const held = t < rel
  const k = held ? 0 : phase(t, rel, fly, 'inOut')
  return { pose, held, slip: held ? null : { ...path(k), k }, path, release: rel, arrive: rel + fly }
}

// ---- 3. the chief tears a card in two -----------------------------------------------------------------------------------

/**
 * The chief tears the card he holds in two: he holds it (read 1), pulls (his hands strain apart a little, a tremble),
 * and at start + 0.6 dur it splits: his hands spring apart and the two halves turn outward, then settle. Returns
 * { pose, split, halves }: split 0 before the tear, 1 after; halves[0] (his left, the back hand) and halves[1] (his
 * right) are { x, y, r } in scene units for <SlipHalf side={-1 | 1}>, so a scene can fly each to its agent from there.
 */
export function chiefTear(t: number, start: number, c: ChiefAt, dur = 900) {
  const tug = phase(t, start + dur * 0.3, dur * 0.3, 'in')
  const at = start + dur * 0.6
  const split = t >= at ? 1 : 0
  const spring = settle(t, at, dur * 0.4, 0.12)
  const shake = t > start + dur * 0.3 && t < at ? 1.2 * Math.sin((t - start) / 18) : 0
  const pull = 0.22 * tug + 0.78 * spring
  const pose: Pose = { read: 1, pull, lean: shake * 0.3, brow: -0.6 * tug + 0.6 * spring, glow: 0.7 + 0.3 * spring }
  const L = chiefHandAt(c, pose, -1), R = chiefHandAt(c, pose, 1)
  const halves = [
    { x: L.x, y: L.y - 22 * c.s, r: -18 * spring + shake },
    { x: R.x, y: R.y - 22 * c.s, r: 18 * spring - shake },
  ] as const
  return { pose, split, halves, at }
}

/**
 * Half of a slip (the compact card an agent holds), 60 x 70, its torn edge at x 0: side −1 the left half, 1 the right.
 * Before the tear (split 0) the two halves together are the whole slip. `agent` colours it (each half may be given its
 * new agent's colour as it flies).
 */
export function SlipHalf({ x, y, s = 1, o, r = 0, side, agent }: At & { r?: number; side: -1 | 1; agent: AgentId }) {
  const id = uid(useId())
  const col = AGENT_COLOR[agent]
  const e = side * 60, c = side * 50
  const d = `M${c} -35 Q${e} -35 ${e} -25 V25 Q${e} 35 ${c} 35 H2 L-4 24 L4 12 L-4 0 L4 -12 L-4 -24 L2 -35 Z`
  return (
    <g transform={tf(x, y, s, r)} opacity={o}>
      <defs>
        <radialGradient id={`${id}h`} cx={side < 0 ? '0.7' : '0.3'} cy="0.4" r="0.9">
          <stop offset="0" stopColor={tint(col, LOOK.white, 0.42)} />
          <stop offset="0.6" stopColor={tint(col, LOOK.night, 0.18)} />
          <stop offset="1" stopColor={tint(col, LOOK.night, 0.5)} />
        </radialGradient>
      </defs>
      <Glow x={side * 30} y={0} r={70} color={col} k={0.45} />
      <path d={d} fill={`url(#${id}h)`} />
      <path d={side < 0 ? 'M-36 -8 H-8 M-36 10 H-12' : 'M8 -8 H38 M8 10 H14'} stroke={tint(col, LOOK.white, 0.8)} strokeWidth={6} strokeLinecap="round" opacity={0.75} />
    </g>
  )
}

// ---- 4. the chief places something --------------------------------------------------------------------------------------

/**
 * The chief places something at `target` (beat 5.2's crews): his front hand rises, palm down, then presses down as his
 * body dips, and his mint light reaches out from his hand to the target and blooms there. Over `dur` ms. Returns
 * { pose, light }: light { x, y, k } travels hand to target (draw <ChiefLight>), k peaking as it lands; `landed` the ms
 * it lands (start the crew's arrival there).
 */
export function chiefPlace(t: number, start: number, c: ChiefAt, target: Pt, dur = 800) {
  const rise = anticipate(t, start, dur * 0.4, 0.1)
  const press = phase(t, start + dur * 0.4, dur * 0.25, 'in')
  const back = phase(t, start + dur * 0.65, dur * 0.35, 'out')
  const dir = Math.sign(target.x - c.x) || 1
  const armF = 12 + 78 * rise - 46 * press - 20 * back
  const pose: Pose = { armF, dip: 0.6 * press * (1 - back) - 0.2 * rise * (1 - press), look: 0.7 * dir, lean: 4 * dir * (rise - 0.6 * back), glow: 0.65 + 0.35 * press * (1 - back) }
  const hand = chiefHandAt(c, pose, 1)
  const go = phase(t, start + dur * 0.35, dur * 0.4, 'inOut')
  const landed = start + dur * 0.75
  const k = t < start + dur * 0.35 ? 0 : 0.5 + 0.5 * Math.sin(Math.PI * clamp01((t - start - dur * 0.35) / (dur * 0.65)))
  return { pose, light: { x: mix(hand.x, target.x, go), y: mix(hand.y, target.y, go) - 30 * c.s * Math.sin(Math.PI * go), k }, landed }
}

/** The chief's own light, out in the world: a soft mint glow with a bright heart, r in units. */
export function ChiefLight({ x, y, s = 1, o, k = 1, r = 70 }: At & { k?: number; r?: number }) {
  const q = clamp01(k)
  if (q <= 0) return null
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <Glow x={0} y={0} r={r * 2} color={CHIEF} k={0.6 * q} />
      <circle r={r * 0.14} fill={tint(CHIEF, LOOK.white, 0.7)} opacity={q} />
    </g>
  )
}

// ---- 5. thought-dots ------------------------------------------------------------------------------------------------------

/**
 * Three thought-dots from `from` (the chief's head: chiefHeadAt) towards `to`, on an arc that rises, each popping in turn
 * (180 ms apart) and drifting a little upward. Returns the three dots { x, y, r, k } (k 0..1 how far each has appeared).
 */
export function thoughtDots(t: number, start: number, from: Pt, to: Pt, s = 1) {
  return [0, 1, 2].map((i) => {
    const u = 0.22 + 0.28 * i
    const k = settle(t, start + 180 * i, 320, 0.25)
    const drift = 6 * s * phase(t, start + 180 * i, 900, 'out')
    const x = mix(from.x, to.x, u)
    const y = mix(from.y, to.y, u) - 60 * s * Math.sin(Math.PI * u) - drift
    return { x, y, r: (7 + 4 * i) * s * k, k: clamp01(k) }
  })
}
/** The thought-dots drawn: cream beads with the chief's mint glow. */
export function ThoughtDots({ t, start, from, to, s = 1, o }: { t: number; start: number; from: Pt; to: Pt; s?: number; o?: number }) {
  return (
    <g opacity={o}>
      {thoughtDots(t, start, from, to, s).map((d, i) => d.k > 0 && (
        <g key={i}>
          <Glow x={d.x} y={d.y} r={d.r * 3} color={CHIEF} k={0.5 * d.k} />
          <circle cx={d.x} cy={d.y} r={Math.max(0, d.r)} fill={LOOK.cream} opacity={d.k} />
        </g>
      ))}
    </g>
  )
}

// ---- 6. an agent catches, then acts in character ---------------------------------------------------------------------------

/** What an agent's acting returns: spread it into <Agent> ({...agentCatch(t, at)} or {...agentAct(id, t, start)}). */
export interface AgentActing { pose: Pose; squash?: number; flare?: number; tool?: AgentTool; toolR?: number; toolK?: number; ladder?: boolean }

/**
 * An agent catches a slip that arrives at `at`: both hands come up before it (from at − 300), a small recoil on the
 * catch (KIT's impact, the arms giving a little), its lantern flaring and settling back over 500 ms. Pass the slip as
 * <Agent holding> from `at`.
 */
export function agentCatch(t: number, at: number): AgentActing {
  const up = phase(t, at - 300, 260, 'out')
  const give = impact(t, at, 380)
  const flare = t < at ? 0 : Math.exp(-(t - at) / 260)
  const armF = 14 + 140 * up - 26 * give
  return { pose: { armF, armB: 150 * up - 26 * give, look: 0.3 * up, brow: 0.6 * flare }, squash: 0.8 * give, flare }
}

/**
 * One second in character, from `start` (each readable at 1280 by its tool): sanitation sweeps with a broom (two
 * strokes); traffic raises a hand and blows the whistle (two blasts); streetlights lifts a bulb by its ladder and the
 * bulb warms on; women_safety walks with a torch, its beam sweeping; roads sets down a cone; water turns a wrench;
 * emergency's lantern flashes three times; event_ops waves a flag. Returns props for <Agent>.
 */
export function agentAct(id: AgentId, t: number, start: number, dur = 1000): AgentActing {
  const p = clamp01((t - start) / dur)
  const on = t >= start ? 1 : 0
  const into = phase(t, start, 200, 'out')
  switch (id) {
    case 'sanitation': {
      const sweep = Math.sin(2 * Math.PI * 2 * p) * on
      return { pose: { armF: 30 + 22 * sweep * into, lean: 4 * into, look: 0.5 }, tool: 'broom', toolR: -14 * sweep * into }
    }
    case 'traffic': {
      const raise = anticipate(t, start, 300, 0.15)
      const blast = Math.max(0, Math.sin(2 * Math.PI * 2 * clamp01((t - start - 250) / (dur - 250)))) * on
      return { pose: { armF: 14 + 156 * raise, look: 0.4, brow: 0.5 * blast }, tool: 'whistle', toolK: blast, squash: -0.15 * blast }
    }
    case 'streetlights': {
      const raise = anticipate(t, start, 350, 0.12)
      return { pose: { armF: 14 + 160 * raise, look: 0.6 }, tool: 'bulb', toolK: warmUp(t, start + 350, 500, 5), ladder: true }
    }
    case 'women_safety': {
      const bob = on * ((p * 2) % 1)
      return { pose: { armF: 14 + 62 * into, bob, look: 0.5 }, tool: 'torch', toolR: 10 * Math.sin(2 * Math.PI * p) * on, toolK: into }
    }
    case 'roads': {
      const down = phase(t, start + 300, 400, 'inOut')
      return { pose: { armF: 14 + 50 * into - 40 * down, lean: 6 * down }, tool: 'cone', squash: 0.4 * impact(t, start + 700, 300) }
    }
    case 'water': {
      return { pose: { armF: 60 * into, look: 0.4 }, tool: 'wrench', toolR: on * 40 * Math.sin(2 * Math.PI * 2 * p) }
    }
    case 'emergency': {
      const f = on * Math.max(0, Math.sin(2 * Math.PI * 3 * p))
      return { pose: { armF: 14 + 120 * into, look: 0.3 }, flare: f }
    }
    case 'event_ops': {
      return { pose: { armF: 14 + 140 * into, look: 0.4 }, tool: 'flag', toolR: on * 18 * Math.sin(2 * Math.PI * 2 * p), toolK: 0.5 + 0.5 * Math.sin(2 * Math.PI * 3 * p) }
    }
    default:
      return { pose: {} }
  }
}

/** The moment of each agent's second in character that holds best as a still (mid-sweep, whistle up and blowing, the
 * bulb lit by the ladder, the torch's beam out mid-stride...). */
const HOLD_AT: Record<string, number> = { sanitation: 125, traffic: 345, streetlights: 1000, women_safety: 250, roads: 640, water: 125, emergency: 85, event_ops: 125 }
/** One held pose per agent with its tool, for a step's end frame: spread into <Agent> as agentAct's are. */
export function agentHold(id: AgentId): AgentActing {
  return agentAct(id, HOLD_AT[id] ?? 500, 0)
}

/** The lamp-warm light the streetlights agent's bulb gives (for a scene that lights a lamp with it). */
export const BULB_LIGHT = LAMP.glass
