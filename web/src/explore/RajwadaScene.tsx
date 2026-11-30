// B8 SCENE lane: the compact Rajwada circle in 3D. Embedded in the story's chapter 2 on a desktop, and full screen on
// /explore. The hero arrives by auto, walks the circle (WASD or arrows, click to walk, drag to look), hears Rajwada's
// story at the gate, talks to the stall owner (E), and steps into the yellow mission marker: the title card
// "MISSION: Register a complaint" then calls onMission and dispatches MISSION_EVENT on window with the same detail;
// outside the story (no onMission) the card links to `/?chapter=3`. No pins, counts or complaint UI inside 3D.
// three.js and the models load only when this mounts (./circle is a dynamic import). Every stall word comes from
// web/content/story/stall.json, the signboard and menu board included (painted on canvases at runtime).
import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import './explore.css'
import { MISSION_EVENT, STORY_PLACE_ID, STORY_PLACE_LABEL, type MissionDetail, type StallContent } from '../../shared/types'
import stallRaw from '../../content/story/stall.json'
import { places } from '../lib/content'
import type { Near, Paint, RajwadaWorld } from './circle'
import { GuidePhone } from '../components/story/scene/GuidePhone'
import { ROOM_RE } from '../../shared/types'

export interface RajwadaSceneProps {
  /** In the story's chapter panel (true) or full screen on /explore. */
  embedded?: boolean
  onMission?: (d: MissionDetail) => void
  /** The sandbox room the guide's questions count against (else ?room=, else demo). */
  room?: string
}

const stall = stallRaw as unknown as StallContent
const DISPLAY = '"Oswald", "Avenir Next Condensed", "Arial Narrow", "Roboto Condensed", Impact, sans-serif'
const HINDI = '"Noto Sans Devanagari", "Kohinoor Devanagari", "Nirmala UI", sans-serif'
const MOVE = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'])
const STORY_AUDIO = { en: '/audio/story/rajwada-story-en.mp3', hi: '/audio/story/rajwada-story-hi.mp3' }

type Panel = 'talk' | 'story' | 'guide' | null
type Debug = { world: RajwadaWorld; reelDone: boolean; state: () => object }

/** The owner's lines in Hinglish, in order (the greeting first), each with its English line (`<id>-en`) under it. */
const DIALOGUE = (() => {
  const hl = stall.lines.filter((l) => l.lang === 'hinglish')
  return (hl.length ? hl : stall.lines.slice(0, 1)).map((line) => ({ line, en: stall.lines.find((x) => x.id === `${line.id}-en`) }))
})()
const VOICE_LABEL = (stall as StallContent & { voice_label?: string }).voice_label ?? 'Synthetic voice'

function paintSign(c: HTMLCanvasElement) {
  c.width = 1024
  c.height = 285
  const g = c.getContext('2d')!
  const gr = g.createLinearGradient(0, 0, 0, c.height)
  gr.addColorStop(0, '#8f1f1a')
  gr.addColorStop(1, '#5e1212')
  g.fillStyle = gr
  g.fillRect(0, 0, c.width, c.height)
  g.strokeStyle = '#f2a93b'
  g.lineWidth = 14
  g.strokeRect(7, 7, c.width - 14, c.height - 14)
  g.strokeStyle = 'rgba(255, 236, 200, 0.55)'
  g.lineWidth = 3
  g.strokeRect(24, 24, c.width - 48, c.height - 48)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const fit = (text: string, font: (px: number) => string, px: number, max: number) => {
    let s = px
    g.font = font(s)
    while (g.measureText(text).width > max && s > 20) { s -= 4; g.font = font(s) }
  }
  fit(stall.name_hi, (px) => `700 ${px}px ${HINDI}`, 118, c.width - 110)
  g.fillStyle = '#ffe7b0'
  g.shadowColor = 'rgba(0,0,0,0.45)'
  g.shadowBlur = 8
  g.fillText(stall.name_hi, c.width / 2, 118)
  fit(stall.name_en.toUpperCase(), (px) => `600 ${px}px ${DISPLAY}`, 56, c.width - 140)
  g.fillStyle = '#ffc15c'
  g.fillText(stall.name_en.toUpperCase(), c.width / 2, 222)
}

function paintMenu(c: HTMLCanvasElement) {
  c.width = 512
  c.height = 500
  const g = c.getContext('2d')!
  g.fillStyle = '#1f3a2c'
  g.fillRect(0, 0, c.width, c.height)
  g.strokeStyle = '#a07a52'
  g.lineWidth = 12
  g.strokeRect(6, 6, c.width - 12, c.height - 12)
  g.fillStyle = '#f5ecd6'
  g.textBaseline = 'alphabetic'
  g.textAlign = 'center'
  g.font = `600 46px ${DISPLAY}`
  g.fillText('MENU', c.width / 2, 74)
  const n = Math.max(1, stall.menu.length)
  const step = Math.min(96, 360 / n)
  stall.menu.forEach((m, i) => {
    const y = 140 + i * step
    g.textAlign = 'left'
    g.font = `600 34px ${HINDI}`
    g.fillStyle = '#fff6e0'
    g.fillText(m.name_hi, 36, y)
    g.font = `400 22px ${DISPLAY}`
    g.fillStyle = '#d8ccb4'
    g.fillText(m.name_en, 36, y + 28)
    g.textAlign = 'right'
    g.font = `600 38px ${DISPLAY}`
    g.fillStyle = '#ffd27a'
    g.fillText(`₹${m.price_inr}`, c.width - 36, y + 8)
  })
}

function paintMission(c: HTMLCanvasElement) {
  c.width = 512
  c.height = 150
  const g = c.getContext('2d')!
  g.clearRect(0, 0, c.width, c.height)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `700 92px ${DISPLAY}`
  g.lineWidth = 10
  g.strokeStyle = 'rgba(30, 18, 4, 0.85)'
  g.strokeText('MISSION', c.width / 2, 64)
  g.fillStyle = '#ffd04a'
  g.fillText('MISSION', c.width / 2, 64)
  g.beginPath() // a small chevron pointing down to the marker
  g.moveTo(c.width / 2 - 18, 122)
  g.lineTo(c.width / 2 + 18, 122)
  g.lineTo(c.width / 2, 142)
  g.closePath()
  g.fill()
}

/** Typing in a field is never a game key; Enter and Space on a focused link or button activate it, as usual. */
function skipKey(code: string, target: EventTarget | null) {
  const el = target as HTMLElement | null
  if (el?.closest?.('input, textarea, select')) return true
  return (code === 'Enter' || code === 'Space') && !!el?.closest?.('a, button')
}

function Key({ k }: { k: string }) {
  return <kbd className="rz-key">{k}</kbd>
}

export default function RajwadaScene({ embedded, onMission, room }: RajwadaSceneProps) {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const world = useRef<RajwadaWorld>(undefined)
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [active, setActive] = useState(!embedded) // embedded: keys act only while the scene has focus
  const [near, setNear] = useState<Near>(null)
  const [panel, setPanel] = useState<Panel>(null)
  const [card, setCard] = useState(false)
  const [arrived, setArrived] = useState(false)
  const [moved, setMoved] = useState(false)
  const [storyLang, setStoryLang] = useState<'en' | 'hi'>('en')
  const [voiceMissing, setVoiceMissing] = useState<Record<string, boolean>>({})
  const [talkIdx, setTalkIdx] = useState(0)
  const [reelAsk, setReelAsk] = useState<string>()
  const audio = useRef<HTMLAudioElement>(undefined)
  const timers = useRef<{ at: number; fn: () => void }[]>([])
  const now = useRef(0)
  const panelRef = useRef<Panel>(null)
  panelRef.current = panel
  const cardRef = useRef(false)
  cardRef.current = card
  const q = useRef(new URLSearchParams(typeof location !== 'undefined' ? location.search : ''))
  const reel = q.current.has('reel')

  /** A timer on the world's clock: it pauses with the scene, and the recorder steps it frame by frame. */
  const after = useCallback((s: number, fn: () => void) => { timers.current.push({ at: now.current + s, fn }) }, [])

  const stopAudio = useCallback(() => { audio.current?.pause(); audio.current = undefined }, [])
  const playAudio = useCallback((src: string | undefined, onEnd?: () => void) => {
    stopAudio()
    if (!src || reel) { if (onEnd) after(4.2, onEnd); return } // the recorder's reel is silent
    const a = new Audio(src)
    let done = false
    const end = () => { if (!done && audio.current === a) { done = true; onEnd?.() } }
    a.onerror = () => { setVoiceMissing((m) => ({ ...m, [src]: true })); if (onEnd) after(4.2, end) }
    a.onended = () => { if (onEnd) after(0.7, end) }
    audio.current = a
    a.play().catch(() => { if (onEnd) after(4.2, end) }) // no file yet, or autoplay refused: the text stays and moves on
  }, [stopAudio, reel, after])

  /** The owner talks through his lines, one after another, each with its voice. */
  const sayLine = useCallback((i: number) => {
    setTalkIdx(i)
    playAudio(DIALOGUE[i]?.line.audio, i + 1 < DIALOGUE.length ? () => { if (panelRef.current === 'talk') sayLine(i + 1) } : undefined)
  }, [playAudio])

  const openPanel = useCallback((p: Panel) => {
    const w = world.current
    if (!w) return
    panelRef.current = p
    if (p === 'talk') { w.setTalk(true); sayLine(0) }
    if (p === 'story') { w.setStory(true); playAudio(STORY_AUDIO[storyLang]) }
    if (p === 'guide') { stopAudio(); w.setGuide(true) }
    setPanel(p)
  }, [playAudio, sayLine, storyLang])

  const closePanel = useCallback(() => {
    const w = world.current
    stopAudio()
    w?.setTalk(false)
    w?.setStory(false)
    w?.setGuide(false)
    setPanel(null)
    if (embedded) root.current?.focus({ preventScroll: true }) // the keys come back to the scene
  }, [stopAudio, embedded])

  /** Embedded: give the keys back to the page (after the hand-off, or once the scene is off screen). The scene drops
   *  focus and its held keys, so the story's own arrows and Space work at once; "Click to play" takes them again. */
  const release = useCallback(() => {
    if (!embedded) return
    setActive(false)
    world.current?.setInput(false)
    const el = root.current
    if (el && el.contains(document.activeElement)) (document.activeElement as HTMLElement | null)?.blur()
  }, [embedded])

  const emit = useCallback(() => {
    const detail: MissionDetail = { mission: 'register_complaint', place_id: STORY_PLACE_ID, place_label: STORY_PLACE_LABEL }
    release() // before the story moves on, so chapter 3 gets the keyboard
    window.dispatchEvent(new CustomEvent(MISSION_EVENT, { detail }))
    onMission?.(detail)
  }, [onMission, release])
  const emitted = useRef(false)

  const endCard = useCallback(() => {
    setCard(false)
    world.current?.endMission()
  }, [])

  // ---- the world
  useEffect(() => {
    let alive = true
    let w: RajwadaWorld | undefined
    const paint: Paint = { sign: document.createElement('canvas'), menu: document.createElement('canvas'), mission: document.createElement('canvas') }
    const draw = () => { paintSign(paint.sign); paintMenu(paint.menu); paintMission(paint.mission) }
    draw()
    // the canvases are drawn again once the display and Devanagari fonts have arrived
    Promise.race([
      Promise.all([document.fonts.load(`700 40px ${DISPLAY}`), document.fonts.load(`700 40px ${HINDI}`, 'राजवाड़ा')]),
      new Promise((r) => setTimeout(r, 2500)),
    ]).then(() => { if (alive) { draw(); w?.repaint() } }).catch(() => {})
    import('./circle')
      .then(({ RajwadaWorld }) => {
        if (!alive || !canvas.current) return
        w = new RajwadaWorld(canvas.current, {
          onProgress: (f) => setProgress(f),
          onNear: (n) => setNear(n),
          onMission: () => { setPanel(null); stopAudio(); emitted.current = false; setCard(true) },
          onArrived: () => setArrived(true),
          onFrame: (t) => {
            now.current = t
            const due = timers.current.filter((x) => x.at <= t)
            if (due.length) { timers.current = timers.current.filter((x) => x.at > t); due.forEach((x) => x.fn()) }
          },
        }, paint, !!embedded)
        world.current = w
        if (q.current.has('debug') || reel) {
          const dbg: Debug = { world: w, reelDone: false, state: () => ({ ...w!.stats(), near: nearRef.current, panel: panelRef.current, card: cardRef.current }) }
          ;(window as unknown as { __rajwada?: Debug }).__rajwada = dbg
        }
        if (q.current.has('capture')) w.manual = true
        return w.load().then(() => {
          if (!alive) return
          setReady(true)
          w?.setInput(!embedded)
          w?.resize()
        })
      })
      .catch((e: unknown) => {
        console.error(e)
        if (alive) setError('The 3D scene could not load in this browser.')
      })
    return () => {
      alive = false
      stopAudio()
      w?.dispose()
      world.current = undefined
    }
  }, [embedded, reel, stopAudio])

  const nearRef = useRef<Near>(null)
  nearRef.current = near

  // ---- render only while on screen; resize with the box
  useEffect(() => {
    const el = root.current
    if (!el || !ready) return
    let visible = true
    const apply = () => {
      const on = visible && !document.hidden
      world.current?.setRunning(on)
      if (!on) audio.current?.pause() // scrolled away or hidden: the voice stops with the picture
      if (!visible) release() // scrolled away: the keys go back to the page
      if (!visible && emitted.current && cardRef.current) endCard() // handed off and gone: no stale card on return
    }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; apply() }, { threshold: 0.08 })
    io.observe(el)
    const ro = new ResizeObserver(() => world.current?.resize())
    ro.observe(el)
    document.addEventListener('visibilitychange', apply)
    apply()
    return () => { io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', apply); world.current?.setRunning(false) }
  }, [ready, release, endCard])

  useEffect(() => { world.current?.setInput(active && ready) }, [active, ready])

  // ---- the title card: a beat to read it, then the hand-off to the story (or a link on /explore)
  useEffect(() => {
    if (!card) return
    after(2.4, () => {
      if (emitted.current) return
      emitted.current = true
      emit()
      if (onMission) after(1.4, endCard)
    })
  }, [card, after, emit, onMission, endCard])

  // ---- keys
  const onKey = useCallback((code: string, down: boolean, e?: { preventDefault: () => void; repeat?: boolean }) => {
    const w = world.current
    if (!w || !ready) return
    if (MOVE.has(code)) {
      e?.preventDefault()
      if (panelRef.current || cardRef.current) return
      w.key(code, down)
      if (down) { setMoved(true); if (w.mode === 'arrival') w.skipArrival() }
      return
    }
    if (!down || e?.repeat) return
    if (code === 'Space') { // the hero's phone: Saathi as a tour guide
      e?.preventDefault()
      if (cardRef.current) return
      if (panelRef.current === 'guide') closePanel()
      else { if (panelRef.current) closePanel(); if (w.mode === 'arrival') w.skipArrival(); openPanel('guide') }
    } else if (code === 'KeyE' || code === 'Enter') {
      e?.preventDefault()
      if (cardRef.current) return
      if (panelRef.current) closePanel()
      else if (nearRef.current === 'stall') openPanel('talk')
      else if (nearRef.current === 'story') openPanel('story')
      else if (w.mode === 'arrival') w.skipArrival()
    } else if (code === 'Escape') {
      if (cardRef.current) { if (!onMission) endCard() }
      else if (panelRef.current) closePanel()
      else if (embedded) { setActive(false); root.current?.blur() }
    }
  }, [ready, closePanel, openPanel, onMission, endCard, embedded])

  useEffect(() => {
    if (embedded) return
    const down = (e: KeyboardEvent) => { if (!skipKey(e.code, e.target)) onKey(e.code, true, e) }
    const up = (e: KeyboardEvent) => onKey(e.code, false, e)
    addEventListener('keydown', down)
    addEventListener('keyup', up)
    return () => { removeEventListener('keydown', down); removeEventListener('keyup', up) }
  }, [embedded, onKey])

  const play = () => {
    setActive(true)
    root.current?.focus({ preventScroll: true })
    if (world.current?.mode === 'arrival') world.current.skipArrival()
  }

  // ---- the recorder's reel (?reel=1): arrival, the stall and its owner, then the marker
  useEffect(() => {
    if (!reel || !arrived) return
    after(0.5, () => world.current?.walkToSpot('stall'))
  }, [reel, arrived, after])
  const talked = useRef(false)
  useEffect(() => {
    if (!reel || near !== 'stall' || panel || talked.current) return
    talked.current = true
    after(0.4, () => {
      openPanel('talk')
      // B9: then the hero's phone, one tapped question, and on to the marker
      after(3.8, () => {
        closePanel()
        after(0.6, () => {
          openPanel('guide')
          after(1.0, () => setReelAsk('q-history'))
          after(5.2, () => { setReelAsk(undefined); closePanel(); after(0.5, () => world.current?.walkToSpot('marker')) })
        })
      })
    })
  }, [reel, near, panel, after, openPanel, closePanel])
  useEffect(() => {
    if (!reel || !card) return
    after(3.2, () => { const d = (window as unknown as { __rajwada?: Debug }).__rajwada; if (d) d.reelDone = true })
  }, [reel, card, after])

  const said = DIALOGUE[talkIdx] ?? DIALOGUE[0]
  const rajwada = places.find((p) => p.id === 'rajwada') as (typeof places)[number] & { story_en?: string; story_hi?: string } | undefined
  const storyText = storyLang === 'hi' ? rajwada?.story_hi : rajwada?.story_en
  const urlRoom = q.current.get('room') ?? ''
  const guideRoom = room ?? (ROOM_RE.test(urlRoom) ? urlRoom : 'demo')
  const cls = ['rajwada-scene', embedded ? 'embedded' : 'full', active ? 'active' : '', reel ? 'reel' : ''].filter(Boolean).join(' ')

  return (
    <div
      ref={root}
      className={cls}
      tabIndex={embedded ? 0 : -1}
      aria-label="Rajwada in 3D: walk the square, talk to the stall owner, find the mission marker"
      onKeyDown={embedded ? (e: ReactKeyboardEvent) => { if (active && !skipKey(e.code, e.target)) onKey(e.code, true, e) } : undefined}
      onKeyUp={embedded ? (e: ReactKeyboardEvent) => onKey(e.code, false, e) : undefined}
      onBlur={embedded ? (e) => { if (!root.current?.contains(e.relatedTarget as Node)) setActive(false) } : undefined}
    >
      <canvas ref={canvas} className="rz-canvas" />

      <div className="rz-hud">
        <span className="rz-place">Rajwada, Indore</span>
        <span className="rz-badge">Stylised 3D, not to scale</span>
      </div>

      {ready && arrived && !panel && !card && (
        <div className="rz-objective">
          <span>Objective</span> Find the yellow marker by the food stalls
        </div>
      )}

      {ready && arrived && active && !moved && !panel && !card && (
        <div className="rz-help">
          <span><Key k="W" /><Key k="A" /><Key k="S" /><Key k="D" /> or arrows to walk</span>
          <span>Click the ground to walk there</span>
          <span>Drag to look</span>
          <span><Key k="Space" /> ask Saathi</span>
          {embedded && <span><Key k="Esc" /> back to the page</span>}
        </div>
      )}

      {ready && arrived && !panel && !card && (
        <button className="rz-ask" onClick={() => { if (!active) play(); openPanel('guide') }} aria-label="Ask Saathi about Rajwada (Space)">
          <span className="rz-ask-ic" aria-hidden="true">S</span>Ask Saathi <Key k="Space" />
        </button>
      )}

      {panel === 'guide' && <GuidePhone room={guideRoom} onClose={closePanel} onAsk={() => world.current?.guideAsk()} tapNow={reelAsk} quiet={reel} />}

      {ready && near && !panel && !card && (
        <button className="rz-prompt" onClick={() => { if (!active) play(); openPanel(near === 'stall' ? 'talk' : 'story') }}>
          <Key k="E" /> {near === 'stall' ? 'Talk' : 'Hear Rajwada’s story'}
        </button>
      )}

      {panel === 'talk' && (
        <section className="rz-panel rz-talk" aria-label={`${stall.owner_name} at ${stall.name_en}`}>
          <header>
            <h3>{stall.owner_name}</h3>
            <p className="rz-stallname"><span lang="hi">{stall.name_hi}</span> · {stall.name_en}</p>
          </header>
          {said && (
            <blockquote key={said.line.id}>
              <p className="rz-line">“{said.line.text}”</p>
              {said.en && <p className="rz-trans">{said.en.text}</p>}
              <div className="rz-says">
                {DIALOGUE.length > 1 && DIALOGUE.map((d, i) => (
                  <button key={d.line.id} className={i === talkIdx ? 'on' : ''} aria-label={`Line ${i + 1}`} onClick={() => sayLine(i)} />
                ))}
                {said.line.audio && !voiceMissing[said.line.audio] && (
                  <button className="rz-voice" onClick={() => sayLine(talkIdx)}>▶ Hear it again</button>
                )}
              </div>
            </blockquote>
          )}
          <ul className="rz-menu">
            {stall.menu.map((m) => (
              <li key={m.name_en}><span><b lang="hi">{m.name_hi}</b> {m.name_en}</span><em>₹{m.price_inr}</em></li>
            ))}
          </ul>
          <div className="rz-offer open">
            <span className="rz-offer-tag">Tonight's offer · simulated</span>
            <p>{stall.offer.text_en}</p>
            <p lang="hi" className="rz-hi">{stall.offer.text_hi}</p>
          </div>
          <footer>
            <span className="rz-sim">{stall.label}<br />{VOICE_LABEL}</span>
            <button className="rz-close" onClick={closePanel}><Key k="E" /> Close</button>
          </footer>
        </section>
      )}

      {panel === 'story' && rajwada && (
        <section className="rz-panel rz-story" aria-label="Rajwada's story">
          <header>
            <h3>Rajwada</h3>
            <button className="rz-lang" onClick={() => { const l = storyLang === 'en' ? 'hi' : 'en'; setStoryLang(l); playAudio(STORY_AUDIO[l]) }}>
              {storyLang === 'en' ? 'हिन्दी' : 'English'}
            </button>
          </header>
          <p lang={storyLang} className={storyLang === 'hi' ? 'rz-hi' : undefined}>{storyText}</p>
          <footer>
            <span className="rz-sim">{voiceMissing[STORY_AUDIO[storyLang]] ? 'Voice coming soon' : 'Synthetic voice'}</span>
            <button className="rz-close" onClick={closePanel}><Key k="E" /> Close</button>
          </footer>
        </section>
      )}

      {card && (
        <div className="rz-card" role="dialog" aria-label="MISSION: Register a complaint">
          <div className="rz-bar top" />
          <div className="rz-bar bottom" />
          <div className="rz-card-body">
            <p className="rz-card-kicker">Mission</p>
            <h2>Register a complaint</h2>
            <p className="rz-card-sub">At the Rajwada food stalls</p>
            {onMission ? (
              <button className="rz-go" onClick={() => { if (!emitted.current) { emitted.current = true; emit() } after(0.6, endCard) }}>Start the mission</button>
            ) : (
              <div className="rz-card-actions">
                <a className="rz-go" href="/?chapter=3">Start the mission</a>
                <button className="rz-stay" onClick={endCard}>Keep exploring</button>
              </div>
            )}
          </div>
        </div>
      )}

      {embedded && ready && !active && !card && !panel && (
        <button className="rz-play" onClick={play} aria-label="Click to play">
          <span className="rz-play-pill">Click to play</span>
        </button>
      )}

      {!ready && !error && (
        <div className="rz-load">
          <p>Arriving at Rajwada</p>
          <div className="rz-bar-track"><i style={{ transform: `scaleX(${Math.max(0.04, progress)})` }} /></div>
        </div>
      )}
      {error && (
        <div className="rz-load rz-error">
          <video src="/3d/story-loop.mp4" poster="/3d/story-loop.jpg" autoPlay muted loop playsInline />
          <p>{error}</p>
        </div>
      )}
    </div>
  )
}
