// /explore (B8): the compact Rajwada circle in 3D, full screen (RajwadaScene without onMission, so its mission card
// links to /?chapter=3). On a phone (no 3D on phones in this run) it shows the loop recorded from the desktop scene
// (scripts/scene/record_loop.mjs) and the way into the mission. three.js loads only inside RajwadaScene's own chunk.
import { useState } from 'react'
import './explore.css'
import RajwadaScene from './RajwadaScene'

const isDesktop = () => typeof window !== 'undefined' && matchMedia('(pointer: fine)').matches && innerWidth >= 900

export default function ExplorePage() {
  const [desktop] = useState(isDesktop)
  // ?offer=unlocked shows the stall's offer as the story shows it after the fix (for screenshots and rehearsal)
  const [offer] = useState(() => new URLSearchParams(location.search).get('offer') === 'unlocked')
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
