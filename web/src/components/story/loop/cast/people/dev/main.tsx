// CAST-P's throwaway page: the people on a night ground, for filming (never in the production build).
// Run from web/: npx vite src/components/story/loop/cast/people/dev --config src/components/story/loop/dev/vite.config.ts --port 5405
// ?page=woman|man|face|sizes|crews|crowd|read|auto ; &t=ms plays a beat's acting at that time (woman, man, auto).
import { createRoot } from 'react-dom/client'
import type { ReactElement, ReactNode } from 'react'
import { pose, sway } from '../../../kit'
import { SHOT, type Pose } from '../../things/base'
import { Citizen, Electrician, Patrol, POSE, SanitationCrew, TrafficPolice, Vendor, Volunteer, walk, type CitizenWho, type Light } from '..'

const q = new URLSearchParams(location.search)
const page = q.get('page') ?? 'woman'
const t = Number(q.get('t') ?? -1)
const FONT = 'Nunito, system-ui, sans-serif'
const G = 800

function Back({ title, warm = 0.4, children }: { title: string; warm?: number; children: ReactNode }) {
  return (
    <g>
      <defs>
        <linearGradient id="pp-sky" x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor="#120C26" />
          <stop offset={0.6} stopColor="#2A1840" />
          <stop offset={0.86} stopColor="#4A2443" />
          <stop offset={1} stopColor="#6A3040" />
        </linearGradient>
        <radialGradient id="pp-pool">
          <stop offset={0} stopColor="#FFC27A" stopOpacity={0.35} />
          <stop offset={1} stopColor="#FFC27A" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-200} y={-100} width={2000} height={1100} fill="url(#pp-sky)" />
      <rect x={-200} y={G} width={2000} height={300} fill="#1A1328" />
      <ellipse cx={1500} cy={G} rx={900} ry={140} fill="url(#pp-pool)" opacity={warm} />
      <text x={32} y={52} fontFamily={FONT} fontWeight={800} fontSize={30} fill="#FFF3E6">{title}</text>
      {children}
    </g>
  )
}

function Name({ x, y, text }: { x: number; y: number; text: string }) {
  return <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={20} fill="#CDBFD3">{text}</text>
}

const lamp: Light = { side: 1, rim: 0.85, night: 0.15 }
const dark: Light = { side: 1, rim: 0.25, night: 0.75 }

/** Beat 1, the parking road: she walks, slows under the dead lamp, looks back, lifts her phone (STUDY 7, 9). */
export function womanAt(ms: number) {
  const m = Math.min(ms, 2400)
  const stride = m < 1600 ? m / 1000 : 1.6 + (m - 1600) / 1400
  const walking = ms < 2400 ? 1 - Math.max(0, (ms - 1600) / 800) : 0
  const p = pose(ms, [
    [0, { ...POSE.wary, shrug: 0.2, brow: 0.3, cloth: 14 }],
    [1600, { ...POSE.wary, shrug: 0.4, brow: 0.5, cloth: 14 }],
    [2400, { ...POSE.wary, cloth: -10 }, 'out'],
    [2850, { ...POSE.lookBack, cloth: 8 }, 'out'],
    [3150, { ...POSE.lookBack, cloth: 4 }],
    [3500, { ...POSE.wary, shrug: 1, brow: 1, cloth: -4 }, 'out'],
    [4100, { ...POSE.phoneInDark, cloth: 0 }, 'out'],
  ], { cloth: 170, turn: 60, phone: 80 })
  return { ...p, ...walk(stride * Math.PI * 2, walking), cloth: p.cloth + walking * 10 }
}

/** Beat 1, the food court: he steps back from the bins, leans back 6 degrees, then lifts his phone (STUDY 7). */
export function manAt(ms: number) {
  return pose(ms, [
    [0, { ...POSE.stand }],
    [400, { ...POSE.stand, brow: 0.3, lid: 0.3 }],
    [580, { ...POSE.recoil, lean: -6 }, 'out'],
    [900, { ...POSE.recoil }, 'out'],
    [1500, { ...POSE.recoil, lean: -4, phone: 0.15 }],
    [1920, { ...POSE.recoil, ...POSE.phoneUp, lean: -2, mouth: -0.5, brow: 0.5 }, 'out'],
  ], { turn: 60, phone: 80 })
}

const W = (who: CitizenWho, x: number, p: Pose, s = SHOT.close, light: Light = lamp) => <Citizen who={who} x={x} y={G} s={s} pose={p} light={light} />

function Woman() {
  if (t >= 0) return <Back title={`The woman, t ${t}`}>{W('road', 800, womanAt(t), SHOT.close, { ...dark, night: 0.7 })}</Back>
  return (
    <Back title="The woman on the parking road: worried, then at ease">
      {W('road', 170, { ...POSE.wary, ...walk(1.1, 1), cloth: 16 }, SHOT.close, dark)}
      {W('road', 500, { ...POSE.lookBack, cloth: 6 }, SHOT.close, dark)}
      {W('road', 830, { ...POSE.phoneInDark }, SHOT.close, dark)}
      {W('road', 1260, { ...POSE.atEase, ...walk(0.6, 0.5) }, SHOT.close, { side: -1, rim: 0.9, night: 0 })}
      <Patrol x={1450} y={G} s={SHOT.close} pose={{ ...POSE.torch, mouth: 0.4, ...walk(0.6 + Math.PI, 0.5) }} torch={0.7} light={{ side: -1, rim: 0.9 }} />
      <Name x={170} y={860} text="slows" />
      <Name x={500} y={860} text="looks back" />
      <Name x={830} y={860} text="her phone" />
      <Name x={1340} y={860} text="at ease, beside the patrol" />
    </Back>
  )
}

function Man() {
  if (t >= 0) return <Back title={`The man, t ${t}`}>{W('foodcourt', 800, manAt(t))}</Back>
  return (
    <Back title="The man at the food court">
      {W('foodcourt', 260, POSE.stand)}
      {W('foodcourt', 700, POSE.recoil)}
      {W('foodcourt', 1160, { ...POSE.recoil, ...POSE.phoneUp, lean: -2, mouth: -0.5, brow: 0.5 })}
      <Name x={260} y={860} text="stands" />
      <Name x={700} y={860} text="steps back from the bins" />
      <Name x={1160} y={860} text="lifts his phone" />
    </Back>
  )
}

/** The faces, very close: the head of each, worried and at ease. */
function Face() {
  const big = 3.4
  const head = (who: CitizenWho, x: number, p: Pose, light: Light) => (
    <g transform={`translate(${x} 1090)`}>
      <Citizen who={who} x={0} y={0} s={big} pose={p} light={light} />
    </g>
  )
  return (
    <Back title="Faces: worried in the dark, at ease in the light">
      {head('road', 230, POSE.lookBack, dark)}
      {head('road', 620, POSE.phoneInDark, dark)}
      {head('road', 1000, POSE.atEase, { side: -1, rim: 0.9 })}
      {head('foodcourt', 1380, POSE.recoil, lamp)}
    </Back>
  )
}

function Sizes() {
  const who: CitizenWho[] = ['foodcourt', 'auto', 'road']
  return (
    <Back title="The three citizens at close, middle and wide">
      {who.map((w, i) => <Citizen key={w} who={w} x={140 + i * 300} y={G} s={SHOT.close} pose={POSE.stand} light={lamp} />)}
      {who.map((w, i) => <Citizen key={`m${w}`} who={w} x={1040 + i * 120} y={G} s={SHOT.middle} pose={POSE.shift} light={lamp} />)}
      {who.map((w, i) => <Citizen key={`w${w}`} who={w} x={1420 + i * 50} y={G} s={SHOT.wide} pose={POSE.stand} light={lamp} />)}
    </Back>
  )
}

function Crews() {
  const L: Light = { side: 1, rim: 0.85, night: 0.1 }
  return (
    <Back title="The crews, in their agents' colours, at work">
      <SanitationCrew x={120} y={G} pose={POSE.sweep} light={L} />
      <SanitationCrew x={300} y={G} pose={POSE.liftBin} broom={false} light={L} />
      <TrafficPolice x={480} y={G} pose={POSE.wave} light={L} />
      <TrafficPolice x={640} y={G} pose={POSE.stopHand} light={L} />
      <Electrician x={860} y={G} pose={POSE.reachUp} ladder={1} light={L} />
      <Patrol x={1060} y={G} pose={POSE.torch} torch={0.8} light={L} />
      <Volunteer x={1240} y={G} pose={POSE.ready} light={L} />
      <Volunteer x={1380} y={G} pose={POSE.guide} light={L} />
      <Vendor x={1520} y={G} pose={POSE.smile} light={L} />
      <SanitationCrew x={160} y={430} s={SHOT.wide} light={L} />
      <TrafficPolice x={220} y={430} s={SHOT.wide} light={L} />
      <Electrician x={280} y={430} s={SHOT.wide} ladder={0} light={L} />
      <Patrol x={340} y={430} s={SHOT.wide} light={L} />
      <Volunteer x={400} y={430} s={SHOT.wide} light={L} />
      <Vendor x={460} y={430} s={SHOT.wide} light={L} />
    </Back>
  )
}

function Crowd() {
  const life = Math.max(0, t) // a still, or life at t
  return (
    <Back title="The crowd at BCC: phones in pockets">
      {([0, 1, 2, 3, 4, 5] as const).map((w, i) => {
        const b = sway(11 + i, life, 0.25)
        const p = { ...(i % 3 === 0 ? POSE.chat : i % 3 === 1 ? POSE.smile : POSE.ready), breath: 0.5 + 0.5 * sway(3 + i, life, 0.3), hip: 0.6 * b, turn: i === 2 ? -0.3 : 0.2 }
        return <Citizen key={w} who={w} x={150 + i * 240} y={G} s={SHOT.middle * 1.5} pose={p} flip={i % 2 === 1} light={{ side: 1, rim: 0.7, night: 0 }} />
      })}
    </Back>
  )
}

/** The reading test: every person 48 px tall at 1280x720 (75 units in this 1600-wide frame). */
function Read() {
  const s = 75 / 220
  const all = [
    <Citizen key="a" who="foodcourt" x={0} y={0} s={s} light={lamp} />, <Citizen key="b" who="auto" x={0} y={0} s={s} light={lamp} />,
    <Citizen key="c" who="road" x={0} y={0} s={s} pose={POSE.phoneInDark} light={dark} />, <SanitationCrew key="d" x={0} y={0} s={s} light={lamp} />,
    <TrafficPolice key="e" x={0} y={0} s={s} light={lamp} />, <Electrician key="f" x={0} y={0} s={s} ladder={0} light={lamp} />,
    <Patrol key="g" x={0} y={0} s={s} light={lamp} />, <Volunteer key="h" x={0} y={0} s={s} light={lamp} />, <Vendor key="i" x={0} y={0} s={s} light={lamp} />,
  ]
  return <Back title="48 px tall at 1280x720">{all.map((n, i) => <g key={i} transform={`translate(${160 + i * 150} ${G})`}>{n}</g>)}</Back>
}

function Auto() {
  return (
    <Back title="The passenger at Gate 2">
      {W('auto', 400, POSE.stand)}
      {W('auto', 900, POSE.leanOut)}
      {W('auto', 1300, { ...POSE.leanOut, jaw: 0.4, mouth: -0.2 }, SHOT.middle)}
    </Back>
  )
}

const pages: Record<string, () => ReactElement> = { woman: Woman, man: Man, face: Face, sizes: Sizes, crews: Crews, crowd: Crowd, read: Read, auto: Auto }
const P = pages[page] ?? Woman
createRoot(document.getElementById('root')!).render(<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><P /></svg>)
