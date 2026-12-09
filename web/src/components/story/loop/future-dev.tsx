// S4's own look at the future page (B13), never in the production build: vite serves it at
// /src/components/story/loop/future-dev.html. ?h=600 sets the stage box's height (default: the window), ?still shows it
// built, ?capture hands the clock to window.__start() and window.__tick(ms), as the loop's capture does.
import { createRoot } from 'react-dom/client'
import '../../../styles.css'
import '../../parts.css'
import Future from './Future'

const q = new URLSearchParams(location.search)
const h = Number(q.get('h')) || 0

createRoot(document.getElementById('root')!).render(
  <div style={{ width: '100vw', height: h ? `${h}px` : '100vh', boxShadow: q.has('box') ? 'inset 0 0 0 1px #FFB547' : undefined }}>
    <Future arrived={!q.has('still')} still={q.has('still')} />
  </div>,
)
