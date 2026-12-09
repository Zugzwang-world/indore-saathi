// The people's rig (B14 CAST-T's stub; CAST-P owns people/ from about 00:30 IST). One body, dressed: feet at the origin,
// facing right (flip: left), PERSON_H (220) units tall at s 1, with a large head and a face that reads. Every joint is a
// number in a Pose (docs/loop2/lanes/CAST-T.md lists them); a scene gives the pose, the figure never reads the clock.
import type { ReactNode } from 'react'
import { bone, box, clamp01, j, mix, PAL, reach, smooth01, tf, type At, type Pose } from '../things/base'

/** How a body is dressed. Colours by role; shapes by kind. */
export interface Dress {
  skin: string
  hair: string
  /** short, long (a braid down the back), bun, cap (a cap over short hair), helmet. */
  hairKind: 'short' | 'braid' | 'bun' | 'cap' | 'helmet'
  hat?: string
  top: string
  /** kurta (to the knee), shirt, saree, kameez (with a dupatta), vest (a uniform vest over the shirt). */
  topKind: 'kurta' | 'shirt' | 'saree' | 'kameez' | 'vest'
  vest?: string
  legs: string
  /** A dupatta or a pallu over the shoulder, in this colour. */
  drape?: string
  /** A bag on the back shoulder. */
  bag?: string
  beard?: boolean
}

const HEAD = { x: 4, y: -186, r: 31 }
const SH = { f: [10, -146] as const, b: [-6, -148] as const }
const HIP = { f: [7, -90] as const, b: [-7, -90] as const }
const ARM = [38, 34]
const LEG = [46, 44]
/** Where the hand holds the phone up, in front of the face (body units). */
const PHONE_AT: [number, number] = [50, -166]

export interface FigureProps extends At {
  pose?: Pose
  dress: Dress
  flip?: boolean
  /** Drawn in the front hand (after the phone, if any), in the hand's frame: x along the forearm, y across. */
  holding?: ReactNode
  /** Drawn behind everything, in the body's frame (a ladder, a cart's handle). */
  behind?: ReactNode
}

/** One limb, two bones: an outline under the colour, joints round. Returns the end point. */
function limb(x: number, y: number, a1: number, a2: number, l: number[]): { d: string; end: [number, number]; mid: [number, number] } {
  const mid = bone(x, y, a1, l[0])
  const end = bone(mid[0], mid[1], a1 + a2, l[1])
  return { d: `M${x.toFixed(1)} ${y.toFixed(1)}L${mid[0].toFixed(1)} ${mid[1].toFixed(1)}L${end[0].toFixed(1)} ${end[1].toFixed(1)}`, end, mid }
}

function Stroke({ d, w, color }: { d: string; w: number; color: string }) {
  return (
    <>
      <path d={d} fill="none" stroke={PAL.ink} strokeWidth={w + 5} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </>
  )
}

const ink = { stroke: PAL.ink, strokeWidth: 2.5, strokeLinejoin: 'round' as const }

/** The face, about the head's centre: eyes that look, brows that worry or ease, a mouth. */
function Face({ pose }: { pose?: Pose }) {
  const turn = j(pose, 'turn')
  const dx = 9 * turn
  const ex = j(pose, 'eyes') * 2.6
  const ey = j(pose, 'eyesY') * 2.2
  const blink = clamp01(j(pose, 'blink'))
  const brow = j(pose, 'brow')
  const mouth = j(pose, 'mouth')
  const jaw = clamp01(j(pose, 'jaw'))
  const back = turn < -0.55
  if (back) {
    // looking back over the shoulder: the far side of the face, one eye, the cheek
    return (
      <g>
        <ellipse cx={-14} cy={-4} rx={5.5} ry={6.5 * (1 - blink) + 0.6} fill="#fff" />
        <circle cx={-15 + ex - 1} cy={-4 + ey} r={3.2 * (1 - blink * 0.9)} fill={PAL.ink} />
        <path d={`M${-22} ${-14 - brow * 3} L${-8} ${-14 + brow * 2}`} stroke={PAL.ink} strokeWidth={3} strokeLinecap="round" />
        <path d="M-24 6 Q-28 10 -24 13" fill="none" stroke={PAL.ink} strokeWidth={2.2} />
      </g>
    )
  }
  const eye = (cx: number) => (
    <g>
      <ellipse cx={cx} cy={-4} rx={5.6} ry={6.6 * (1 - blink) + 0.6} fill="#fff" stroke={PAL.ink} strokeWidth={1.4} />
      {blink < 0.8 && <circle cx={cx + ex + 1} cy={-3.5 + ey} r={3.3} fill={PAL.ink} />}
    </g>
  )
  const m = 9 * mouth
  return (
    <g transform={`translate(${dx.toFixed(1)} 0)`}>
      {eye(2)}
      {eye(17)}
      {/* brows: worry lifts the inner ends; ease lowers them, softly */}
      <path d={`M-5 ${(-15 + brow * 1).toFixed(1)} L7 ${(-15 - brow * 4).toFixed(1)}`} stroke={PAL.ink} strokeWidth={3} strokeLinecap="round" />
      <path d={`M12 ${(-15 - brow * 4).toFixed(1)} L24 ${(-15 + brow * 1).toFixed(1)}`} stroke={PAL.ink} strokeWidth={3} strokeLinecap="round" />
      {/* nose */}
      <path d="M24 0 Q30 7 24 9" fill="none" stroke={PAL.ink} strokeWidth={2.2} strokeLinecap="round" />
      {jaw > 0.05 ? (
        <ellipse cx={13} cy={16} rx={5 + 2 * jaw} ry={2 + 5 * jaw} fill={PAL.ink} />
      ) : (
        <path d={`M5 ${16 - m * 0.2} Q13 ${16 + m} 21 ${16 - m * 0.2}`} fill="none" stroke={PAL.ink} strokeWidth={2.6} strokeLinecap="round" />
      )}
    </g>
  )
}

function HairBack({ d }: { d: Dress }) {
  if (d.hairKind === 'braid') return <path d="M-26 -10 Q-34 20 -26 52 L-18 52 Q-24 20 -16 -6 Z" fill={d.hair} {...ink} />
  if (d.hairKind === 'bun') return <circle cx={-26} cy={-18} r={12} fill={d.hair} {...ink} />
  return null
}

function HairFront({ d }: { d: Dress }) {
  if (d.hairKind === 'helmet')
    return (
      <g {...ink}>
        <path d="M-34 -4 Q-34 -40 2 -40 Q36 -40 36 -6 Z" fill={d.hat ?? PAL.paper} />
        <path d={box(-38, -8, 78, 8, 3)} fill={d.hat ?? PAL.paper} />
      </g>
    )
  if (d.hairKind === 'cap')
    return (
      <g {...ink}>
        <path d="M-30 -10 Q-30 -36 2 -36 Q30 -36 32 -12 Z" fill={d.hat ?? d.hair} />
        <path d="M24 -14 Q44 -16 52 -8 L26 -6 Z" fill={d.hat ?? d.hair} />
      </g>
    )
  const long = d.hairKind === 'braid' || d.hairKind === 'bun'
  return <path d={long ? 'M-31 6 Q-36 -34 2 -33 Q34 -32 32 -8 Q14 -22 -6 -16 Q-20 -14 -24 8 Z' : 'M-30 -2 Q-32 -34 2 -33 Q32 -32 32 -12 Q14 -22 -4 -18 Q-20 -16 -26 0 Z'} fill={d.hair} {...ink} />
}

function Torso({ d, shrug }: { d: Dress; shrug: number }) {
  const t = -150 - shrug * 6
  const hem = d.topKind === 'kurta' ? -48 : d.topKind === 'kameez' ? -40 : -84
  if (d.topKind === 'saree')
    return (
      <g {...ink}>
        <path d={`M-22 ${t} Q0 ${t - 8} 24 ${t} L26 -92 Q34 -46 38 -2 L-34 -2 Q-30 -46 -24 -92 Z`} fill={d.top} />
        <path d={`M24 ${t + 4} L-22 -94 L-10 -92 L28 ${t + 26} Z`} fill={d.drape ?? d.top} />
      </g>
    )
  return (
    <g {...ink}>
      <path d={`M-22 ${t} Q0 ${t - 8} 24 ${t} L28 ${hem} Q0 ${hem + 5} -28 ${hem} Z`} fill={d.top} />
      {d.topKind === 'vest' && <path d={`M-20 ${t + 4} L22 ${t + 4} L24 -92 L-24 -92 Z`} fill={d.vest ?? PAL.amber} />}
      {d.topKind === 'vest' && <path d={box(-23, -122, 47, 8)} fill="#F5F0DA" strokeWidth={1.6} />}
      {d.drape && <path d={`M-18 ${t + 2} Q4 ${t + 18} 24 ${t + 2} L22 ${t + 14} Q4 ${t + 30} -18 ${t + 14} Z`} fill={d.drape} />}
    </g>
  )
}

/** The phone held up, in the hand's place, upright: a dark slab seen edge-on, its screen towards the face lit by `glow`,
 * and the screen's light falling back on the face. */
export function PhoneInHand({ glow = 0 }: { glow?: number }) {
  return (
    <g>
      {glow > 0 && <path d="M-4 -26 L-44 -40 L-44 4 L-4 -4 Z" fill={PAL.amber} opacity={0.18 * glow} />}
      <rect x={-6} y={-30} width={13} height={28} rx={3} fill={PAL.ink} />
      <rect x={-6} y={-28} width={4} height={24} rx={1.5} fill={glow > 0 ? PAL.amber : PAL.dead} opacity={glow > 0 ? 0.4 + 0.6 * glow : 1} />
    </g>
  )
}

export function Figure({ x, y, s = 1, o, pose, dress, flip, holding, behind }: FigureProps) {
  const p = pose
  const hipShift = j(p, 'hip') * 5
  const bx = j(p, 'x') + hipShift
  const by = j(p, 'y') - j(p, 'breath') * 1.5
  const lean = j(p, 'lean')
  const shrug = clamp01(j(p, 'shrug'))
  const phone = clamp01(j(p, 'phone'))
  const glow = clamp01(j(p, 'glow'))
  // the front arm: its own angles; `phone` reaches the hand to the phone-up place in front of the face (two-bone reach)
  const shF: [number, number] = [SH.f[0] - 2 * clamp01(j(p, 'shrug')), SH.f[1] + clamp01(j(p, 'shrug')) * 6]
  let aF = j(p, 'armF', 6)
  let eF = j(p, 'elbowF', 8)
  if (phone > 0) {
    const restMid = bone(shF[0], shF[1], aF, ARM[0])
    const rest = bone(restMid[0], restMid[1], aF + eF, ARM[1])
    const k = smooth01(phone)
    ;[aF, eF] = reach(shF[0], shF[1], mix(rest[0], PHONE_AT[0], k), mix(rest[1], PHONE_AT[1], k), ARM[0], ARM[1])
  }
  const aB = j(p, 'armB', -6) - shrug * 6
  const eB = j(p, 'elbowB', 6)
  const shY = shrug * 6
  const legF = limb(HIP.f[0], HIP.f[1], j(p, 'legF') - hipShift, j(p, 'kneeF'), LEG)
  const legB = limb(HIP.b[0], HIP.b[1], j(p, 'legB') - hipShift, j(p, 'kneeB'), LEG)
  const armB = limb(SH.b[0] + 2 * shrug, SH.b[1] + shY, aB, eB, ARM)
  const armF = limb(SH.f[0] - 2 * shrug, SH.f[1] + shY, aF, eF, ARM)
  const legsHidden = dress.topKind === 'saree'
  const handA = aF + eF
  return (
    <g transform={tf(x, y, s, 0, flip)} opacity={o}>
      <ellipse cx={0} cy={0} rx={34} ry={7} fill={PAL.shadow} />
      <g transform={`translate(${(-hipShift).toFixed(1)} 0)`}>
        {!legsHidden && <Stroke d={legB.d} w={16} color={dress.legs} />}
        {!legsHidden && <Stroke d={legF.d} w={16} color={dress.legs} />}
        <ellipse cx={(legsHidden ? -10 : legB.end[0]) + 5} cy={-3} rx={11} ry={5.5} fill={PAL.ink} />
        <ellipse cx={(legsHidden ? 12 : legF.end[0]) + 6} cy={-3} rx={11} ry={5.5} fill={PAL.ink} />
      </g>
      <g transform={`translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${lean.toFixed(1)} 0 -90)`}>
        {behind}
        {dress.bag && <path d={box(-40, -140, 18, 44, 6)} fill={dress.bag} {...ink} />}
        <Stroke d={armB.d} w={14} color={dress.top} />
        <circle cx={armB.end[0]} cy={armB.end[1]} r={7.5} fill={dress.skin} {...ink} strokeWidth={2} />
        <Torso d={dress} shrug={shrug} />
        <path d={box(-5, -162 - shY * 0.3, 14, 16)} fill={dress.skin} {...ink} strokeWidth={2} />
        <g transform={`translate(${HEAD.x} ${(HEAD.y - shY * 0.2).toFixed(1)}) rotate(${j(p, 'tilt').toFixed(1)})`}>
          <HairBack d={dress} />
          <circle r={HEAD.r} fill={dress.skin} {...ink} />
          <circle cx={-22 + 6 * j(p, 'turn')} cy={2} r={6} fill={dress.skin} {...ink} strokeWidth={2} />
          {dress.beard && <path d="M-14 12 Q6 46 31 12 Q28 26 12 31 Q-4 30 -14 12 Z" fill={dress.hair} />}
          <Face pose={p} />
          <HairFront d={dress} />
          {glow > 0 && phone > 0.5 && <ellipse cx={14} cy={2} rx={26} ry={30} fill={PAL.amber} opacity={0.28 * glow * phone} />}
        </g>
        <Stroke d={armF.d} w={14} color={dress.top} />
        {holding && <g transform={`translate(${armF.end[0].toFixed(1)} ${armF.end[1].toFixed(1)}) rotate(${(90 - handA).toFixed(1)})`}>{holding}</g>}
        {phone > 0.02 && (
          <g transform={`translate(${armF.end[0].toFixed(1)} ${armF.end[1].toFixed(1)}) rotate(${(-14 * phone).toFixed(1)})`} opacity={Math.min(1, phone * 3)}>
            <PhoneInHand glow={glow} />
          </g>
        )}
        <circle cx={armF.end[0]} cy={armF.end[1]} r={7.5} fill={dress.skin} {...ink} strokeWidth={2} />
      </g>
    </g>
  )
}
