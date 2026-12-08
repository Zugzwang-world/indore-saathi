// The problem's scenes (B12 R24), all our own drawing: no logo, no screenshot, no real photo (grey blocks stand for
// the portal's photos). 1. A city portal redrawn as a static page of text and photos: it only scrolls. 2. A helpline
// bot redrawn as its menu flow: choose an option, complaint or suggestion, share location, then type. 3. A complaint
// log: the same complaint on three nights, each closed and filed, nothing connecting them. 4. The founder's bold
// line, set large. The bot's beats follow the player's clock (`t`, ms into the scene); the rest is CSS.
// Parts 1 and 2 may play a capture of their own instead (MediaScene, hook.json's `media`).
import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { HOOK, type HookMedia } from './content'

/** A "photo" on the redrawn portal: a grey block with a small picture glyph. */
function PhotoBlock({ className = '' }: { className?: string }) {
  return (
    <span className={`hp-photo ${className}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3.5 5.5h17v13h-17zM3.5 15.5l5-4.5 4 3.5 3-2.5 5 4M15.5 9.2a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8z" />
      </svg>
    </span>
  )
}

/** Scene 1: the portal, a page to read. Its header stays; the page under it only scrolls. A cursor taps a menu item,
 *  and nothing happens. */
export function PortalScene() {
  const p = HOOK.portal
  const target = Math.min(3, p.nav.length - 1)
  return (
    <figure className="hk-scene hk-portal" aria-label={`${HOOK.labels?.portal ?? 'A city portal redrawn by us'}: ${p.title}, a static page of text and photos`}>
      <div className="hp-window">
        <div className="hp-bar" aria-hidden="true"><i /><i /><i /><span className="hp-url" /></div>
        <header className="hp-head">
          <b className="hp-title">{p.title}</b>
          <nav className="hp-nav" aria-hidden="true">
            {p.nav.map((n, i) => (
              <span key={n} className={i === target ? 'hp-nav-target' : undefined}>
                {n}
                {i === target && <span className="hp-cursor"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 3l13 8.2-5.6 1.3 3.4 6.6-2.6 1.3-3.4-6.7L5 17.5z" fill="#fff" stroke="#17112A" strokeWidth="1.4" strokeLinejoin="round" /></svg><span className="hp-tap" /></span>}
              </span>
            ))}
          </nav>
        </header>
        <div className="hp-viewport">
          <div className="hp-page">
            <div className="hp-hero">
              <PhotoBlock className="big" />
              <div className="hp-hero-lines" aria-hidden="true"><span /><span /><span className="short" /></div>
            </div>
            <div className="hp-blocks">
              {p.blocks.slice(0, 4).map((b) => (
                <section key={b.heading} className="hp-block">
                  <PhotoBlock />
                  <b>{b.heading}</b>
                  <ul>{b.lines.slice(0, 3).map((l) => <li key={l}>{l}</li>)}</ul>
                </section>
              ))}
            </div>
            <div className="hp-rows" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => <div key={i} className="hp-row"><PhotoBlock className="sm" /><span /><span className="short" /></div>)}
            </div>
          </div>
        </div>
      </div>
    </figure>
  )
}

/** A menu message's stop on the flow: a menu of two options reads as the choice itself ("Municipal complaint or
 *  suggestion"), a longer menu as its prompt ("Choose an option"), a plain message as its last sentence. */
export function stopLabel(text: string): string {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  const opts = lines.filter((l) => /^\d+[.)]?\s/.test(l)).map((l) => l.replace(/^\d+[.)]?\s+/, ''))
  if (opts.length === 2) return opts.map((o, i) => (i ? o.charAt(0).toLowerCase() + o.slice(1) : o)).join(' or ')
  if (opts.length) return (lines.find((l) => /:\s*$/.test(l)) ?? lines[0]).replace(/[:.]\s*$/, '')
  const sentences = lines.join(' ').split(/(?<=\.)\s+/).filter(Boolean)
  return (sentences[sentences.length - 1] ?? '').replace(/[.:]\s*$/, '')
}
const STEP_AT = 380
/** The scene's beats fit its 8 seconds, however many steps the flow has. */
const stepMs = (n: number) => Math.min(720, Math.max(420, (7600 - STEP_AT - 1000) / Math.max(1, n)))

/** Scene 2: the helpline bot as its menu flow. The chat on the left; on a wide frame, the flow it forces on the right,
 *  one numbered stop per menu, lighting as the chat reaches it, with your reply under it. */
export function BotScene({ t }: { t: number }) {
  const steps = HOOK.bot.steps
  const STEP_MS = stepMs(steps.length)
  const shown = Math.max(0, Math.min(steps.length, Math.floor((t - STEP_AT) / STEP_MS) + 1))
  // A bot message is preceded by the typing dots for the last part of the beat before it.
  const nextIsBot = shown < steps.length && steps[shown].from === 'bot'
  const typing = nextIsBot && t > STEP_AT && (t - STEP_AT) % STEP_MS > STEP_MS * 0.35
  const stops = useMemo(() => steps.map((s, i) => ({ s, i })).filter((x) => x.s.from === 'bot'), [steps])
  return (
    <figure className="hk-scene hk-bot" aria-label={`${HOOK.labels?.bot ?? 'A helpline bot redrawn by us'}: a menu flow of options, then location, then typing`}>
      <div className="hb-phone">
        <div className="hb-head" aria-hidden="true"><span className="hb-avatar" /><span className="hb-name" /></div>
        <ol className="hb-chat">
          {steps.slice(0, shown).map((s, i) => (
            <li key={i} className={`hb-msg ${s.from}`}>
              {s.from === 'you' && /locat/i.test(s.text)
                ? <span className="hb-loc"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0c0 5 6.5 11 6.5 11zM12 12.3a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6z" /></svg><span>{s.text}</span></span>
                : s.text.split('\n').map((l, k) => <span key={k} className={k ? 'opt' : undefined}>{l}</span>)}
            </li>
          ))}
          {typing && <li className="hb-msg bot hb-typing" aria-hidden="true"><i /><i /><i /></li>}
        </ol>
        <div className="hb-input" aria-hidden="true"><span /></div>
      </div>
      <ol className="hb-flow" aria-label="The menu flow">
        {stops.map(({ s, i }, k) => {
          const reply = steps[i + 1]?.from === 'you' ? steps[i + 1] : undefined
          const on = shown > i
          const replied = reply && shown > i + 1
          return (
            <li key={i} className={`hb-stop${on ? ' on' : ''}${replied ? ' done' : ''}`}>
              <span className="hb-num" aria-hidden="true">{k + 1}</span>
              <span className="hb-stop-words">
                <b>{stopLabel(s.text)}</b>
                {reply && <span className="hb-reply">{replied ? reply.text : ' '}</span>}
              </span>
            </li>
          )
        })}
      </ol>
    </figure>
  )
}

function Moon() {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true">
      <path d="M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8a8.4 8.4 0 1 0 10.8 10.8z" />
    </svg>
  )
}

/** Scene 3: a complaint log. The same complaint comes in on three nights; each is stamped closed and filed in its
 *  own drawer; a line tries to join them and breaks. Nothing connects them. */
export function LogScene() {
  const l = HOOK.log
  const nights = l.nights.slice(0, 3)
  return (
    <figure className="hk-scene hk-log" aria-label={`${HOOK.labels?.log ?? 'A complaint log, drawn by us'}: the same complaint on three nights, each closed and filed, none connected`}>
      <ol className="hl-nights">
        {nights.map((n, i) => (
          <li key={n} className="hl-night" style={{ ['--i' as string]: i }}>
            <span className="hl-when"><Moon />{n}</span>
            <div className="hl-box">
              <div className="hl-slip">
                <span className="hl-kind">Complaint</span>
                <b>{l.complaint}</b>
                <span className="hl-stamp">{l.stamp}</span>
              </div>
              <div className="hl-drawer"><span>{l.filed}</span></div>
            </div>
            {i > 0 && <span className="hl-link" aria-hidden="true"><i /><i /></span>}
          </li>
        ))}
      </ol>
    </figure>
  )
}

/** Parts 1 and 2's own capture (hook.json `media`): a muted clip played once and held on its last frame, or stills in
 *  turn with a cursor that moves along its path. `on` starts it; leaving resets it. */
export function MediaScene({ media, label, on }: { media: HookMedia; label: string; on: boolean }) {
  const video = useRef<HTMLVideoElement>(null)
  const stills = media.stills ?? []
  const [k, setK] = useState(0)
  useEffect(() => {
    const v = video.current
    if (v) {
      if (on) { try { v.currentTime = 0 } catch { /* not loaded yet */ } v.play().catch(() => {}) } else v.pause()
    }
    setK(0)
    if (!on || media.video || stills.length < 2) return
    let i = 0
    let tm = 0
    const step = () => { if (i >= stills.length - 1) return; tm = window.setTimeout(() => { i += 1; setK(i); step() }, stills[i].ms ?? 2500) }
    step()
    return () => clearTimeout(tm)
  }, [on]) // eslint-disable-line react-hooks/exhaustive-deps
  const s = stills[Math.min(k, stills.length - 1)]
  const path = s?.cursor ?? []
  return (
    <figure className="hk-scene hk-media" aria-label={media.label ?? label}>
      {media.video ? (
        <video ref={video} className="hm-video" src={media.video} poster={media.poster} muted playsInline preload="auto" />
      ) : s ? (
        <div className="hm-still" key={k}>
          <img src={s.src} alt={s.alt ?? ''} decoding="async" />
          {path.length > 0 && (
            <span className="hm-cursor" style={{ ['--x0' as string]: path[0][0], ['--y0' as string]: path[0][1], ['--x1' as string]: path[path.length - 1][0], ['--y1' as string]: path[path.length - 1][1], ['--ms' as string]: `${s.ms ?? 2500}ms` }}>
              <svg viewBox="0 0 24 24" width="28" height="28"><path d="M5 3l13 8.2-5.6 1.3 3.4 6.6-2.6 1.3-3.4-6.7L5 17.5z" fill="#fff" stroke="#17112A" strokeWidth="1.4" strokeLinejoin="round" /></svg>
            </span>
          )}
        </div>
      ) : null}
    </figure>
  )
}

const ROLE: Record<string, string> = { listens: 'citizen', acts: 'city', learns: 'model' }

/** Scene 3: the founder's bold line, set large, word by word. Listens, acts and learns carry the site's three colours
 *  (the citizen's amber, the city's periwinkle, the model's violet). */
export function BoldScene() {
  const [a, b] = HOOK.bold
  const words = (a ?? '').split(/\s+/).filter(Boolean)
  return (
    <figure className="hk-scene hk-bold">
      <p className="hk-line1">
        {words.map((w, i) => {
          const role = ROLE[w.toLowerCase().replace(/[^a-z]/g, '')]
          // Real spaces between the words, so the line reads (and copies) as one sentence.
          return <Fragment key={i}>{i > 0 && ' '}<span className={`hk-w${role ? ` ${role}` : ''}`} style={{ animationDelay: `${150 + i * 90}ms` }}>{w}</span></Fragment>
        })}
      </p>
      {b && (
        <p className="hk-line2">
          <span>{b}</span>
          <svg className="hk-swoosh" viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true">
            <path d="M4 17C60 7 120 5 180 9s90 8 116 3" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" pathLength={1} />
          </svg>
        </p>
      )}
    </figure>
  )
}
