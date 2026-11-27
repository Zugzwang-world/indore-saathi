// /crew?team=<agent id>: a field crew's chat with its department agent (B7). A stub from the B7 lead; the CREW-UI lane
// builds it: the task card with the place and a map pin, replies by voice or text, Done with a photo (upload, or one of
// the two sample photos), and the AI photo check's verdict.
import { useLocation, useRoom } from '../lib/router'

export default function CrewPage() {
  const room = useRoom()
  const team = useLocation().search.get('team') ?? 'sanitation'
  return <main className="not-found"><h1>Crew: {team}</h1><p>Room {room}. Being built (B7, CREW-UI lane).</p></main>
}
