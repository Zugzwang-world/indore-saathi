// The future page (B13, S4; docs/briefs/B13-the-loop.md, "The future page"): chapter 6's last screen. One press brings
// him here and it builds by itself, in order, in 7.6 s, with no steps inside it; then it holds. `arrived`: he has just
// stepped onto it, so it builds. `still` (or reduced motion, or coming back to it): it shows built, at once.
// The build runs on the loop's clock (engine/clock.ts), so ?capture drives it like a beat. Every word is loop.json's
// "future"; the look is design/look.json's. Fits one screen at 1280x720 with no scroll; nothing under 18 px.
import type { CSSProperties } from 'react'
import { useRoom } from '../../../lib/router'
import { useReduced, useSceneTime } from './engine/clock'
import { lin, ph } from './engine/kit'
import { rise } from './engine/motion'
import { ARTS } from './future-art'
import { words } from './figs'
import './future.css'

/** The build's length: everything has landed by then (the brief: at most 8 s). */
export const FUTURE_BUILD_MS = 7600

/** When each part arrives, in ms from the press. One thing at a time; each step's drawing plays as it arrives. */
const AT = {
  title: 0,
  step: (i: number) => 800 + i * 1400,
  hook: [5000, 5700],
  name: 6500,
  tagline: 6750,
  foot: 7100,
} as const

const IN = 600
const CODE = 'https://github.com/Zugzwang-world/indore-saathi'

interface FutureWords {
  title: string
  steps: { head: string; line: string }[]
  hook: string[]
  name: string
  tagline: string
  source: string
  built: string
  links: { map: string; model: string; how: string; code: string }
}

const noop = () => {}

/** A year range ("2024-25") never breaks at its hyphen. */
function keepTogether(s: string) {
  return s.split(/(\d{4}-\d{2})/).map((part, i) => (i % 2 ? <span key={i} className="lp-f-nb">{part}</span> : part))
}

export default function Future(p: { arrived: boolean; still?: boolean }) {
  const reduced = useReduced()
  const build = p.arrived && !p.still && !reduced
  const t = useSceneTime(FUTURE_BUILD_MS, build, !build, FUTURE_BUILD_MS, noop)
  const room = useRoom()
  const w = words.future as FutureWords
  const up = (start: number, dy = 14): CSSProperties | undefined => rise(ph(t, start, IN), dy)

  return (
    <section className="lp-future" aria-labelledby="lp-f-title" data-built={t >= FUTURE_BUILD_MS ? '' : undefined}>
      <div className="lp-f-in">
        <h2 id="lp-f-title" className="lp-f-title" style={up(AT.title, 18)}>{w.title}</h2>

        <ol className="lp-f-steps">
          {w.steps.slice(0, 3).map((s, i) => {
            const Art = ARTS[i]
            const at = AT.step(i)
            return (
              <li key={i} className="lp-f-step">
                <div className="lp-f-art" style={up(at, 10)} aria-hidden="true">
                  <Art p={lin(t, at + 150, 1250)} id={`lp-f-art${i}`} />
                </div>
                <h3 className="lp-f-head" style={up(at + 200)}>
                  <span className="lp-f-n">{i + 1}</span>
                  <span>{s.head}</span>
                </h3>
                <p className="lp-f-line" style={up(at + 380)}>{s.line}</p>
              </li>
            )
          })}
        </ol>

        <p className="lp-f-hook">
          <span style={up(AT.hook[0], 18)}>{w.hook[0]}</span>
          <span className="lp-f-hook2" style={up(AT.hook[1], 18)}>{w.hook[1]}</span>
        </p>

        <div className="lp-f-name">
          <p className="lp-f-brand" style={up(AT.name)}>{w.name}</p>
          <p className="lp-f-tag" style={up(AT.tagline)}>{w.tagline}</p>
        </div>

        <footer className="lp-f-foot" style={up(AT.foot, 8)}>
          <p className="lp-f-src">{keepTogether(w.source)}</p>
          <p className="lp-f-row">
            <span>{w.built}</span>
            <a className="link" href={`/map${room === 'demo' ? '?room=demo' : ''}`} target="_blank" rel="noopener">{w.links.map}</a>
            <a className="link" href="/memory?view=model" target="_blank" rel="noopener">{w.links.model}</a>
            <a className="link" href="/how" target="_blank" rel="noopener">{w.links.how}</a>
            <a className="link" href={CODE} target="_blank" rel="noopener">{w.links.code}</a>
          </p>
        </footer>
      </div>
    </section>
  )
}
