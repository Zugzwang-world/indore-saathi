// Chapter 6's plates: one frame each, a short title, the simulated label, and the visual. Plays once in view.
import type { ReactNode } from 'react'
import { SIM_LABEL } from '../../model/files'
import { useReveal } from './reveal'

export function Plate({ id, title, children, className = '', aside, sim = true, beat, bare = false }: { id: string; title: string; children: ReactNode; className?: string; aside?: ReactNode; sim?: boolean; beat?: string; bare?: boolean }) {
  const [ref, seen] = useReveal<HTMLElement>()
  // B12: inside a chapter-6 Frame, the plate keeps only its picture (the Frame has the title and the label).
  if (bare) return <section ref={ref} className={`ln-plate ln-bare ln-p-${id}${seen ? ' on' : ''} ${className}`}>{children}</section>
  return (
    <section ref={ref} id={`ln-${id}`} data-beat={beat} className={`ln-plate ln-p-${id}${seen ? ' on' : ''} ${className}`} aria-labelledby={`ln-${id}-h`}>
      <header className="ln-head">
        <h3 id={`ln-${id}-h`}>{title}</h3>
        {aside}
        {sim && <span className="ln-sim" title={SIM_LABEL}>Simulated history</span>}
      </header>
      {children}
    </section>
  )
}

/** "Under the hood": the code names, the error measures and the second-order figures, folded (B11 R15). */
export function Hood({ children, label = 'Under the hood' }: { children: ReactNode; label?: string }) {
  return (
    <details className="ln-hood">
      <summary>{label}</summary>
      <div className="ln-hood-body">{children}</div>
    </details>
  )
}

/** A table twin for a chart: the same numbers, for screen readers and anyone who taps "Numbers". */
export function NumbersTable({ caption, head, rows }: { caption: string; head: string[]; rows: (string | number)[][] }) {
  return (
    <details className="ln-numbers">
      <summary>Numbers</summary>
      <table>
        <caption>{caption}</caption>
        <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => (j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>))}</tr>)}</tbody>
      </table>
    </details>
  )
}
