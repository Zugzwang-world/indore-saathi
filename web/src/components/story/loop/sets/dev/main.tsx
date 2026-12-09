// SETS' own look-at page (never in the production build): one set filling the window, through a suggested shot.
//   ?set=bcc&time=dusk|night|dawn&shot=wide|parkingRoad|gate2|foodCourt|woman|rise&lamp=0..1&calm=0..1
//   ?set=city&shot=wide|bcc|oldCity      ?set=machine&part=buckets|history|grove&at=0..2&shot=wide|arcade
//   &anchors   the set's anchors drawn as crosses with their names      &safe   the 1600 x 900 safe area, dashed
//   &film=ms   for the shooter: window.__set(p) sets lamp, calm, hour or at, and renders
//   &perf      the frame budget (as KIT's ?busy): the camera moves through the set's shots and the set's own props run
//              (BCC: dusk into night, the lamp relit; the machine: the pan through its three bays); window.__kperf(n)
//              steps n frames and measures each one's work, from its start to the task after its paint. dev/perf.mjs.
// Run: cd web && npx vite --config src/components/story/loop/sets/dev/vite.config.ts --port 5407
import { StrictMode, useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { BCC_ANCHORS, BCC_CROWD, BCC_SHOTS, BccSet, CITY_ANCHORS, CITY_SHOTS, CitySet, MACHINE_BAYS, MACHINE_SHOTS, MachineSet, NICHE_BOX, SHEET_BOX, grovePoint, SET_H, SET_W, type MachinePart, type SetAnchor, type SetShot } from '..'
import type { View } from '../../engine/kit'
import { Camera } from '../../kit'

const q = new URLSearchParams(location.search)
const set = q.get('set') ?? 'bcc'
const num = (k: string, d: number) => (q.has(k) ? Number(q.get(k)) : d)

function viewOf(w: number, h: number): View {
  const a = w / h
  // The safe area fits the window; KIT's Camera then takes the shot, with each layer at its own depth.
  const base = a >= SET_W / SET_H ? { w: SET_H * a, h: SET_H } : { w: SET_W, h: SET_W / a }
  return { x: (SET_W - base.w) / 2, y: (SET_H - base.h) / 2, w: base.w, h: base.h, narrow: false }
}

function Marks({ a }: { a: Record<string, SetAnchor> }) {
  return (
    <g>
      {Object.entries(a).map(([k, p]) => (
        <g key={k} transform={`translate(${p.x} ${p.y})`}>
          <path d="M-10 0h20M0 -10v20" stroke="#5EC4F2" strokeWidth={2} />
          <path d={`M0 0v${-90 * p.s}`} stroke="#5EC4F2" strokeWidth={1} opacity={0.5} />
          <text x={6} y={-6} fill="#5EC4F2" fontSize={14} fontFamily="Nunito, sans-serif">{k}</text>
        </g>
      ))}
    </g>
  )
}

function Page() {
  const [p, setP] = useState({ lamp: num('lamp', 0), calm: num('calm', 0), at: q.has('at') ? num('at', 0) : undefined as number | undefined, hour: q.has('hour') ? num('hour', 0) : undefined as number | undefined })
  ;(window as unknown as { __set: (n: Partial<typeof p>) => void }).__set = (n) => setP((o) => ({ ...o, ...n }))
  const shots: Record<string, SetShot> = set === 'city' ? CITY_SHOTS : set === 'machine' ? MACHINE_SHOTS : BCC_SHOTS
  const shot = shots[q.get('shot') ?? 'wide'] ?? shots.wide
  const v = viewOf(innerWidth, innerHeight)
  const part = (q.get('part') ?? 'buckets') as MachinePart
  const anchors: Record<string, SetAnchor> =
    set === 'city' ? CITY_ANCHORS : set === 'machine' ? (MACHINE_BAYS[part] as Record<string, SetAnchor>)
      : { ...BCC_ANCHORS, ...Object.fromEntries(BCC_CROWD.map((c, i) => [`c${i}`, c])) }
  const time = (q.get('time') ?? 'dusk') as 'dusk' | 'night' | 'dawn'
  // ?perf: a moving camera over 6 s (wide, in to a middle shot, back) and the set's props running.
  const [t, setT] = useState(0)
  const perf = q.has('perf')
  useEffect(() => {
    if (!perf) return
    ;(window as unknown as { __kperf: (n: number) => Promise<unknown> }).__kperf = async (frames = 360) => {
      const work: number[] = [], gaps: number[] = []
      let last = 0
      for (let i = 0; i < frames; i++) {
        await new Promise<void>((done) => requestAnimationFrame((ts) => {
          if (last) gaps.push(ts - last)
          last = ts
          const s0 = performance.now()
          const tt = i * (1000 / 60)
          flushSync(() => {
            setT(tt)
            const k = Math.min(1, tt / 6000)
            setP((o) => ({ ...o, hour: q.has('still') ? undefined : 1 + k, lamp: Math.min(1, Math.max(0, (k - 0.5) * 3)), calm: k, at: 2 * k }))
          })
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
  }, [perf])
  const mid = set === 'city' ? CITY_SHOTS.bcc : set === 'machine' ? { x: 800, y: 470, zoom: 1.6 } : BCC_SHOTS.gate2
  const moves = perf ? [{ at: 0, ...shots.wide }, { at: 3000, ...mid }, { at: 6000, ...shots.wide }] : [{ at: 0, ...shot }]
  return (
    <svg viewBox={`${v.x} ${v.y} ${v.w} ${v.h}`} style={{ display: 'block', width: '100vw', height: '100vh' }} preserveAspectRatio="xMidYMid slice">
      <Camera t={t} life={perf ? 20000 + t : undefined} drift={perf ? 6 : undefined} view={v} shots={moves}>
        {set === 'bcc' && <BccSet time={time} hour={p.hour} lamp={p.lamp} calm={p.calm} crowd={q.has('crowd') ? num('crowd', 1) : undefined} view={v} />}
        {set === 'city' && <CitySet time="night" view={v} />}
        {set === 'machine' && <MachineSet part={part} at={p.at} view={v} />}
        {q.has('safe') && <rect x={0} y={0} width={SET_W} height={SET_H} fill="none" stroke="rgba(255,236,220,0.35)" strokeDasharray="12 10" strokeWidth={2} />}
        {q.has('anchors') && <Marks a={anchors} />}
        {q.has('anchors') && set === 'machine' && part === 'grove' && [-1, -0.5, 0, 0.5, 1].flatMap((u) => [0, 0.25, 0.5, 0.75, 1].map((d) => { const g = grovePoint(u, d); return <g key={`${u},${d}`}><path d={`M${g.x - 8 * g.s} ${g.y}h${16 * g.s}M${g.x} ${g.y}v${-120 * g.s}`} stroke="#7CF" strokeWidth={1.5} /></g> }))}
        {q.has('anchors') && set === 'machine' && part === 'history' && <rect x={SHEET_BOX.x} y={SHEET_BOX.y} width={SHEET_BOX.w} height={SHEET_BOX.h} fill="none" stroke="#7CF" strokeWidth={2} strokeDasharray="8 6" />}
        {q.has('anchors') && set === 'machine' && part === 'buckets' && NICHE_BOX.xs.map((x) => <rect key={x} x={x - NICHE_BOX.w / 2} y={NICHE_BOX.top} width={NICHE_BOX.w} height={NICHE_BOX.sill - NICHE_BOX.top} fill="none" stroke="#7CF" strokeWidth={1.5} strokeDasharray="6 6" />)}
      </Camera>
    </svg>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><Page /></StrictMode>)
document.fonts.ready.then(() => { (window as unknown as { __ready: boolean }).__ready = true })
