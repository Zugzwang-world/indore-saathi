// Chapter 4's live panel (B9, CITIZEN): from your report to the city's data and agents, on the same phone and live
// map, no flow diagrams. In order: the others join (the merge as one step on the map: each report flies into your pin
// and the count rises); the dark-lane report arrives (a simulated neighbour's synthetic voice note) and Sonnet 5.5
// sorts it into two tags, the primary agent first, named honestly with its effort; the parameter card (what a report
// becomes, the fields chapter 6's model learns from); routing to its agents; the agents' priority list (urgency,
// people, age, as the officials' queue orders it); and the issue's conversation, owned by one agent on the
// corporation's side, which locks once the pin is fixed. The phone shows the city's side as it happens; the map mirrors
// it. Loads MapLibre only when near.
import { useEffect, useMemo, useRef, useState } from 'react'
import '../../pages/chat.css'
import './citizen/citizen.css'
import type { MotionCard, PublicPin } from '../../../shared/types'
import { byLine, LANG_WORD } from '../../lib/cards'
import { enqueue, stopAll, unlockAudio } from '../../lib/audio'
import type { WatchRun } from '../../lib/story'
import { Mark } from '../bits'
import { MotionCardView } from '../cards'
import { IssueChat } from '../issue/IssueChat'
import { G } from './glyphs'
import { DARK_LANE } from './citizen/darklane'
import LiveMap from './citizen/LiveMap'
import { PriorityList } from './citizen/PriorityList'
import { toLivePins } from './citizen/pins'
import type { DarkRun } from './citizen/together'

export type TogetherTab = 'reports' | 'conversation'

/** B11: the story's beats on the dark lane's cards (the two tags, the parameter card, routing to both agents). */
const BEAT4: Partial<Record<MotionCard['kind'], string>> = { category: 'c4-tags', params: 'c4-params', routed: 'c4-sent' }

export interface TogetherPanelProps {
  room: string
  user: string
  pins: PublicPin[]
  ourPin?: PublicPin
  notes?: WatchRun[]
  dark?: DarkRun
  /** The conversation open on the phone (your pin by default; a pin tapped on the map). */
  convPin: string | null
  onConv: (id: string | null) => void
  tab: TogetherTab
  onTab: (t: TogetherTab) => void
  /** A small callout by your pin (the measured times), from chapter 3. */
  photoUrl?: string
}

export default function TogetherPanel({ room, user, pins, ourPin, notes, dark, convPin, onConv, tab, onTab, photoUrl }: TogetherPanelProps) {
  const darkPin = dark?.pin ? (pins.find((p) => p.id === dark.pin!.id) ?? dark.pin) : undefined
  const darkTags = dark?.params?.categories ?? dark?.cards.find((c) => c.kind === 'routed')?.agents
  const live = useMemo(() => toLivePins(pins, ourPin, undefined, {
    photoUrl,
    focus: darkPin ? [{ pin: darkPin, tags: darkTags, urgent: dark?.params?.urgency === 'high' }] : [],
  }), [pins, ourPin, darkPin, darkTags, dark?.params?.urgency, photoUrl])

  // The merge as one card: your pin's count of reports and people, as the notes join.
  const landed = (notes ?? []).filter((n) => n.status === 'pinned' || n.status === 'done').length
  const merged: MotionCard | undefined = ourPin && (landed > 0 || ourPin.count > 1) ? {
    id: 'together:merged', kind: 'merged', at: '', title: `Joined: ${ourPin.count} reports`,
    detail: `${ourPin.reporters ?? ourPin.count} people on one pin · ${ourPin.verified ? 'verified' : 'unconfirmed'}`, tone: 'ok', count: ourPin.count, people: ourPin.reporters, pin_id: ourPin.id,
  } : undefined
  const understood = dark?.cards.find((c) => c.kind === 'understood')
  // The dark lane's moments in the chapter's order: the tags (primary first), the parameter card (all its fields), routing.
  const ORDER4 = ['category', 'params', 'routed'] as const
  const darkCards = ORDER4.map((k) => dark?.cards.find((c) => c.kind === k)).filter((c): c is MotionCard => !!c)

  // The feed follows the newest moment.
  const feedRef = useRef<HTMLDivElement>(null)
  const sig = `${landed}:${dark?.cards.length ?? 0}:${dark?.status ?? ''}`
  useEffect(() => {
    const el = feedRef.current
    if (el && tab === 'reports') el.scrollTo({ top: el.scrollHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [sig, tab])

  const conv = convPin ?? ourPin?.id ?? null
  const [playing, setPlaying] = useState<string | null>(null)
  const play = (id: string, src?: string) => {
    if (!src) return
    unlockAudio()
    stopAll()
    enqueue(src, { onStart: () => setPlaying(id), onEnd: () => setPlaying((p) => (p === id ? null : p)) })
  }

  const phoneScreen = (
    <div className="cz-feed-screen">
      <header className="cz-feed-head">
        <Mark size={36} />
        <span><b>Rajwada tonight</b><span>The city’s side, as reports arrive</span></span>
      </header>
      <div className="cz-tabs" role="tablist" aria-label="What the phone shows">
        <button type="button" role="tab" aria-selected={tab === 'reports'} onClick={() => onTab('reports')}>Reports</button>
        <button type="button" role="tab" aria-selected={tab === 'conversation'} onClick={() => onTab('conversation')} disabled={!conv}>Conversation</button>
      </div>
      {tab === 'reports' || !conv ? (
        <div className="cz-feed" ref={feedRef}>
          {!ourPin && <p className="cz-wait">Your report comes first, in chapter 3.</p>}
          {ourPin && !merged && !(notes?.length) && <p className="cz-wait">Three neighbours are about to report the same bins.</p>}

          {(merged || (notes && notes.length > 0)) && (
            <div className="cz-sec">
              <p className="cz-sec-h">The others join</p>
              {notes && notes.length > 0 && (
                <div className="cz-notes">
                  {notes.map((n) => (
                    <span key={n.id} className="cz-note">
                      {n.audio && <button type="button" className="cz-play" onClick={() => play(n.id, n.audio)} aria-label={`Hear the ${LANG_WORD[n.lang]} note`}><G name={playing === n.id ? 'sound' : 'play'} size={12} /></button>}
                      <span className="t" lang={n.lang === 'hi' ? 'hi' : undefined}>{n.text}</span>
                      <span className={`st${n.status === 'pinned' || n.status === 'done' ? ' ok' : n.status === 'error' ? ' bad' : ''}`}>
                        {n.status === 'error' ? 'Not sent' : n.status === 'pinned' || n.status === 'done' ? (n.merged ? 'joined' : 'pinned') : n.status === 'sending' ? 'sorting…' : 'waiting'}
                      </span>
                    </span>
                  ))}
                  <span className="honest-tag">synthetic voices, three simulated neighbours</span>
                </div>
              )}
              {merged && <div data-beat="c4-joined"><MotionCardView card={merged} /></div>}
            </div>
          )}

          {dark && (
            <div className="cz-sec">
              <p className="cz-sec-h">A new report</p>
              <div className="cz-inbound">
                <span className="cz-meta">
                  {DARK_LANE.audio && <button type="button" className="cz-play" onClick={() => play('dark', DARK_LANE.audio)} aria-label="Hear the dark-lane note"><G name={playing === 'dark' ? 'sound' : 'play'} size={12} /></button>}
                  <span className="fd-tag">synthetic voice</span>a simulated neighbour
                </span>
                <p>{DARK_LANE.text}</p>
              </div>
              {understood ? (
                <div data-beat="c4-understood"><MotionCardView card={understood.model ? {
                  ...understood, title: `Understood by ${byLine(understood.model, understood.effort)}`, model: undefined, effort: undefined,
                  detail: [understood.title.replace(/^Understood:\s*/, ''), understood.detail].filter(Boolean).join(' · '),
                } : understood} /></div>
              ) : dark.status === 'sending' ? <p className="cz-wait">Sorting it…</p> : null}
              <ol className="mc-stack md" aria-label="What the dark-lane report became">
                {darkCards.map((c) => <li key={c.id} data-beat={BEAT4[c.kind]}><MotionCardView card={c} compactParams={false} /></li>)}
              </ol>
              {dark.status === 'error' && <p className="cz-wait">{dark.error ?? 'It did not go through.'} Try again.</p>}
            </div>
          )}

          {(dark?.status === 'done' || (ourPin && landed >= 3)) && (
            <div className="cz-sec" data-beat="c4-queue">
              <PriorityList room={room} ours={ourPin?.id} dark={darkPin?.id} bump={`${ourPin?.count ?? 0}:${darkPin?.id ?? ''}`} />
              {conv && <button type="button" className="btn ghost cz-open-conv" onClick={() => onTab('conversation')}>Open the issue’s conversation</button>}
            </div>
          )}
        </div>
      ) : (
        <div className="cz-conv" data-beat="c4-conversation">
          <IssueChat room={room} pinId={conv} phone user={user} />
        </div>
      )}
    </div>
  )

  return (
    <div className="cz-stage">
      <div className="s-phone cz-phone">
        <div className="phone"><div className="phone-screen">{phoneScreen}</div></div>
      </div>
      <div className="cz-mapbox">
        <LiveMap pins={live} focusId={darkPin?.id ?? ourPin?.id ?? null} onSelect={(id) => { if (id !== 'ghost-spot') { onConv(id); onTab('conversation') } }}
          label="The live map around Rajwada: your pin, the reports joining it, and the dark lane with its two agents. Tap a pin to open its conversation." />
        <div className="cz-map-head">
          <span className="cz-map-chip"><span className="live" aria-hidden="true" />Live map{ourPin ? `: your pin, ${ourPin.count} ${ourPin.count === 1 ? 'report' : 'reports'}` : ''}</span>
          {darkPin && darkTags && darkTags.length > 1 && <span className="cz-map-chip quiet">The dark lane: {darkTags.length} agents</span>}
        </div>
        <div className="cz-map-foot"><span className="honest-tag">Simulated background pins</span></div>
      </div>
    </div>
  )
}
