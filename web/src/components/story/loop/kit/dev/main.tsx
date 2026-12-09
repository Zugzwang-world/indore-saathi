// The kit's own development page (B14 KIT). Never part of the production build. Run from web/:
//   npx vite --config src/components/story/loop/kit/dev/vite.config.ts --port 5402
//   ?proof[&t=ms]            the timeline bridge's proof at t (window.__kseek(ms) puts it at another t)
//   ?demo[&capture][&t=ms]   KitDemo playing in real time with a scrub bar; &capture: still, driven by __kseek(t, life)
//   ?busy[&light=bloom|glow|none]   the frame budget's busy scene; window.__kperf(frames) measures it
//   ?check                   the kit's promises, checked in the browser: window.__kcheck()
import { StrictMode, useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { viewFor } from '../../engine/kit'
import KitDemo, { KIT_DEMO_MS } from '../demo'
import { Busy } from './Busy'
import { Check } from './Check'
import { PROOF_MS, Proof } from './Proof'

const q = new URLSearchParams(location.search)
const CAPTURE = q.has('capture')
const T0 = Number(q.get('t') ?? 0)

declare global {
  interface Window {
    __kready?: Promise<unknown>
    __kseek?: (t: number, life?: number) => Promise<void>
    __kperf?: (frames?: number) => Promise<unknown>
  }
}

const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()))

function useSize(): [number, number] {
  const [s, set] = useState<[number, number]>([window.innerWidth, window.innerHeight - (CAPTURE || q.has('proof') || q.has('busy') ? 0 : 48)])
  useEffect(() => {
    const on = () => set([window.innerWidth, window.innerHeight - (CAPTURE || q.has('proof') || q.has('busy') ? 0 : 48)])
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return s
}

function useSeek(t0: number) {
  const [tl, set] = useState<[number, number]>([t0, 0])
  useEffect(() => {
    window.__kseek = async (t, life) => {
      flushSync(() => set([t, life ?? 0]))
      await frame()
      await frame()
    }
  }, [])
  return [tl, set] as const
}

function ProofPage() {
  const [w, h] = useSize()
  const [[t]] = useSeek(T0)
  const v = viewFor(w, h)
  return (
    <svg className="kd-svg" style={{ height: '100vh' }} viewBox={`${v.x} ${v.y} ${v.w} ${v.h}`}>
      <Proof t={Math.max(0, Math.min(PROOF_MS, t))} />
    </svg>
  )
}

function DemoPage() {
  const [w, h] = useSize()
  const [[t, life], set] = useSeek(T0)
  const [play, setPlay] = useState(!CAPTURE)
  useEffect(() => {
    if (!play || CAPTURE) return
    let raf = 0
    const s = performance.now() - t
    const tick = (now: number) => {
      const e = now - s
      set([e % (KIT_DEMO_MS + 1500), e])
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play])
  const v = viewFor(w, h)
  return (
    <div className="kd-page">
      <svg className="kd-svg" viewBox={`${v.x} ${v.y} ${v.w} ${v.h}`}>
        <KitDemo t={Math.min(t, KIT_DEMO_MS)} life={life} view={v} />
      </svg>
      {!CAPTURE && (
        <div className="kd-bar">
          <button type="button" onClick={() => setPlay((x) => !x)}>{play ? 'Pause' : 'Play'}</button>
          <input type="range" min={0} max={KIT_DEMO_MS} value={Math.min(t, KIT_DEMO_MS)} onChange={(e) => { setPlay(false); set([Number(e.target.value), life]) }} />
          <span className="kd-t">{(Math.min(t, KIT_DEMO_MS) / 1000).toFixed(2)} s</span>
          <a href="?proof">proof</a>
          <a href="?busy">busy</a>
        </div>
      )}
    </div>
  )
}

function BusyPage() {
  const [w, h] = useSize()
  const [[t, life], set] = useSeek(0)
  const light = (q.get('light') ?? 'bloom') as 'bloom' | 'glow' | 'none'
  useEffect(() => {
    // Each frame: t and life step by one 60 fps frame; the work is from the frame's start to the task after its paint.
    window.__kperf = async (frames = 360) => {
      const work: number[] = []
      const gaps: number[] = []
      let last = 0
      for (let i = 0; i < frames; i++) {
        await new Promise<void>((done) => {
          requestAnimationFrame((ts) => {
            if (last) gaps.push(ts - last)
            last = ts
            const s = performance.now()
            flushSync(() => set([i * (1000 / 60), 20000 + i * (1000 / 60)]))
            const ch = new MessageChannel()
            ch.port1.onmessage = () => { work.push(performance.now() - s); done() }
            ch.port2.postMessage(0)
          })
        })
      }
      const stat = (a: number[]) => {
        const s = [...a].sort((x, y) => x - y)
        return { median: +s[Math.floor(s.length / 2)].toFixed(2), p95: +s[Math.floor(s.length * 0.95)].toFixed(2), worst: +s[s.length - 1].toFixed(2) }
      }
      return { frames, light, nodes: document.querySelectorAll('svg *').length, work: stat(work.slice(10)), gaps: stat(gaps.slice(10)), over33: gaps.slice(10).filter((g) => g > 33.4).length }
    }
  }, [light, set])
  const v = viewFor(w, h)
  return (
    <svg className="kd-svg" style={{ height: '100vh' }} viewBox={`${v.x} ${v.y} ${v.w} ${v.h}`}>
      <Busy t={t} life={life} view={v} light={light} />
    </svg>
  )
}

function Page() {
  if (q.has('proof')) return <ProofPage />
  if (q.has('busy')) return <BusyPage />
  if (q.has('check')) return <Check />
  return <DemoPage />
}

window.__kready = Promise.all([document.fonts?.ready, frame(), frame()])
createRoot(document.getElementById('root')!).render(<StrictMode><Page /></StrictMode>)
