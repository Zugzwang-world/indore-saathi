// The woman on the parking road (beat 1, 22:05): salwar kurta in teal, a rose dupatta (her report's colour), a braid,
// a sling bag, a phone. Drawn in her own units: feet at (0, 0), 440 tall, three-quarter view facing left.
// Every pose is a number. The head turns on a sphere, so features slide round it instead of popping.
import { C, mix, ribbon } from './kit'

export interface Pose {
  /** Stride phase (radians) and how much she is walking, 0..1. */
  phase: number
  walk: number
  /** Head yaw: -0.9 faces left (forward), +0.9 looks back over her right shoulder. */
  yaw: number
  /** 0 phone at her side, 1 phone up in front of her chin. */
  lift: number
  /** The phone's screen, 0..1: the only light on her face. */
  screen: number
  /** Shoulders drawn up (unease), 0..1. */
  tense: number
  /** Swing of soft things (dupatta tail, braid, bag), radians, already lagged. */
  cloth: number
  /** Eyes: where she looks; 1 = down at the phone. */
  down: number
  /** A blink, 0 open .. 1 shut. */
  blink: number
}

const SKIN_N = '#5E3E46'
const SKIN_L = '#F0BE98'
const HAIR = '#140D19'

/** Where the hand (and the phone) is, in her units, for a given lift. */
export function handAt(p: Pose): { sh: [number, number]; el: [number, number]; hd: [number, number]; a2: number } {
  const sh: [number, number] = [-28, -312 - p.tense * 6]
  const a1 = 0.12 + p.lift * 0.82 + Math.sin(p.phase) * 0.22 * p.walk * (1 - p.lift)
  const a2 = 0.28 + p.lift * 2.55 + Math.sin(p.phase) * 0.3 * p.walk * (1 - p.lift)
  const el: [number, number] = [sh[0] - 72 * Math.sin(a1), sh[1] + 72 * Math.cos(a1)]
  const hd: [number, number] = [el[0] - 64 * Math.sin(a2), el[1] + 64 * Math.cos(a2)]
  return { sh, el, hd, a2 }
}

export function Woman({ p }: { p: Pose }) {
  const lit = p.screen
  const face = mix(SKIN_N, SKIN_L, lit * 0.4)
  const hand = mix(SKIN_N, SKIN_L, lit * p.lift * 0.85)
  const neck = mix(SKIN_N, SKIN_L, lit * 0.35)
  const sway = Math.sin(p.phase) * p.walk
  const hemDx = -sway * 7
  const tense = p.tense * 6
  const a = p.yaw
  // Legs pivot at the hip; the foot stays near flat.
  const legA = sway * 0.34 - 0.07 * (1 - p.walk)
  const legB = -sway * 0.34 + 0.08 * (1 - p.walk)
  const H = handAt(p)
  // Back arm: hangs, swings against the front one.
  const ba1 = 0.08 - sway * 0.2 - p.tense * 0.05
  const bsh: [number, number] = [22, -312 - tense]
  const bel: [number, number] = [bsh[0] - 70 * Math.sin(ba1), bsh[1] + 70 * Math.cos(ba1)]
  const ba2 = ba1 + 0.3
  const bhd: [number, number] = [bel[0] - 62 * Math.sin(ba2), bel[1] + 62 * Math.cos(ba2)]
  // Soft things.
  const tail: [number, number][] = []
  for (let i = 0; i <= 10; i++) {
    const u = i / 10
    const ang = 0.38 + p.cloth * (0.4 + u) + Math.sin(p.phase * 1 - u * 2.2) * 0.07 * p.walk
    tail.push([30 + Math.sin(ang) * 150 * u + u * u * 10, -312 + Math.cos(ang) * 150 * u])
  }
  const braid: [number, number][] = []
  for (let i = 0; i <= 8; i++) {
    const u = i / 8
    const ang = 0.12 + (p.cloth * 0.7 + p.yaw * 0.05) * u
    braid.push([22 + Math.sin(ang) * 120 * u, -356 + Math.cos(ang) * 120 * u])
  }
  const front: [number, number][] = []
  for (let i = 0; i <= 8; i++) {
    const u = i / 8
    front.push([-34 - u * 10 + Math.sin(p.phase - u * 2) * 3 * p.walk + p.cloth * 12 * u * u, -314 + u * 112])
  }
  const bag = { x: 46 + Math.sin(p.cloth * 1.4) * 8, y: -206, r: p.cloth * 0.5 - sway * 0.06 }

  // Face features on a sphere round the head's centre.
  const hx = 0
  const hy = -390
  const R = 38
  const fx = (th: number, r = R) => hx + r * Math.sin(a + th)
  const vis = (th: number) => Math.cos(a + th)
  const eyes = [-0.42, 0.42].map((th) => ({ th, x: fx(th, 35), c: vis(th) })).filter((e) => e.c > 0.08)
  const gx = (a < 0 ? -1 : 1) * 2.2 - p.down * 1.5
  const gy = p.down * 2.2
  const noseX = fx(0, 44)
  const dir = Math.sin(a) < 0 ? -1 : 1
  const mouthX = fx(0, 36)
  const mw = 7 + 5 * Math.cos(a)
  const faceCx = hx + Math.sin(a) * 20
  const ears = [-1.55, 1.55].map((th) => ({ x: fx(th, 41), c: vis(th) })).filter((e) => e.c > 0.05)

  return (
    <g>
      <defs>
        <clipPath id="d1-headclip" clipPathUnits="userSpaceOnUse">
          <ellipse cx={hx} cy={hy} rx={41} ry={50} />
        </clipPath>
        <linearGradient id="d1-kurta" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#123642" />
          <stop offset="0.6" stopColor="#1C5458" />
          <stop offset="1" stopColor="#2F8580" />
        </linearGradient>
        <linearGradient id="d1-duppata" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8E2F55" />
          <stop offset="1" stopColor="#E2668A" />
        </linearGradient>
        <linearGradient id="d1-legs" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5D5068" />
          <stop offset="1" stopColor="#A893A6" />
        </linearGradient>
        <pattern id="d1-print" width="14" height="14" patternUnits="userSpaceOnUse">
          <rect width="14" height="14" fill="#9C3E5C" />
          <path d="M7 2 L12 7 L7 12 L2 7 Z" fill="#E8A548" />
          <circle cx="7" cy="7" r="1.6" fill="#5A1E36" />
        </pattern>
        <radialGradient id="d1-screenlight" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFE9DA" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#F4C2A2" stopOpacity="0.7" />
          <stop offset="1" stopColor="#E8B496" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft contact shadow, answering her feet. */}
      <ellipse cx={4} cy={2} rx={70} ry={11} fill="#05030A" opacity={0.55} filter="url(#d1-shadow)" />

      {/* Behind the body: dupatta tail, braid, bag, back arm, back leg. */}
      <path d={ribbon(tail, (u) => 30 + u * 10)} fill="url(#d1-duppata)" opacity={0.96} />
      <path d={ribbon(tail.slice(7), () => 8)} fill="url(#d1-print)" opacity={0.9} transform="translate(0,6)" />
      {braid.map((b, i) => (
        <ellipse key={i} cx={b[0]} cy={b[1]} rx={9 - i * 0.5} ry={10} fill={i % 2 ? '#1E1424' : HAIR} />
      ))}
      <circle cx={braid[8][0]} cy={braid[8][1] + 9} r={4} fill={C.rose} />
      <g transform={`rotate(${(bag.r * 180) / Math.PI} 28 -318)`}>
        <rect x={bag.x - 22} y={bag.y - 18} width={44} height={38} rx={9} fill="#7A4826" />
        <path d={`M${bag.x - 22} ${bag.y - 6} Q${bag.x} ${bag.y + 6} ${bag.x + 22} ${bag.y - 6}`} stroke="#3A1F10" strokeWidth={3} fill="none" />
        <circle cx={bag.x} cy={bag.y + 1} r={3} fill="#E0B060" />
      </g>
      <path d={`M${bsh[0]} ${bsh[1]} L${bel[0]} ${bel[1]}`} stroke="#164A50" strokeWidth={22} strokeLinecap="round" />
      <path d={`M${bel[0]} ${bel[1]} L${bhd[0]} ${bhd[1]}`} stroke={SKIN_N} strokeWidth={14} strokeLinecap="round" />
      <ellipse cx={bhd[0]} cy={bhd[1] + 4} rx={8} ry={10} fill={SKIN_N} />
      <g transform={`rotate(${(legB * 180) / Math.PI} 12 -215)`}>
        <path d="M2 -215 L22 -215 L16 -16 L6 -16 Z" fill="#4E4258" />
        <g transform={`rotate(${(-legB * 0.8 * 180) / Math.PI} 11 -14)`}>
          <path d="M16 -18 Q20 -2 8 -1 L-18 -1 Q-22 -8 -10 -12 L4 -18 Z" fill="#2E1C14" />
        </g>
      </g>

      {/* Front leg. */}
      <g transform={`rotate(${(legA * 180) / Math.PI} -10 -215)`}>
        <path d="M-22 -215 L2 -215 L-5 -16 L-16 -16 Z" fill="url(#d1-legs)" />
        <g transform={`rotate(${(-legA * 0.8 * 180) / Math.PI} -10 -14)`}>
          <path d="M-4 -18 Q0 -2 -12 -1 L-40 -1 Q-44 -8 -32 -12 L-16 -18 Z" fill="#3A2418" />
          <path d="M-30 -11 L-12 -14" stroke="#D9A452" strokeWidth={2.5} />
        </g>
      </g>

      {/* Kurta. */}
      <path
        d={`M-12 ${-330 - tense} Q0 ${-322 - tense} 14 ${-330 - tense} L34 ${-318 - tense} Q40 -305 36 -290 L28 -235 Q38 -215 42 -195 L${56 + hemDx} -112 Q${hemDx} -100 ${-60 + hemDx} -112 L-42 -195 Q-36 -215 -30 -235 L-36 -290 Q-40 -306 -34 ${-318 - tense} Z`}
        fill="url(#d1-kurta)"
      />
      <path d={`M${-57 + hemDx} -130 Q${hemDx} -120 ${53 + hemDx} -130 L${56 + hemDx} -112 Q${hemDx} -100 ${-60 + hemDx} -112 Z`} fill="url(#d1-print)" />
      <path d={`M42 -195 L${52 + hemDx} -128`} stroke="#0C2A33" strokeWidth={3} />
      {/* Folds: cloth hangs from the waist and swings with the hem. */}
      <path d={`M-14 -228 Q${-20 + hemDx * 0.5} -180 ${-26 + hemDx} -132 M10 -226 Q${12 + hemDx * 0.5} -178 ${16 + hemDx} -132`} stroke="#0E3038" strokeWidth={2.5} fill="none" opacity={0.7} />
      <path d={`M30 -232 Q${40 + hemDx * 0.4} -180 ${46 + hemDx} -132`} stroke="#5FC0B0" strokeWidth={2} fill="none" opacity={0.35} />
      <path d={`M-12 ${-330 - tense} L1 -298 L14 ${-330 - tense}`} stroke="#E8A548" strokeWidth={3} fill="none" />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={1} cy={-292 + i * 12} r={2.2} fill="#E8A548" />
      ))}
      {/* The bag's strap across her. */}
      <path d={`M-30 ${-318 - tense} Q4 -262 ${bag.x - 10} ${bag.y - 16}`} stroke="#3A1F10" strokeWidth={4} fill="none" />

      {/* Neck and head. */}
      <rect x={-10} y={-348 - tense} width={21} height={26} rx={8} fill={neck} />
      <g>
        <ellipse cx={hx + 2} cy={hy} rx={42} ry={50} fill={HAIR} />
        <g clipPath="url(#d1-headclip)">
          <ellipse cx={faceCx} cy={hy + 4} rx={34} ry={48} fill={face} />
          {/* Phone light: cool, from below and in front. */}
          <ellipse cx={faceCx - 10 * dir} cy={hy + 26} rx={34} ry={40} fill="url(#d1-screenlight)" opacity={lit * 0.95} />
          {/* Cheek. */}
          {eyes.length > 0 && <ellipse cx={eyes[eyes.length > 1 ? (dir < 0 ? 1 : 0) : 0].x} cy={hy + 14} rx={9} ry={5} fill="#E36F7E" opacity={0.08 + lit * 0.14} />}
          {/* Hair over the brow, parted. */}
          <path d={`M-46 ${hy - 6} C-46 ${hy - 70} 48 ${hy - 70} 48 ${hy - 6} C34 ${hy - 26} ${faceCx + 10} ${hy - 30} ${faceCx} ${hy - 22} C${faceCx - 12} ${hy - 30} -30 ${hy - 28} -46 ${hy - 6} Z`} fill={HAIR} />
          <path d={`M${faceCx - 4} ${hy - 48} Q${faceCx + 16} ${hy - 44} 30 ${hy - 30}`} stroke="#3B2C48" strokeWidth={3} fill="none" opacity={0.8} />
        </g>
        {ears.map((e, i) => (
          <g key={i}>
            <ellipse cx={e.x} cy={hy + 4} rx={5 * e.c + 1.5} ry={9} fill={mix(SKIN_N, SKIN_L, lit * 0.3)} />
            <circle cx={e.x} cy={hy + 20} r={3.8} fill="#E0B060" />
            <circle cx={e.x - 1} cy={hy + 19} r={1.2} fill="#FFF1C8" />
          </g>
        ))}
        {eyes.map((e, i) => {
          const w = 5 + 7 * e.c
          const h = (8.2 - p.down * 1.6) * (1 - p.blink)
          const ey = hy + 2
          const inner = (e.th < 0 ? 1 : -1)
          return (
            <g key={i}>
              <path d={`M${e.x - w} ${ey} Q${e.x} ${ey - h - 1} ${e.x + w} ${ey} Q${e.x} ${ey + h * 0.8} ${e.x - w} ${ey} Z`} fill={mix('#6E5A66', '#FFF8F0', 0.3 + lit * 0.7)} />
              {h > 1 && <circle cx={e.x + gx} cy={ey + gy * 0.4} r={Math.min(4.6, h * 0.75)} fill="#1A0F12" />}
              {h > 1 && lit > 0.2 && <circle cx={e.x + gx - 1.4} cy={ey + gy * 0.4 + 1.2} r={1.3} fill="#EAF2FF" opacity={lit} />}
              <path d={`M${e.x - w - 1} ${ey - 0.5} Q${e.x} ${ey - h - 2} ${e.x + w + 1} ${ey - 1.5}`} stroke={HAIR} strokeWidth={2.6} fill="none" strokeLinecap="round" />
              {/* Brow: the inner end lifts (worry). */}
              <path d={`M${e.x - w - 1} ${ey - 15 + (inner < 0 ? -4 - p.tense * 3 : 0)} Q${e.x} ${ey - 19} ${e.x + w + 1} ${ey - 15 + (inner > 0 ? -4 - p.tense * 3 : 0)}`} stroke={HAIR} strokeWidth={2.4} fill="none" strokeLinecap="round" />
            </g>
          )
        })}
        {/* Nose and mouth. */}
        <path d={`M${fx(0, 36)} ${hy - 2} Q${noseX + dir * 3} ${hy + 14} ${noseX - dir * 2} ${hy + 17}`} stroke={mix('#3E2630', '#B9806A', lit)} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        <path d={`M${mouthX - mw / 2} ${hy + 31} Q${mouthX} ${hy + 29.5 - p.tense * 2} ${mouthX + mw / 2} ${hy + 31}`} stroke={mix('#3A1E28', '#9A3E4A', lit)} strokeWidth={2.6} fill="none" strokeLinecap="round" />
      </g>

      {/* The dupatta over her shoulders, then its front end. */}
      <path d={`M-38 ${-318 - tense} C-20 -290 12 -284 36 ${-308 - tense} L38 -292 C14 -266 -24 -270 -42 -294 Z`} fill="url(#d1-duppata)" />
      <path d={ribbon(front, (u) => 22 + u * 4)} fill="url(#d1-duppata)" />
      <path d={ribbon(front.slice(6), () => 7)} fill="url(#d1-print)" transform="translate(0,4)" />

      {/* Front arm, hand, phone. */}
      <path d={`M${H.sh[0]} ${H.sh[1]} L${H.el[0]} ${H.el[1]}`} stroke="#1E5A5C" strokeWidth={23} strokeLinecap="round" />
      <path d={`M${H.el[0]} ${H.el[1]} L${H.hd[0]} ${H.hd[1]}`} stroke={hand} strokeWidth={15} strokeLinecap="round" />
      <circle cx={H.el[0] + (H.hd[0] - H.el[0]) * 0.55} cy={H.el[1] + (H.hd[1] - H.el[1]) * 0.55} r={8.5} fill="none" stroke="#E0B060" strokeWidth={2.4} />
      <g transform={`translate(${H.hd[0]} ${H.hd[1]}) rotate(${(H.a2 * 180) / Math.PI - 180 - 18 * p.lift})`}>
        <rect x={-11} y={-10} width={22} height={42} rx={5} fill="#120E18" />
        <rect x={-11} y={-10} width={4} height={42} rx={2} fill={mix("#2A2433", "#DCE7FF", lit)} />
        <circle cx={4} cy={-3} r={2.2} fill="#3A3444" />
      </g>
      <ellipse cx={H.hd[0]} cy={H.hd[1] + 2} rx={9} ry={11} fill={hand} />
    </g>
  )
}
