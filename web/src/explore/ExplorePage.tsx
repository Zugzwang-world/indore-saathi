// /explore (B8): the compact Rajwada circle in 3D, full screen (RajwadaScene without onMission, so its mission card
// links to /?chapter=3). On a phone (no 3D on phones in this run) it shows the loop recorded from the desktop scene
// (scripts/scene/record_loop.py) and the way into the mission. three.js loads only inside RajwadaScene's own chunk.
// ?embed=1 shows the scene embedded in a scrolling page, as the story's chapter 2 does (a rehearsal of that mode).
import { useEffect, useState } from 'react'
import './explore.css'
import { MISSION_EVENT, type MissionDetail } from '../../shared/types'
import RajwadaScene from './RajwadaScene'

// ?reel=1 is the recorder's phone-sized frame of the desktop scene (scripts/scene/record_loop.py)
const isDesktop = () => typeof window !== 'undefined' &&
  ((matchMedia('(pointer: fine)').matches && innerWidth >= 900) || new URLSearchParams(location.search).has('reel'))

export default function ExplorePage() {
  const [desktop] = useState(isDesktop)
  const [q] = useState(() => new URLSearchParams(location.search))
  // ?offer=unlocked shows the stall's offer as the story shows it after the fix (for screenshots and rehearsal)
  const offer = q.get('offer') === 'unlocked'
  if (desktop && q.has('embed')) return <Embedded offer={offer} />
  if (desktop) return <RajwadaScene offerUnlocked={offer} />
  return (
    <main className="ex-loop">
      <video src="/3d/story-loop.mp4" poster="/3d/story-loop.jpg" autoPlay muted loop playsInline preload="metadata" />
      <h1>Rajwada, Indore</h1>
      <span className="rz-badge">Stylised 3D, not to scale</span>
      <p>The walk round Rajwada is in 3D on a laptop. Here, the square at night, the food stall, and the mission marker.</p>
      <a className="rz-go" href="/?chapter=3">Start the mission</a>
    </main>
  )
}

function Embedded({ offer }: { offer: boolean }) {
  const [got, setGot] = useState<string[]>([])
  const note = (s: string) => setGot((g) => [...g, s])
  useEffect(() => {
    const on = (e: Event) => setGot((g) => [...g, `window ${MISSION_EVENT}: ${JSON.stringify((e as CustomEvent<MissionDetail>).detail)}`])
    addEventListener(MISSION_EVENT, on)
    return () => removeEventListener(MISSION_EVENT, on)
  }, [])
  return (
    <main className="ex-embed">
      <p className="ex-embed-note">Chapter 1 would be here. Scroll with the wheel or the keys: the scene takes keys only after "Click to play".</p>
      <RajwadaScene embedded offerUnlocked={offer} onMission={(d) => note(`onMission: ${d.place_id}`)} />
      <ol className="ex-embed-log" aria-live="polite">{got.map((g, i) => <li key={i}>{g}</li>)}</ol>
      <p className="ex-embed-note">Chapter 3 would be here.</p>
    </main>
  )
}
