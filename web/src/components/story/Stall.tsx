// The stall at Rajwada (web/content/story/stall.json, the DATA lane's): the owner's line, the menu with ₹ prices and the
// one offer that Saathi points unlock. Simulated stall and offer, labelled wherever it shows.
import { useRef, useState } from 'react'
import { OFFER_UNLOCK_POINTS } from '../../../shared/types'
import { enqueue, stopAll, unlockAudio } from '../../lib/audio'
import { STALL } from '../../lib/story'
import { G } from './glyphs'

export function StallCard({ points, compact = false }: { points?: number; compact?: boolean }) {
  const greet = STALL.lines.find((l) => l.lang === 'hinglish') ?? STALL.lines[0]
  const greetEn = STALL.lines.find((l) => l.lang === 'en' && l !== greet)
  const need = STALL.offer?.points_needed ?? OFFER_UNLOCK_POINTS
  const unlocked = points !== undefined && points >= need
  const [playing, setPlaying] = useState(false)
  const busy = useRef(false)
  const play = () => {
    if (!greet?.audio || busy.current) return
    unlockAudio()
    stopAll()
    busy.current = true
    enqueue(greet.audio, { onStart: () => setPlaying(true), onEnd: () => { setPlaying(false); busy.current = false } })
  }
  return (
    <article className={`s-stall${compact ? ' compact' : ''}`} aria-label={`${STALL.name_en}, a simulated stall`}>
      <header>
        <span className="ss-icon" aria-hidden="true"><G name="stall" size={22} /></span>
        <div>
          <h3>{STALL.name_en} <span lang="hi">{STALL.name_hi}</span></h3>
          <p>{STALL.owner_name}, by Rajwada</p>
        </div>
        <span className="honest-tag">{STALL.label || 'Simulated stall and offer'}</span>
      </header>
      {!compact && greet && (
        <blockquote>
          <p lang={greet.lang === 'hi' ? 'hi' : undefined}>“{greet.text}”</p>
          {greetEn && <p className="ss-en">{greetEn.text}</p>}
          {greet.audio && (
            <button type="button" className="ss-play" onClick={play} aria-label="Hear the owner">
              <G name={playing ? 'sound' : 'play'} size={16} />{playing ? 'Playing' : 'Hear it'}
            </button>
          )}
        </blockquote>
      )}
      {!compact && (
        <ul className="ss-menu" aria-label="Menu">
          {STALL.menu.map((m) => (
            <li key={m.name_en}><span>{m.name_en} <span lang="hi">{m.name_hi}</span></span><b>₹{m.price_inr}</b></li>
          ))}
        </ul>
      )}
      <div className={`ss-offer${unlocked ? ' on' : ''}`}>
        <G name={unlocked ? 'gift' : 'lock'} size={20} />
        <div>
          <b>{STALL.offer.text_en}</b>
          <span>{unlocked ? 'Unlocked with your Saathi points' : `Unlocks at ${need} Saathi points${points !== undefined ? `; you have ${points}` : ''}`}</span>
        </div>
      </div>
    </article>
  )
}
