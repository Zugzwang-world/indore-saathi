// The slim bar over /official and /memory: the mark, the page's name, the room, and the way to the other pages.
import { Link, withRoom } from '../../lib/router'
import { Mark } from '../bits'
import './officials.css'

const PAGES = [
  { path: '/official', name: 'Officials' },
  { path: '/ops', name: 'City Ops' },
  { path: '/memory', name: 'The city remembers' },
  { path: '/', name: 'Live map' },
  { path: '/chat', name: 'Saathi chat' },
] as const

export function PageBar({ title, room, path }: { title: string; room: string; path: string }) {
  return (
    <header className="pbar">
      <Mark size={32} />
      <h1>{title}</h1>
      <span className="room-chip">room {room}</span>
      <nav aria-label="Pages">
        {PAGES.filter((p) => p.path !== path).map((p) => (
          <Link key={p.path} href={withRoom(p.path, room)}>{p.name}</Link>
        ))}
      </nav>
    </header>
  )
}
