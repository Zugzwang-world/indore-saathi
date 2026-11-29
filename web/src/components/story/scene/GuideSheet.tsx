// The guide on a phone (B9 SCENE lane): the same GuidePhone as the 3D scene's, as a sheet over the page, since the
// phone's chapter 2 shows the recorded loop instead of 3D. Loaded only when opened.
import { useEffect } from 'react'
import { GuidePhone } from './GuidePhone'
import './guide.css'

export default function GuideSheet({ room, onClose }: { room: string; onClose: () => void }) {
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [])
  return (
    <div className="gp-sheet" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <GuidePhone room={room} onClose={onClose} />
    </div>
  )
}
