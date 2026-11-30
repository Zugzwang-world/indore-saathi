// The pages, picked by location.pathname. Each page loads on its own, so the chat on a phone never downloads the map.
// B8: `/` is the story (StoryPage); the live map moved to `/map`; `/tour` lands on the story with its query kept. The
// working tools keep their URLs, each with a small "Back to the story" link, but they are not in the story's menu.
import { lazy, Suspense, useEffect } from 'react'
import { Link, useLocation, useRoom, withRoom } from './lib/router'
import { Mark } from './components/bits'

const StoryPage = lazy(() => import('./pages/StoryPage'))
const MapPage = lazy(() => import('./pages/MapPage'))
const ChatPage = lazy(() => import('./pages/ChatPage'))
const HowPage = lazy(() => import('./pages/HowPage'))
const PresenterPage = lazy(() => import('./pages/PresenterPage'))
const OfficialPage = lazy(() => import('./pages/OfficialPage'))
const MemoryPage = lazy(() => import('./pages/MemoryPage'))
const ExplorePage = lazy(() => import('./explore/ExplorePage'))
const OpsPage = lazy(() => import('./pages/OpsPage'))
const CrewPage = lazy(() => import('./pages/CrewPage'))
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'))

const TITLES: Record<string, string> = {
  '/': 'Indore Saathi: explore the city, report in your own voice',
  '/map': 'Indore Saathi: the live city map',
  '/chat': 'Talk to Saathi',
  '/how': 'Under the hood: Indore Saathi',
  '/presenter': 'Presenter: Indore Saathi',
  '/official': 'Officials: Indore Saathi',
  '/memory': 'The city remembers: Indore Saathi',
  '/explore': 'Explore Rajwada in 3D: Indore Saathi',
  '/ops': 'City Ops: Indore Saathi',
  '/crew': 'Crew: Indore Saathi',
  '/privacy': 'Privacy: Indore Saathi',
}

/** The tools that keep their URLs outside the story; each shows the small "Back to the story" link. */
const TOOLS = new Set(['/map', '/chat', '/ops', '/crew', '/official', '/memory', '/how', '/explore', '/presenter'])

/** `/tour` (B3) lands on the story, keeping its query (`?room=t-xxxxxx`, `?chapter=`). Runs before the first render. */
function redirectTour() {
  const p = location.pathname.replace(/\/+$/, '')
  if (p === '/tour') history.replaceState(history.state, '', `/${location.search}${location.hash}`)
}
redirectTour()

/** A small fixed link back to `/`. Hidden when the page is embedded (an iframe) so the story's own panels never show it.
 *  A demo or tour room travels along; `city` does not (the story makes its own sandbox). */
function BackToStory({ path }: { path: string }) {
  const room = useRoom()
  if (typeof window !== 'undefined' && window.top !== window.self) return null
  const keep = room === 'demo' || room.startsWith('t-') ? room : 'city'
  return (
    <Link className={`back-story at-${path.slice(1)}`} href={withRoom('/', keep)} aria-label="Back to the story" title="Back to the story">
      <span aria-hidden="true">←</span> Back to the story
    </Link>
  )
}

function NotFound() {
  const room = useRoom()
  return (
    <main className="not-found">
      <Mark size={44} />
      <h1>This page is not here yet</h1>
      <p>Indore Saathi has the story, the live map and the chat.</p>
      <nav>
        <Link className="link" href={withRoom('/', room)}>The story</Link>
        <Link className="link" href={withRoom('/map', room)}>Live map</Link>
        <Link className="link" href={withRoom('/chat', room)}>Saathi chat</Link>
      </nav>
    </main>
  )
}

export default function App() {
  const { path } = useLocation()
  useEffect(() => { document.title = TITLES[path] ?? 'Indore Saathi' }, [path])
  let page
  switch (path) {
    case '/': page = <StoryPage />; break
    case '/tour': page = <StoryPage />; break
    case '/map': page = <MapPage />; break
    case '/chat': page = <ChatPage />; break
    case '/how': page = <HowPage />; break
    case '/presenter': page = <PresenterPage />; break
    case '/official': page = <OfficialPage />; break
    case '/memory': page = <MemoryPage />; break
    case '/explore': page = <ExplorePage />; break
    case '/ops': page = <OpsPage />; break
    case '/crew': page = <CrewPage />; break
    case '/privacy': page = <PrivacyPage />; break
    default: page = <NotFound />
  }
  return (
    <Suspense fallback={<div className="page-loading">Loading Saathi…</div>}>
      {page}
      {TOOLS.has(path) && <BackToStory path={path} />}
    </Suspense>
  )
}
