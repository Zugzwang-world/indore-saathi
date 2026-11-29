// Chapter 2's infographic (B9 SCENE lane): a slider of four motion infographics on what the game solves, in place of
// the how-to-play plan. Very few words: each slide is one title and one line (DATA's web/content/story/slider.json),
// and a small drawing in calm motion. It advances on its own every few seconds, pauses
// while pointed at or focused, and stays still under prefers-reduced-motion (the dots still switch slides).
import { useEffect, useRef, useState, type ReactNode } from 'react'
import sliderRaw from '../../../../content/story/slider.json'
import guideRaw from '../../../../content/story/guide.json'
import stallRaw from '../../../../content/story/stall.json'
import './slider.css'

// The tags' numbers come from the content files, never typed (the lead, after SCENE's review).
const PRICE = `₹${(stallRaw as { menu: { price_inr: number }[] }).menu[0]?.price_inr ?? ''}`
const WALK = (() => {
  const t = (guideRaw as { events: { text_en: string }[] }).events.find((e) => /walk/i.test(e.text_en))?.text_en ?? ''
  const m = t.match(/(\d{1,2})\s*(AM|PM)/i)
  return m ? `${m[1]} ${m[2].toLowerCase()} walk` : 'Heritage walk'
})()

interface SliderItem { id: string; title_en: string; line_en: string }
interface SliderFile { items: SliderItem[] }

const ITEMS: SliderItem[] = (sliderRaw as SliderFile).items.slice(0, 4)
const ART: Record<string, () => ReactNode> = { walk: Walk, ask: Ask, shops: Local, local: Local, mission: Civic, civic: Civic }
const ORDER = [Walk, Ask, Local, Civic]
const EVERY_MS = 6500

export function GameSlider() {
  const [i, setI] = useState(0)
  const [hold, setHold] = useState(false)
  const [still] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [seen, setSeen] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  // only once it is on screen (the first slide starts from its beginning), and never while held
  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (still || hold || !seen) return
    const t = window.setTimeout(() => setI((n) => (n + 1) % ITEMS.length), EVERY_MS)
    return () => clearTimeout(t)
  }, [i, hold, still, seen])

  return (
    <div ref={box} className={`gs${still ? ' still' : ''}${seen ? ' seen' : ''}`} role="region" aria-roledescription="carousel" aria-label="What the game solves"
      onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      <div className="gs-stage">
        {ITEMS.map((it, k) => {
          const Art = ART[it.id] ?? ORDER[k] ?? Walk
          return (
            <figure key={it.id} className={`gs-slide${k === i ? ' on' : ''}`} aria-hidden={k !== i} role="group" aria-roledescription="slide" aria-label={`${k + 1} of ${ITEMS.length}: ${it.title_en}`}>
              <div className="gs-art" key={k === i && seen ? `on-${i}` : 'off'}><Art /></div>
              <figcaption><b>{it.title_en}</b><span>{it.line_en}</span></figcaption>
            </figure>
          )
        })}
      </div>
      <div className="gs-dots" role="tablist" aria-label="Slides">
        {ITEMS.map((it, k) => (
          <button key={it.id} type="button" role="tab" aria-selected={k === i} aria-label={it.title_en} className={k === i ? 'on' : ''} onClick={() => setI(k)}>
            <i style={k === i && !still && !hold && seen ? { animationDuration: `${EVERY_MS}ms` } : undefined} />
          </button>
        ))}
      </div>
    </div>
  )
}

/** Rajwada's seven storeys as a small drawing (three of stone, four of wood, the gate, the towers). */
function Palace({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}><g className="gs-palace">
      <rect x="-30" y="-74" width="60" height="74" className="pl-wood" />
      <rect x="-30" y="-34" width="60" height="34" className="pl-stone" />
      {[-62, -52, -42].map((yy) => <line key={yy} x1="-30" x2="30" y1={yy} y2={yy} className="pl-line" />)}
      {[-62, -52, -42, -72].map((yy) => [-22, -11, 0, 11, 22].map((xx) => <rect key={`${yy}${xx}`} x={xx - 2.5} y={yy + 2.5} width="5" height="6.5" rx="2.5" className="pl-win" />))}
      <rect x="-34" y="-84" width="9" height="12" className="pl-wood" /><rect x="25" y="-84" width="9" height="12" className="pl-wood" />
      <rect x="-8" y="-82" width="16" height="9" className="pl-wood" />
      <path d="M-7 0 V-15 Q0 -24 7 -15 V0 Z" className="pl-gate" />
      <rect x="-62" y="-26" width="32" height="26" className="pl-wing" /><rect x="30" y="-26" width="32" height="26" className="pl-wing" />
    </g></g>
  )
}

function Walk() {
  const path = 'M24 176 C 90 170, 92 132, 150 138 S 240 150, 256 120'
  return (
    <svg viewBox="0 0 360 200" className="gs-svg" aria-hidden="true">
      <Palace x={278} y={150} s={1.15} />
      <line x1="0" y1="176" x2="360" y2="176" className="gs-ground" />
      <path d={path} className="gs-trail" pathLength={1} />
      <g className="gs-walker" style={{ offsetPath: `path('${path}')` }}>
        <circle r="7" className="gs-me" /><circle r="13" className="gs-me-halo" />
      </g>
      <g transform="translate(278 28)"><g className="gs-pin"><path d="M0 18 C -9 8 -9 -2 0 -2 C 9 -2 9 8 0 18 Z" /><circle cy="5" r="3" /></g></g>
      <g transform="translate(52 52)"><g className="gs-cube"><path d="M0 -14 L14 -6 L14 10 L0 18 L-14 10 L-14 -6 Z" /><path d="M-14 -6 L0 2 L14 -6 M0 2 V18" /></g></g>
    </svg>
  )
}

function Ask() {
  return (
    <svg viewBox="0 0 360 200" className="gs-svg" aria-hidden="true">
      <rect x="118" y="14" width="124" height="180" rx="20" className="gs-phone" />
      <g className="gs-b gs-b1"><rect x="168" y="34" width="62" height="22" rx="11" className="gs-you" /><text x="199" y="49" className="gs-t">History?</text></g>
      <g className="gs-b gs-b2"><rect x="130" y="62" width="88" height="30" rx="12" className="gs-saathi" /><rect x="139" y="71" width="62" height="4" rx="2" className="gs-bar" /><rect x="139" y="80" width="44" height="4" rx="2" className="gs-bar" /></g>
      <g className="gs-b gs-b3"><rect x="172" y="100" width="58" height="22" rx="11" className="gs-you" /><text x="201" y="115" className="gs-t gs-hi">इतिहास?</text></g>
      <g className="gs-b gs-b4"><rect x="130" y="128" width="88" height="30" rx="12" className="gs-saathi" /><rect x="139" y="137" width="66" height="4" rx="2" className="gs-bar" /><rect x="139" y="146" width="38" height="4" rx="2" className="gs-bar" /></g>
      <g className="gs-wave" transform="translate(180 176)">{[-16, -8, 0, 8, 16].map((x, k) => <rect key={x} x={x - 2} y="-8" width="4" height="16" rx="2" style={{ animationDelay: `${k * 0.12}s` }} />)}</g>
      <g className="gs-langs">
        <g className="gs-lang l1" transform="translate(58 62)"><rect x="-26" y="-13" width="52" height="26" rx="13" /><text y="5">EN</text></g>
        <g className="gs-lang l2" transform="translate(58 102)"><rect x="-26" y="-13" width="52" height="26" rx="13" /><text y="5" className="gs-hi">हिन्दी</text></g>
        <g className="gs-lang l3" transform="translate(300 82)"><rect x="-36" y="-13" width="72" height="26" rx="13" /><text y="5">Hinglish</text></g>
      </g>
    </svg>
  )
}

function Local() {
  return (
    <svg viewBox="0 0 360 200" className="gs-svg" aria-hidden="true">
      <line x1="0" y1="176" x2="360" y2="176" className="gs-ground" />
      <g className="gs-stall">
        {Array.from({ length: 8 }, (_, k) => <path key={k} d={`M${96 + k * 21} 58 h21 l-3 26 h-15 Z`} className={k % 2 ? 'aw-b' : 'aw-a'} />)}
        <rect x="104" y="112" width="152" height="64" rx="4" className="st-counter" />
        <rect x="104" y="112" width="152" height="8" className="st-band" />
        <rect x="100" y="84" width="6" height="92" className="st-post" /><rect x="254" y="84" width="6" height="92" className="st-post" />
        <ellipse cx="146" cy="110" rx="18" ry="5" className="st-pan" />
        <ellipse cx="210" cy="110" rx="16" ry="4" className="st-tray" />
      </g>
      <g transform="translate(72 110)"><g className="gs-tag gs-tag1"><rect x="-30" y="-15" width="60" height="30" rx="8" /><text y="5">{PRICE}</text></g></g>
      <g transform="translate(296 70)"><g className="gs-tag gs-tag2"><rect x="-44" y="-15" width="88" height="30" rx="15" className="offer" /><text y="5">Offer</text></g></g>
      <g transform="translate(296 124)"><g className="gs-tag gs-tag3"><rect x="-40" y="-15" width="80" height="30" rx="8" className="event" /><text y="5">{WALK}</text></g></g>
      <text x="180" y="196" className="gs-sim">simulated</text>
    </svg>
  )
}

function Civic() {
  return (
    <svg viewBox="0 0 360 200" className="gs-svg" aria-hidden="true">
      <defs>
        <linearGradient id="gs-beam" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ffd04a" stopOpacity="0.6" /><stop offset="1" stopColor="#ffd04a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g transform="translate(88 132)" className="gs-marker">
        <ellipse rx="34" ry="11" className="mk-ring" />
        <path d="M-34 0 V-70 H34 V0" className="mk-beam" fill="url(#gs-beam)" />
        <ellipse rx="34" ry="11" className="mk-tap" />
      </g>
      <path d="M134 110 H 214" className="gs-arrow" pathLength={1} />
      <path d="M206 102 L216 110 L206 118" className="gs-arrow-head" />
      <g transform="translate(272 110)" className="gs-map">
        <rect x="-58" y="-62" width="116" height="124" rx="14" />
        <path d="M-58 -20 H58 M-58 22 H58 M-20 -62 V62 M24 -62 V62" className="mp-grid" />
        <path d="M-58 40 C -20 30, 10 -10, 58 -30" className="mp-road" />
        <g className="mp-pin"><path d="M0 0 C -11 -12 -11 -26 0 -26 C 11 -26 11 -12 0 0 Z" /><circle cy="-17" r="4" /></g>
        <ellipse cy="2" rx="12" ry="4" className="mp-shadow" />
      </g>
    </svg>
  )
}
