// The art page (B14 ART): ?script the colour script (&cols=8&w=220), ?sheet=palette|light|faces|labels, ?grain the
// grain tile. Dev only. Run from web/: npx vite --config src/components/story/loop/art/dev/vite.config.ts --port 5404
import { createRoot } from 'react-dom/client'
import ColourScript from '../script'
import { Faces, GrainTile, LightSheet, Labels, Page, Palette } from './sheets'
import { ThingsSheet } from './things-sheet'
import { Round4Sheet } from './round4'

const q = new URLSearchParams(location.search)

function App() {
  if (q.has('grain')) return <GrainTile />
  const sheet = q.get('sheet')
  if (sheet === 'palette') return <Page><Palette /></Page>
  if (sheet === 'light') return <Page><LightSheet /></Page>
  if (sheet === 'faces') return <Page><Faces /></Page>
  if (sheet === 'labels') return <Page><Labels /></Page>
  if (sheet === 'things') return <Page><ThingsSheet /></Page>
  if (sheet === 'round4') return <Page><Round4Sheet /></Page>
  return <Page><ColourScript cols={Number(q.get('cols') ?? 8)} w={Number(q.get('w') ?? 220)} /></Page>
}
createRoot(document.getElementById('root')!).render(<App />)
