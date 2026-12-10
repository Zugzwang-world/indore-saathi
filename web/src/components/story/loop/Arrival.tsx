// The arrival (B14 LOOP; docs/briefs/B14-loop-round-2.md, "The arrival"; LOOP list 3): chapter 6's first screen, on the
// right of the chapter's head (ENGINE's). The loop builds in its own order over about 2.4 s from the moment it appears (the
// phone lights and a report leaves it, the ring draws itself behind that report, each stop lights as the report reaches
// it, the chief and his agents step in last), then lives: the light goes round, easing into each stop, and each stop
// answers it. Behind it, on the horizon at dusk, Indore's skyline and the BCC hall, lit; the hook names it. Under the loop
// the three years in proportion, only 2026 lit. The ring's box carries data-loop-ring, so ENGINE's move between sizes lands
// exactly on it; the horizon stands outside that box, so it stays while the loop moves.
// A picture of t: the build counts from the life clock's value when the arrival appeared (the capture's clock in a film).
import { useState, type CSSProperties } from 'react'
import { TIME } from './art'
import { useReduced } from './engine/clock'
import { say } from './figs'
import { Ring } from './ring'
import { HOOK_B, crane, hallAt } from './ring'
import { smooth } from './ring/geom'
import { Skyline } from './ring/skyline'
import './future.css'

/** The colour script's first screen (ART: TIME.arrival): the site's ground on top, a dusk glow low behind the loop. */
const D = TIME.arrival.sky
const DUSK = { '--dusk-1': D[4][1], '--dusk-2': D[3][1], '--dusk-3': D[2][1] } as CSSProperties

export interface ArrivalProps { life: number; years: 1 | 2 | 3; onStop?: (stop: number) => void; hook?: string }

const hookWord = () => {
  try { return say(0, 'hook') } catch { return '' }
}

/** The hook, with BCC warm: the same light as the hall on the horizon, so the line points at it. */
function Hook({ text, style, pulse }: { text: string; style: CSSProperties; pulse: number }) {
  const warm = (s: string) => {
    const i = s.indexOf('BCC')
    return i < 0 ? s : <>{s.slice(0, i)}<span className="lp-a-bcc" style={pulse > 0.01 ? { textShadow: `0 0 ${(18 * pulse).toFixed(1)}px rgba(255, 181, 71, ${(0.9 * pulse).toFixed(2)})` } : undefined}>BCC</span>{s.slice(i + 3)}</>
  }
  // B15: the new hook is two sentences; each keeps its own line (it broke after "summit", leaving "at BCC." on line two)
  const k = text.indexOf('. ')
  return (
    <p className="lp-a-hook" style={style}>
      {k < 0 ? warm(text) : <>{warm(text.slice(0, k + 1))}<br />{warm(text.slice(k + 2))}</>}
    </p>
  )
}

/** The opening: close on the woman raising her lit phone, then pulling back as the ring draws itself out of its light
 *  (the stage is scaled about her by ring/crane: 2.3 until 650 ms, then one 800 ms eased pull-back to 1). */
function zoomAt(b: number | undefined): CSSProperties | undefined {
  const z = crane(b)
  if (z <= 1.0001) return undefined
  const k = (z - 1) / 1.3
  return { transform: `translate(${(-6 * k).toFixed(3)}cqw, ${(30 * k).toFixed(3)}cqh) scale(${z.toFixed(4)})`, transformOrigin: '56% 27%' }
}

export function Arrival(p: ArrivalProps) {
  const hook = p.hook ?? hookWord()
  const reduced = useReduced()
  const [born] = useState(() => p.life)
  const b = reduced ? undefined : Math.max(0, p.life - born)
  const h = b === undefined ? 1 : smooth((b - HOOK_B + 300) / 400)
  // the hook lands and BCC's windows on the horizon pulse the same warm colour, once a lap of the light after that too
  // (list 6: the hall warms with the hook and stays warm, a little lower after the flare)
  const hall = hallAt(b)
  const pulse = b === undefined ? 0.65 : 0.65 * hall.lit * smooth(hall.panes / 12)
  return (
    <div className="lp-arrival">
      <div className="lp-a-dusk" style={DUSK} aria-hidden="true" />
      <div className="lp-a-stage" style={zoomAt(b)}>
        <Skyline tone="dusk" span={[-1500, 1500]} pulse={pulse} panes={hall.panes} style={{ opacity: b === undefined ? 1 : 0.35 + 0.65 * smooth(b / 900) }} />
        <div className="lp-a-ring" data-loop-ring="">
          <Ring k={1} at={0} state="idle" life={p.life} years={p.years} onStop={p.onStop} build={b} />
        </div>
      </div>
      {hook ? <Hook text={hook} pulse={pulse} style={{ opacity: h, transform: h < 1 ? `translateY(${((1 - h) * 12).toFixed(1)}px)` : undefined }} /> : null}
    </div>
  )
}
export default Arrival
