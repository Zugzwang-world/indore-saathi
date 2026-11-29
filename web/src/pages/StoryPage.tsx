// `/` the story (B8; docs/briefs/B8-story-site.md). STUB from the B8 lead: the SITE lane builds the six chapters, the
// rail, the infographics, the live panels in the sandbox and "Do it for me". Takes ?room= (the stage uses `demo`, the
// verifier a `t-*` room); otherwise each browser gets its own sandbox (lib/tour.ts sandboxRoom). ?chapter=N jumps there.
import { ROOM_RE } from '../../shared/types'
import { sandboxRoom } from '../lib/tour'

export const CHAPTERS = [
  { id: 1, name: 'Land' },
  { id: 2, name: 'Explore' },
  { id: 3, name: 'Report' },
  { id: 4, name: 'Together' },
  { id: 5, name: 'The city acts' },
  { id: 6, name: 'The city learns' },
] as const

export function storyRoom(): string {
  const asked = new URLSearchParams(location.search).get('room') ?? ''
  return ROOM_RE.test(asked) && asked !== 'city' ? asked : sandboxRoom()
}

export default function StoryPage() {
  const room = storyRoom()
  return (
    <main className="story-stub" style={{ padding: 24 }}>
      <h1>Indore&rsquo;s living map</h1>
      <p>Explore the city, report in your own voice, and a city that learns to fix things before you complain.</p>
      <ol>{CHAPTERS.map((c) => <li key={c.id}>{c.name}</li>)}</ol>
      <p className="muted">Room {room}. The story is being built.</p>
    </main>
  )
}
