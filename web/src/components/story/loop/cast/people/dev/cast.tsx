// CAST-P's cast sheet (never in the production build): every person in every pose at the three shot sizes.
// ?page=cast&act=<who>.<view> : who = road|foodcourt|auto|c0..c5|sanitation|traffic|electrician|patrol|volunteer|vendor ;
// view = poses (every pose, middle and wide) | close (every pose, the close shot's head and shoulders) | shots (key poses
// at close, middle, wide). ?page=cast&act=all : the whole cast at the three sizes.
import type { ReactElement, ReactNode } from 'react'
import { SHOT, type Pose } from '../../things/base'
import {
  Citizen, Electrician, Patrol, POSE, SanitationCrew, TrafficPolice, Vendor, Volunteer, climb, emptyBin, openGate, setCone,
  vendorWork, walk, type CitizenWho, type Light,
} from '..'

const FONT = 'Nunito, system-ui, sans-serif'
// ?side=-1 lights the whole sheet from the left (the key's side is the scene's, never a default)
const night: Light = { time: 'night', side: Number(new URLSearchParams(location.search).get('side') ?? 1) }

export const WHO = ['road', 'foodcourt', 'auto', 'c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'sanitation', 'traffic', 'electrician', 'patrol', 'volunteer', 'vendor'] as const
type Who = (typeof WHO)[number]

/** Every pose: the named ones, a stride and the crews' key frames. */
const POSES: [string, Pose][] = [
  ...Object.entries(POSE),
  ['walk', walk(1.2, 1)],
  ['crouch (emptyBin)', emptyBin(1650).pose],
  ['heave (emptyBin)', emptyBin(2560).pose],
  ['beckon (openGate)', openGate(1260).pose],
  ['climb', climb(1)],
  ['set a cone', setCone(2000).pose],
]

const KEY: Record<Who, [string, Pose][]> = {
  road: [['wary', POSE.wary], ['phone in the dark', POSE.phoneInDark], ['at ease', POSE.atEase]],
  foodcourt: [['stand', POSE.stand], ['recoil', POSE.recoil], ['phone up', { ...POSE.recoil, ...POSE.phoneUp, lean: -2 }]],
  auto: [['stand', POSE.stand], ['lean out', POSE.leanOut], ['chat', POSE.chat]],
  c0: [['stand', POSE.stand], ['chat', POSE.chat], ['smile', POSE.smile]],
  c1: [['stand', POSE.stand], ['shift', POSE.shift], ['phone up', POSE.phoneUp]],
  c2: [['stand', POSE.stand], ['walk', walk(1.2, 1)], ['smile', POSE.smile]],
  c3: [['stand', POSE.stand], ['chat', POSE.chat], ['phone up', POSE.phoneUp]],
  c4: [['stand', POSE.stand], ['shift', POSE.shift], ['smile', POSE.smile]],
  c5: [['stand', POSE.stand], ['chat', POSE.chat], ['phone up', POSE.phoneUp]],
  sanitation: [['ready', POSE.ready], ['crouch', emptyBin(1650).pose], ['heave', emptyBin(2560).pose]],
  traffic: [['stand', POSE.stand], ['beckon', openGate(1000).pose], ['point', POSE.point]],
  electrician: [['stand', POSE.stand], ['reach up', POSE.reachUp], ['climb', climb(1)]],
  patrol: [['stand', POSE.stand], ['torch', POSE.torch], ['smile', POSE.smile]],
  volunteer: [['ready', POSE.ready], ['guide', POSE.guide], ['smile', POSE.smile]],
  vendor: [['stand', POSE.stand], ['stirs', vendorWork(1200)], ['looks up', vendorWork(4900)]],
}

function Person({ who, x, y, s, pose, light = night }: { who: Who; x: number; y: number; s: number; pose: Pose; light?: Light }): ReactElement {
  const p = { x, y, s, pose, light }
  switch (who) {
    case 'sanitation': return <SanitationCrew {...p} />
    case 'traffic': return <TrafficPolice {...p} />
    case 'electrician': return <Electrician {...p} ladder={0} />
    case 'patrol': return <Patrol {...p} torch={pose.armF && pose.armF > 50 ? 0.7 : 0} />
    case 'volunteer': return <Volunteer {...p} />
    case 'vendor': return <Vendor {...p} />
    default: return <Citizen {...p} who={(who.startsWith('c') ? Number(who.slice(1)) : who) as CitizenWho} />
  }
}

function Sheet({ title, children }: { title: string; children: ReactNode }) {
  return (
    <g>
      <defs>
        <linearGradient id="pc-sky" x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor="#120C26" />
          <stop offset={0.7} stopColor="#2A1840" />
          <stop offset={1} stopColor="#4A2443" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-100} width={2000} height={1100} fill="url(#pc-sky)" />
      <text x={24} y={40} fontFamily={FONT} fontWeight={800} fontSize={26} fill="#FFF3E6">{title}</text>
      {children}
    </g>
  )
}

const Tag = ({ x, y, t }: { x: number; y: number; t: string }) => <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={12} fill="#CDBFD3">{t}</text>

export function CastPage({ spec }: { spec: string }): ReactElement {
  const [who0, view = 'poses'] = spec.split('.')
  if (who0 === 'all') {
    return (
      <Sheet title="The whole cast at close (420), middle (220) and wide (90)">
        {WHO.map((w, i) => (
          <g key={w}>
            <Person who={w} x={60 + i * 106} y={470} s={SHOT.close * 0.62} pose={KEY[w][0][1]} />
            <Person who={w} x={60 + i * 106} y={740} s={SHOT.middle} pose={KEY[w][1][1]} />
            <Person who={w} x={60 + i * 106} y={870} s={SHOT.wide} pose={KEY[w][2][1]} />
            <Tag x={60 + i * 106} y={762} t={w} />
          </g>
        ))}
        <text x={24} y={66} fontFamily={FONT} fontWeight={700} fontSize={14} fill="#CDBFD3">top row at 0.62 of close, to fit fifteen</text>
      </Sheet>
    )
  }
  const who = who0 as Who
  if (view === 'close') {
    const cw = 1600 / 7
    const ch = 205
    return (
      <Sheet title={`${who}: every pose at the close shot (head and shoulders)`}>
        <defs>
          {POSES.map((_, i) => <clipPath key={i} id={`pcc${i}`}><rect x={(i % 7) * cw + 2} y={56 + Math.floor(i / 7) * ch} width={cw - 4} height={ch - 18} rx={8} /></clipPath>)}
        </defs>
        {POSES.map(([name, p], i) => {
          const cx = (i % 7) * cw + cw / 2
          const top = 56 + Math.floor(i / 7) * ch
          return (
            <g key={name}>
              <g clipPath={`url(#pcc${i})`}>
                <rect x={(i % 7) * cw + 2} y={top} width={cw - 4} height={ch - 18} fill="#1E1430" />
                <Person who={who} x={cx - 10} y={top + 430} s={SHOT.close} pose={p} />
              </g>
              <Tag x={cx} y={top + ch - 4} t={name} />
            </g>
          )
        })}
      </Sheet>
    )
  }
  if (view === 'shots') {
    const k = KEY[who]
    return (
      <Sheet title={`${who} at close, middle and wide`}>
        {k.map(([name, p], i) => <g key={`c${i}`}><Person who={who} x={190 + i * 300} y={860} s={SHOT.close} pose={p} /><Tag x={190 + i * 300} y={885} t={`${name}, close`} /></g>)}
        {k.map(([name, p], i) => <g key={`m${i}`}><Person who={who} x={1050 + i * 120} y={860} s={SHOT.middle} pose={p} /><Tag x={1050 + i * 120} y={885} t={name} /></g>)}
        {k.map(([name, p], i) => <g key={`w${i}`}><Person who={who} x={1420 + i * 60} y={860} s={SHOT.wide} pose={p} /></g>)}
        <Tag x={1110} y={560} t="middle" />
        <Tag x={1480} y={740} t="wide" />
      </Sheet>
    )
  }
  // poses: every pose at the middle shot (two rows of 14) and at the wide shot (one row)
  return (
    <Sheet title={`${who}: every pose at the middle shot and the wide`}>
      {POSES.map(([name, p], i) => {
        const row = Math.floor(i / 14)
        const x = 60 + (i % 14) * 113
        const y = 330 + row * 300
        return <g key={name}><Person who={who} x={x} y={y} s={SHOT.middle} pose={p} /><Tag x={x} y={y + 20} t={name} /></g>
      })}
      {POSES.map(([name, p], i) => <Person key={`w${name}`} who={who} x={40 + i * 55} y={880} s={SHOT.wide} pose={p} />)}
    </Sheet>
  )
}
