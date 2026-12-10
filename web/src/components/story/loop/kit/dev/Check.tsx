// B14 KIT: checks the kit's promises in the browser (?check; window.__kcheck() returns the results):
// a still layer is drawn once while the camera moves; a Count keeps one width while it counts and ends on its string;
// the pure helpers give the same values twice and stay in their ranges.
import { useState } from 'react'
import { flushSync } from 'react-dom'
import { Camera, Count, Layer, along, burst, settle, spring, sway, type Shot } from '..'
import { viewFor } from '../../engine/kit'

let stillRenders = 0
function Counted({ fill }: { fill: string }) {
  stillRenders++
  return <rect x={0} y={0} width={100} height={100} fill={fill} />
}

const SHOTS: Shot[] = [{ at: 0, x: 800, y: 450, zoom: 1 }, { at: 1000, x: 900, y: 500, zoom: 1.5 }]

export function Check() {
  const [t, setT] = useState(0)
  const [k, setK] = useState(0)
  const view = viewFor(1920, 1080)
  window.__kcheck = async () => {
    const out: Record<string, unknown> = {}
    // 1. The still layer, over 30 frames of camera.
    stillRenders = 0
    for (let i = 1; i <= 30; i++) flushSync(() => setT(i * 33))
    out.stillRendersIn30Frames = stillRenders
    // 2. The count's width while it counts.
    const widths: number[] = []
    const texts: string[] = []
    for (let i = 0; i <= 20; i++) {
      flushSync(() => setK((i / 20) * 0.82))
      const el = document.querySelector('#kc-count text') as SVGTextElement
      widths.push(Math.round(el.getBBox().width * 100) / 100)
      texts.push(el.textContent ?? '')
    }
    flushSync(() => setK(1))
    const end = (document.querySelector('#kc-count text') as SVGTextElement).textContent
    out.countWidths = [...new Set(widths)]
    out.countSample = texts.filter((_, i) => i % 5 === 0)
    out.countEnd = end
    // 3. Pure helpers.
    const b1 = JSON.stringify(burst(5, 1234, { x: 0, y: 0, at: 0, every: 50, life: 900 }))
    const b2 = JSON.stringify(burst(5, 1234, { x: 0, y: 0, at: 0, every: 50, life: 900 }))
    let lo = 1, hi = -1
    for (let i = 0; i < 5000; i++) { const v = sway(3, i * 37); lo = Math.min(lo, v); hi = Math.max(hi, v) }
    let peak = 0
    for (let i = 0; i < 2000; i += 5) peak = Math.max(peak, spring(i, 0))
    let sPeak = 0
    for (let i = 0; i <= 1000; i += 5) sPeak = Math.max(sPeak, settle(i, 0, 1000, 0.08))
    out.burstSameTwice = b1 === b2
    out.burstAlive = JSON.parse(b1).length
    out.swayRange = [+lo.toFixed(3), +hi.toFixed(3)]
    out.springPeak = +peak.toFixed(3)
    out.springAt2s = +spring(2000, 0).toFixed(4)
    out.settlePeak = +sPeak.toFixed(3)
    out.alongEnds = [along('M0,0 L100,0', 0), along('M0,0 L100,0', 1), along('M0,0 L100,0', 0.5)]
    return out
  }
  return (
    <svg className="kd-svg" style={{ height: '100vh' }} viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}>
      <Camera t={t} view={view} shots={SHOTS}>
        <Layer depth={0.9} still>
          <Counted fill="#4A3968" />
        </Layer>
      </Camera>
      <g id="kc-count">
        <Count to="20,155" k={k} x={800} y={500} size={96} />
      </g>
    </svg>
  )
}

declare global {
  interface Window { __kcheck?: () => Promise<Record<string, unknown>> }
}
