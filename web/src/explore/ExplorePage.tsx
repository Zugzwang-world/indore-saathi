// /explore (B5): a light 3D layer over two real Indore places, Rajwada and the Brilliant Convention Centre, with the
// Saathi chat one key away. A lazy route: three.js and the models load only here, never on /, /chat or /tour.
// Desktop only; a phone gets a card with a link to the map. Stylised 3D, not to scale (OSM footprints, guessed heights).
//
// Keys: WASD or the arrows walk (Shift runs), drag to look, wheel to zoom; Space opens the chat (room demo);
// F opens fast travel; H plays Rajwada's story when you are near its gate; R rides an auto; Esc closes a panel or hops off.
// Live data: /api/map polled every 4 s; pins near the place float as markers in their kind colours with their counts,
// simulated pins hollow and labelled as on the map, and up to 12 figures gather round each pin.
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import './explore.css'
import { ROOM_RE, type Kind, type PublicPin } from '../../shared/types'
import { getMap, type Source } from '../lib/api'
import { pollVisible } from '../lib/poll'
import { Link, useLocation, withRoom } from '../lib/router'
import { getUserId } from '../lib/store'
import { places } from '../lib/content'
import { KIND_COLOR } from '../lib/look'
import { storyAsk, storyLang } from '../components/tour/story'
import { drawMiniMap, drawRoute, type RouteData } from './minimap'
import type { ExploreWorld, PlaceId } from './world'

const Chat = lazy(() => import('../pages/ChatPage').then((m) => ({ default: m.Chat })))

const NAME: Record<PlaceId, string> = { rajwada: 'Rajwada', bcc: 'Brilliant Convention Centre' }
const OTHER: Record<PlaceId, PlaceId> = { rajwada: 'bcc', bcc: 'rajwada' }
const MOVE = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'])

const isDesktop = () => typeof window !== 'undefined' && matchMedia('(pointer: fine)').matches && innerWidth >= 900

function editable(t: EventTarget | null): boolean {
  const el = t as HTMLElement | null
  return !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(el.tagName))
}

export default function ExplorePage() {
  const { search } = useLocation()
  const room = useMemo(() => {
    const r = search.get('room')
    return r && r !== 'city' && ROOM_RE.test(r) ? r : 'demo'
  }, [search])
  const [desktop] = useState(isDesktop)
  if (!desktop) {
    return (
      <main className="ex-phone">
        <div className="ex-phone-card">
          <h1>3D explore is for desktop</h1>
          <p>Open this page on a laptop or desktop to walk round Rajwada and the Brilliant Convention Centre in 3D.</p>
          <p>On a phone, the live city map shows the same reports.</p>
          <Link className="btn" href={withRoom('/map', room)}>Open the live map</Link>
        </div>
      </main>
    )
  }
  return <Explore room={room} />
}

function Explore({ room }: { room: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const mini = useRef<HTMLCanvasElement>(null)
  const routeCv = useRef<HTMLCanvasElement>(null)
  const world = useRef<ExploreWorld>(undefined)
  const user = useMemo(getUserId, [])
  const [progress, setProgress] = useState<{ f: number; label: string }>({ f: 0, label: 'Loading the 3D city' })
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [place, setPlace] = useState<PlaceId>('rajwada')
  const [chat, setChat] = useState(false)
  const [ask, setAsk] = useState<{ text: string; n: number }>()
  const [nearStory, setNearStory] = useState(false)
  const [riding, setRiding] = useState(false)
  const [travel, setTravel] = useState(false)
  const [moving, setMoving] = useState(0) // 0 idle; >0 the travel's progress
  const [fade, setFade] = useState(false)
  const [source, setSource] = useState<Source>()
  const [shown, setShown] = useState(0)
  const [fps, setFps] = useState(0)
  const showFps = useMemo(() => new URLSearchParams(location.search).has('fps'), [])
  const pinsRef = useRef<PublicPin[]>([])
  useEffect(() => { world.current?.setPhone(chat) }, [chat])
  const chatRef = useRef(false)
  chatRef.current = chat

  // ---- the world: three.js loads here, on the client, after the page is up
  useEffect(() => {
    let w: ExploreWorld | undefined
    let alive = true
    let frame = 0
    import('./world')
      .then(({ ExploreWorld }) => {
        if (!alive || !canvas.current) return
        w = new ExploreWorld(canvas.current, {
          onProgress: (f, label) => setProgress({ f, label }),
          onNear: ({ story }) => setNearStory(story),
          onRide: (r) => setRiding(r),
          onFrame: (ww) => {
            if (++frame % 4 !== 0 || !mini.current) return
            const p = ww.places.get(ww.current)
            if (!p) return
            const dots = pinsRef.current
              .map((pin) => {
                const [x, y] = [
                  (pin.lon - p.meta.lon) * Math.cos((p.meta.lat * Math.PI) / 180) * 111320,
                  (pin.lat - p.meta.lat) * 110540,
                ]
                return { x, y, color: KIND_COLOR[pin.kind as Kind], hollow: pin.simulated }
              })
              .filter((d) => Math.hypot(d.x, d.y) < p.meta.radius_m)
            drawMiniMap(mini.current, p.meta, { x: ww.hero.position.x, y: -ww.hero.position.z, yaw: ww.heroYaw }, dots)
            if (frame % 60 === 0) { setFps(Math.round(ww.fps)); setShown(ww.pinsShown) }
          },
        })
        world.current = w
        const q = new URLSearchParams(location.search)
        if (q.has('debug')) (window as unknown as { __explore?: ExploreWorld }).__explore = w
        if (pinsRef.current.length) w.setPins(pinsRef.current)
        return w.load().then(() => {
          if (!alive) return
          if (q.get('place') === 'bcc') { w?.setPlace('bcc'); setPlace('bcc') } // ?place=bcc starts at the venue
          setReady(true)
          canvas.current?.focus()
        })
      })
      .catch((e: unknown) => {
        console.error(e)
        if (alive) setError('The 3D city could not load in this browser.')
      })
    const onResize = () => w?.resize()
    addEventListener('resize', onResize)
    return () => {
      alive = false
      removeEventListener('resize', onResize)
      w?.dispose()
      world.current = undefined
    }
  }, [])

  // ---- live pins for the room
  useEffect(() => {
    return pollVisible(async () => {
      const r = await getMap(room)
      pinsRef.current = r.data.pins
      setSource(r.source)
      world.current?.setPins(r.data.pins)
    }, 4000)
  }, [room])

  const hearStory = useCallback(() => {
    const raj = places.find((p) => p.id === 'rajwada')
    if (!raj) return
    setAsk((a) => ({ text: storyAsk(raj, storyLang()), n: (a?.n ?? 0) + 1 }))
    setChat(true)
  }, [])

  const go = useCallback((to: PlaceId) => {
    if (moving || !world.current?.places.has(to)) return
    setFade(true)
    const t0 = performance.now()
    const D = 1400
    const tick = () => {
      const p = Math.min(1, (performance.now() - t0) / D)
      setMoving(Math.max(0.001, p))
      if (p < 1) requestAnimationFrame(tick)
      else {
        world.current?.setPlace(to)
        setPlace(to)
        setMoving(0)
        setTravel(false)
        setTimeout(() => setFade(false), 60)
        canvas.current?.focus()
      }
    }
    setTimeout(() => requestAnimationFrame(tick), 250)
  }, [moving])

  // ---- keys
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (world.current?.riding) { world.current.stopRide(); return }
        if (chatRef.current) setChat(false)
        setTravel(false)
        canvas.current?.focus()
        return
      }
      if (editable(e.target) || e.metaKey || e.ctrlKey || e.altKey) return
      if (!readyRef.current) return // nothing to open or travel to until the city has loaded
      if (e.repeat && !MOVE.has(e.code)) return // a held key toggles once
      if (e.code === 'Space') {
        e.preventDefault()
        setChat((c) => !c)
        return
      }
      if (e.code === 'KeyF') { setTravel((t) => !t); return }
      if (e.code === 'KeyR') { if (world.current?.riding) world.current.stopRide(); else world.current?.startRide(); return }
      if (e.code === 'KeyH' && nearStoryRef.current) { hearStory(); return }
      if (e.code === 'Enter' && travelRef.current) { go(OTHER[placeRef.current]); return }
      if (MOVE.has(e.code)) {
        if (e.code.startsWith('Arrow')) e.preventDefault()
        world.current?.setKey(e.code, true)
      }
    }
    const up = (e: KeyboardEvent) => { if (MOVE.has(e.code)) world.current?.setKey(e.code, false) }
    const blur = () => world.current?.clearKeys()
    addEventListener('keydown', down)
    addEventListener('keyup', up)
    addEventListener('blur', blur)
    return () => {
      removeEventListener('keydown', down)
      removeEventListener('keyup', up)
      removeEventListener('blur', blur)
    }
  }, [go, hearStory])
  const readyRef = useRef(false)
  readyRef.current = ready
  const nearStoryRef = useRef(false)
  nearStoryRef.current = nearStory
  const travelRef = useRef(false)
  travelRef.current = travel
  const placeRef = useRef<PlaceId>('rajwada')
  placeRef.current = place

  // ---- the route map, while fast travel is open
  useEffect(() => {
    if (!travel || !routeCv.current) return
    const r = world.current?.route as RouteData | undefined
    if (r) drawRoute(routeCv.current, r, place, moving)
  }, [travel, place, moving])

  const routeKm = (world.current?.route?.route_m ?? 7090) / 1000

  return (
    <div className="explore">
      <canvas ref={canvas} className="ex-canvas" tabIndex={0} aria-label={`3D view of ${NAME[place]}. Walk with W A S D or the arrow keys.`} />

      <header className="ex-head">
        <Link className="ex-back" href={withRoom('/map', room === 'demo' ? 'demo' : room)} aria-label="Back to the live map">←</Link>
        <div>
          <h1>{NAME[place]}</h1>
          <p>
            <span className="ex-badge">Stylised 3D, not to scale</span>
            <span className="ex-room">Live reports from the {room} room{source === 'fixture' ? ' (sample data)' : ''}</span>
          </p>
        </div>
      </header>

      <aside className="ex-legend" aria-label="Legend" hidden={chat}>
        <span><i className="dot" /> live report</span>
        <span><i className="ring" /> simulated (seeded) report</span>
        <span>{shown} {shown === 1 ? 'pin' : 'pins'} here; figures stand for reports, up to 12</span>
      </aside>

      <canvas ref={mini} className="ex-mini" aria-label="Mini-map of this place, north up" />

      {ready && !chat && !travel && !riding && (
        <footer className="ex-help">
          <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> walk</span>
          <span><kbd>Shift</kbd> run</span>
          <span>drag to look</span>
          <span><kbd>Space</kbd> Saathi chat</span>
          <span><kbd>F</kbd> fast travel</span>
          <span><kbd>R</kbd> auto ride</span>
        </footer>
      )}

      {riding && (
        <div className="ex-riding" role="status">
          Riding an auto through {NAME[place]} <kbd>Esc</kbd> to hop off
        </div>
      )}

      {ready && nearStory && !chat && !riding && (
        <button type="button" className="ex-story" onClick={hearStory}>
          Hear its story <kbd>H</kbd>
        </button>
      )}

      {chat && (
        <div className="ex-chat">
          <button type="button" className="ex-close" onClick={() => { setChat(false); canvas.current?.focus() }} aria-label="Close the chat">×</button>
          <div className="phone">
            <div className="phone-screen">
              <Suspense fallback={<div className="ex-chat-loading">Opening Saathi…</div>}>
                <Chat key={`${room}:${user}`} room={room} user={user} ask={ask} subtitle="Walking in the 3D city" showMapLink={false} />
              </Suspense>
            </div>
          </div>
        </div>
      )}

      {travel && (
        <div className="ex-travel" role="dialog" aria-label="Fast travel">
          <div className="ex-travel-card">
            <h2>Fast travel</h2>
            <p>{NAME[place]} to {NAME[OTHER[place]]}, about {routeKm.toFixed(1)} km by road.</p>
            <canvas ref={routeCv} className="ex-route" aria-label="Map of the route between Rajwada and the Brilliant Convention Centre" />
            <div className="ex-travel-actions">
              <button type="button" className="btn" onClick={() => go(OTHER[place])} disabled={!!moving}>
                Go to {NAME[OTHER[place]]} <kbd>Enter</kbd>
              </button>
              <button type="button" className="link" onClick={() => setTravel(false)}>Stay here</button>
            </div>
          </div>
        </div>
      )}

      <div className={`ex-fade${fade ? ' on' : ''}`} aria-hidden="true" />

      {!ready && !error && (
        <div className="ex-loading" role="status">
          <b>Building the city…</b>
          <span>{progress.label}</span>
          <div className="ex-bar"><i style={{ width: `${Math.round(progress.f * 100)}%` }} /></div>
        </div>
      )}
      {error && (
        <div className="ex-loading" role="alert">
          <b>{error}</b>
          <Link className="btn" href={withRoom('/map', room)}>Open the live map</Link>
        </div>
      )}
      {showFps && <div className="ex-fps">{fps} fps</div>}
    </div>
  )
}
