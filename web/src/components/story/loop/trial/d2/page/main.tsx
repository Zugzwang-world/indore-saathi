// B14 trial d2's throwaway page: ?frame=a|b&t=ms. window.__set(t) redraws at t (the film steps it); window.__ready once fonts load.
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import TrialFrame from '../index'

const q = new URLSearchParams(location.search)
const frame = (q.get('frame') === 'b' ? 'b' : 'a') as 'a' | 'b'
const w = window as unknown as { __set?: (t: number) => void; __ready?: boolean }

function Page() {
  const [t, setT] = useState(Number(q.get('t') ?? 4000))
  w.__set = setT
  return <TrialFrame frame={frame} t={t} life={t} />
}
createRoot(document.getElementById('root')!).render(<Page />)
void document.fonts.ready.then(() => { w.__ready = true })
