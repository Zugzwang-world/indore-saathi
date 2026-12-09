// Throwaway page for the B14 trial, direction 3: ?frame=a&t=ms. The capture calls window.__d3(frame, t) between shots.
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import TrialFrame from '../index'

const q = new URLSearchParams(location.search)
let set: (f: 'a' | 'b', t: number) => void = () => {}
function App() {
  const [st, setSt] = useState({ f: (q.get('frame') === 'b' ? 'b' : 'a') as 'a' | 'b', t: Number(q.get('t') ?? 0) })
  set = (f, t) => setSt({ f, t })
  return <TrialFrame frame={st.f} t={st.t} />
}
const root = createRoot(document.getElementById('root')!)
flushSync(() => root.render(<App />))
;(window as unknown as { __d3: (f: 'a' | 'b', t: number) => Promise<void> }).__d3 = (f, t) => {
  flushSync(() => set(f, t))
  return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))
}
document.fonts.ready.then(() => document.body.setAttribute('data-ready', '1'))
