// Stub on main (Coordinator, night run): the lane that owns this page replaces this file.
// Contract: contract/README.md and web/shared/types.ts.
import { Link, useRoom, withRoom } from '../lib/router'
import { Mark } from '../components/bits'

export default function OfficialPage() {
  const room = useRoom()
  return (
    <main className="not-found">
      <Mark size={44} />
      <h1>The officials’ dashboard is being built</h1>
      <p>Meanwhile, the live map and the Saathi chat work.</p>
      <nav>
        <Link className="link" href={withRoom('/', room)}>Live map</Link>
        <Link className="link" href={withRoom('/chat', room)}>Saathi chat</Link>
      </nav>
    </main>
  )
}
