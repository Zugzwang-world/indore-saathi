// CAST-P's acting page (never in the production build): each acting helper filmed as a sheet (six moments across) and
// as a ghost (the six laid over each other, the last solid), with one line on how to call it.
// ?page=acting&act=sheet.1|sheet.2|sheet.3|ghost.1|ghost.2|ghost.3 ; ?page=acting&act=walk&t=ms (the walking crowd),
// &act=walkghost (one walker's path), &perf (window.__kperf(n): 40 walking at 1920, for perf).
import { useEffect, useState, type ReactElement, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { Bin } from '../../things'
import {
  CarriedLadder, Citizen, Electrician, Vendor, Volunteer, WalkingCrowd, carryLadder, glanceBack, nodAndPoint, pointAt,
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

export function ActingPage({ act, t }: { act: string; t: number }): ReactElement {
  const [kind, num] = act.split('.')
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

