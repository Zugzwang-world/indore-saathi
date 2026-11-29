// B8 stub with fixed props (the SCENE lane builds it): the compact Rajwada circle in 3D. Embedded in the story's chapter
// 2 on a desktop, and full screen on /explore. No pins, counts or complaint UI inside 3D. The mission marker's title
// card ("MISSION: Register a complaint") calls onMission and dispatches MISSION_EVENT on window with the same detail;
// outside the story (no onMission) the card links to `/?chapter=3`.
import { MISSION_EVENT, STORY_PLACE_ID, STORY_PLACE_LABEL, type MissionDetail } from '../../shared/types'

export interface RajwadaSceneProps {
  /** In the story's chapter panel (true) or full screen on /explore. */
  embedded?: boolean
  onMission?: (d: MissionDetail) => void
  /** The stall's offer shows as unlocked (the story passes the points state). */
  offerUnlocked?: boolean
}

export default function RajwadaScene({ embedded, onMission }: RajwadaSceneProps) {
  const go = () => {
    const detail: MissionDetail = { mission: 'register_complaint', place_id: STORY_PLACE_ID, place_label: STORY_PLACE_LABEL }
    window.dispatchEvent(new CustomEvent(MISSION_EVENT, { detail }))
    if (onMission) onMission(detail)
    else location.href = '/?chapter=3'
  }
  return (
    <div className={embedded ? 'rajwada-scene embedded' : 'rajwada-scene'}>
      <p>Rajwada in 3D (being built).</p>
      <button className="btn primary" onClick={go}>MISSION: Register a complaint</button>
    </div>
  )
}
