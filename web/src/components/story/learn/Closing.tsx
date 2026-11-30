// The closing (B11 R18, docs/briefs/B11-final-site-and-submission.md): one statement in motion and nothing else. Two
// lines, then the name and its promise, then the small print: who it was built for, the one source line for the
// cleanest-city claim, and the three links. The function list, the standard's paragraph and the prototype line left in B11.
import { useReveal } from './reveal'

/** The one source line for the cleanest-city claim. The lead's correction (B11, 30 Nov 2026): Swachh Survekshan 2025-26
 *  is out (awards 11 Nov 2026, Navi Mumbai first), so the line must not say Indore is the cleanest today. */
export const CLEAN_SOURCE = "India's cleanest city eight years in a row, up to Swachh Survekshan 2024-25."

export function ClosingPlate({ room }: { room: string }) {
  const [ref, seen] = useReveal<HTMLElement>('0px 0px -25% 0px')
  return (
    <section ref={ref} id="ln-close" data-beat="c6-close" className={`ln-fin${seen ? ' on' : ''}`} aria-labelledby="ln-fin-name">
      <p className="ln-fin-1">Indore showed India what a clean city looks like.</p>
      <p className="ln-fin-2">Now Indore can do it again.</p>
      <h3 id="ln-fin-name" className="ln-fin-name">Indore Saathi</h3>
      <p className="ln-fin-tag">A city that listens, acts and learns.</p>
      <div className="ln-fin-small">
        <p>Built for The Rise of New India.</p>
        <p className="ln-fin-src">{CLEAN_SOURCE}</p>
        <p className="ln-end-links">
          <a className="link" href={`/map${room === 'demo' ? '?room=demo' : ''}`}>The live city map</a>
          <a className="link" href="/memory?view=model">The model view</a>
          <a className="link" href="https://github.com/Zugzwang-world/indore-saathi" target="_blank" rel="noopener">The code</a>
        </p>
      </div>
    </section>
  )
}
