// The people (B14 contract; CAST-P). Each stands with its feet at the origin, faces right (flip: left), is PERSON_H (220)
// units tall at s 1 (SHOT gives the three shot sizes), takes a Pose (joint names: docs/loop2/lanes/CAST-P.md) and the
// Light it stands in. Caricatures, never a real person; no flag, no religious symbol, no logo. No clock.
import type { ReactNode } from 'react'
import { C } from '../../engine/kit'
import { type At, type Pose } from '../things/base'
import { LOOK, mixC } from './look'
import { Figure, PhoneInHand, phoneSpot, type Dress, type Light } from './rig'

export { Figure, PhoneInHand, phoneSpot, type Dress, type Light }
export { LOOK, mixC } from './look'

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

/** The three citizens of the story, and six more for the crowd. */
export const CITIZEN_DRESS: Record<string, Dress> = {
  // the man at the food court: a cream kurta under a brick jacket, pyjama, a short beard
  foodcourt: { skin: SK[2], hair: HAIR[0], hairKind: 'short', top: '#E6D8C0', topKind: 'kurta', jacket: '#8A3B2C', legs: '#E9DFCE', beard: true, build: 2, shoes: '#5A3420' },
  // the passenger in the auto: a mustard shirt, a satchel
  auto: { skin: SK[3], hair: HAIR[1], hairKind: 'short', top: '#C9962E', topKind: 'shirt', legs: LOOK.navy, bag: '#6E4428' },
  // the woman on the parking road: a teal kurta, a rose dupatta with a printed border, a braid, a sling bag
  road: { skin: SK[1], hair: HAIR[0], hairKind: 'braid', top: LOOK.teal, topKind: 'kameez', legs: '#A893A6', drape: LOOK.rose, trim: LOOK.print, bag: '#7A4826', earrings: true, shoes: '#3A2418' },
  // the crowd at BCC
  0: { skin: SK[2], hair: HAIR[0], hairKind: 'bun', top: '#B8336A', topKind: 'saree', legs: '#B8336A', drape: '#C94A7C', trim: LOOK.print, earrings: true, sleeve: 'short', build: 2 },
  1: { skin: SK[4], hair: HAIR[1], hairKind: 'short', top: '#5C7A3A', topKind: 'shirt', legs: LOOK.navy, build: 1 },
  2: { skin: SK[0], hair: HAIR[0], hairKind: 'braid', top: '#D9684E', topKind: 'kameez', legs: '#EDE2D0', drape: '#4FA9C9', trim: '#F2D38A', earrings: true, sleeve: 'three', build: -1 },
  3: { skin: SK[3], hair: HAIR[3], hairKind: 'short', top: '#EEE8DE', topKind: 'kurta', legs: '#EEE8DE', beard: true, jacket: '#4E5A6E', build: 1 },
  4: { skin: SK[5], hair: HAIR[0], hairKind: 'cap', hat: '#2F6F7A', top: '#D8C29A', topKind: 'shirt', legs: '#3E3550', bag: '#3E3550', build: 3 },
  5: { skin: SK[1], hair: HAIR[1], hairKind: 'bun', top: '#2F7F8A', topKind: 'saree', legs: '#2F7F8A', drape: '#E0794F', trim: '#F2D38A', earrings: true, sleeve: 'short' },
}

/** How tall each of the crowd stands (a scale on s), so a group is not six copies. */
export const CITIZEN_HEIGHT: Record<string, number> = { foodcourt: 1, auto: 1, road: 0.97, 0: 0.94, 1: 1.04, 2: 0.95, 3: 0.99, 4: 1.06, 5: 0.93 }

/** A citizen: one of the story's three (foodcourt, auto, road) or one of six for the crowd. */
export function Citizen({ who, s = 1, ...p }: PersonProps & { who: CitizenWho }) {
  return <Figure {...p} s={s * (CITIZEN_HEIGHT[String(who)] ?? 1)} dress={CITIZEN_DRESS[String(who)]} />
}

const A = C.agent
const crew = (vest: string, o: Partial<Dress> = {}): Dress => ({
  skin: SK[2], hair: HAIR[0], hairKind: 'cap', top: '#3E4152', topKind: 'vest', vest, legs: '#2E2A40', ...o,
})

/** Sanitation's crew: an amber vest and cap; a long broom. */
export function SanitationCrew({ broom = true, ...p }: PersonProps & { broom?: boolean }) {
  return (
    <Figure
      {...p}
      dress={crew(A.sanitation, { skin: SK[4], hat: mixC(A.sanitation, '#6A4A1A', 0.35), top: '#4B5040', build: 1 })}
      holding={p.holding ?? (broom ? <Broom /> : undefined)}
    />
  )
}

/** A long-handled broom, in the hand's frame: the handle along the forearm's line, the bristles down at its far end. */
export function Broom() {
  return (
    <g>
      <path d="M-40 0 L118 0" stroke="#8A6034" strokeWidth={5} strokeLinecap="round" />
      <path d="M112 -5 L156 -16 L160 16 L112 5 Z" fill="#D9B26A" />
      <path d="M120 -4 L156 -10 M120 4 L157 10 M120 0 L158 0" stroke="#A8823E" strokeWidth={1.4} />
      <path d="M108 -6 L114 -6 L114 6 L108 6 Z" fill="#6A4A2A" />
    </g>
  )
}

/** Traffic police: a white cap with a violet band, a violet vest over a white shirt, a baton. */
export function TrafficPolice(p: PersonProps) {
  return (
    <Figure
      {...p}
      dress={crew(A.traffic, { skin: SK[3], hat: LOOK.white, band: mixC(A.traffic, '#3A2A6A', 0.3), top: LOOK.white, legs: LOOK.khaki, build: 2, beard: false })}
      holding={p.holding ?? <path d="M-4 0 L44 0" stroke="#E8E2F4" strokeWidth={6} strokeLinecap="round" />}
    />
  )
}

/** Streetlights' electrician: a yellow hard hat and vest; the ladder behind (ladder 0 hides it). */
export function Electrician({ ladder = 1, ...p }: PersonProps & { ladder?: number }) {
  return (
    <Figure
      {...p}
      dress={crew(A.streetlights, { skin: SK[2], hairKind: 'helmet', hat: A.streetlights, top: LOOK.navy, beard: true })}
      behind={ladder > 0 ? <Ladder o={ladder} /> : undefined}
    />
  )
}

/** A ladder leaning back from the electrician's side: 330 tall, feet at the origin. */
export function Ladder({ o = 1, x = -46 }: { o?: number; x?: number }) {
  const rungs = Array.from({ length: 9 }, (_, i) => -20 - i * 36)
  return (
    <g opacity={o} transform={`translate(${x} 0) rotate(-8)`}>
      <path d="M-18 0 L-14 -330 M18 0 L14 -330" stroke="#8C8CA0" strokeWidth={7} strokeLinecap="round" />
      <path d="M-16 0 L-12.5 -330" stroke="#C9C6D6" strokeWidth={2} strokeLinecap="round" />
      {rungs.map((ry) => <path key={ry} d={`M-17 ${ry} L17 ${ry}`} stroke="#7A7A90" strokeWidth={5} strokeLinecap="round" />)}
    </g>
  )
}

/** Women's safety patrol: an officer in a rose vest and cap, a torch. torch 0..1 lights it. */
export function Patrol({ torch = 0, ...p }: PersonProps & { torch?: number }) {
  return (
    <Figure
      {...p}
      dress={crew(A.women_safety, { skin: SK[3], hairKind: 'cap', hat: '#2A2C46', band: A.women_safety, top: LOOK.navy, legs: '#232338', earrings: true })}
      holding={p.holding ?? (
        <g>
          {torch > 0 && <path d="M30 -2 L190 -44 L190 40 L30 2 Z" fill="#FFF1D0" opacity={0.18 * torch} />}
          <rect x={0} y={-5.5} width={32} height={11} rx={4} fill="#3E3550" />
          <rect x={29} y={-7} width={6} height={14} rx={2} fill={torch > 0 ? '#FFF1D0' : '#6E6480'} />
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
      dress={crew(A.event_ops, { skin: SK[0], hairKind: 'bun', top: LOOK.white, legs: LOOK.navy, earrings: true, build: -1 })}
      holding={p.holding}
    />
  )
}

/** A food-court vendor: an apron over a kurta, a moustache; he stands behind a Stall's counter. */
export function Vendor(p: PersonProps) {
  return <Figure {...p} dress={{ skin: SK[4], hair: HAIR[0], hairKind: 'short', top: '#F0EADF', topKind: 'kurta', jacket: '#9A6A44', legs: '#5C7A3A', beard: true, build: 3 }} />
}

export { POSE, walk } from './poses'
export { autoPassenger, beckon, blinkAt, climb, foodcourtMan, idle, roadWoman, roadWomanAtEase, tipBin } from './acts'
