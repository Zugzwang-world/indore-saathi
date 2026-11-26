// Chapter 3: the pin's count, stepping up one report at a time as the test notes land, and the feed of those notes.
import { useEffect, useState } from 'react'
import type { Lang } from '../../../shared/types'
import type { NoteRun } from '../../lib/tour'
import { Icon } from '../bits'

const LANG_NAME: Record<Lang, string> = { hi: 'Hindi', en: 'English', hinglish: 'Hinglish' }
const HINDI_COUNT = ['शून्य', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ', 'दस']

/** Counts up to `target` one step at a time, so a burst of reports still reads 1, 2, 3, 4. */
function useStepper(target: number, ms = 480): number {
  const [shown, setShown] = useState(target)
  useEffect(() => {
    if (shown === target) return
    if (target < shown) { setShown(target); return }
    const t = setTimeout(() => setShown((n) => n + 1), ms)
    return () => clearTimeout(t)
  }, [shown, target, ms])
  return shown
}

export function MergeCount({ count, started }: { count: number; started: boolean }) {
  const n = useStepper(count)
  return (
    <div className="merge-count" aria-live="polite">
      <span key={n} className={started && n > 0 ? 'mc-n tick' : 'mc-n idle'}>{n}</span>
      <span className="mc-label">
        <b>{n === 0 ? 'reports on the food-court pin so far' : n === 1 ? 'report on this pin' : 'reports on this one pin'}</b>
        <span lang="hi">{n === 0 ? 'अभी कोई रिपोर्ट नहीं' : n <= 10 ? `${HINDI_COUNT[n]} रिपोर्ट, एक पिन` : `${n} रिपोर्ट, एक पिन`}</span>
      </span>
    </div>
  )
}

export function Feed({ notes }: { notes: NoteRun[] }) {
  return (
    <ol className="feed" aria-label="Test notes">
      {notes.map((n) => (
        <li key={n.id} className={n.status === 'error' ? 'error' : undefined}>
          <span className="fd-meta"><span className="fd-tag">test note</span>{LANG_NAME[n.lang]}</span>
          <span className="fd-text" lang={n.lang === 'hi' ? 'hi' : undefined}>{n.text}</span>
          <NoteState n={n} />
        </li>
      ))}
    </ol>
  )
}

function NoteState({ n }: { n: NoteRun }) {
  if (n.status === 'error') return <span className="fd-state bad">{n.error ?? 'Not sent'}</span>
  if (n.status === 'pinned' || n.status === 'done') {
    if (n.count === undefined) return <span className="fd-state">{n.interrupted ? 'Sent' : 'Not a report'}</span>
    return (
      <span className="fd-state ok">
        <Icon name="check" size={15} />{n.merged ? `Joined, now ${n.count}` : 'New pin, 1'}
      </span>
    )
  }
  if (n.status === 'sending') return <span className="fd-state"><span className="dots" aria-hidden="true"><i /><i /><i /></span>Sorting</span>
  return <span className="fd-state">Waiting</span>
}
