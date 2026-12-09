// The arrival (B14 LOOP; docs/briefs/B14-loop-round-2.md, "The arrival"): chapter 6's first screen, on the right of the
// chapter's head (ENGINE's). The loop, large and alive: the light travels the ring, each stop's small picture lives, the
// chief and his eight agents stand at its centre. Under it, the three year marks (only 2026 lit) and one line of hook.
// The ring's box carries data-loop-ring, so ENGINE's move between sizes lands exactly on it. Dusk: the colour script's
// first frame, meeting the site's ground with no flash.
import { say } from './figs'
import { Ring } from './ring'
import './future.css'

export interface ArrivalProps { life: number; years: 1 | 2 | 3; onStop?: (stop: number) => void; hook?: string }

const hookWord = () => {
  try { return say(0, 'hook') } catch { return '' }
}

export function Arrival(p: ArrivalProps) {
  const hook = p.hook ?? hookWord()
  return (
    <div className="lp-arrival">
      <div className="lp-a-dusk" aria-hidden="true" />
      <div className="lp-a-ring" data-loop-ring="">
        <Ring k={1} at={0} state="idle" life={p.life} years={p.years} onStop={p.onStop} />
      </div>
      {hook ? <p className="lp-a-hook">{hook}</p> : null}
    </div>
  )
}
export default Arrival
