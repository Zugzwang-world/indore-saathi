// The people (B14 contract; CAST-T's stubs, CAST-P owns this folder from about 00:30 IST). Each stands with its feet at
// the origin, faces right (flip: left), is PERSON_H (220) units tall at s 1 (SHOT gives the three shot sizes), and takes
// a Pose: the joint names are in docs/loop2/lanes/CAST-T.md. Caricatures, never a real person. No clock.
import type { ReactNode } from 'react'
import { PAL, type At, type Pose } from '../things/base'
import { Figure, PhoneInHand, type Dress } from './rig'

export { Figure, PhoneInHand, type Dress }

export interface PersonProps extends At {
  pose?: Pose
  flip?: boolean
  /** Drawn in the front hand, in the hand's frame. */
  holding?: ReactNode
}

export type CitizenWho = 'foodcourt' | 'auto' | 'road' | 0 | 1 | 2 | 3 | 4 | 5

/** The three citizens of the story, and six more for the crowd. */
export const CITIZEN_DRESS: Record<string, Dress> = {
  // the man at the food court: kurta and pyjama, a short beard
  foodcourt: { skin: PAL.skin[1], hair: PAL.hair, hairKind: 'short', top: '#E9A23B', topKind: 'kurta', legs: '#F1E6D2', beard: true },
  // the passenger in the auto: shirt and trousers, a satchel
  auto: { skin: PAL.skin[0], hair: PAL.hair, hairKind: 'short', top: '#3D8C95', topKind: 'shirt', legs: '#3A3350', bag: '#7A5236' },
  // the woman on the parking road: salwar kameez and a dupatta, a braid
  road: { skin: PAL.skin[3], hair: PAL.hair, hairKind: 'braid', top: '#7B4FA0', topKind: 'kameez', legs: '#E9DCC8', drape: '#F2CC8F' },
  0: { skin: PAL.skin[2], hair: PAL.hair, hairKind: 'bun', top: '#D35F8D', topKind: 'saree', legs: '#D35F8D', drape: '#F2CC8F' },
  1: { skin: PAL.skin[0], hair: PAL.hair, hairKind: 'short', top: '#5C7A3A', topKind: 'shirt', legs: '#2E2A40' },
  2: { skin: PAL.skin[1], hair: PAL.hair, hairKind: 'braid', top: '#E07A5F', topKind: 'kameez', legs: '#F2E6D0', drape: '#5EC4F2' },
  3: { skin: PAL.skin[3], hair: PAL.hair, hairKind: 'short', top: '#F2F0E6', topKind: 'kurta', legs: '#F2F0E6' },
  4: { skin: PAL.skin[2], hair: PAL.hair, hairKind: 'cap', hat: '#3D8C95', top: '#F2CC8F', topKind: 'shirt', legs: '#4A3968', bag: '#3E3550' },
  5: { skin: PAL.skin[0], hair: PAL.hair, hairKind: 'bun', top: '#3D8C95', topKind: 'saree', legs: '#3D8C95', drape: '#E07A5F' },
}

/** A citizen: one of the story's three (foodcourt, auto, road) or one of six for the crowd. */
export function Citizen({ who, ...p }: PersonProps & { who: CitizenWho }) {
  return <Figure {...p} dress={CITIZEN_DRESS[String(who)]} />
}

const crew = (vest: string, hairKind: Dress["hairKind"], hat?: string, skin: string = PAL.skin[1]): Dress =>
  ({ skin, hair: PAL.hair, hairKind, hat, top: '#4A3968', topKind: 'vest', vest, legs: '#2E2A40' })

/** Sanitation's crew: a vest in Sanitation's colour, a cap, a broom. */
export function SanitationCrew({ broom = true, ...p }: PersonProps & { broom?: boolean }) {
  return (
    <Figure
      {...p}
      dress={crew(PAL.agent.sanitation, 'cap', '#5A4A2A', PAL.skin[2])}
      holding={p.holding ?? (broom ? <g><path d="M-6 0 L120 0" stroke={PAL.wood} strokeWidth={6} strokeLinecap="round" /><path d="M112 -14 L150 -18 L150 18 L112 14 Z" fill="#D9B26A" stroke={PAL.ink} strokeWidth={2} /></g> : undefined)}
    />
  )
}

/** Traffic police: a white helmet, a vest in Traffic's colour, a baton light. */
export function TrafficPolice(p: PersonProps) {
  return (
    <Figure
      {...p}
      dress={crew(PAL.agent.traffic, 'helmet', '#F5F0E6', PAL.skin[0])}
      holding={p.holding ?? <g><path d="M0 0 L46 0" stroke={PAL.red} strokeWidth={7} strokeLinecap="round" /></g>}
    />
  )
}

/** Streetlights' electrician: a hard hat, a vest in Streetlights' colour; the ladder behind (ladder 0 hides it). */
export function Electrician({ ladder = 1, ...p }: PersonProps & { ladder?: number }) {
  return (
    <Figure
      {...p}
      dress={crew(PAL.agent.streetlights, 'helmet', PAL.agent.streetlights, PAL.skin[2])}
      behind={ladder > 0 ? <Ladder o={ladder} /> : undefined}
    />
  )
}

/** A ladder leaning on the electrician's back side: 330 tall, feet at the origin. */
export function Ladder({ o = 1, x = -46 }: { o?: number; x?: number }) {
  const rungs = Array.from({ length: 9 }, (_, i) => -20 - i * 36)
  return (
    <g opacity={o} transform={`translate(${x} 0) rotate(-8)`}>
      <path d="M-18 0 L-14 -330 M18 0 L14 -330" stroke={PAL.metal} strokeWidth={7} strokeLinecap="round" />
      {rungs.map((ry) => <path key={ry} d={`M-17 ${ry} L17 ${ry}`} stroke={PAL.metal} strokeWidth={5} strokeLinecap="round" />)}
    </g>
  )
}

/** Women's safety patrol: a cap, a vest in Women's safety's colour, a torch. torch 0..1 lights it. */
export function Patrol({ torch = 0, ...p }: PersonProps & { torch?: number }) {
  return (
    <Figure
      {...p}
      dress={crew(PAL.agent.women_safety, 'cap', '#2E2A40', PAL.skin[3])}
      holding={p.holding ?? (
        <g>
          {torch > 0 && <path d="M30 0 L170 -40 L170 40 Z" fill={PAL.glass} opacity={0.3 * torch} />}
          <rect x={0} y={-6} width={32} height={12} rx={4} fill={PAL.metalDark} />
        </g>
      )}
    />
  )
}

/** Event operations' volunteer: a vest in its colour, a lanyard. */
export function Volunteer(p: PersonProps) {
  return <Figure {...p} dress={{ ...crew(PAL.agent.event_ops, 'short', undefined, PAL.skin[0]), hairKind: 'bun' }} />
}

/** A food-court vendor: an apron over a kurta, a cap. */
export function Vendor(p: PersonProps) {
  return <Figure {...p} dress={{ skin: PAL.skin[2], hair: PAL.hair, hairKind: 'cap', hat: '#F2F0E6', top: '#F2F0E6', topKind: 'kurta', legs: '#5C7A3A', beard: true, drape: undefined }} />
}

export { POSE, walk } from './poses'
