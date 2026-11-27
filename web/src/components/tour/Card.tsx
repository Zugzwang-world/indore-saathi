// The tour's chapter card: six stops on a line (the chapters), the title in English with its Hindi line, the body,
// and Back, Next and Skip on every chapter.
import type { ReactNode } from 'react'
import { Icon, Mark } from '../bits'

export interface ChapterMeta { n: number; title: string; hi: string; short: string }

export const CHAPTERS: ChapterMeta[] = [
  { n: 1, title: 'Every complaint goes into a private chat', hi: 'हर शिकायत एक अलग चैट में', short: 'The problem' },
  { n: 2, title: 'Your turn: tell Saathi what you see', hi: 'आपकी बारी', short: 'Your turn' },
  { n: 3, title: 'Watch the map merge', hi: 'एक जगह, एक पिन', short: 'Watch the merge' },
  { n: 4, title: 'You’re the official', hi: 'अब आप अधिकारी हैं', short: 'The officials’ view' },
  { n: 5, title: 'The city remembers', hi: 'शहर याद रखता है', short: 'The city remembers' },
  { n: 6, title: 'Under the hood', hi: 'अंदर क्या चलता है', short: 'Under the hood' },
]

export function Route({ at, onJump }: { at: number; onJump: (n: number) => void }) {
  return (
    <ol className="route" aria-label="Chapters">
      {CHAPTERS.map((c) => (
        <li key={c.n} className={c.n < at ? 'passed' : c.n === at ? 'current' : undefined}>
          <button type="button" onClick={() => onJump(c.n)} aria-label={`Chapter ${c.n}: ${c.short}`}
            aria-current={c.n === at ? 'step' : undefined} title={`${c.n}. ${c.short}`}>
            <span />
          </button>
        </li>
      ))}
    </ol>
  )
}

/** Start over: `busy` while the sandbox is being set up; `disabled` while test notes are on their way. */
export function Restart({ onClick, busy, disabled = false }: { onClick: () => void; busy: boolean; disabled?: boolean }) {
  return (
    <button type="button" className="restart" onClick={onClick} disabled={busy || disabled}>
      <Icon name="reset" size={15} />{busy ? 'Setting up…' : 'Start over'}
    </button>
  )
}

export interface NavProps {
  onBack?: () => void
  onNext?: () => void
  onSkip?: () => void
  nextLabel?: string
  /** Next is the main action once the chapter's step is done (or the chapter has none). */
  nextMain?: boolean
  /** Point at Skip: something failed and the judge should carry on. */
  urgeSkip?: boolean
  extra?: ReactNode
}

export function TourCard({
  at, meta, onJump, children, nav, restart, className, labelledBy = 'tc-title',
}: {
  at: number
  meta?: { title: string; hi?: string }
  onJump: (n: number) => void
  children: ReactNode
  nav: NavProps
  restart: ReactNode
  className?: string
  labelledBy?: string
}) {
  const { onBack, onNext, onSkip, nextLabel = 'Next', nextMain = true, urgeSkip = false, extra } = nav
  const cls = ['tour-card', at === 1 ? 'opening' : '', className ?? ''].filter(Boolean).join(' ')
  return (
    <section className={cls} aria-labelledby={labelledBy}>
      {/* The words scroll when they run long; the buttons stay put under them. */}
      <div className="tc-scroll">
        <div className="tc-brand">
          <Mark size={30} />
          <b>Indore Saathi<span lang="hi">इंदौर साथी</span></b>
          {restart}
        </div>
        <header className="tc-top">
          <Route at={at} onJump={onJump} />
          <span className="tc-kicker">{at <= 6 ? `The judges’ tour · ${at} of 6` : 'The judges’ tour · the end'}</span>
        </header>
        {meta && (
          <div className="tc-title">
            <h1 id={labelledBy}>{meta.title}</h1>
            {meta.hi && <p className="tc-hi" lang="hi">{meta.hi}</p>}
          </div>
        )}
        <div className="tc-body">{children}</div>
      </div>
      {/* Back and Skip are quiet; the chapter's one main action (Next, or Watch) carries the amber. */}
      <footer className="tc-nav">
        {onBack && <button type="button" className="tc-back" onClick={onBack} disabled={at <= 1}>Back</button>}
        {onSkip && <button type="button" className={urgeSkip ? 'tc-skip urge' : 'tc-skip'} onClick={onSkip}>Skip</button>}
        {extra}
        {onNext && <button type="button" className={nextMain ? 'btn primary' : 'btn ghost'} onClick={onNext}>{nextLabel}</button>}
      </footer>
    </section>
  )
}
