// The progress rail: six stops on one line, like a route through the city at night. The stop in view glows amber,
// passed stops are filled, a stop that waits on an earlier one is hollow. A tap jumps there. On a desktop it runs down
// the left edge; on a phone it sits across the top with the chapter's name.
import { CHAPTERS } from '../../lib/story'
import { Mark } from '../bits'

export function Rail({ at, done, locked, onJump }: { at: number; done: (n: number) => boolean; locked: (n: number) => boolean; onJump: (n: number) => void }) {
  const cur = CHAPTERS[at - 1]
  return (
    <nav className="s-rail" aria-label="Chapters">
      <a className="sr-brand" href="#ch-1" onClick={(e) => { e.preventDefault(); onJump(1) }} aria-label="Indore Saathi, back to the start">
        <Mark size={30} />
      </a>
      <ol>
        {CHAPTERS.map((c) => {
          const cls = [c.n === at ? 'current' : '', done(c.n) ? 'done' : '', locked(c.n) ? 'locked' : ''].filter(Boolean).join(' ')
          return (
            <li key={c.n} className={cls || undefined}>
              <button type="button" onClick={() => onJump(c.n)} aria-current={c.n === at ? 'step' : undefined}
                aria-label={`Chapter ${c.n}: ${c.name}${locked(c.n) ? ', after an earlier chapter' : done(c.n) ? ', done' : ''}`}>
                <span className="sr-dot" aria-hidden="true" />
                <span className="sr-name">{c.name}</span>
              </button>
            </li>
          )
        })}
      </ol>
      <p className="sr-now" aria-hidden="true"><b>{at}</b> of 6 <span>{cur.name}</span></p>
    </nav>
  )
}
