// The trial's throwaway page: ?frame=a|b&t=ms[&life=ms]. window.__setT(t) redraws for the capture.
import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import TrialFrame from '../index'

const q = new URLSearchParams(location.search)
const frame = (q.get('frame') === 'b' ? 'b' : 'a') as 'a' | 'b'

function App() {
  const [t, setT] = useState(Number(q.get('t') ?? 3600))
  useEffect(() => {
    ;(window as unknown as { __setT: (n: number) => void }).__setT = (n: number) => setT(n)
  }, [])
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <TrialFrame frame={frame} t={t} life={q.get('life') ? Number(q.get('life')) : t} />
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
