// Chapter 4's live panel: the room's map with your pin (tap it: the issue page opens in the panel), Watch's three notes
// as they join it, the live counts by category, and your Saathi points (simulated). Loads MapLibre only when near.
import { useMemo, useRef, useState } from 'react'
import '../tour/tour.css'
import type { Category, PointsResponse, PublicPin } from '../../../shared/types'
import { CATEGORIES, categoryOf, POINTS } from '../../../shared/types'
import type { Source } from '../../lib/api'
import { enqueue, stopAll, unlockAudio } from '../../lib/audio'
import type { WatchRun } from '../../lib/story'
import { IssueSheet } from '../issue/IssueSheet'
import { MergeCount } from '../tour/Merge'
import { Icon } from '../bits'
import StoryMap from './StoryMap'
import { G } from './glyphs'

const LANG_NAME = { hi: 'Hindi', en: 'English', hinglish: 'Hinglish' } as const
const CAT_NAME: Record<Category, string> = {
  garbage: 'Garbage', safety: 'Safety', traffic: 'Traffic', water: 'Water', road: 'Roads', crowd: 'Crowds', event: 'Events', place: 'Places', other: 'Other',
}
const MAIN: Category[] = ['garbage', 'safety', 'traffic', 'water', 'road']
const CAT_KIND: Record<Category, string> = {
  garbage: 'garbage', safety: 'safety', traffic: 'road', water: 'water', road: 'road', crowd: 'crowd', event: 'event', place: 'place', other: 'other',
}

export default function TogetherPanel({ room, pins, ourPin, notes, issueOpen, onIssue, points, pointsSource }: {
  room: string
  pins: PublicPin[]
  ourPin?: PublicPin
  notes?: WatchRun[]
  issueOpen: string | null
  onIssue: (id: string | null) => void
  points?: PointsResponse
  pointsSource?: Source
}) {
  // The issue page opens under the map; it scrolls into view the first time each pin's page opens.
  const seen = useRef(new Set<string>())
  const counts = useMemo(() => {
    const by = new Map<Category, { pins: number; live: number }>()
    for (const p of pins) {
      if (p.status === 'closed') continue
      const c = p.category ?? categoryOf(p.kind)
      const cur = by.get(c) ?? { pins: 0, live: 0 }
      cur.pins++
      if (!p.simulated) cur.live++
      by.set(c, cur)
    }
    // The main categories always show, at zero too, so traffic reads as its own category; the rest when present.
    return CATEGORIES.filter((c) => MAIN.includes(c) || by.has(c)).map((c) => ({ c, ...(by.get(c) ?? { pins: 0, live: 0 }) }))
  }, [pins])

  return (
    <div className="s-together">
      <div className="s-mapbox">
        <StoryMap pins={pins} focusId={ourPin?.id} onSelect={(id) => onIssue(id)} label="The sandbox map around Rajwada. Tap a pin to open its issue page." />
        {ourPin && (
          <button type="button" className="s-map-chip" onClick={() => onIssue(ourPin.id)}>
            <span className={`dot${ourPin.verified ? ' ok' : ''}`} aria-hidden="true" />
            {ourPin.count} {ourPin.count === 1 ? 'report' : 'reports'}, {ourPin.verified ? 'verified' : 'unconfirmed'}: open the issue
          </button>
        )}
      </div>
      {issueOpen && (
        <div className="s-issue" ref={(el) => { if (el && !seen.current.has(issueOpen)) { seen.current.add(issueOpen); el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) } }}>
          <IssueSheet room={room} pinId={issueOpen} onClose={() => onIssue(null)} inline />
        </div>
      )}
      <div className="s-together-side">
        <div className="s-together-col">
          <MergeCount count={ourPin?.count ?? 0} started={Boolean(ourPin)} />
          {notes && notes.length > 0 && <WatchFeed notes={notes} />}
        </div>
        <div className="s-together-col">
          <section className="s-counts" aria-label="Open pins on this map by category">
            <h3>Open pins by category</h3>
            <ul>
              {counts.map(({ c, pins: n, live }) => (
                <li key={c} style={{ ['--k' as string]: `var(--kind-${CAT_KIND[c]})` }} className={c === 'garbage' ? 'ours' : n === 0 ? 'zero' : undefined}>
                  <span className="sc-name">{CAT_NAME[c]}</span><b>{n}</b>{live > 0 && <span className="sc-live">{live} live</span>}
                </li>
              ))}
            </ul>
            <p className="honest-tag">Simulated background included</p>
          </section>
          <section className="s-points" aria-label="Your Saathi points, simulated">
            <G name="gift" size={22} />
            <div>
              <b>{points ? points.points : 0} Saathi points</b>
              <span>+{POINTS.verified} when your report is verified, +{POINTS.fixed} when it is fixed. Simulated{pointsSource === 'fixture' ? ', sample data' : ''}.</span>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

function WatchFeed({ notes }: { notes: WatchRun[] }) {
  const [playing, setPlaying] = useState<string | null>(null)
  const play = (n: WatchRun) => {
    if (!n.audio) return
    unlockAudio()
    stopAll()
    enqueue(n.audio, { onStart: () => setPlaying(n.id), onEnd: () => setPlaying((p) => (p === n.id ? null : p)) })
  }
  return (
    <ol className="feed s-feed" aria-label="Three more reports about the same bins">
      {notes.map((n) => (
        <li key={n.id} className={n.status === 'error' ? 'error' : undefined}>
          <span className="fd-meta">
            <span className="fd-tag">synthetic voice</span>{LANG_NAME[n.lang]}
            {n.audio && (
              <button type="button" className="s-feed-play" onClick={() => play(n)} aria-label={`Hear the ${LANG_NAME[n.lang]} note`}>
                <G name={playing === n.id ? 'sound' : 'play'} size={14} />
              </button>
            )}
          </span>
          <span className="fd-text" lang={n.lang === 'hi' ? 'hi' : undefined}>{n.text}</span>
          <span className={`fd-state${n.status === 'pinned' || n.status === 'done' ? ' ok' : n.status === 'error' ? ' bad' : ''}`}>
            {n.status === 'error' ? n.error ?? 'Not sent'
              : n.status === 'pinned' || n.status === 'done' ? <><Icon name="check" size={15} />{n.count ? (n.merged ? `Joined, now ${n.count}` : `New pin, ${n.count}`) : 'Sent'}</>
                : n.status === 'sending' ? <><span className="dots" aria-hidden="true"><i /><i /><i /></span>Sorting</> : 'Waiting'}
          </span>
        </li>
      ))}
    </ol>
  )
}
