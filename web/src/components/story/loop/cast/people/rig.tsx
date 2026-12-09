// The people's rig (B14 CAST-P, from CAST-T's stub; joint names unchanged). One body, dressed: feet at the origin, facing
// right (flip: left), PERSON_H (220) units tall at s 1. Direction 1's rendering: no ink outlines; cut shapes, each in its
// own colour, with a shade band on the side away from the light and a rim of light on the lit side (ART's RimFilter, one
// a figure, on the whole person); KIT's contact shadow; colours in ART's light (inLight); the phone's warm screen lights
// the lower face and the hand that holds it. Every colour comes from loop/art through ./look. Direction 3's face (face.tsx). Every joint
// is a number in a Pose (docs/loop2/lanes/CAST-P.md); a scene gives the pose, the figure never reads the clock.
import { useId, type ReactNode } from 'react'
import { RimFilter } from '../../art'
import { Shadow } from '../../kit/Lights'
import { bone, clamp01, j, mix, reach, smooth01, tf, type At, type Pose } from '../things/base'
import { alive } from './acting'
import { Head, type HairKind } from './face'
import { LOOK, inLight, mixC, rimAt, toneOf, type TimeOfDay } from './look'

/** How a body is dressed. Colours by role; shapes by kind. */
export interface Dress {
  skin: string
  hair: string
  /** short, braid (a braid down the back), bun, cap (a cap over short hair), helmet (a hard hat). */
  hairKind: HairKind
  hat?: string
  /** A band round the cap. */
  band?: string
  top: string
  /** kurta (to the knee), shirt, saree, kameez (with a dupatta), vest (a uniform vest over the shirt). */
  topKind: 'kurta' | 'shirt' | 'saree' | 'kameez' | 'vest'
  vest?: string
  legs: string
  /** A dupatta, or a saree's pallu, in this colour. */
  drape?: string
  /** The printed border of a dupatta, a pallu, a kurta's hem. */
  trim?: string
  /** A bag on the back hip, its strap across the chest. */
  bag?: string
  beard?: boolean
  earrings?: boolean
  /** Sleeves: long (to the wrist), three (three-quarter), short. Default long. */
  sleeve?: 'long' | 'three' | 'short'
  shoes?: string
  /** A sleeveless jacket (or an apron) over the top, no stripes. */
  jacket?: string
  /** Build: units added to each side of the body (-3 slight to +5 broad). */
  build?: number
}

/**
 * The light a figure stands in (ART.md, "Light"). The key's side has no default: every Light names it, by `side`
 * (-1 left, 1 right of the screen), `keyX` (the key's x in the scene: the side is worked out per figure) or `angle`.
 */
export type Light = LightBase & ({ side: number } | { keyX: number } | { angle: number })

interface LightBase {
  /** The time of day (ART's TIME): its shadow tint and its rim's colour. Default 'night'. */
  time?: TimeOfDay
  /** Where the key light is on screen: -1 left, 1 right (the screen's sides, whatever the figure faces). */
  side?: number
  /** Or the key's x in the scene (a lamp, the sun's foot): the side then comes from where each figure stands. */
  keyX?: number
  /** Or the direction the key comes from, in degrees as ART's RimFilter has it (0 from the right, 180 the left, 270 above). */
  angle?: number
  /** ART's inLight k for the figure's colours, if a scene wants it exactly (default 0.35, lower as `night` rises). */
  k?: number
  /** A RimFilter the scene already drew in its defs (one for many figures in the same light); else the figure draws its own. */
  filter?: string
  /** The rim's strength, 0..1. Default 0.8. */
  rim?: number
  /** The rim's colour. Default the time's rim (TIME[time].rim). */
  color?: string
  /** How dark it is round the figure: 0 lit, 1 deep night (every colour sinks). Default 0. */
  night?: number
}

const HEAD = { x: 4, y: -184 }
const SH = { f: [12, -145] as const, b: [-7, -147] as const }
const HIP = { f: [7, -90] as const, b: [-7, -90] as const }
const ARM = [37, 33]
const LEG = [46, 44]
/** Where the hand holds the phone up, in front of the face (body units). */
const PHONE_AT: [number, number] = [50, -132]

export interface FigureProps extends At {
  pose?: Pose
  dress: Dress
  flip?: boolean
  /** Drawn in the front hand (after the phone, if any), in the hand's frame: x along the forearm, y across. */
  holding?: ReactNode
  /** Drawn behind everything, in the body's frame, not leaning with it (a ladder, a cart's handle). */
  behind?: ReactNode
  /** Drawn at the front hand, upright (not turning with the hand or the lean): a thing that hangs from it (a bag, a cone). */
  atHand?: ReactNode
  /** How high the feet are above the ground (units at s 1; on a ladder): the contact shadow stays on the ground and fades. */
  lift?: number
  /** The light it stands in. A Light always names its key's side (see Light); with no light at all the figure has no rim. */
  light?: Light
  /** The clock for its small life (alive: a breath, a blink, a weight shift, a glance); omit it and the pose is exactly as given. */
  life?: number
  /** Keeps its life out of step with its neighbours (default from its x and y). */
  seed?: number
}

const f1 = (n: number) => n.toFixed(1)
type Pt = [number, number]

/** A smooth closed outline through points (each corner rounded by quadratic midpoints). */
function closed(pts: Pt[]): string {
  const n = pts.length
  const m = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const s = m(pts[n - 1], pts[0])
  let d = `M${f1(s[0])} ${f1(s[1])}`
  for (let i = 0; i < n; i++) {
    const p = pts[i]
    const q = m(p, pts[(i + 1) % n])
    d += `Q${f1(p[0])} ${f1(p[1])} ${f1(q[0])} ${f1(q[1])}`
  }
  return d + 'Z'
}

/** Levels [y, left, right] down a garment: the whole shape, or the band between two fractions of its width. */
type Lv = [number, number, number]
function band(lv: Lv[], a = 0, b = 1): string {
  const L: Pt[] = lv.map(([y, l, r]): Pt => [l + (r - l) * a, y])
  const R: Pt[] = lv.map(([y, l, r]): Pt => [l + (r - l) * b, y]).reverse()
  // repeat the hem's corners so they stay crisp
  return closed([L[0], ...L, L[L.length - 1], R[0], ...R, R[R.length - 1]])
}

/** A ribbon (a dupatta's end, a pallu) along a centre line, `w(u)` wide. */
function ribbon(c: Pt[], w: (u: number) => number): string {
  const n = c.length
  const left: Pt[] = []
  const right: Pt[] = []
  for (let i = 0; i < n; i++) {
    const a = c[Math.max(0, i - 1)]
    const b = c[Math.min(n - 1, i + 1)]
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const L = Math.hypot(dx, dy) || 1
    const h = w(i / (n - 1)) / 2
    left.push([c[i][0] - (dy / L) * h, c[i][1] + (dx / L) * h])
    right.push([c[i][0] + (dy / L) * h, c[i][1] - (dx / L) * h])
  }
  return closed([left[0], ...left, ...right.reverse(), right[right.length - 1]])
}

/** A soft thing hanging from (x, y): `len` long, its angle (bone convention, degrees) bending by `bend` along it. */
function hang(x: number, y: number, a0: number, bend: number, len: number, k = 8): Pt[] {
  const out: Pt[] = [[x, y]]
  let px = x
  let py = y
  for (let i = 1; i <= k; i++) {
    const u = i / k
    const a = ((a0 + bend * u) * Math.PI) / 180
    px += (Math.sin(a) * len) / k
    py += (Math.cos(a) * len) / k
    out.push([px, py])
  }
  return out
}

/** A hand at the wrist (x, y), its forearm at angle a (bone convention): a palm and a thumb. */
function Hand({ x, y, a, color }: { x: number; y: number; a: number; color: string }) {
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(90 - a)})`}>
      <ellipse cx={4.5} cy={0} rx={7.2} ry={5.8} fill={color} />
      <ellipse cx={3} cy={-5} rx={4.2} ry={2.4} fill={color} transform="rotate(-24 3 -5)" />
    </g>
  )
}

/** The phone held up, upright in the hand: a dark slab, its screen towards the face lit by `glow`. Drawn at the hand. */
export function PhoneInHand({ glow = 0, hand }: { glow?: number; hand?: string }) {
  return (
    <g>
      <rect x={-6} y={-30} width={13} height={27} rx={3} fill={LOOK.phoneBody} />
      <rect x={-6} y={-29} width={4.2} height={25} rx={1.6} fill={glow > 0 ? mixC(LOOK.phoneEdge, LOOK.screen, glow) : LOOK.phoneEdge} />
      {hand && <ellipse cx={1.5} cy={-6} rx={7.6} ry={7} fill={hand} />}
      {hand && <ellipse cx={5} cy={-14} rx={2.6} ry={4.4} fill={hand} />}
    </g>
  )
}

/**
 * The figure's default light (ART's inLight k): 0.58, so a person in TIME.night still reads by its rim and face at
 * 48 px. ART's 0.35 is for things; a scene lowers it with `night` (a dark road) or raises it with inPool (a lamp's pool).
 */
export const FIGURE_K = 0.58
/** A figure standing in a lamp's pool (or the hall's light): its colours at k (default 0.75) and a fuller rim. */
/** The key's direction (degrees, RimFilter's: 0 from the right, 270 above) for a figure at scene x: from the light's
 * angle, else its side, else where its keyX is. A key from the side sits a little above (320 or 220). */
export function keyAngle(light: Light, x = 0): number {
  if (light.angle != null) return light.angle
  const side = light.side ?? ((light.keyX ?? x) >= x ? 1 : -1)
  return side >= 0 ? 320 : 220
}

export function inPool(light: Light, k = 0.75): Light {
  return { ...light, k, night: 0, rim: Math.max(light.rim ?? 0.8, 0.9) }
}

/** The arms in the upper body's frame (before the lean): shoulders, elbows, wrists; `phone` reaches the front hand to
 * the phone-up place in front of the face (two-bone reach). One function for the figure and for handAt. */
function arms(p: Pose | undefined) {
  const shrug = clamp01(j(p, 'shrug'))
  const phone = clamp01(j(p, 'phone'))
  const shY = shrug * 6
  const shF: Pt = [SH.f[0] - 2 * shrug, SH.f[1] + shY]
  const shB: Pt = [SH.b[0] + 2 * shrug, SH.b[1] + shY]
  let aF = j(p, 'armF', 6) - shrug * 4
  let eF = j(p, 'elbowF', 8)
  if (phone > 0) {
    const restMid = bone(shF[0], shF[1], aF, ARM[0])
    const rest = bone(restMid[0], restMid[1], aF + eF, ARM[1])
    const k = smooth01(phone)
    ;[aF, eF] = reach(shF[0], shF[1], mix(rest[0], PHONE_AT[0], k), mix(rest[1], PHONE_AT[1], k), ARM[0], ARM[1])
  }
  const aB = j(p, 'armB', -6) - shrug * 6
  const eB = j(p, 'elbowB', 6)
  const elF = bone(shF[0], shF[1], aF, ARM[0])
  const hdF = bone(elF[0], elF[1], aF + eF, ARM[1])
  const elB = bone(shB[0], shB[1], aB, ARM[0])
  const hdB = bone(elB[0], elB[1], aB + eB, ARM[1])
  return { shF, shB, elF, hdF, elB, hdB, handA: aF + eF, handB: aB + eB }
}

/** A point in the upper body's frame, through the lean and the figure's place, into the scene. */
function toScene(pt: Pt, p: Pose | undefined, x: number, y: number, s: number, flip?: boolean): { x: number; y: number } {
  const bx = j(p, 'x') + j(p, 'hip') * 5
  const by = j(p, 'y') - j(p, 'breath') * 1.5
  const a = (j(p, 'lean') * Math.PI) / 180
  const rx = pt[0] * Math.cos(a) - (pt[1] + 90) * Math.sin(a) + bx
  const ry = pt[0] * Math.sin(a) + (pt[1] + 90) * Math.cos(a) - 90 + by
  return { x: x + (flip ? -rx : rx) * s, y: y + ry * s }
}

/** Where a figure's hand is in the scene (the wrist; 'back' for the other hand), for a thing a scene hands over or takes. */
export function handAt({ x, y, s = 1, pose, flip }: { x: number; y: number; s?: number; pose?: Pose; flip?: boolean }, which: 'front' | 'back' = 'front'): { x: number; y: number } {
  const a = arms(pose)
  return toScene(which === 'front' ? a.hdF : a.hdB, pose, x, y, s, flip)
}

/** Where a figure's phone screen is in the scene (for a Lights layer, or a spark that leaves it): exact, from the rig. */
export function phoneSpot({ x, y, s = 1, pose, flip }: { x: number; y: number; s?: number; pose?: Pose; flip?: boolean }): { x: number; y: number } {
  const a = arms(pose)
  const r = (16 * clamp01(j(pose, 'phone')) * Math.PI) / 180
  // the screen's centre in the phone's frame (PhoneInHand: the strip at x -6..-1.8, y -29..-4)
  const cx = -3.9, cy = -16.5
  return toScene([a.hdF[0] + cx * Math.cos(r) - cy * Math.sin(r), a.hdF[1] + cx * Math.sin(r) + cy * Math.cos(r)], pose, x, y, s, flip)
}

export function Figure({ x, y, s = 1, o, pose, dress, flip, holding, behind, atHand, lift = 0, light, life, seed }: FigureProps) {
  // a held figure's small life (breath, blink, weight, a glance), out of step with its neighbours (seed, else its x)
  const p = life != null ? alive(pose ?? {}, life, seed ?? Math.round(x * 0.37 + y * 0.11)) : pose
  const time: TimeOfDay = light?.time ?? 'night'
  const night = clamp01(light?.night ?? 0)
  const rim = light ? clamp01(light.rim ?? 0.8) : 0 // no light named, no key: no rim (never a rim on a guessed side)
  const rimC = light?.color ?? rimAt(time)
  const kIn = light?.k ?? FIGURE_K * (1 - 0.8 * night)
  const kFace = Math.min(1, kIn + 0.12) // a face reads a little above its clothes
  const ang = ((light ? keyAngle(light, x) : 270) * Math.PI) / 180
  const fx = flip ? -1 : 1
  const side = Math.cos(ang) * fx >= 0 ? 1 : -1 // the lit side, in the body's frame
  // the rim's width by shot, in the scene's units (ART: wide 1.5, middle 2.5, close 4)
  const rimW = s < 0.6 ? LOOK.rim.wide : s < 1.45 ? LOOK.rim.middle : LOOK.rim.close
  const uid = 'pr' + useId().replace(/:/g, '')
  // the far side's shade under the front arm, in body units (away from the light)
  const occX = -Math.cos(ang) * fx * 2.2
  const occY = -Math.sin(ang) * 1.2
  const hipShift = j(p, 'hip') * 5
  const bx = j(p, 'x') + hipShift
  const by = j(p, 'y') - j(p, 'breath') * 1.5
  const lean = j(p, 'lean')
  const shrug = clamp01(j(p, 'shrug'))
  const phone = clamp01(j(p, 'phone'))
  const glow = clamp01(j(p, 'glow'))
  const cloth = j(p, 'cloth')
  const faceLight = glow * smooth01(phone)
  const shY = shrug * 6

  const { shF, shB, elF, hdF, elB, hdB, handA, handB } = arms(p)
  // the legs
  const kL = (hx: number, a: number, kn: number) => {
    const m = bone(hx, -90, a, LEG[0])
    return { m, e: bone(m[0], m[1], a + kn, LEG[1]) }
  }
  const legF = kL(HIP.f[0], j(p, 'legF') - hipShift, j(p, 'kneeF'))
  const legB = kL(HIP.b[0], j(p, 'legB') - hipShift, j(p, 'kneeB'))
  // the hem answers the legs and the soft swing
  const hemDx = (legF.m[0] - HIP.f[0] + legB.m[0] - HIP.b[0]) * 0.32 - cloth * 0.16
  const kind = dress.topKind
  const sleeve = dress.sleeve ?? (kind === 'saree' ? 'short' : 'long')
  const legW = kind === 'kameez' ? 11 : kind === 'kurta' ? 13 : 15

  // garments as levels down the body
  const top = -151 - shrug * 5
  const sw = (u: number, dy: number) => hemDx * Math.pow(Math.max(0, (dy - -110) / 70), 1.6) * u
  const torsoLv: Lv[] = (() => {
    const lv: Lv[] =
      kind === 'kameez' ? [[top, -9, 11], [top + 5, -18, 20], [-124, -15.5, 17.5], [-106, -15.5, 17.5], [-84, -21, 23], [-62, -26, 28], [-52, -28, 30]]
      : kind === 'kurta' ? [[top, -10, 12], [top + 5, -21, 23], [-124, -20, 22], [-100, -19.5, 21.5], [-76, -21.5, 24], [-48, -23.5, 26]]
      : kind === 'saree' ? [[top, -9, 11], [top + 5, -18, 20], [-128, -16, 18], [-112, -16, 18]]
      : [[top, -10, 12], [top + 5, -21, 23], [-124, -20, 22], [-100, -19.5, 21.5], [-82, -20.5, 22.5]]
    const b = dress.build ?? 0
    return lv.map(([yy, l, r], i) => [yy, l + sw(1, yy) - (i ? b : b * 0.3), r + sw(1, yy) + (i ? b : b * 0.3)] as Lv)
  })()
  const skirtLv: Lv[] = [[-116, -16, 18], [-84, -20, 22], [-44, -23, 26], [-4, -25 + hemDx * 0.8, 29 + hemDx * 0.8]]
  const vestLv: Lv[] = [[top + 3, -15, 17], [top + 7, -18, 20], [-124, -18, 20], [-98, -18.5, 20.5], [-88, -19, 21]]

  // soft things: the dupatta's tail and front end, a pallu's tail, a braid, a bag
  const tail = hang(-15, top + 6, -14 - cloth * 0.9, -cloth * 0.8 - 8, kind === 'saree' ? 96 : 80)
  const frontEnd = hang(19, top + 6, 4 - cloth * 0.12, -cloth * 0.2 + 4, 58, 6)
  const braid = hang(-16, -170, -6 - cloth * 0.35, -cloth * 0.35, 62, 7)
  const bagA = -cloth * 0.5 + hemDx * 0.6

  const hemLv = torsoLv[torsoLv.length - 1]
  function body(base: boolean) {
    const fine = base && s >= 0.7 // the small things, only where they can be seen
    const P = (c: string) => (base ? inLight(c, time, kIn) : rimC)
    const F = (c: string) => (base ? inLight(c, time, kFace + Math.max(0, 0.72 - kFace) * faceLight) : rimC) // the warm pool itself is in face.tsx
    const shade = (c: string) => P(mixC(c, toneOf(c).shade, 0.5))
    const sleeveC = P(dress.top)
    const foreC = sleeve === 'long' ? sleeveC : P(dress.skin)
    const shoes = P(dress.shoes ?? LOOK.shoe)
    const legC = P(dress.legs)
    const garment = (lv: Lv[], c: string, trim?: string) => (
      <g>
        <path d={band(lv)} fill={P(c)} />
        {base && <path d={band(lv, side > 0 ? 0 : 0.72, side > 0 ? 0.28 : 1)} fill={shade(c)} />}
        {/* no lit band per part: the rim is the figure's, on its outer edge only (ART, list 3) */}
        {base && trim && <path d={band(lv.slice(-2).map(([yy, l, r], i) => [i ? yy : yy + (lv[lv.length - 1][0] - yy) * 0.62, l - 0.2, r + 0.2] as Lv))} fill={P(trim)} />}
      </g>
    )
    const leg = (L: { m: Pt; e: Pt }, hx: number) => (
      <g>
        {kind !== 'saree' && <path d={`M${hx} -96L${f1(L.m[0])} ${f1(L.m[1])}L${f1(L.e[0])} ${f1(L.e[1])}`} fill="none" stroke={legC} strokeWidth={legW} strokeLinecap="round" strokeLinejoin="round" />}
        {base && <ellipse cx={f1(L.e[0] + 5)} cy={f1(Math.min(-3.5, L.e[1] - 3))} rx={11} ry={5} fill={shoes} />}
      </g>
    )
    const arm = (sh: Pt, el: Pt, hd: Pt, a: number, front: boolean) => (
      <g>
        <path d={`M${f1(sh[0])} ${f1(sh[1])}L${f1(el[0])} ${f1(el[1])}`} stroke={front || !base ? sleeveC : shade(dress.top)} strokeWidth={13.5} strokeLinecap="round" />
        <path d={`M${f1(el[0])} ${f1(el[1])}L${f1(hd[0])} ${f1(hd[1])}`} stroke={front || !base || sleeve !== 'long' ? foreC : shade(dress.top)} strokeWidth={11} strokeLinecap="round" />
        {sleeve === 'three' && <path d={`M${f1(el[0])} ${f1(el[1])}L${f1(mix(el[0], hd[0], 0.42))} ${f1(mix(el[1], hd[1], 0.42))}`} stroke={sleeveC} strokeWidth={12.5} strokeLinecap="round" />}
        {base && !(front && phone > 0.02) && <Hand x={hd[0]} y={hd[1]} a={a} color={front ? F(dress.skin) : P(dress.skin)} />}
      </g>
    )
    return (
      <g>
        <g transform={`translate(${f1(-hipShift)} 0)`}>
          {leg(legB, HIP.b[0])}
        </g>
        <g transform={`translate(${f1(bx)} ${f1(by)}) rotate(${f1(lean)} 0 -90)`}>
          {/* behind the body: the pallu's or dupatta's tail, the braid, the bag, the back arm */}
          {(dress.drape && (kind === 'kameez' || kind === 'saree')) && <path d={ribbon(tail, (u) => 13 + u * 6)} fill={base ? shade(dress.drape) : rimC} />}
          {base && dress.drape && dress.trim && (kind === 'kameez' || kind === 'saree') && <path d={ribbon(tail.slice(-3), () => 19)} fill={shade(dress.trim)} />}
          {base && dress.hairKind === 'braid' && (
            <g>
              <path d={ribbon(braid, (u) => 12.5 - u * 4)} fill={P(dress.hair)} />
              {fine && braid.slice(1, 7).map(([bx2, by2], i) => <path key={i} d={`M${f1(bx2 - 5 + i * 0.3)} ${f1(by2 - 2)}Q${f1(bx2)} ${f1(by2 + 3)} ${f1(bx2 + 5 - i * 0.3)} ${f1(by2 - 2)}`} fill="none" stroke={P(LOOK.hairSheen)} strokeWidth={1.6} />)}
              <circle cx={f1(braid[7][0])} cy={f1(braid[7][1] + 3)} r={3} fill={P(dress.trim ?? LOOK.print.ground)} />
            </g>
          )}
          {base && dress.bag && (
            <g transform={`rotate(${f1(bagA)} -12 -140)`}>
              <path d={closed([[-36, -112], [-36, -112], [-14, -112], [-14, -112], [-13, -88], [-13, -88], [-37, -88], [-37, -88]])} fill={P(dress.bag)} />
              {base && <path d="M-36 -105 Q-25 -99 -14 -105" fill="none" stroke={shade(dress.bag)} strokeWidth={2.2} />}
              {base && <circle cx={-25} cy={-101} r={1.8} fill={P(LOOK.gold)} />}
            </g>
          )}
          {arm(shB, elB, hdB, handB, false)}
        </g>
        <g transform={`translate(${f1(-hipShift)} 0)`}>
          {leg(legF, HIP.f[0])}
        </g>
        <g transform={`translate(${f1(bx)} ${f1(by)}) rotate(${f1(lean)} 0 -90)`}>
          {kind === 'saree' && garment(skirtLv, dress.top, dress.trim)}
          {base && kind === 'saree' && [6, 12, 18].map((px) => <path key={px} d={`M${px} -96 L${f1(px + 2 + hemDx * 0.6)} -6`} stroke={shade(dress.top)} strokeWidth={1.6} />)}
          {garment(torsoLv, kind === 'saree' ? (dress.drape ?? dress.top) : dress.top, kind === 'kurta' || kind === 'kameez' ? dress.trim : undefined)}
          {fine && (kind === 'kurta' || kind === 'kameez') && [-0.3, 0.25].map((u) => (
            <path key={u} d={`M${f1(1 + u * 18)} -104Q${f1(1 + u * 22 + hemDx * 0.4)} -80 ${f1(1 + u * 30 + hemDx)} ${f1(hemLv[0] - 2)}`} fill="none" stroke={shade(dress.top)} strokeWidth={1.8} opacity={0.8} />
          ))}
          {fine && dress.trim && (kind === 'kurta' || kind === 'kameez') && [0.12, 0.31, 0.5, 0.69, 0.88].map((u) => {
            const hx = hemLv[1] + (hemLv[2] - hemLv[1]) * u
            const hy = hemLv[0] - 3.2
            return <path key={u} d={`M${f1(hx)} ${f1(hy - 2.6)}L${f1(hx + 2.6)} ${f1(hy)}L${f1(hx)} ${f1(hy + 2.6)}L${f1(hx - 2.6)} ${f1(hy)}Z`} fill={P(LOOK.print.motif)} />
          })}
          {fine && kind === 'kameez' && [top + 20, top + 27, top + 34].map((yy) => <circle key={yy} cx={2} cy={f1(yy)} r={1.5} fill={P(dress.trim ?? LOOK.gold)} />)}
          {kind === 'vest' && garment(vestLv, dress.vest ?? LOOK.cloth.marigold.lit)}
          {dress.jacket && garment(vestLv.map(([yy, l, r]) => [yy, l - (dress.build ?? 0), r + (dress.build ?? 0)] as Lv), dress.jacket)}
          {base && dress.jacket && [-132, -118, -104].map((yy) => <circle key={yy} cx={3} cy={yy} r={1.6} fill={P(LOOK.gold)} />)}
          {base && kind === 'vest' && <path d={band([[-122, -18, 20], [-114, -18.3, 20.3]])} fill={P(LOOK.reflect)} />}
          {base && kind === 'vest' && <path d={band([[-104, -18.5, 20.5], [-97, -18.7, 20.7]])} fill={P(LOOK.reflect)} />}
          {/* the neckline */}
          {base && (kind === 'kurta' || kind === 'kameez') && <path d={`M-6 ${f1(top + 1)}L2 ${f1(top + 16)}L10 ${f1(top + 1)}`} fill="none" stroke={P(dress.trim ?? mixC(dress.top, LOOK.cream, 0.5))} strokeWidth={2.4} strokeLinejoin="round" />}
          {base && (kind === 'shirt' || kind === 'vest') && <path d={`M-8 ${f1(top + 1)}L2 ${f1(top + 9)}L12 ${f1(top + 1)}L8 ${f1(top - 1)}L2 ${f1(top + 4)}L-4 ${f1(top - 1)}Z`} fill={P(mixC(dress.top, LOOK.cream, 0.25))} />}
          {/* the pallu across the chest, from the front waist over the back shoulder */}
          {kind === 'saree' && dress.drape && <path d={closed([[16, -116], [22, -118], [-6, top + 2], [-16, top + 4], [-20, top + 12], [-2, -124]])} fill={P(dress.drape)} />}
          {base && kind === 'saree' && dress.drape && dress.trim && <path d={`M22 -118 L-6 ${f1(top + 2)}`} stroke={P(dress.trim)} strokeWidth={3.4} strokeLinecap="round" />}
          {/* the neck, the head */}
          <path d={closed([[-5, -165], [9, -165], [9, -146], [9, -146], [-5, -146], [-5, -146]])} fill={F(mixC(dress.skin, toneOf(dress.skin).shade, 0.25))} />
          <g transform={`translate(${HEAD.x} ${f1(HEAD.y + shY * 0.5)}) rotate(${f1(j(p, 'tilt'))} 0 26)`}>
            <Head d={dress} p={p} paint={F} base={base} light={faceLight} lod={s < 0.6 ? 0 : s < 1.45 ? 1 : 2} />
          </g>
          {/* the dupatta over the shoulders, then its front end */}
          {kind === 'kameez' && dress.drape && (
            <g>
              <path d={`M-19 ${f1(top + 3)}C-10 ${f1(top + 17)} 6 ${f1(top + 20)} 21 ${f1(top + 5)}L22 ${f1(top + 15)}C8 ${f1(top + 29)} -12 ${f1(top + 27)} -21 ${f1(top + 15)}Z`} fill={P(dress.drape)} />
              {fine && <path d={`M-16 ${f1(top + 10)}C-6 ${f1(top + 21)} 8 ${f1(top + 22)} 20 ${f1(top + 11)}`} fill="none" stroke={shade(dress.drape)} strokeWidth={1.8} />}
              <path d={ribbon(frontEnd, (u) => 11 + u * 3)} fill={P(dress.drape)} />
              {fine && <path d={`M${f1(frontEnd[1][0] - 2)} ${f1(frontEnd[1][1])}L${f1(frontEnd[5][0] - 2)} ${f1(frontEnd[5][1])}`} stroke={shade(dress.drape)} strokeWidth={1.6} />}
              {base && dress.trim && <path d={ribbon(frontEnd.slice(-2), () => 14)} fill={P(dress.trim)} />}
            </g>
          )}
          {/* a bag's strap across the chest */}
          {base && dress.bag && <path d={`M16 ${f1(top + 4)}Q2 -120 -20 -108`} fill="none" stroke={shade(dress.bag)} strokeWidth={3} />}
          {/* a thing hanging from the front hand, upright, behind the hand that holds it */}
          {base && atHand && <g transform={`translate(${f1(hdF[0])} ${f1(hdF[1])}) rotate(${f1(-lean)})`}>{atHand}</g>}
          {/* the front arm's own shade on the body, on the side away from the light (the cloth's shade tone, not a line) */}
          {base && (
            <path transform={`translate(${f1(occX)} ${f1(occY)})`} d={`M${f1(shF[0])} ${f1(shF[1] + 4)}L${f1(elF[0])} ${f1(elF[1])}L${f1(hdF[0])} ${f1(hdF[1])}`} fill="none" stroke={shade(dress.top)} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" opacity={0.7} />
          )}
          {arm(shF, elF, hdF, handA, true)}
          {fine && dress.earrings && (
            <g transform={`translate(${f1(mix(elF[0], hdF[0], 0.84))} ${f1(mix(elF[1], hdF[1], 0.84))}) rotate(${f1(-handA)})`}>
              <path d="M-6.5 0 L6.5 0 M-6.5 3.2 L6.5 3.2" stroke={P(LOOK.gold)} strokeWidth={1.8} strokeLinecap="round" />
            </g>
          )}
          {base && holding && <g transform={`translate(${f1(hdF[0])} ${f1(hdF[1])}) rotate(${f1(90 - handA)})`}>{holding}</g>}
          {phone > 0.02 && (
            <g transform={`translate(${f1(hdF[0])} ${f1(hdF[1])}) rotate(${f1(16 * phone)})`} opacity={Math.min(1, phone * 3)}>
              {base ? <PhoneInHand glow={glow} hand={mixC(F(dress.skin), LOOK.onFace, 0.45 * glow)} /> : <rect x={-7} y={-31} width={15} height={36} rx={4} fill={rimC} />}
            </g>
          )}
        </g>
      </g>
    )
  }

  return (
    <g opacity={o}>
      {rim > 0.02 && !light?.filter && (
        <defs>
          <RimFilter id={uid} rim={rimC} w={rimW} light={(ang * 180) / Math.PI} o={LOOK.rim.o * rim} />
        </defs>
      )}
      <g transform={tf(x, y, s, 0, flip)}>
        <Shadow x={-side * 3} y={Math.max(0, lift)} w={88} lift={Math.max(0, lift) - Math.min(0, j(p, 'y'))} />
      </g>
      <g filter={rim > 0.02 ? `url(#${light?.filter ?? uid})` : undefined}>
        <g transform={tf(x, y, s, 0, flip)}>
          {behind}
          {body(true)}
        </g>
      </g>
    </g>
  )
}
