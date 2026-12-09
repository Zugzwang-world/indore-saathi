// A crowd (B14 CAST-P, the lead's list 2): any number of people from a count and a seed, in ART's mix of skins and
// cloth (kurta, saree, kameez with a dupatta, shirts; caps, braids, buns, beards; height and build varied). Each
// breathes, shifts its weight, blinks and glances on `life`, never in step. `lit` of them hold a lit phone up (S4's
// Day 90: nineteen); the rest keep their phones in their pockets. Rows go back in depth: smaller, higher and a little
// dimmer. One RimFilter for the whole crowd. Pure: a picture of life. Feet of the front row at y; x is the middle.
import { useId, type ReactElement } from 'react'
import { RimFilter } from '../../art'
import { hash, sway } from '../../kit'
import type { Pose } from '../things/base'
import { blinkAt } from './acts'
import { LOOK, rimAt } from './look'
import { POSE } from './poses'
import { FIGURE_K, Figure, keyAngle, phoneSpot, type Dress, type Light } from './rig'

const CL = LOOK.cloth
const WEAR = [CL.marigold, CL.rose, CL.sky, CL.slate, CL.rani, CL.leaf, CL.red, CL.cotton, CL.indigo, CL.khaki, CL.maroon]
const pick = <T,>(a: readonly T[], u: number): T => a[Math.min(a.length - 1, Math.floor(u * a.length))]

/** Person i of a crowd of this seed: how they are dressed. Same seed, same crowd. */
export function crowdDress(i: number, seed = 1): Dress {
  const h = (k: number) => hash(seed * 7919 + i, k)
  const skin = LOOK.skin[Math.floor(h(1) * LOOK.skin.length)]
  const woman = h(2) < 0.5
  const top = pick(WEAR, h(3)).base
  const other = pick(WEAR, (h(4) + 0.37) % 1).base
  const build = Math.round(h(5) * 5 - 2)
  if (woman) {
    const saree = h(6) < 0.4
    return saree
      ? { skin, hair: LOOK.hair[h(7) < 0.85 ? 0 : 1], hairKind: 'bun', top, topKind: 'saree', legs: top, drape: top, trim: LOOK.print.motif, earrings: true, sleeve: 'short', build }
      : { skin, hair: LOOK.hair[0], hairKind: h(7) < 0.6 ? 'braid' : 'bun', top, topKind: 'kameez', legs: h(8) < 0.6 ? CL.cotton.base : other, drape: other, trim: h(9) < 0.5 ? LOOK.print.motif : undefined, earrings: true, sleeve: h(9) < 0.5 ? 'three' : 'long', build: build - 1, bag: h(10) < 0.3 ? LOOK.wood.base : undefined }
  }
  const kurta = h(6) < 0.45
  const grey = h(11) < 0.15
  return {
    skin, hair: grey ? LOOK.hair[3] : LOOK.hair[h(7) < 0.5 ? 0 : 1], hairKind: h(12) < 0.2 ? 'cap' : 'short', hat: pick(WEAR, h(13)).shade,
    top: kurta ? (h(8) < 0.6 ? CL.cotton.lit : top) : top, topKind: kurta ? 'kurta' : 'shirt',
    legs: kurta ? CL.cotton.base : pick([CL.indigo, CL.slate, CL.khaki], h(9)).base,
    jacket: kurta && h(10) < 0.3 ? other : undefined, beard: h(14) < 0.35 || grey, build: build + 1, bag: h(15) < 0.2 ? LOOK.wood.base : undefined,
  }
}

export interface CrowdProps {
  x: number
  y: number
  s?: number
  /** How many people. */
  count: number
  seed?: number
  /** The clock for breathing, glances and blinks (ms). */
  life?: number
  /** How many hold a lit phone up (the first `lit` in a seeded order); glow 0..1 for their screens. */
  lit?: number
  glow?: number
  /** Width the crowd spreads over (units at s 1), and how many rows deep. */
  w?: number
  rows?: number
  /** 1 all face right, -1 all left, 0 mixed (most towards `facing`'s default, the right). */
  facing?: number
  /** The crowd's light; its key's side is required (one rim for the crowd, from the key's side of its middle). */
  light: Light
  o?: number
}

interface Member { i: number; x: number; y: number; s: number; row: number; flip: boolean; litAt: number; h: number }

/** Where each member stands (relative to the crowd's x, y), back rows first. */
function members({ count, seed = 1, w = 600, rows = 2, facing = 0, lit = 0 }: CrowdProps): Member[] {
  const per = Math.ceil(count / rows)
  const order = Array.from({ length: count }, (_, i) => i).sort((a, b) => hash(seed, a + 500) - hash(seed, b + 500))
  const litRank = new Map(order.map((m, k) => [m, k]))
  const out: Member[] = []
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / per)
    const k = i - row * per
    const n = Math.min(per, count - row * per)
    const depth = 1 - row * 0.12
    const jitter = (hash(seed, i * 3 + 1) - 0.5) * (w / Math.max(1, n)) * 0.6
    const x = ((k + 0.5) / n - 0.5) * w * depth + jitter + (row % 2) * (w / Math.max(1, n)) * 0.5
    const flip = facing > 0 ? false : facing < 0 ? true : hash(seed, i * 3 + 2) < 0.3
    const hgt = 0.93 + hash(seed, i * 3 + 3) * 0.13
    out.push({ i, x, y: -row * 26, s: depth * hgt, row, flip, litAt: (litRank.get(i) ?? 0) < lit ? 1 : 0, h: hash(seed, i * 7 + 9) })
  }
  return out.sort((a, b) => b.row - a.row || a.x - b.x)
}

/** A member's pose at life: breathing, weight, glances, blinks; a lit phone held up if they have one. */
function memberPose(m: Member, seed: number, life: number, glow: number): Pose {
  const sd = seed * 31 + m.i * 7
  const breath = 0.5 + 0.5 * Math.sin((life / (3300 + m.h * 900)) * Math.PI * 2 + m.h * 6.28)
  const hip = 0.6 * sway(sd + 1, life, 0.1)
  const glance = sway(sd + 2, life, 0.06)
  const base: Pose = {
    breath, hip, blink: blinkAt(life, sd % 97), turn: 0.5 * glance, eyes: 0.8 * glance, tilt: 3 * sway(sd + 3, life, 0.05),
    mouth: 0.25 + 0.3 * sway(sd + 4, life, 0.04), brow: -0.15, legF: 4 + 3 * hip, legB: -3 + 2 * hip,
    armF: 6 + 3 * sway(sd + 5, life, 0.08), armB: -6, elbowF: 10, elbowB: 8,
  }
  if (!m.litAt) return base
  return { ...base, ...POSE.phoneUp, glow, turn: 0.1 * glance, eyes: 0.8, tilt: 7, mouth: 0.3, brow: 0 }
}

/** A crowd from a count and a seed, idling on life. */
export function Crowd(props: CrowdProps): ReactElement {
  const { x, y, s = 1, seed = 1, life = 0, glow = 1, light, o } = props
  const id = 'pc' + useId().replace(/:/g, '')
  const time = light.time ?? 'night'
  const ms = members(props)
  return (
    <g opacity={o}>
      <defs>
        <RimFilter id={id} rim={light.color ?? rimAt(time)} w={s < 0.6 ? LOOK.rim.wide : s < 1.45 ? LOOK.rim.middle : LOOK.rim.close} light={keyAngle(light, x)} o={LOOK.rim.o * (light.rim ?? 0.8)} />
      </defs>
      {ms.map((m) => (
        <Figure
          key={m.i}
          x={x + m.x * s}
          y={y + m.y * s}
          s={s * m.s}
          flip={m.flip}
          dress={crowdDress(m.i, seed)}
          pose={memberPose(m, seed, life, glow)}
          light={{ ...light, filter: id, k: (light.k ?? FIGURE_K) - m.row * 0.08 }}
        />
      ))}
    </g>
  )
}

/** Where the crowd's lit phones are in the scene (for the scene's Lights layer). */
export function crowdPhones(props: CrowdProps): { x: number; y: number }[] {
  const { x, y, s = 1, seed = 1, life = 0, glow = 1 } = props
  return members(props).filter((m) => m.litAt).map((m) => phoneSpot({ x: x + m.x * s, y: y + m.y * s, s: s * m.s, pose: memberPose(m, seed, life, glow), flip: m.flip }))
}
