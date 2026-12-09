// The people (B14 contract; CAST-P). Each stands with its feet at the origin, faces right (flip: left), is PERSON_H (220)
// units tall at s 1 (SHOT gives the three shot sizes), takes a Pose (joint names: docs/loop2/lanes/CAST-P.md) and the
// Light it stands in. Caricatures, never a real person; no flag, no religious symbol, no logo. No clock.
import type { ReactNode } from 'react'
import { type At, type Pose } from '../things/base'
import { uniform, type AgentId } from '../../art'
import { LOOK } from './look'
import { Figure, PhoneInHand, phoneSpot, type Dress, type Light } from './rig'

export { Figure, PhoneInHand, phoneSpot, type Dress, type Light }
export { LOOK, mixC, toneOf } from './look'

export interface PersonProps extends At {
  pose?: Pose
  flip?: boolean
  /** Drawn in the front hand, in the hand's frame (x along the forearm). */
  holding?: ReactNode
  /** The light the person stands in: where the rim comes from, how dark it is. */
  light?: Light
}

export type CitizenWho = 'foodcourt' | 'auto' | 'road' | 0 | 1 | 2 | 3 | 4 | 5

const SK = LOOK.skin
const HAIR = LOOK.hair
const CL = LOOK.cloth
const PR = LOOK.print

/** The three citizens of the story, and six more for the crowd. Every colour is one of ART's (loop/art/tokens.ts). */
export const CITIZEN_DRESS: Record<string, Dress> = {
  // the man at the food court: a cotton kurta under a maroon jacket, pyjama, a short beard
  foodcourt: { skin: SK[2], hair: HAIR[0], hairKind: 'short', top: CL.cotton.base, topKind: 'kurta', jacket: CL.maroon.base, legs: CL.cotton.base, beard: true, build: 2, shoes: LOOK.wood.shade },
  // the passenger in the auto: a marigold shirt, a satchel
  auto: { skin: SK[3], hair: HAIR[1], hairKind: 'short', top: CL.marigold.base, topKind: 'shirt', legs: CL.indigo.base, bag: LOOK.wood.base },
  // the woman on the parking road: a leaf-green kameez, a rose dupatta with a block-printed end, a braid, a sling bag
  road: { skin: SK[1], hair: HAIR[0], hairKind: 'braid', top: CL.leaf.base, topKind: 'kameez', legs: CL.cotton.base, drape: CL.rose.base, trim: PR.ground, bag: LOOK.wood.base, earrings: true, shoes: LOOK.wood.shade },
  // the crowd at BCC
  0: { skin: SK[2], hair: HAIR[0], hairKind: 'bun', top: CL.rani.base, topKind: 'saree', legs: CL.rani.base, drape: CL.rani.base, trim: PR.motif, earrings: true, sleeve: 'short', build: 2 },
  1: { skin: SK[4], hair: HAIR[1], hairKind: 'short', top: CL.khaki.base, topKind: 'shirt', legs: CL.indigo.base, build: 1 },
  2: { skin: SK[0], hair: HAIR[0], hairKind: 'braid', top: CL.red.base, topKind: 'kameez', legs: CL.cotton.lit, drape: CL.sky.base, trim: PR.motif, earrings: true, sleeve: 'three', build: -1 },
  3: { skin: SK[3], hair: HAIR[3], hairKind: 'short', top: CL.cotton.lit, topKind: 'kurta', legs: CL.cotton.lit, beard: true, jacket: CL.slate.base, build: 1 },
  4: { skin: SK[4], hair: HAIR[0], hairKind: 'cap', hat: CL.leaf.shade, top: CL.khaki.lit, topKind: 'shirt', legs: CL.slate.shade, bag: CL.slate.shade, build: 3 },
  5: { skin: SK[1], hair: HAIR[1], hairKind: 'bun', top: CL.sky.base, topKind: 'saree', legs: CL.sky.base, drape: CL.marigold.base, trim: PR.motif, earrings: true, sleeve: 'short' },
}

/** How tall each of the crowd stands (a scale on s), so a group is not six copies. */
export const CITIZEN_HEIGHT: Record<string, number> = { foodcourt: 1, auto: 1, road: 0.97, 0: 0.94, 1: 1.04, 2: 0.95, 3: 0.99, 4: 1.06, 5: 0.93 }

/** A citizen: one of the story's three (foodcourt, auto, road) or one of six for the crowd. */
export function Citizen({ who, s = 1, ...p }: PersonProps & { who: CitizenWho }) {
  return <Figure {...p} s={s * (CITIZEN_HEIGHT[String(who)] ?? 1)} dress={CITIZEN_DRESS[String(who)]} />
}

/** A crew in ART's uniform(agent): workwear in one deep indigo, a vest in the agent's colour, a cap a little deeper. */
const crew = (agent: AgentId, o: Partial<Dress> = {}): Dress => {
  const u = uniform(agent)
  return { skin: SK[2], hair: HAIR[0], hairKind: 'cap', hat: u.cap, top: u.cloth.lit, topKind: 'vest', vest: u.vest.base, legs: u.cloth.base, ...o }
}

/** Sanitation's crew: an amber vest and cap; a long broom. */
export function SanitationCrew({ broom = true, ...p }: PersonProps & { broom?: boolean }) {
  return (
    <Figure
      {...p}
      dress={crew('sanitation', { skin: SK[4], build: 1 })}
      holding={p.holding ?? (broom ? <Broom /> : undefined)}
    />
  )
}

/** A long-handled broom, in the hand's frame: the handle along the forearm's line, the bristles down at its far end. */
export function Broom() {
  return (
    <g>
      <path d="M-40 0 L118 0" stroke={LOOK.wood.base} strokeWidth={5} strokeLinecap="round" />
      <path d="M112 -5 L156 -16 L160 16 L112 5 Z" fill={LOOK.cane.lit} />
      <path d="M120 -4 L156 -10 M120 4 L157 10 M120 0 L158 0" stroke={LOOK.cane.base} strokeWidth={1.4} />
      <path d="M108 -6 L114 -6 L114 6 L108 6 Z" fill={LOOK.wood.shade} />
    </g>
  )
}

/** Traffic police: a violet vest and cap over the crews' workwear, a white baton. */
export function TrafficPolice(p: PersonProps) {
  return (
    <Figure
      {...p}
      dress={crew('traffic', { skin: SK[3], build: 2 })}
      holding={p.holding ?? <path d="M-4 0 L44 0" stroke={LOOK.reflect} strokeWidth={6} strokeLinecap="round" />}
    />
  )
}

/** Streetlights' electrician: a yellow hard hat and vest; the ladder behind (ladder 0 hides it). */
export function Electrician({ ladder = 1, ...p }: PersonProps & { ladder?: number }) {
  return (
    <Figure
      {...p}
      dress={crew('streetlights', { skin: SK[2], hairKind: 'helmet', beard: true })}
      behind={ladder > 0 ? <Ladder o={ladder} /> : undefined}
    />
  )
}

/** A ladder leaning back from the electrician's side: 330 tall, feet at the origin. */
export function Ladder({ o = 1, x = -46 }: { o?: number; x?: number }) {
  const rungs = Array.from({ length: 9 }, (_, i) => -20 - i * 36)
  return (
    <g opacity={o} transform={`translate(${x} 0) rotate(-8)`}>
      <path d="M-18 0 L-14 -330 M18 0 L14 -330" stroke={LOOK.steel.base} strokeWidth={7} strokeLinecap="round" />
      <path d="M-16 0 L-12.5 -330" stroke={LOOK.steel.lit} strokeWidth={2} strokeLinecap="round" />
      {rungs.map((ry) => <path key={ry} d={`M-17 ${ry} L17 ${ry}`} stroke={LOOK.steel.shade} strokeWidth={5} strokeLinecap="round" />)}
    </g>
  )
}

/** Women's safety patrol: an officer in a rose vest and cap, a torch. torch 0..1 lights it. */
export function Patrol({ torch = 0, ...p }: PersonProps & { torch?: number }) {
  return (
    <Figure
      {...p}
      dress={crew('women_safety', { skin: SK[3], earrings: true })}
      holding={p.holding ?? (
        <g>
          {torch > 0 && <path d="M30 -2 L190 -44 L190 40 L30 2 Z" fill={LOOK.lampCore} opacity={0.18 * torch} />}
          <rect x={0} y={-5.5} width={32} height={11} rx={4} fill={LOOK.iron.base} />
          <rect x={29} y={-7} width={6} height={14} rx={2} fill={torch > 0 ? LOOK.lampCore : LOOK.iron.lit} />
        </g>
      )}
    />
  )
}

/** Event operations' volunteer: a pink vest over a white shirt, a lanyard. */
export function Volunteer(p: PersonProps) {
  return (
    <Figure
      {...p}
      dress={crew('event_ops', { skin: SK[0], hairKind: 'bun', earrings: true, build: -1 })}
      holding={p.holding}
    />
  )
}

/** A food-court vendor: an apron over a kurta, a moustache; he stands behind a Stall's counter. */
export function Vendor(p: PersonProps) {
  return <Figure {...p} dress={{ skin: SK[4], hair: HAIR[0], hairKind: 'short', top: CL.cotton.lit, topKind: 'kurta', jacket: CL.khaki.base, legs: CL.leaf.shade, beard: true, build: 3 }} />
}

export { POSE, walk } from './poses'
export { autoPassenger, beckon, blinkAt, climb, foodcourtMan, idle, roadWoman, roadWomanAtEase, tipBin } from './acts'
