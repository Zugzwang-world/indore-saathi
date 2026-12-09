// SETS' own look-at page (never in the production build): one set filling the window, through a suggested shot.
//   ?set=bcc&time=dusk|night|dawn&shot=wide|parkingRoad|gate2|foodCourt|woman|rise&lamp=0..1&calm=0..1
//   ?set=city&shot=wide|bcc|oldCity      ?set=machine&part=buckets|history|grove&at=0..2&shot=wide|arcade
//   &anchors   the set's anchors drawn as crosses with their names      &safe   the 1600 x 900 safe area, dashed
//   &film=ms   for the shooter: window.__set(p) sets lamp, calm, hour or at, and renders
// Run: cd web && npx vite --config src/components/story/loop/sets/dev/vite.config.ts --port 5407
import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BCC_ANCHORS, BCC_CROWD, BCC_SHOTS, BccSet, CITY_ANCHORS, CITY_SHOTS, CitySet, MACHINE_BAYS, MACHINE_SHOTS, MachineSet, NICHE_BOX, SHEET_BOX, SET_H, SET_W, type MachinePart, type SetAnchor, type SetShot } from '..'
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
  return (
    <svg viewBox={`${v.x} ${v.y} ${v.w} ${v.h}`} style={{ display: 'block', width: '100vw', height: '100vh' }} preserveAspectRatio="xMidYMid slice">
      <Camera t={0} view={v} shots={[{ at: 0, ...shot }]}>
        {set === 'bcc' && <BccSet time={time} hour={p.hour} lamp={p.lamp} calm={p.calm} crowd={q.has('crowd') ? num('crowd', 1) : undefined} view={v} />}
        {set === 'city' && <CitySet time="night" view={v} />}
        {set === 'machine' && <MachineSet part={part} at={p.at} view={v} />}
        {q.has('safe') && <rect x={0} y={0} width={SET_W} height={SET_H} fill="none" stroke="rgba(255,236,220,0.35)" strokeDasharray="12 10" strokeWidth={2} />}
        {q.has('anchors') && <Marks a={anchors} />}
        {q.has('anchors') && set === 'machine' && part === 'history' && <rect x={SHEET_BOX.x} y={SHEET_BOX.y} width={SHEET_BOX.w} height={SHEET_BOX.h} fill="none" stroke="#7CF" strokeWidth={2} strokeDasharray="8 6" />}
        {q.has('anchors') && set === 'machine' && part === 'buckets' && [300, 550, 800, 1050, 1300].map((x) => <rect key={x} x={x - NICHE_BOX.w / 2} y={NICHE_BOX.top} width={NICHE_BOX.w} height={NICHE_BOX.sill - NICHE_BOX.top} fill="none" stroke="#7CF" strokeWidth={1.5} strokeDasharray="6 6" />)}
      </Camera>
    </svg>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><Page /></StrictMode>)
document.fonts.ready.then(() => { (window as unknown as { __ready: boolean }).__ready = true })
