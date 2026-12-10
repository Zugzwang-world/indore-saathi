// Beat 6's view of the cast (B14 S4). Every person and thing the beat draws goes through this one file, so CAST's pieces
// (loop/cast: people, things, system) are mapped onto the beat's few needs here and nowhere else. A person is PERSON_H
// (220) units tall at s 1, feet at the origin, facing right (flip: left). Joint names: docs/loop2/lanes/CAST-T.md.
import { createContext, useContext, type ReactElement } from 'react'
import { Bin as CastBin, Chief as CastChief, Citizen, Cone as CastCone, CrewCart, Electrician, Patrol, POSE, SanitationCrew, StreetLamp, TrafficPolice, Volunteer, walk as stride, type CitizenWho, type PersonProps, type Pose as CastPose } from '../../cast'
import { C, tf } from '../../engine/kit'

export { PERSON_H, SHOT } from '../../cast'

export type CrewKind = 'volunteer' | 'sanitation' | 'electrician' | 'patrol' | 'traffic'
export const CREW_COLOR: Record<CrewKind, string> = {
  volunteer: C.agent.event_ops,
  sanitation: C.agent.sanitation,
  electrician: C.agent.streetlights,
  patrol: C.agent.women_safety,
  traffic: C.agent.traffic,
}

/** The beat's few pose words, mapped onto CAST's joints. */
export interface Pose {
  /** 0..1 the phone up beside the face; glow 0..1 its screen lit. */
  phone?: number
  glow?: number
  /** -1 looks back over the shoulder; 1 ahead. */
  look?: number
  /** 0..1 a hand raised (POSE.wave). */
  wave?: number
  /** 0..1 a hand held up to stop (POSE.stopHand). */
  stop?: number
  /** 0..1 reaching up (POSE.reachUp). */
  reach?: number
  /** 0..1 at ease (POSE.atEase). */
  ease?: number
  /** 0..1 the breath (life). */
  breath?: number
  /** -1..1 weight shift (life). */
  hip?: number
}

const blend = (base: CastPose, add: CastPose, k: number): CastPose => {
  if (k <= 0) return base
  const out: CastPose = { ...base }
  for (const [key, v] of Object.entries(add)) out[key] = (base[key] ?? 0) + (v - (base[key] ?? 0)) * Math.min(1, k)
  return out
}

/** CAST's pose for the beat's words; `walk` is a stride's phase in radians (undefined: standing). */
export function castPose(p: Pose = {}, walk?: number): CastPose {
  let q: CastPose = { breath: p.breath ?? 0, hip: p.hip ?? 0 }
  q = blend(q, POSE.atEase, p.ease ?? 0)
  q = blend(q, POSE.wave, p.wave ?? 0)
  q = blend(q, POSE.stopHand, p.stop ?? 0)
  q = blend(q, POSE.reachUp, p.reach ?? 0)
  if (p.look !== undefined && p.look < 0) q = blend(q, POSE.lookBack, -p.look)
  if (p.phone) q = { ...q, phone: p.phone, glow: p.glow ?? 0, eyesY: 0.5 * p.phone, tilt: 5 * p.phone }
  if (walk !== undefined) q = { ...q, ...stride(walk) }
  return q
}

/** The light the people stand in (CAST-P's Light). A scene sets it once round a group; a person may override it. */
export type Light = NonNullable<PersonProps['light']>
export const LightOf = createContext<Light | undefined>(undefined)

interface Placed { x: number; y: number; s?: number; flip?: boolean; o?: number; light?: Light }

/** A citizen: one of the story's three ('road' is the woman from beat 1) or one of six for the crowd. */
export function Person({ who, pose, act, walk, light, ...at }: Placed & { who: CitizenWho; pose?: Pose; act?: CastPose; walk?: number }): ReactElement {
  const lit = useContext(LightOf)
  return <Citizen who={who} {...at} light={light ?? lit} pose={act ?? castPose(pose, walk)} />
}

/**
 * A crew member of an agent, in its uniform. `act` is a pose straight from CAST-P's crew acts (standReady, setCone,
 * guideAtGate, relight), used instead of the beat's pose words; `cone` puts the cone in the traffic officer's hand;
 * `lift` is how high the feet stand above the ground (units at s 1: on a ladder).
 */
export function Crew({ kind, pose, act, walk, ladder = 0, torch = 0, cone = false, lift, light, ...placed }: Placed & {
  kind: CrewKind; pose?: Pose; act?: CastPose; walk?: number; ladder?: number; torch?: number; cone?: boolean; lift?: number
}): ReactElement {
  const lit = useContext(LightOf)
  const p = act ?? castPose(pose, walk)
  const at = { ...placed, light: light ?? lit, lift }
  if (kind === 'sanitation') return <SanitationCrew {...at} pose={p} />
  if (kind === 'electrician') return <Electrician {...at} pose={p} ladder={ladder} />
  if (kind === 'patrol') return <Patrol {...at} pose={p} torch={torch} />
  if (kind === 'traffic') return <TrafficPolice {...at} pose={p} cone={cone} />
  return <Volunteer {...at} pose={p} />
}

/** The chief, who is asked. look -1 left, 1 right; read 0..1 holds the message up. */
export function Chief({ look = 0, lean = 0, dip = 0, read = 0, armF = 12, armB = 12, ...at }: Placed & { look?: number; lean?: number; dip?: number; read?: number; armF?: number; armB?: number }): ReactElement {
  return <CastChief {...at} pose={{ look, lean, dip, read, armF, armB }} />
}

export const Bin = ({ full = 0, ...at }: Placed & { full?: number }) => <CastBin {...at} full={full} />
export const Lamp = ({ on = 0, ...at }: Placed & { on?: number }) => <StreetLamp {...at} on={on} />
export const Cone = (at: Placed) => <CastCone {...at} />
export const Cart = ({ roll = 0, load = 0, ...at }: Placed & { roll?: number; load?: number }) => <CrewCart {...at} roll={roll} load={load} />

/** A tick in an agent's colour (beat 5's close), centre at the origin, about 64 across. */
export function Tick({ x, y, s = 1, color, o }: { x: number; y: number; s?: number; color: string; o?: number }): ReactElement {
  return (
    <g transform={tf(x, y, s)} opacity={o}>
      <circle r={32} fill={color} opacity={0.22} />
      <circle r={24} fill={color} />
      <path d="M-11 1 L-3 9 L12 -8" stroke="#1d1430" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}
