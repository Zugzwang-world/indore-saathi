// CAST-P's acting page (never in the production build): each acting helper filmed as a sheet (six moments across) and
// as a ghost (the six laid over each other, the last solid), with one line on how to call it.
// ?page=acting&act=sheet.1|sheet.2|sheet.3|ghost.1|ghost.2|ghost.3 ; ?page=acting&act=walk&t=ms (the walking crowd),
// &act=walkghost (one walker's path), &perf (window.__kperf(n): 40 walking at 1920, for perf).
import { useEffect, useState, type ReactElement, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { Bin } from '../../things'
import {
  CarriedLadder, Citizen, Electrician, Patrol, SanitationCrew, Vendor, Volunteer, WalkingCrowd, carryLadder, walkersAt, glanceBack, nodAndPoint, pointAt,
  recoilFromBin, shrugAt, turnToLight, type Light,
} from '..'

const FONT = 'Nunito, system-ui, sans-serif'
const night: Light = { time: 'night', side: 1 }

interface Helper { call: string; note: string; times: number[]; draw: (t: number, x: number, y: number, o?: number) => ReactNode }

const H: Record<string, Helper> = {
  recoil: {
    call: 'recoilFromBin(t, life?) → Pose',
    note: 'the vendor at an overflowing bin: looks down, a sniff (the wind-up), recoils 450 to 750, holds to 1,500, wary by 2,200',
    times: [0, 300, 450, 750, 1500, 2200],
    draw: (t, x, y, o) => <g opacity={o}><Bin x={x + 78} y={y} s={0.75} full={1} /><Vendor x={x} y={y} pose={recoilFromBin(t)} light={night} /></g>,
  },
  glance: {
    call: 'glanceBack(t, life?) → Pose',
    note: 'the woman before she types: eyes first (250), head and shoulders back by 800, the pause to 1,700, back to the phone, types from 2,300',
    times: [0, 360, 600, 800, 1700, 2400],
    draw: (t, x, y, o) => <Citizen who="road" x={x} y={y} o={o} pose={glanceBack(t)} light={night} />,
  },
  point: {
    call: 'pointAt(t, angle = 92, life?, at = 0) → Pose',
    note: 'a person points: hand back and eyes first (220), sweeps out to angle by 520 with a touch of overshoot, settles by 800',
    times: [0, 220, 400, 520, 800, 1200],
    draw: (t, x, y, o) => <Citizen who={1} x={x} y={y} o={o} pose={pointAt(t, 100)} light={night} />,
  },
  nod: {
    call: 'nodAndPoint(t, angle = 92, life?) → Pose',
    note: 'two nods (0 to 700), then pointAt from 650',
    times: [0, 180, 360, 520, 870, 1450],
    draw: (t, x, y, o) => <Volunteer x={x} y={y} o={o} pose={nodAndPoint(t, 80)} light={night} />,
  },
  shrug: {
    call: 'shrugAt(t, life?) → Pose',
    note: 'a dip (200), shoulders and both palms up by 500, head tilted, brows up, held to 1,100, down by 1,500',
    times: [0, 200, 350, 500, 1100, 1500],
    draw: (t, x, y, o) => <Citizen who={3} x={x} y={y} o={o} pose={shrugAt(t)} light={night} />,
  },
  ladder: {
    call: 'carryLadder(t, life?) → { pose, x }  +  <CarriedLadder x y s pose flip />',
    note: 'a crew member walks with a ladder at the hip (a stride every 1,150 ms); draw CarriedLadder after him, same x, y, s, pose',
    times: [0, 290, 575, 860, 1150, 1440],
    draw: (t, x, y, o) => { const c = carryLadder(t); return <g opacity={o}><Electrician x={x} y={y} s={0.9} pose={c.pose} ladder={0} light={night} /><CarriedLadder x={x} y={y} s={0.9} pose={c.pose} h={240} /></g> },
  },
  toward: {
    call: 'turnToLight(t, toward = 1, life?, at = 0) → Pose',
    note: 'turning to a light ahead (toward 1): eyes first, head round, chin up, a squint in the glare (600), easing to a smile (1,400). Crowd and WalkingCrowd: turnTo={{ x, at }}',
    times: [0, 160, 400, 600, 1000, 1400],
    draw: (t, x, y, o) => <Citizen who={0} x={x} y={y} o={o} pose={turnToLight(t, 1)} light={{ time: 'gold', side: 1 }} />,
  },
  behind: {
    call: 'turnToLight(t, -1) → Pose',
    note: 'the light behind them (toward -1): the head goes right round and the shoulders follow (the far arm swings, the weight shifts)',
    times: [0, 160, 400, 600, 1000, 1400],
    draw: (t, x, y, o) => <Citizen who={4} x={x} y={y} o={o} pose={turnToLight(t, -1)} light={{ time: 'gold', side: -1 }} />,
  },
  alive: {
    call: '<Citizen … life={life} seed={n} />  or  alive(pose, life, seed) → Pose',
    note: 'a held figure\'s small life: a breath, a blink, a weight shift, a glance; two neighbours, never in step (each frame 900 ms on)',
    times: [0, 900, 1800, 2700, 3600, 4500],
    draw: (t, x, y, o) => <g opacity={o}><Citizen who={2} x={x - 40} y={y} life={t + 300} seed={1} light={night} /><Citizen who={5} x={x + 40} y={y} life={t + 300} seed={2} light={night} /></g>,
  },
}

const PAGES: string[][] = [['recoil', 'glance', 'point'], ['nod', 'shrug', 'ladder'], ['toward', 'behind', 'alive']]

function Frame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <g>
      <defs>
        <linearGradient id="pa-sky" x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor="#120C26" />
          <stop offset={0.7} stopColor="#2A1840" />
          <stop offset={1} stopColor="#4A2443" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-100} width={2000} height={1100} fill="url(#pa-sky)" />
      <text x={24} y={36} fontFamily={FONT} fontWeight={800} fontSize={24} fill="#FFF3E6">{title}</text>
      {children}
    </g>
  )
}

function Line({ y, h }: { y: number; h: Helper }) {
  return (
    <text x={24} y={y} fontFamily={FONT} fontSize={15} fill="#CDBFD3">
      <tspan fontWeight={800} fill="#FFE7C8">{h.call}</tspan>
      <tspan dx={10}>{h.note}</tspan>
    </text>
  )
}

function Walk({ t, n = 19, perf = false }: { t: number; n?: number; perf?: boolean }) {
  return (
    <WalkingCrowd x={800} y={840} s={0.7} count={n} seed={7} t={t} life={t + 5000} lit={Math.min(n, 19)} w={1100} rows={perf ? 3 : 2}
      from={{ x: 1720, y: 840 }} stagger={600} period={950} light={{ time: 'night', side: -1 }} />
  )
}

/** Three depth rows from the left (6.3's ask): clusters of two or three, a bigger bob, an overshoot; a rope at x 520 until 6,000. */
function Rows3({ t, rope = false }: { t: number; rope?: boolean }) {
  return (
    <WalkingCrowd x={950} y={840} s={0.62} count={27} seed={11} t={t} life={t + 5000} rows={3} depth={1} cluster={3} bob={2} overshoot={14}
      w={1100} from={{ x: -60, y: 840 }} stagger={420} period={760} light={{ time: 'night', side: 1 }} {...(rope ? { stopAt: 520, release: 6000 } : {})} />
  )
}

/** A group of three walking a curved road (2.x's arrival road), straying either side of it. */
const ROAD = [{ x: -120, y: 640 }, { x: 300, y: 700 }, { x: 700, y: 790 }, { x: 1100, y: 820 }]
function PathWalk({ t, spread = 40 }: { t: number; spread?: number }) {
  return (
    <WalkingCrowd x={1320} y={830} s={0.8} count={3} seed={4} t={t} life={t + 3000} rows={1} w={170} cluster={3} bob={1.6} overshoot={10} spread={spread}
      path={ROAD} stagger={400} period={1050} light={{ time: 'night', side: 1 }} />
  )
}

/** The arrival's crews on walkersAt: three crews walking out along an arc, each on their own pace, bob and line. */
const ARC = [{ x: -80, y: 560 }, { x: 260, y: 650 }, { x: 600, y: 720 }, { x: 900, y: 760 }]
function CrewsWalk({ t }: { t: number }) {
  const L: Light = { time: 'night', side: 1 }
  return (
    <g>
      {walkersAt({ x: 1150, y: 790, s: 0.75, count: 3, seed: 8, t, life: t + 2000, rows: 1, w: 200, cluster: 3, bob: 2, overshoot: 10, spread: 34, path: ARC, stagger: 300, period: 1000, light: L }).map((a) => {
        const P = { x: a.x, y: a.y, s: a.s, flip: a.flip, pose: a.pose, light: L }
        return a.i === 0 ? <SanitationCrew key={a.i} {...P} broom={false} /> : a.i === 1 ? <Electrician key={a.i} {...P} ladder={0} /> : <Patrol key={a.i} {...P} />
      })}
    </g>
  )
}

export function ActingPage({ act, t }: { act: string; t: number }): ReactElement {
  const [kind, num] = act.split('.')
  if (kind === 'crews' || kind === 'crewsghost') {
    const ts = kind === 'crewsghost' ? [500, 1100, 1700, 2300, 2900, 3500, 4100, 4700, 5300, 5900, 6500, 7100, 8500] : [t]
    return (
      <Frame title={kind === 'crewsghost' ? 'walkersAt({ path, count: 3, cluster: 3, spread: 34, bob: 2, overshoot: 10, … }) drawing three crews, every 600 ms (the last solid)' : `Three crews on walkersAt, t ${t}`}>
        <path d={`M${ARC.map((q) => `${q.x} ${q.y}`).join(' L')} L1150 790`} fill="none" stroke="rgba(255,236,220,0.16)" strokeWidth={46} strokeLinejoin="round" />
        {ts.map((tt, i) => <g key={tt} opacity={i === ts.length - 1 ? 1 : 0.14 + 0.04 * i}><CrewsWalk t={tt} /></g>)}
      </Frame>
    )
  }
  if (kind === 'rows3' || kind === 'rope') {
    return (
      <Frame title={`WalkingCrowd rows={3} depth={1} cluster={3} bob={2} overshoot={14}${kind === 'rope' ? ' stopAt={520} release={6000}' : ''}, t ${t}`}>
        {kind === 'rope' && <path d="M520 600 L520 900" stroke="#C9A06A" strokeWidth={4} strokeDasharray="10 8" />}
        <Rows3 t={t} rope={kind === 'rope'} />
      </Frame>
    )
  }
  if (kind === 'rows3ghost' || kind === 'ropeghost') {
    const ts = kind === 'ropeghost' ? [1000, 2000, 3000, 4500, 6000, 6800, 7600, 8400, 11000] : [800, 1600, 2400, 3200, 4000, 4800, 5600, 6400, 7200, 9000]
    return (
      <Frame title={`Three depth rows laid over themselves${kind === 'ropeghost' ? ', held at a rope (x 520) until 6,000' : ''} (the last solid): rows at their own pace, clusters, bob, overshoot`}>
        {kind === 'ropeghost' && <path d="M520 600 L520 900" stroke="#C9A06A" strokeWidth={4} strokeDasharray="10 8" />}
        {ts.map((tt, i) => <g key={tt} opacity={i === ts.length - 1 ? 1 : 0.12 + 0.05 * i}><Rows3 t={tt} rope={kind === 'ropeghost'} /></g>)}
      </Frame>
    )
  }
  if (kind === 'path' || kind === 'pathghost') {
    const ts = kind === 'pathghost' ? [600, 1200, 1800, 2400, 3000, 3600, 4200, 4800, 5400, 6000, 6600, 7200, 7800, 8400, 11000] : [t]
    return (
      <Frame title={kind === 'pathghost' ? 'Three on a curved road, every 600 ms (the last solid): spread={40}, own pace and bob, overshoot' : `A path walk: three on a curved road, spread={40}, t ${t}`}>
        <path d={`M${ROAD.map((q) => `${q.x} ${q.y}`).join(' L')} L1320 830`} fill="none" stroke="rgba(255,236,220,0.18)" strokeWidth={40} strokeLinejoin="round" />
        {ts.map((tt, i) => <g key={tt} opacity={i === ts.length - 1 ? 1 : 0.14 + 0.04 * i}><PathWalk t={tt} /></g>)}
      </Frame>
    )
  }
  if (kind === 'walk') {
    return (
      <Frame title={`WalkingCrowd: 19 from the right, groups of two to four, t ${t}`}>
        <Walk t={t} />
        <text x={24} y={64} fontFamily={FONT} fontSize={15} fill="#CDBFD3">
          <tspan fontWeight={800} fill="#FFE7C8">{'<WalkingCrowd x y s count seed t life lit from|path stagger period light turnTo? />'}</tspan>
          <tspan dx={10}>each with their own gait, pace (±15%) and bob; the last step eases; a weight shift and a look round, then life</tspan>
        </text>
      </Frame>
    )
  }
  if (kind === 'walkghost') {
    const ts = [800, 1800, 2800, 3800, 4800, 5800, 6800, 7800, 9800]
    return (
      <Frame title="WalkingCrowd laid over itself, 1 s apart (the last solid): groups, gaps, uneven pace">
        {ts.map((tt, i) => <g key={tt} opacity={i === ts.length - 1 ? 1 : 0.12 + 0.05 * i}><Walk t={tt} /></g>)}
      </Frame>
    )
  }
  const page = PAGES[Math.max(0, Math.min(2, Number(num ?? 1) - 1))]
  if (kind === 'ghost') {
    return (
      <Frame title={`Acting ${num}: each helper's six moments laid over each other (the last solid)`}>
        {page.map((k, r) => {
          const h = H[k]
          const y = 290 + r * 280
          return (
            <g key={k}>
              <Line y={y - 212} h={h} />
              {h.times.map((tt, i) => <g key={tt} transform={`translate(760 ${y}) scale(0.9) translate(-760 ${-y})`}>{h.draw(tt, 760, y, i === h.times.length - 1 ? 1 : 0.16 + 0.07 * i)}</g>)}
            </g>
          )
        })}
      </Frame>
    )
  }
  return (
    <Frame title={`Acting ${num ?? 1}: six moments of each helper, left to right (ms under each)`}>
      {page.map((k, r) => {
        const h = H[k]
        const y = 290 + r * 280
        return (
          <g key={k}>
            <Line y={y - 212} h={h} />
            {h.times.map((tt, i) => (
              <g key={tt}>
                <g transform={`translate(${130 + i * 262} ${y}) scale(0.9) translate(${-(130 + i * 262)} ${-y})`}>{h.draw(tt, 130 + i * 262, y)}</g>
                <text x={130 + i * 262} y={y + 18} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={13} fill="#CDBFD3">{tt}</text>
              </g>
            ))}
          </g>
        )
      })}
    </Frame>
  )
}

/** ?page=acting&act=perf: 40 people walking in at 1920 for 6 s; window.__kperf(n) steps n frames (as KIT's and SETS's). */
export function WalkPerf(): ReactElement {
  const [t, setT] = useState(0)
  useEffect(() => {
    ;(window as unknown as { __kperf: (n: number) => Promise<unknown> }).__kperf = async (frames = 360) => {
      const work: number[] = [], gaps: number[] = []
      let last = 0
      for (let i = 0; i < frames; i++) {
        await new Promise<void>((done) => requestAnimationFrame((ts) => {
          if (last) gaps.push(ts - last)
          last = ts
          const s0 = performance.now()
          flushSync(() => setT(1500 + i * (1000 / 60) * 1.6))
          const ch = new MessageChannel()
          ch.port1.onmessage = () => { work.push(performance.now() - s0); done() }
          ch.port2.postMessage(0)
        }))
      }
      const stat = (a: number[]) => {
        const v = [...a].sort((x, y) => x - y)
        return { median: +v[Math.floor(v.length / 2)].toFixed(2), p95: +v[Math.floor(v.length * 0.95)].toFixed(2), worst: +v[v.length - 1].toFixed(2) }
      }
      return { frames, nodes: document.querySelectorAll('svg *').length, work: stat(work.slice(10)), gaps: stat(gaps.slice(10)), over33: gaps.slice(10).filter((g) => g > 33.4).length }
    }
    ;(window as unknown as { __ready: boolean }).__ready = true
  }, [])
  return (
    <Frame title={`40 walking in, t ${Math.round(t)}`}>
      <Walk t={t} n={40} perf />
    </Frame>
  )
}

