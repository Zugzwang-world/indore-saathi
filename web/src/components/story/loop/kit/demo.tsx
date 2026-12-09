// B14 KIT: one small scene that shows every helper of loop/kit/ at work, for the lanes to read and the dev page's ?kit.
// It returns SVG drawn in the 1600 x 900 safe area (ground at 760): mount it inside an <svg> whose viewBox is
// viewFor(w, h), as a beat's Scene is. Nothing here ships in chapter 6; its colours are engine/kit.ts's C until ART lands.
//
//   0.0 s  dusk, wide. The lamp is dead.            0.6 s  the lamp catches, stutters and warms (warmUp, Glow k, sway)
//   1.2 s  she winds up (anticipate), lifts her phone: forearm, hand and dupatta arrive late (pose with `late`)
//   2.6 s  her screen lights; 2.9 s a card springs out of it (spring), flies an arc (along) and lands (settle, burst)
//   1.7 s to 5.4 s the camera pushes in on her, holds, then rises after the card, over three layers (Camera, Layer depth)
//   5.4 s  a token falls, stretched, and lands with a squash (squash, impact); its shadow grows to meet it (Shadow)
//   6.2 s  a count lands on its figure (Count). Under all of it: breath, a swaying dupatta, motes, the camera's drift
//          (sway, burst and Camera drift, on `life`)
//   Bloom: the lamp's head, the phone, the card and the motes are drawn again in Lights.
import { memo, useEffect, useState } from 'react'
import { C, GROUND, SAFE_W, viewFor, type View } from '../engine/kit'
import { seeded } from '../engine/motion'
import {
  Camera, Count, Glow, Layer, Lights, Shadow, along, anticipate, burst, impact, phase, pose, settle, spring, squash, sway, warmUp,
  type Pose, type PoseKey, type Shot,
} from '.'

export const KIT_DEMO_MS = 9000

export const SKY = { top: '#1B1238', mid: '#4A2A5E', low: '#A2506A', ember: '#F0A060' }
const SKIN = '#C98A5E'
const HAIR = '#21161C'
const KURTA = '#3F7F86'
const DUPATTA = '#F2B935'
export const LAMP = '#FFE2A8'

/** The card's flight, from her phone up to where it rests. */
const FLIGHT = 'M 896 498 C 960 330, 1120 250, 1250 262'

const SHOTS: Shot[] = [
  { at: 0, x: 800, y: 450, zoom: 1 },
  { at: 1700, x: 800, y: 450, zoom: 1 },
  { at: 3300, x: 860, y: 560, zoom: 1.4, ease: 'inOut' },
  { at: 3500, x: 860, y: 556, zoom: 1.4, ease: 'linear' },
  { at: 5400, x: 1040, y: 400, zoom: 1.16, ease: 'inOut' },
  { at: 9000, x: 1020, y: 410, zoom: 1.2, ease: 'linear' },
]

// Her poses: the keys say where she is; `late` says which joints follow through.
export const POSES: PoseKey[] = [
  [0, { lean: 2, head: 4, shR: 8, elR: -10, shL: -6, elL: 8, dup: 0, look: 0, brow: 0 }],
  [1200, { lean: 2, head: 4, shR: 8, elR: -10, shL: -6, elL: 8, dup: 0, look: 0, brow: 0 }],
  [1650, { lean: 9, head: 14, shR: -4, elR: -20, shL: -10, elL: 12, dup: 10, look: -0.6, brow: 1 }, 'inOut'],
  [2500, { lean: -3, head: 12, shR: 62, elR: -96, shL: -4, elL: 18, dup: -16, look: 1, brow: 0.6 }, 'out'],
  [3300, { lean: -5, head: -14, shR: 66, elR: -90, shL: -4, elL: 18, dup: -8, look: 0.2, brow: 0 }, 'inOut'],
]
export const LATE = { elR: 110, dup: 260, head: 80, look: 60 }

/** The far skyline: drawn once (a still layer). */
export const Skyline = memo(function Skyline() {
  const r = seeded(11)
  const blocks: [number, number, number][] = []
  for (let x = -420; x < 2020; ) {
    const w = 40 + r() * 90
    blocks.push([x, w, 60 + r() * 150])
    x += w + r() * 10
  }
  return (
    <g>
      {blocks.map(([x, w, h], i) => <rect key={i} x={x} y={640 - h} width={w} height={h + 140} fill="#2A1C3F" />)}
      <rect x={-420} y={600} width={2440} height={180} fill="url(#kd-haze)" />
    </g>
  )
})

/** The near railing: drawn once, passes fastest. */
export const Railing = memo(function Railing() {
  const posts = []
  for (let x = -460; x < 2100; x += 150) posts.push(<rect key={x} x={x} y={790} width={22} height={170} rx={6} fill="#0E0A1A" />)
  return (
    <g>
      <rect x={-460} y={800} width={2600} height={16} rx={8} fill="#0E0A1A" />
      {posts}
    </g>
  )
})

/** Her, about her feet. `p` is her pose; `life` only breathes. */
export function Her(p: { x: number; y: number; s: number; pose: Pose; life: number; screen: number }) {
  const q = p.pose
  const breathe = 1 + 0.014 * sway(3, p.life, 0.22)
  const dup = q.dup + 3 * sway(5, p.life, 0.35)
  const blink = (p.life % 4100) > 3980 ? 0.15 : 1
  const lookX = 3.2 * q.look
  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${p.s})`}>
      <ellipse cx={4} cy={2} rx={46} ry={8} fill="#000" opacity={0.35} />
      {/* legs */}
      <rect x={-16} y={-112 + q.hip} width={14} height={112 - q.hip} rx={7} fill="#2B2338" />
      <rect x={3} y={-112 + q.hip} width={14} height={112 - q.hip} rx={7} fill="#2B2338" />
      <g transform={`translate(0 ${-108 + q.hip}) rotate(${q.lean}) scale(1 ${breathe.toFixed(4)})`}>
        {/* dupatta, behind: hangs from the left shoulder and follows late */}
        <g transform={`translate(-20 -78) rotate(${dup.toFixed(2)})`}>
          <path d="M0,0 C-18,30 -22,70 -10,104 L4,108 C-2,70 4,30 10,0 Z" fill={DUPATTA} />
        </g>
        {/* left arm, behind */}
        <g transform={`translate(-22 -76) rotate(${q.shL})`}>
          <rect x={-7} y={0} width={14} height={50} rx={7} fill={KURTA} />
          <g transform={`translate(0 48) rotate(${q.elL})`}>
            <rect x={-6} y={0} width={12} height={44} rx={6} fill={SKIN} />
          </g>
        </g>
        {/* kurta */}
        <path d="M-26,-80 C-30,-40 -38,10 -40,44 L40,44 C38,10 30,-40 26,-80 C14,-86 -14,-86 -26,-80 Z" fill={KURTA} />
        <path d="M26,-80 C30,-40 38,10 40,44 L34,44 C32,10 26,-40 21,-80 Z" fill="#9FD3C8" opacity={0.55} />
        {/* neck and head */}
        <rect x={-6} y={-94} width={12} height={16} fill={SKIN} />
        <g transform={`translate(0 -92) rotate(${q.head.toFixed(2)})`}>
          <path d="M-36,-34 C-40,-72 34,-80 36,-38 C38,-30 30,-26 26,-34 C10,-50 -16,-48 -28,-22 Z" fill={HAIR} />
          <circle cx={-30} cy={-58} r={14} fill={HAIR} />
          <ellipse cx={0} cy={-36} rx={30} ry={34} fill={SKIN} />
          <path d="M26,-52 C33,-40 33,-26 26,-12" fill="none" stroke="#FFD9A8" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
          <path d="M-30,-40 C-34,-66 26,-76 32,-48 C22,-60 -8,-62 -30,-40 Z" fill={HAIR} />
          {/* face: brows that worry, eyes that look, a mouth */}
          <path d={`M4,${-50 - 3 * q.brow} L16,${-52 + 2 * q.brow}`} stroke={HAIR} strokeWidth={3} strokeLinecap="round" />
          <path d={`M-16,${-52 + 2 * q.brow} L-4,${-50 - 3 * q.brow}`} stroke={HAIR} strokeWidth={3} strokeLinecap="round" />
          <ellipse cx={10} cy={-40} rx={5} ry={6 * blink} fill="#FFF3E6" />
          <ellipse cx={-10} cy={-40} rx={5} ry={6 * blink} fill="#FFF3E6" />
          <circle cx={10 + lookX} cy={-39 + Math.abs(q.look)} r={3 * blink} fill="#1A1014" />
          <circle cx={-10 + lookX} cy={-39 + Math.abs(q.look)} r={3 * blink} fill="#1A1014" />
          <path d={`M-6,-18 Q0,${-16 + 3 * q.brow} 6,-18`} fill="none" stroke="#7A3B2E" strokeWidth={2.4} strokeLinecap="round" />
          {/* her screen's light on her face */}
          {p.screen > 0 && <ellipse cx={14} cy={-26} rx={26} ry={22} fill={C.accent} opacity={0.22 * p.screen} />}
        </g>
        {/* right arm, in front, with the phone */}
        <g transform={`translate(22 -76) rotate(${-q.shR})`}>
          <rect x={-7} y={0} width={14} height={50} rx={7} fill={KURTA} />
          <g transform={`translate(0 48) rotate(${-q.elR})`}>
            <rect x={-6} y={0} width={12} height={44} rx={6} fill={SKIN} />
            <g transform="translate(0 46) rotate(-80)">
              <rect x={-9} y={-16} width={18} height={32} rx={4} fill="#120D1C" />
              <rect x={-7} y={-13} width={14} height={26} rx={2} fill={p.screen > 0 ? C.accent : '#2A2142'} opacity={0.35 + 0.65 * p.screen} />
            </g>
          </g>
        </g>
      </g>
    </g>
  )
}

/** The lamp, on the right: dead at first, then it catches, stutters and warms (warmUp), and lives a little (sway). */
function lampAt(t: number, life: number): number {
  return Math.min(1, warmUp(t, 600, 1100, 4) * (1 + 0.04 * sway(9, life, 3)))
}

/**
 * The demo. Given `t` (and `life`), it is a scene: SVG for the safe area, to put inside an <svg> whose viewBox is
 * viewFor(w, h). Mounted bare (`<KitDemo />`, no t), it plays itself in its own <svg>, looping, as a page.
 */
export default function KitDemo(p: { t?: number; life?: number; view?: View }) {
  if (p.t === undefined) return <KitDemoPlayer />
  return <KitDemoScene t={p.t} life={p.life ?? 0} view={p.view} />
}

function KitDemoPlayer() {
  const [[t, life], set] = useState<[number, number]>([0, 0])
  const [box, setBox] = useState<[number, number]>([window.innerWidth, window.innerHeight])
  useEffect(() => {
    let raf = 0
    const s = performance.now()
    const tick = (now: number) => {
      const e = now - s
      set([e % (KIT_DEMO_MS + 1500), e])
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const on = () => setBox([window.innerWidth, window.innerHeight])
    window.addEventListener('resize', on)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', on) }
  }, [])
  const v = viewFor(box[0], box[1])
  return (
    <svg style={{ display: 'block', width: '100%', height: '100vh' }} viewBox={`${v.x} ${v.y} ${v.w} ${v.h}`} aria-hidden="true">
      <KitDemoScene t={Math.min(t, KIT_DEMO_MS)} life={life} view={v} />
    </svg>
  )
}

function KitDemoScene(p: { t: number; life: number; view?: View }) {
  const { t, life } = p
  const view = p.view ?? viewFor(1920, 1080)
  const her = pose(t, POSES, LATE)
  // Her wind-up: she dips first (the wrong way), then rises through onto her toes and back.
  const lift = anticipate(t, 1200, 1300, 0.18)
  her.hip = lift < 0 ? (-lift / 0.18) * 12 : -5 * Math.sin(Math.PI * lift)
  const lamp = lampAt(t, life)
  const screen = phase(t, 2600, 300, 'snap')

  // The card: springs out of the phone, flies its arc, lands and settles.
  const pop = spring(t, 2900, { stiffness: 260, damping: 12 })
  const fly = settle(t, 3500, 1600, 0.04)
  const at = along(FLIGHT, Math.max(0, Math.min(1, fly)))
  const cardOn = t >= 2900
  const cardS = 0.25 + 0.75 * Math.min(1.25, pop)
  const sparks = burst(21, t, { x: 1250, y: 262, at: 4950, n: 18, life: 900, angle: -90, spread: 300, speed: 220, gravity: 260, drag: 2.2, size: 4 })

  // The token: falls, stretched, and lands with a squash at 6.0 s.
  const fall = phase(t, 5400, 600, 'in')
  const tokenY = 120 + (GROUND - 22 - 120) * fall
  const k = t < 6000 ? -0.9 * fall * fall : impact(t, 6000, 420)
  const [sx, sy] = squash(k, 0.3)

  // Motes off the lamp, for ever, on the life clock.
  const motes = lamp > 0.5 ? burst(33, life, { x: 1040, y: 380, at: 0, every: 260, life: 4200, angle: -95, spread: 70, speed: 22, vary: 0.6, size: 2.2, area: 30 }) : []

  return (
    <g>
      <defs>
        <linearGradient id="kd-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={SKY.top} />
          <stop offset="0.45" stopColor={SKY.mid} />
          <stop offset="0.8" stopColor={SKY.low} />
          <stop offset="1" stopColor={SKY.ember} />
        </linearGradient>
        <linearGradient id="kd-haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={SKY.low} stopOpacity="0" />
          <stop offset="1" stopColor={SKY.low} stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="kd-cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={LAMP} stopOpacity="0.32" />
          <stop offset="1" stopColor={LAMP} stopOpacity="0" />
        </linearGradient>
      </defs>
      <Camera t={t} view={view} shots={SHOTS} life={life} drift={4}>
        <Layer depth={0.95} still>
          <rect x={-500} y={-400} width={2600} height={1100} fill="url(#kd-sky)" />
          <Skyline />
        </Layer>
        <Layer depth={0.5}>
          <rect x={-600} y={GROUND} width={2800} height={500} fill="#241830" />
          <rect x={-600} y={GROUND} width={2800} height={6} fill="#3A2A48" />
          {/* the lamp's pool and cone */}
          <Glow x={1040} y={GROUND} r={300} color={LAMP} k={0.55 * lamp} />
          {lamp > 0 && <path d="M1020,384 L1060,384 L1190,760 L890,760 Z" fill="url(#kd-cone)" opacity={lamp} />}
          <rect x={1074} y={360} width={12} height={400} rx={5} fill="#1A1424" />
          <path d="M1080,368 C1080,350 1060,346 1040,350" fill="none" stroke="#1A1424" strokeWidth={8} strokeLinecap="round" />
          <rect x={1022} y={350} width={40} height={20} rx={6} fill="#1A1424" />
          <rect x={1026} y={368} width={32} height={10} rx={4} fill={lamp > 0 ? LAMP : '#3A3046'} opacity={0.3 + 0.7 * lamp} />
          {/* the bin, where the token lands */}
          <rect x={1300} y={GROUND - 92} width={76} height={92} rx={8} fill="#2E5A4A" />
          <rect x={1292} y={GROUND - 100} width={92} height={14} rx={6} fill="#3E7A62" />
          {t >= 5400 && <Shadow x={1240} y={GROUND} w={50} lift={GROUND - 22 - tokenY} k={0.6 + 0.4 * lamp} />}
          {t >= 5400 && <g transform={`translate(1240 ${tokenY + 22}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(0 -22)`}>
            <circle r={22} fill={C.model} />
            <circle cx={-7} cy={-8} r={6} fill="#FFF3E6" opacity={0.5} />
          </g>}
          <Her x={800} y={GROUND} s={1.25} pose={her} life={life} screen={screen} />
          {/* the card */}
          {cardOn && (
            <g transform={`translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) scale(${cardS.toFixed(4)}) rotate(${(at.angle * 0.12 * (1 - fly)).toFixed(2)})`}>
              <rect x={-110} y={-52} width={220} height={104} rx={18} fill="#FFF3E6" />
              <rect x={-110} y={-52} width={10} height={104} rx={5} fill={C.accent} />
              <rect x={-84} y={-28} width={150} height={12} rx={6} fill="#5E4870" />
              <rect x={-84} y={-6} width={110} height={12} rx={6} fill="#8E7394" />
              <text x={-84} y={36} fontSize={22} fontWeight={800} fill={C.accentInk} fontFamily="Nunito, system-ui, sans-serif" style={{ fontVariantNumeric: 'tabular-nums' }}>22:05</text>
            </g>
          )}
          {sparks.map((m) => <circle key={m.i} cx={m.x} cy={m.y} r={m.r} fill={C.accent} opacity={m.a} />)}
          {motes.map((m) => <circle key={m.i} cx={m.x} cy={m.y} r={m.r} fill={LAMP} opacity={m.a * 0.8} />)}
        </Layer>
        <Layer depth={0.04} still>
          <Railing />
        </Layer>
        {/* Bloom: the sources again, blurred as one layer and added */}
        <Lights blur={12} strength={0.95}>
          <Layer depth={0.5}>
            {lamp > 0 && <rect x={1020} y={362} width={44} height={20} rx={8} fill={LAMP} opacity={lamp} />}
            {cardOn && <rect x={at.x - 110 * cardS} y={at.y - 52 * cardS} width={220 * cardS} height={104 * cardS} rx={18} fill={C.accent} opacity={0.5} />}
            {sparks.map((m) => <circle key={m.i} cx={m.x} cy={m.y} r={m.r * 2} fill={C.accent} opacity={m.a} />)}
            {motes.map((m) => <circle key={m.i} cx={m.x} cy={m.y} r={m.r * 2.2} fill={LAMP} opacity={m.a} />)}
          </Layer>
        </Lights>
      </Camera>
      {/* The count is not in the camera: it stays where it is, on screen. */}
      {t >= 6200 && (
        <g opacity={phase(t, 6200, 300, 'out')}>
          <Count to="20,155" k={phase(t, 6200, 2000, 'linear')} x={SAFE_W / 2} y={140} size={84} />
          <text x={SAFE_W / 2} y={186} textAnchor="middle" fontSize={30} fontWeight={700} fill={C.muted} fontFamily="Nunito, system-ui, sans-serif">reports</text>
        </g>
      )}
    </g>
  )
}
