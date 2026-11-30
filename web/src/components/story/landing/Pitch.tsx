// Chapter 1's one-minute pitch, playing on its own: the hook (about 20 s, an HTML motion infographic), then the reel
// (about 40 s of footage recorded from the site, web/public/reel/reel.mp4) or, when the reel is missing, an
// auto-advancing montage of the chapters' stills. Muted with short captions; one tap for sound (a synthetic voice,
// labelled). It pauses off screen and in a hidden tab, loops after an end card, and loads lazily: nothing here is in
// the page's first paint, and the video downloads only once the hook is under way.
// B10 (REEL): the player shows the cut that matches its own shape: a portrait frame (a phone) plays the portrait cut
// (filmed from the phone layout, 4:5), a landscape frame the 16:9 one. Either is shown whole (contained, on the dusk
// backdrop) under a band at the top that holds the chapter chip and the controls, so they never sit on the recorded
// page's own heading. A portrait frame without a portrait cut shows the whole landscape frame, contained.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import './pitch.css'
import { BoldScene, BotScene, PortalScene } from './Hook'
import { defaultManifest, HOOK, hookCaptions, HOOK_MS, loadManifest, SCENES, segmentCaption, type ReelManifest } from './content'

type Mode = 'video' | 'montage'
type Phase = { kind: 'hook' | 'reel'; i: number; local: number } | { kind: 'end'; i: 0; local: 0 }

const SCENE_START = SCENES.reduce<number[]>((a, s, i) => [...a, i ? a[i - 1] + SCENES[i - 1].ms : 0], [])
const END_HOLD_MS = 8000
/** The hook preloads the reel this far in, so it is ready when the hook ends. */
const WARM_AT_MS = 2500
/** A reel that has not started this long after the hook ends gives way to the montage. */
const VIDEO_WAIT_MS = 4000

function phaseAt(t: number, m: ReelManifest): Phase {
  if (t < HOOK_MS) {
    let i = 0
    while (i + 1 < SCENE_START.length && t >= SCENE_START[i + 1]) i++
    return { kind: 'hook', i, local: t - SCENE_START[i] }
  }
  const s = (t - HOOK_MS) / 1000
  if (s >= m.duration) return { kind: 'end', i: 0, local: 0 }
  let i = m.segments.findIndex((x) => s < x.end)
  if (i < 0) i = m.segments.length - 1
  return { kind: 'reel', i, local: (s - m.segments[i].start) * 1000 }
}

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** B11 R1: on a phone a caption keeps to two lines at 18 px (about 58 characters): a longer one of several sentences
 *  shows in parts, one after the other, across its scene, so every word still shows and none runs to a third line. */
const PHONE_CAP_CHARS = 58
function captionParts(text: string, phone: boolean): string[] {
  if (!phone || text.length <= PHONE_CAP_CHARS) return [text]
  const parts: string[] = []
  for (const s of text.split(/(?<=[.!?])\s+/).filter(Boolean)) {
    const last = parts[parts.length - 1]
    if (last && last.length + 1 + s.length <= PHONE_CAP_CHARS) parts[parts.length - 1] = `${last} ${s}`
    else parts.push(s)
  }
  return parts.length ? parts : [text]
}

function PauseIcon() {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><rect x="6.5" y="5" width="3.6" height="14" rx="1.2" /><rect x="13.9" y="5" width="3.6" height="14" rx="1.2" /></svg>
}
function PlayIcon() {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L9.2 4.5A.8.8 0 0 0 8 5.2z" /></svg>
}
function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z" />
      {on ? <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}
    </svg>
  )
}

export default function Pitch({ onStart }: { onStart: () => void }) {
  const frame = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [manifest, setManifest] = useState<ReelManifest | null>()
  const [mode, setMode] = useState<Mode>('montage')
  const m = manifest ?? defaultManifest()
  const total = HOOK_MS + m.duration * 1000

  const tRef = useRef(0)
  const [t, setT] = useState(0)
  const [gen, setGen] = useState(0)
  const [userPlay, setUserPlay] = useState(true)
  const [inView, setInView] = useState(false)
  const [tabOn, setTabOn] = useState(() => !document.hidden)
  const [sound, setSound] = useState(false)
  const [warm, setWarm] = useState(false)
  const [videoOn, setVideoOn] = useState(false)
  const [failed, setFailed] = useState<Record<string, boolean>>({})
  // The frame's shape (width / height): it picks the cut (portrait or landscape).
  const [aspect, setAspect] = useState(16 / 9)
  useEffect(() => {
    const el = frame.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => { const r = e.contentRect; if (r.width && r.height) setAspect(r.width / r.height) })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const phase = phaseAt(t, m)
  const portraitFrame = aspect < 1
  // The cut for this frame's shape: the portrait one on a portrait frame when it exists, else the 16:9 one.
  const cut = portraitFrame && manifest?.portrait?.video
    ? { video: manifest.portrait.video, poster: manifest.portrait.poster, portrait: true }
    : { video: manifest?.video, poster: manifest?.poster, portrait: false }
  const ended = phase.kind === 'end'
  const playing = userPlay && inView && tabOn

  // The reel's manifest: the video when it is there, else the montage.
  useEffect(() => {
    const ac = new AbortController()
    void loadManifest(ac.signal).then((x) => { setManifest(x ?? null); setMode(x?.video ? 'video' : 'montage') })
    return () => ac.abort()
  }, [])


  // Plays while at least 40% of it is on screen and the tab is visible.
  useEffect(() => {
    const el = frame.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 })
    io.observe(el)
    const vis = () => setTabOn(!document.hidden)
    document.addEventListener('visibilitychange', vis)
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', vis) }
  }, [])

  // The clock: the hook and the montage run on it; during the reel it follows the video.
  useEffect(() => {
    if (!playing || ended) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(now - last, 120)
      last = now
      const cur = tRef.current
      let nt: number
      const v = video.current
      if (cur >= HOOK_MS && mode === 'video') nt = v && !v.paused && v.readyState >= 2 ? HOOK_MS + v.currentTime * 1000 : cur
      else nt = Math.min(cur + dt, total)
      // The hook stops at its last frame until the reel takes over.
      if (cur < HOOK_MS && nt > HOOK_MS) nt = HOOK_MS
      tRef.current = nt
      if (Math.floor(nt / 100) !== Math.floor(cur / 100) || nt >= total) setT(nt)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, ended, mode, total])

  // Warm the reel once the hook is under way.
  useEffect(() => { if (!warm && t >= WARM_AT_MS) setWarm(true) }, [t, warm])

  // The video: plays in the reel, paused otherwise; a reel that never starts gives way to the montage.
  const inReel = phase.kind === 'reel'
  useEffect(() => {
    const v = video.current
    if (mode !== 'video' || !v) return
    if (inReel && playing) {
      v.play().catch(() => { /* the wait below decides */ })
      if (videoOn) return
      const tm = setTimeout(() => { if (!videoOn) setMode('montage') }, VIDEO_WAIT_MS)
      return () => clearTimeout(tm)
    }
    v.pause()
    // B10 (the reel's review): cut.video too, so a frame that changes shape mid-reel (a phone rotated) plays its new cut.
  }, [inReel, playing, mode, videoOn, gen, cut.video])

  // At the end: the end card, then from the top again (while it is still on screen).
  useEffect(() => {
    if (!ended || !playing) return
    const tm = setTimeout(() => restart(0), END_HOLD_MS)
    return () => clearTimeout(tm)
  }, [ended, playing]) // eslint-disable-line react-hooks/exhaustive-deps

  const restart = useCallback((at: number) => {
    tRef.current = at
    setT(at)
    setGen((g) => g + 1)
    const v = video.current
    if (v) {
      try { v.currentTime = at >= HOOK_MS ? (at - HOOK_MS) / 1000 : 0 } catch { /* not loaded yet */ }
      if (at >= HOOK_MS) setWarm(true)
    }
  }, [])

  // ---- Sound: the hook's narration, then the reel's (in the video, or its own track under the montage) ----
  const hookAudio = useRef<HTMLAudioElement | undefined>(undefined)
  const reelAudio = useRef<HTMLAudioElement | undefined>(undefined)
  const hasVoice = Boolean(manifest?.voice?.hook || manifest?.voice?.reel)
  const audioFor = (ref: { current: HTMLAudioElement | undefined }, src?: string) => {
    if (!src) return undefined
    if (!ref.current) { ref.current = new Audio(src); ref.current.preload = 'auto' }
    return ref.current
  }
  const sync = (a: HTMLAudioElement | undefined, at: number) => {
    if (!a) return
    if (Math.abs(a.currentTime - at) > 0.35) { try { a.currentTime = at } catch { /* not loaded yet */ } }
    if (a.paused) a.play().catch(() => {})
  }
  useEffect(() => {
    const v = video.current
    const hook = sound ? audioFor(hookAudio, manifest?.voice?.hook) : hookAudio.current
    const reel = sound && mode === 'montage' ? audioFor(reelAudio, manifest?.voice?.reel) : reelAudio.current
    if (v) v.muted = !(sound && mode === 'video')
    if (!sound || !playing || ended) { hook?.pause(); reel?.pause(); return }
    if (phase.kind === 'hook') { reel?.pause(); sync(hook, tRef.current / 1000) }
    else { hook?.pause(); if (mode === 'montage') sync(reel, (tRef.current - HOOK_MS) / 1000); else reel?.pause() }
  }, [sound, playing, ended, phase.kind, mode, gen, manifest]) // eslint-disable-line react-hooks/exhaustive-deps
  // Keep the narration in step with the pitch (a track that was still loading when sound came on starts late).
  useEffect(() => {
    if (!sound || !playing || ended) return
    const id = setInterval(() => {
      const t = tRef.current
      if (t < HOOK_MS) sync(hookAudio.current, t / 1000)
      else if (mode === 'montage') sync(reelAudio.current, (t - HOOK_MS) / 1000)
    }, 1000)
    return () => clearInterval(id)
  }, [sound, playing, ended, mode]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { hookAudio.current?.pause(); reelAudio.current?.pause() }, [])

  // One tap on the stage: sound on first (when there is a voice), then pause and play.
  const onStage = () => {
    if (hasVoice && !sound) { setSound(true); setUserPlay(true); return }
    setUserPlay((p) => !p)
  }

  // ---- What shows ----
  const hookCaps = useMemo(() => hookCaptions(manifest ?? undefined), [manifest])
  const caption = phase.kind === 'hook' ? hookCaps[phase.i] : phase.kind === 'reel' ? segmentCaption(m, phase.i) : ''
  const seg = phase.kind === 'reel' ? m.segments[phase.i] : undefined
  const capParts = captionParts(caption, portraitFrame)
  const phaseMs = phase.kind === 'hook' ? SCENES[phase.i].ms : seg ? (seg.end - seg.start) * 1000 : 1
  const capPart = Math.min(capParts.length - 1, Math.floor(Math.max(0, phase.local) / Math.max(1, phaseMs / capParts.length)))
  const sceneLocal = (i: number) => Math.max(0, Math.min(SCENES[i].ms, t - SCENE_START[i]))
  const parts = [
    ...SCENES.map((s, i) => ({ key: `h${i}`, label: s.label, start: SCENE_START[i], ms: s.ms })),
    ...m.segments.map((s, i) => ({ key: `r${i}`, label: `${s.chapter}. ${s.name}`, start: HOOK_MS + s.start * 1000, ms: (s.end - s.start) * 1000 })),
  ]
  const honestRaw = phase.kind === 'hook' ? (phase.i === 0 ? HOOK.labels?.portal ?? 'Redrawn by us, not a screenshot' : phase.i === 1 ? HOOK.labels?.bot ?? 'Redrawn by us, not a screenshot' : '')
    : mode === 'video' ? 'Recorded from the live site' : 'Stills from the live site'
  // On a portrait frame the reel's honest label rides in the caption, so the band at the top holds one row only.
  const honestInCaption = portraitFrame && phase.kind !== 'hook'
  const honest = honestInCaption ? '' : honestRaw

  return (
    <div className={`pitch${playing ? '' : ' paused'}${reduced() ? ' still' : ''}${portraitFrame ? ' tall' : ''}`} ref={frame}>
      <div className="pt-stage" role="region" aria-roledescription="pitch" aria-label="A one-minute pitch of Indore Saathi, playing muted with captions">
        {/* The hook's scenes: mounted together, each animates while it is the one on. */}
        <div className={`pt-hook${phase.kind === 'hook' ? ' on' : ''}`} key={`hook-${gen}`} aria-hidden={phase.kind !== 'hook'}>
          <div className={`pt-scene${phase.kind === 'hook' && phase.i === 0 ? ' on' : ''}`}><PortalScene /></div>
          <div className={`pt-scene${phase.kind === 'hook' && phase.i === 1 ? ' on' : ''}`}>{t >= SCENE_START[1] - 400 && <BotScene t={sceneLocal(1)} />}</div>
          <div className={`pt-scene${phase.kind === 'hook' && phase.i === 2 ? ' on' : ''}`}><BoldScene /></div>
        </div>

        {/* The reel, or the montage of stills. */}
        <div className={`pt-reel${inReel || ended ? ' on' : ''}`} aria-hidden={!inReel}>
          {mode === 'video' && cut.video && warm && (
            <video ref={video} className={`pt-video${cut.portrait ? ' portrait' : ''}`} src={cut.video} poster={cut.poster} muted playsInline preload="auto"
              aria-label={`Footage recorded from the site${cut.portrait ? ' on a phone' : ''}: chapters 2 to 6`}
              onLoadedMetadata={(e) => {
                // A new cut (the frame turned): carry on from where the pitch is.
                const at = tRef.current >= HOOK_MS ? (tRef.current - HOOK_MS) / 1000 : 0
                if (at > 0.3) { try { e.currentTarget.currentTime = at } catch { /* not seekable yet */ } }
              }}
              onPlaying={() => setVideoOn(true)} onEnded={() => { tRef.current = total; setT(total) }} onError={() => setMode('montage')} />
          )}
          {mode === 'montage' && (
            <div className="pt-montage" key={`m-${gen}`}>
              {m.segments.map((s, i) => {
                const src = (portraitFrame && s.still_portrait) || s.still || `/reel/stills/ch${s.chapter}.jpg`
                const on = phase.kind === 'reel' ? phase.i === i : ended && i === m.segments.length - 1
                const near = phase.kind === 'reel' ? Math.abs(phase.i - i) <= 1 : t > HOOK_MS - 6000 && i === 0
                return (
                  <figure key={s.chapter} className={`pt-still${on ? ' on' : ''}`}>
                    {failed[src] ? (
                      <div className="pt-still-card"><b>{s.chapter}</b><span>{s.name}</span></div>
                    ) : (near || on) && (
                      <img src={src} alt={`Chapter ${s.chapter}, ${s.name}, on the site`} decoding="async" onError={() => setFailed((f) => ({ ...f, [src]: true }))} />
                    )}
                  </figure>
                )
              })}
            </div>
          )}
        </div>

        {/* Over the stage: where we are, the honest label, the caption. */}
        <div className="pt-over" aria-hidden="true" onClick={onStage}>
          <div className="pt-top">
            {phase.kind === 'hook' && phase.i < 2 && <span className="pt-chip today">Today</span>}
            {seg && <span className="pt-chip ch"><b>{seg.chapter}</b>{seg.name}</span>}
            {honest && <span className="pt-honest">{honest}</span>}
          </div>
          {caption && (
            <p className="pt-caption" key={`${phase.kind}-${phase.i}-${capPart}-${gen}`}>
              <span>{capParts[capPart]}</span>
              {honestInCaption && <span className="pt-cap-src">{honestRaw}</span>}
            </p>
          )}
        </div>
        <p className="sr-only" aria-live="polite">{caption}</p>

        {ended && (
          <div className="pt-end">
            <p className="pt-end-line">Now try it yourself.</p>
            <div className="pt-end-act">
              <button type="button" className="btn primary big" onClick={onStart}>Start the story</button>
              <button type="button" className="btn ghost big" onClick={() => restart(0)}>Watch again</button>
            </div>
          </div>
        )}

        <div className="pt-controls">
          {hasVoice && (
            <button type="button" className={`pt-sound${sound ? ' on' : ''}`} onClick={() => { setSound((s) => !s); setUserPlay(true) }} aria-pressed={sound}
              aria-label={sound ? 'Sound on, a synthetic voice: tap to mute' : 'Tap for sound (a synthetic voice)'}>
              <SoundIcon on={sound} /><span>{sound ? 'Synthetic voice' : 'Tap for sound'}</span>
            </button>
          )}
          <button type="button" className="pt-icon" onClick={() => setUserPlay((p) => !p)} aria-label={userPlay ? 'Pause the pitch' : 'Play the pitch'}>
            {userPlay ? <PauseIcon /> : <PlayIcon />}
          </button>
        </div>
      </div>

      <ol className="pt-progress" aria-label="Parts of the pitch">
        {parts.map((p, i) => {
          const f = Math.max(0, Math.min(1, (t - p.start) / p.ms))
          return (
            <li key={p.key} style={{ flexGrow: p.ms }} className={i === SCENES.length ? 'gap' : undefined}>
              <button type="button" onClick={() => { restart(p.start); setUserPlay(true) }} aria-label={`Jump to ${p.label}`} title={p.label}>
                <span style={{ transform: `scaleX(${ended ? 1 : f})` }} />
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
