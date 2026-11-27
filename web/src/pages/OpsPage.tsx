// /ops: City Ops, the official's chat with the chief agent and the department agents (B7). A stub from the B7 lead;
// the OPS-UI lane builds it: phone first (the City Ops group, one tap into each agent's chat, hold-to-talk, voice
// replies, proposal and task cards), and on a desktop the phone frame beside the map with the task markers.
import { useRoom } from '../lib/router'

export default function OpsPage() {
  const room = useRoom()
  return <main className="not-found"><h1>City Ops</h1><p>Room {room}. Being built (B7, OPS-UI lane).</p></main>
}
