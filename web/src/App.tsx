// The pages, picked by location.pathname. Each page loads on its own, so the chat on a phone never downloads the map.
import { lazy, Suspense, useEffect } from 'react'
import { Link, useLocation, useRoom, withRoom } from './lib/router'
import { Mark } from './components/bits'

const MapPage = lazy(() => import('./pages/MapPage'))
const ChatPage = lazy(() => import('./pages/ChatPage'))
const HowPage = lazy(() => import('./pages/HowPage'))
const PresenterPage = lazy(() => import('./pages/PresenterPage'))
const OfficialPage = lazy(() => import('./pages/OfficialPage'))
const MemoryPage = lazy(() => import('./pages/MemoryPage'))
const TourPage = lazy(() => import('./pages/TourPage'))
const ExplorePage = lazy(() => import('./explore/ExplorePage'))
const OpsPage = lazy(() => import('./pages/OpsPage'))
const CrewPage = lazy(() => import('./pages/CrewPage'))

const TITLES: Record<string, string> = {
  '/': 'Indore Saathi: the live city map',
  '/chat': 'Talk to Saathi',
  '/how': 'Under the hood: Indore Saathi',
  '/presenter': 'Presenter: Indore Saathi',
  '/official': 'Officials: Indore Saathi',
  '/memory': 'The city remembers: Indore Saathi',
  '/tour': 'The judges\u2019 tour: Indore Saathi',
  '/explore': 'Explore Indore in 3D: Indore Saathi',
  '/ops': 'City Ops: Indore Saathi',
  '/crew': 'Crew: Indore Saathi',
}

function NotFound() {
  const room = useRoom()
  return (
    <main className="not-found">
      <Mark size={44} />
      <h1>This page is not here yet</h1>
      <p>Indore Saathi has the live map, the chat, and a look under the hood.</p>
      <nav>
        <Link className="link" href={withRoom('/', room)}>Live map</Link>
        <Link className="link" href={withRoom('/chat', room)}>Saathi chat</Link>
        <Link className="link" href={withRoom('/how', room)}>Under the hood</Link>
      </nav>
    </main>
  )
}

export default function App() {
  const { path } = useLocation()
  useEffect(() => { document.title = TITLES[path] ?? 'Indore Saathi' }, [path])
  let page
  switch (path) {
    case '/': page = <MapPage />; break
    case '/chat': page = <ChatPage />; break
    case '/how': page = <HowPage />; break
    case '/presenter': page = <PresenterPage />; break
    case '/official': page = <OfficialPage />; break
    case '/memory': page = <MemoryPage />; break
    case '/tour': page = <TourPage />; break
    case '/explore': page = <ExplorePage />; break
    case '/ops': page = <OpsPage />; break
    case '/crew': page = <CrewPage />; break
    default: page = <NotFound />
  }
  return <Suspense fallback={<div className="page-loading">Loading Saathi…</div>}>{page}</Suspense>
}
