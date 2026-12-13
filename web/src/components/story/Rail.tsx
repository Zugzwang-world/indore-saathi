// The progress rail: six stops on one line, like a route through the city at night. The stop in view glows amber,
// passed stops are filled. A tap jumps there. On a desktop it runs down the left edge; on a phone it sits across the
// top with the chapter's name. B12 (C6): the mark opens the presenter's menu: Start over, Do it all for me, the keys.
// B18 (R89, C104, C105): Reset sits under the mark (beside it on a phone), always there; the menu adds the recorded run.
import { useEffect, useRef, useState } from 'react'
import { CHAPTERS } from '../../lib/story'
import { STAGE_WORDS } from '../../lib/tour'
import { Mark } from '../bits'

export interface PresenterMenu {
  running: boolean; onStartOver: () => void; onRunAll: () => void
  /** B18: Reset (Shift+R), and whether its room reset is on its way. */
  onReset?: () => void; resetting?: boolean
  /** B18: the recorded run on or off (Shift+F), and whether it is on. */
  onRecorded?: () => void; recorded?: boolean
}

export function Rail({ at, done, locked, onJump, menu }: {
  at: number; done: (n: number) => boolean; locked: (n: number) => boolean; onJump: (n: number) => void; menu?: PresenterMenu
}) {
  const cur = CHAPTERS[at - 1]
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const off = (e: Event) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    addEventListener('pointerdown', off)
    addEventListener('keydown', esc)
    return () => { removeEventListener('pointerdown', off); removeEventListener('keydown', esc) }
  }, [open])
  const pick = (f: () => void) => () => { setOpen(false); f() }
  return (
    <nav className="s-rail" aria-label="Chapters">
      {menu ? (
        <div className="sr-menu-box" ref={box}>
          <button type="button" className="sr-brand" aria-haspopup="menu" aria-expanded={open} aria-label="Indore Saathi, the presenter's menu"
            onClick={() => setOpen((v) => !v)}>
            <Mark size={30} />
          </button>
          {open && (
            <div className="sr-menu" role="menu" aria-label="Presenter">
              <button type="button" role="menuitem" onClick={pick(() => onJump(1))}>Back to the start</button>
              <button type="button" role="menuitem" onClick={pick(menu.onStartOver)} disabled={menu.running}>Start over</button>
              <button type="button" role="menuitem" onClick={pick(menu.onRunAll)} disabled={menu.running}>Do it all for me</button>
              {menu.onRecorded && (
                <button type="button" role="menuitemcheckbox" aria-checked={Boolean(menu.recorded)} className="sr-rec" onClick={pick(menu.onRecorded)}>
                  <span>{STAGE_WORDS.recorded}</span>
                  <span className="sr-check" aria-hidden="true">{menu.recorded ? '✓' : ''}</span>
                </button>
              )}
              <p className="sr-keys"><b>Next</b> right arrow or Page Down<br /><b>Back</b> left arrow or Page Up
                {menu.onReset && <><br /><b>{STAGE_WORDS.reset}</b> Shift+R</>}
                {menu.onRecorded && <><br /><b>{STAGE_WORDS.recorded}</b> Shift+F</>}</p>
            </div>
          )}
        </div>
      ) : (
        <a className="sr-brand" href="#ch-1" onClick={(e) => { e.preventDefault(); onJump(1) }} aria-label="Indore Saathi, back to the start">
          <Mark size={30} />
        </a>
      )}
      {menu?.onReset && (
        <button type="button" className="sr-reset" onClick={menu.onReset} aria-busy={menu.resetting || undefined}
          title={`${STAGE_WORDS.reset} (Shift+R)`}>
          {STAGE_WORDS.reset}
        </button>
      )}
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
