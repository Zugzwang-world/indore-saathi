// Chapter 2's live panel. Desktop: the compact Rajwada scene (the SCENE lane's), three.js loaded only once the chapter
// is near. Phone: the recorded loop with its poster (a drawn still until the files exist), the stall as a 2D card and
// "Start the mission". The 3D scene shows no complaints: its mission marker hands the place to chapter 3.
// B9: Space opens the hero's phone (Saathi as a tour guide); the chapter's infographic is the slider of four motion
// infographics on what the game solves (ExploreGraphic), in place of the how-to-play plan.
import { lazy, Suspense, useState } from 'react'
import type { MissionDetail } from '../../../shared/types'
import { STORY_PLACE_ID, STORY_PLACE_LABEL } from '../../../shared/types'
import { StallCard } from './Stall'
import { G } from './glyphs'
import { PanelBoundary } from './PanelBoundary'
import { GameSlider } from './scene/GameSlider'

/** Chapter 2's infographic: the slider (B9). */
export const ExploreGraphic = GameSlider

const RajwadaScene = lazy(() => import('../../explore/RajwadaScene'))
const GuideSheet = lazy(() => import('./scene/GuideSheet'))

export const missionDetail = (): MissionDetail => ({ mission: 'register_complaint', place_id: STORY_PLACE_ID, place_label: STORY_PLACE_LABEL })
/** "Start the mission" outside the scene: the same hand-off the marker makes (the page also hears the window event). */
export function startMission(onMission: (d: MissionDetail) => void) {
  onMission(missionDetail())
}

export function ExplorePanel({ phone, live, onMission, room }: { phone: boolean; live: boolean; onMission: (d: MissionDetail) => void; room?: string }) {
  if (phone) return <PhoneLoop live={live} onMission={onMission} room={room} />
  return (
    <div className="s-scene">
      <div className="s-scene-box">
        {live ? (
          <PanelBoundary name="scene">
            <Suspense fallback={<SceneWait />}>
              <RajwadaScene embedded onMission={onMission} room={room} />
            </Suspense>
          </PanelBoundary>
        ) : <SceneWait />}
      </div>
      {/* The scene's own HUD carries "Stylised 3D, not to scale". */}
      <div className="s-scene-bar">
        <span className="s-scene-keys">W A S D or click to walk. E to talk. Space to ask Saathi.</span>
        <button type="button" className="btn ghost" onClick={() => startMission(onMission)}>Skip to the mission</button>
      </div>
    </div>
  )
}

function SceneWait() {
  return <div className="s-scene-wait" role="status"><p className="wait">Loading Rajwada in 3D</p></div>
}

/** The phone's chapter 2: a short loop recorded from the desktop scene, never 3D on a phone. */
function PhoneLoop({ live, onMission, room }: { live: boolean; onMission: (d: MissionDetail) => void; room?: string }) {
  const [video, setVideo] = useState(true)
  const [poster, setPoster] = useState(true)
  const [guide, setGuide] = useState(false)
  return (
    <div className="s-loop">
      <div className="s-loop-box">
        {/* A quiet still underneath: it shows until (or unless) the poster and the loop load. */}
        <div className="s-loop-still" aria-hidden="true"><G name="palace" size={56} stroke={1.3} /><span>Rajwada at night</span></div>
        {poster && <img className="s-loop-poster" src="/3d/story-loop.jpg" alt="" loading="lazy" onError={() => setPoster(false)} />}
        {/* The loop downloads only once chapter 2 is in view (`live`); until then, nothing but the lazy poster. */}
        {live && video && (
          <video className="s-loop-video" src="/3d/story-loop.mp4" poster={poster ? '/3d/story-loop.jpg' : undefined}
            autoPlay muted loop playsInline preload="none" aria-label="A short loop of the Rajwada scene: the auto arrives, the stall, the mission marker"
            onError={() => setVideo(false)} />
        )}
        <span className="honest-tag over">Stylised 3D, not to scale</span>
      </div>
      {/* B9: the guide is 2D, so a phone gets it too, as a sheet */}
      <button type="button" className="btn ghost s-ask-guide" onClick={() => setGuide(true)}>
        <G name="phone" size={18} />Ask Saathi about Rajwada
      </button>
      {guide && <Suspense fallback={null}><GuideSheet room={room ?? 'demo'} onClose={() => setGuide(false)} /></Suspense>}
      <StallCard />
      <button type="button" className="btn primary big s-mission" onClick={() => startMission(onMission)}>
        <G name="marker" size={20} />Start the mission
      </button>
    </div>
  )
}
