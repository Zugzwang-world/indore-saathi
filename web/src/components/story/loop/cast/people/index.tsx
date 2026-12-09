// The people (B14 contract; CAST-P). Each stands with its feet at the origin, faces right (flip: left), is PERSON_H (220)
// units tall at s 1 (SHOT gives the three shot sizes), takes a Pose (joint names: docs/loop2/lanes/CAST-P.md) and the
// Light it stands in. Caricatures, never a real person; no flag, no religious symbol, no logo. No clock.
import { useId, type ReactNode } from 'react'
import { type At, type Pose } from '../things/base'
import { LAMP, uniform, type AgentId } from '../../art'
import { Stall } from '../things'
import { vendorWork } from './acts'
import { LOOK } from './look'
import { FIGURE_K, Figure, PhoneInHand, handAt, inPool, phoneSpot, type Dress, type Light } from './rig'

export { FIGURE_K, Figure, PhoneInHand, handAt, inPool, phoneSpot, type Dress, type Light }
export { keyAngle } from './rig'
export { LOOK, mixC, toneOf } from './look'

export interface PersonProps extends At {
  pose?: Pose
  flip?: boolean
  /** Drawn in the front hand, in the hand's frame (x along the forearm). */
  holding?: ReactNode
  /** The light the person stands in: where the rim comes from, how dark it is. */
  light?: Light
  /** How high the feet are above the ground (on a ladder): the shadow stays on the ground. */
  lift?: number
  /** The clock for a held figure's small life (alive); `seed` keeps neighbours out of step. */
  life?: number
  seed?: number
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

/** Sanitation's crew: an amber vest and cap; a long broom, or (bag 1) a bin bag hanging from the hand (emptyBin). */
export function SanitationCrew({ broom = true, bag = 0, ...p }: PersonProps & { broom?: boolean; bag?: number }) {
  return (
    <Figure
      {...p}
      dress={crew('sanitation', { skin: SK[4], build: 1 })}
      holding={p.holding ?? (broom && !bag ? <Broom /> : undefined)}
      atHand={bag > 0 ? <BinBag x={0} y={22} o={Math.min(1, bag)} /> : undefined}
    />
  )
}

/** A full bin bag, its knot at (x, y - 20), about its centre; r turns it (in flight). From emptyBin's `bag`. */
export function BinBag({ x, y, s = 1, r = 0, o = 1 }: { x: number; y: number; s?: number; r?: number; o?: number }) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${s})`} opacity={o}>
      <path d="M-4 -22 L4 -22 L6 -14 L-6 -14 Z" fill={LOOK.iron.shade} />
      <path d="M-6 -15 C-24 -12 -24 20 -12 22 C-4 24 6 24 13 21 C24 16 22 -12 6 -15 Z" fill={LOOK.iron.base} />
      <path d="M8 -10 C16 -4 16 8 11 14" fill="none" stroke={LOOK.iron.lit} strokeWidth={2.4} strokeLinecap="round" opacity={0.8} />
    </g>
  )
}

/** A traffic cone held by its tip (the tip at the hand), the same size as CAST-T's Cone so the two swap cleanly. */
export function HeldCone() {
  return (
    <g transform="translate(0 86)">
      <path d={'M-30 -8 H30 V0 H-30 Z'} fill={LOOK.clay.shade} />
      <path d="M-22 -8 L-6 -92 H6 L22 -8 Z" fill={LOOK.clay.base} />
      <path d="M-22 -8 L-6 -92 H0 L0 -8 Z" fill={LOOK.clay.lit} opacity={0.55} />
      <path d="M-15 -42 L-11 -60 H11 L15 -42 Z" fill={LOOK.steel.lit} />
    </g>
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

/** Traffic police: a violet vest and cap over the crews' workwear, a white baton; cone: a cone held by its tip (setCone). */
export function TrafficPolice({ cone = false, ...p }: PersonProps & { cone?: boolean }) {
  return (
    <Figure
      {...p}
      dress={crew('traffic', { skin: SK[3], build: 2 })}
      holding={p.holding ?? (cone ? undefined : <path d="M-4 0 L44 0" stroke={LOOK.reflect} strokeWidth={6} strokeLinecap="round" />)}
      atHand={cone ? <HeldCone /> : undefined}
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

/**
 * A ladder, feet at (x, y), scaled by s like a person: h tall (default 330), leaning `lean` degrees (default -8, back from the electrician's side;
 * relight's RELIGHT.ladder leans it towards the lamp). A rung every 36 units, so a climber's feet land on them.
 */
/**
 * A ladder carried at the hip (carryLadder): level, `h` long (default 300), held at the front hand. Pass the same x, y,
 * s, pose and flip as the carrier; draw it after the carrier.
 */
export function CarriedLadder({ x, y, s = 1, pose, flip, h = 300, o }: { x: number; y: number; s?: number; pose?: Pose; flip?: boolean; h?: number; o?: number }) {
  const hand = handAt({ x, y, s, pose, flip })
  const fx = flip ? -1 : 1
  return <Ladder o={o} x={hand.x - fx * 0.42 * h * s} y={hand.y - 6 * s} s={s} h={h} lean={90 * fx} />
}

export function Ladder({ o = 1, x = -46, y = 0, s = 1, h = 330, lean = -8 }: { o?: number; x?: number; y?: number; s?: number; h?: number; lean?: number }) {
  const rungs = Array.from({ length: Math.floor((h - 10) / 36) }, (_, i) => -36 - i * 36)
  return (
    <g opacity={o} transform={`translate(${x} ${y}) rotate(${lean}) scale(${s})`}>
      <path d={`M-18 0 L-14 ${-h} M18 0 L14 ${-h}`} stroke={LOOK.steel.base} strokeWidth={7} strokeLinecap="round" />
      <path d={`M-16 0 L-12.5 ${-h}`} stroke={LOOK.steel.lit} strokeWidth={2} strokeLinecap="round" />
      {rungs.map((ry) => <path key={ry} d={`M-17 ${ry} L17 ${ry}`} stroke={LOOK.steel.shade} strokeWidth={5} strokeLinecap="round" />)}
    </g>
  )
}

/** Women's safety patrol: an officer in a rose vest and cap, a torch. torch 0..1 lights it. */
export function Patrol({ torch = 0, ...p }: PersonProps & { torch?: number }) {
  const id = 'pt' + useId().replace(/:/g, '')
  return (
    <Figure
      {...p}
      dress={crew('women_safety', { skin: SK[3], earrings: true })}
      holding={p.holding ?? (
        <g>
          {torch > 0 && (
            <>
              {/* a torch is warm lamp light (ART's LAMP), brightest at the glass and gone by the beam's end */}
              <defs>
                <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={32} y1={0} x2={190} y2={0}>
                  <stop offset={0} stopColor={LAMP.glass} stopOpacity={0.55 * torch} />
                  <stop offset={0.45} stopColor={LAMP.warm} stopOpacity={0.22 * torch} />
                  <stop offset={1} stopColor={LAMP.amber} stopOpacity={0} />
                </linearGradient>
              </defs>
              <path d="M32 -3 L190 -40 L190 36 L32 3 Z" fill={`url(#${id})`} />
            </>
          )}
          <rect x={0} y={-5.5} width={32} height={11} rx={4} fill={LOOK.iron.base} />
          <rect x={29} y={-7} width={6} height={14} rx={2} fill={torch > 0 ? LAMP.glass : LOOK.iron.lit} />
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

/** A ladle hanging from the hand into a pot (atHand): a handle down, the cup at its foot. */
export function Ladle() {
  return (
    <g>
      <path d="M0 0 L-3 30" stroke={LOOK.steel.base} strokeWidth={3} strokeLinecap="round" />
      <ellipse cx={-3.5} cy={32} rx={6} ry={3.6} fill={LOOK.steel.lit} />
    </g>
  )
}

/**
 * The vendor behind his stall at the food court (CAST-T's Stall, its bulb lighting him): he stirs the pot on the
 * counter and looks up at the people now and then (vendorWork on life). x, y, s are the stall's.
 */
export function VendorAtStall({ x, y, s = 1, o, life = 0, bulb = 1, seed = 1, light }: { x: number; y: number; s?: number; o?: number; life?: number; bulb?: number; seed?: number; light: Light }) {
  return (
    <Stall x={x} y={y} s={s} o={o} bulb={bulb}>
      <Vendor x={10} y={-20} s={0.9} flip pose={vendorWork(life, seed)} light={bulb > 0.3 ? inPool({ ...light, side: -1, angle: undefined, keyX: undefined }, 0.5 + 0.3 * bulb) : light} />
    </Stall>
  )
}

/** A food-court vendor: an apron over a kurta, a moustache; he stands behind a Stall's counter (VendorAtStall), a ladle in hand. */
export function Vendor(p: PersonProps) {
  return <Figure atHand={<Ladle />} {...p} dress={{ skin: SK[4], hair: HAIR[0], hairKind: 'short', top: CL.cotton.lit, topKind: 'kurta', jacket: CL.khaki.base, legs: CL.leaf.shade, beard: true, build: 3 }} />
}

export { POSE, walk } from './poses'
export { autoPassenger, beckon, blinkAt, climb, foodcourtMan, idle, roadWoman, roadWomanAtEase, tipBin, vendorWork } from './acts'
export { Crowd, WalkingCrowd, crowdDress, crowdPhones, walkersAt, type CrowdProps, type WalkerAt, type WalkingCrowdProps } from './crowd'
export { alive, carryLadder, glanceBack, nodAndPoint, pointAt, recoilFromBin, shrugAt, turnLag, turnToLight } from './acting'
export { EMPTY_BIN, RELIGHT, emptyBin, guideAtGate, openGate, relight, relightPlan, setCone, standReady, walkBeside, type BagState, type ConeState, type RelightPlan } from './crews'
