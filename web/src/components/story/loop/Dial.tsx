// The dial (B13 ENGINE; docs/briefs/B13-the-loop.md, "The dial"): the loop itself, drawn once. A ring with five stops,
// clockwise from the top (Report, Signals, History, Models, Forecast); the arc from Forecast back to Report is the return
// (dashed). At the centre the chief, with the eight agents round it in their own icons and colours (web/content/agents.json).
// The stop of the beat on screen is lit amber; a stop already passed stays softly lit and keeps its one figure. A small
// light travels the ring while nothing plays (a CSS animation: it costs React nothing); while a beat plays it holds still.
// A click on a stop plays its beat. Every figure comes through fig(). The names are HTML at a fixed px size (18 px and up
// at every stage size), set round the ring, so the ring can be any size and the words still read from the back of a hall.
import type { CSSProperties } from 'react'
import AGENTS from '../../../../content/agents.json'
import type { AgentId } from '../../../../shared/types'
import { AgentNode, Chief, StopIcon } from './cast'
import { say, words } from './figs'
import { C, FONT_DISPLAY } from './engine/kit'
import { FUTURE, loopGo, type LoopState } from './engine/store'

/** The ring's radius in the SVG's own units (viewBox -100 -100 200 200). */
const R = 70
const STOP_R = 15
const A = AGENTS as unknown as { agents: { id: string }[] }
const STOPS = (words as unknown as { stops: string[] }).stops

/** Each stop's figure and, in the large view, its few words: loop.json's labels `dial_<stop>` and `dial_<stop>_words`,
 *  filled by fig(). Report earns none (beat 1). No word or digit lives here. */
const FIG_KEYS: (string | null)[] = [null, 'dial_signals', 'dial_history', 'dial_models', 'dial_forecast']

/** A label of loop.json's, filled; a missing figure draws nothing. */
function label(key: string): string {
  try {
    return say(0, key)
  } catch {
    return ''
  }
}

/** After beat 6 the centre keeps the day-90 picks (`dial_centre`): its first word large, the rest under it. */
function centreOf(): [string, string] {
  const t = label('dial_centre').trim()
  const i = t.indexOf(' ')
  return i < 0 ? [t, ''] : [t.slice(0, i), t.slice(i + 1)]
}

const angleOf = (i: number) => -90 + i * 72
const pt = (deg: number, r: number): [number, number] => [Math.cos((deg * Math.PI) / 180) * r, Math.sin((deg * Math.PI) / 180) * r]

/** The arc of the ring between two angles (clockwise), as a path. */
function arcPath(a0: number, a1: number, r = R): string {
  const [x0, y0] = pt(a0, r)
  const [x1, y1] = pt(a1, r)
  const large = (((a1 - a0) % 360) + 360) % 360 > 180 ? 1 : 0
  return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`
}

/** How far the names reach beyond the ring's box, in px, so the stage can leave them room. */
/** The ring's light: one lap is 30 s (loop.css lp-orbit); while a beat plays it holds still past that beat's stop. In
 *  beat 5 the ride (engine/ride.tsx) is the light: hidden while it plays, then it sets out again from Report. */
function lightStyle(at: number, state: string, home?: boolean): CSSProperties {
  const park = home ? 0 : at >= 1 && at <= 5 ? (at - 1) * 72 + 18 : 0
  const transform = `rotate(${park}deg)`
  if (at === 5 && state === 'playing') return { animation: 'none', transform, opacity: 0 }
  return state === 'playing' ? { animation: 'none', transform } : { transform, animationDelay: `${(-(park / 360) * 30).toFixed(2)}s` }
}

export const dialReach = (big: boolean) => ({ side: big ? 150 : 88, top: big ? 44 : 38, bottom: big ? 70 : 60 })

export interface DialProps {
  at: number
  state: LoopState
  /** The figure of the beat on screen has landed (its figureAt passed, or its poster is up). */
  landed: boolean
  /** The furthest screen shown since the arrival: a stop passed keeps its figure when he steps back. */
  far: number
  /** Only the ring, its stops and their names, with nothing inside the ring. */
  hollow?: boolean
  /** Large (the arrival, beat 6): bigger names, and each figure carries its few words. */
  big: boolean
  /** The figures' words under the names (the arrival). */
  wordy?: boolean
  /** Beat 5's token is back on Report (engine/ride.tsx): Report softly lit. */
  home?: boolean
  className?: string
  style?: CSSProperties
}

export default function Dial({ at, state, landed, far, hollow, big, wordy, home, className, style }: DialProps) {
  // At 6 the dial only fades out where it stands: it keeps beat 5's look (Forecast lit, Report home) while it goes.
  const lit = at >= 1 && at <= 5 ? at - 1 : at === 6 ? 4 : -1
  /** Beat n shown and left (he stepped on, or back). */
  const passed = (n: number) => far >= n && at !== n
  const reached = (n: number) => passed(n) || (at === n && (state === 'held' || landed))
  const centreOn = !hollow && at < FUTURE && passed(6)
  const playing = state === 'playing'
  const centre = centreOn ? centreOf() : ['', '']
  const scored = centreOn && !!centre[0]
  return (
    <div className={`lp-dial${big ? ' big' : ''}${playing ? ' playing' : ''}${className ? ` ${className}` : ''}`} style={style}>
      <svg viewBox="-100 -100 200 200" aria-hidden="true">
        <defs>
          <radialGradient id="lpd-glow">
            <stop offset="0" stopColor={C.accent} stopOpacity="0.6" />
            <stop offset="1" stopColor={C.accent} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="lpd-core">
            <stop offset="0.55" stopColor={C.surface} />
            <stop offset="1" stopColor={C.bg} />
          </radialGradient>
        </defs>
        {/* The ring: four arcs between the stops, then the return (Forecast back to Report), dashed. */}
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={arcPath(angleOf(i) + 12, angleOf(i + 1) - 12)} fill="none" stroke={far > i + 1 ? C.ring : C.map.major} strokeWidth={2.6} strokeLinecap="round" />
        ))}
        <path d={arcPath(angleOf(4) + 12, angleOf(5) - 12)} fill="none" stroke={far >= 6 ? C.ring : C.map.major} strokeWidth={2.6} strokeLinecap="round" strokeDasharray="0.1 6" />
        {/* The light that travels the ring: parked just past the stop whose beat plays (no animation at all while it plays),
            and orbiting on from there while the poster holds. */}
        <g className="lp-dial-light" style={lightStyle(at, state, home)}>
          <circle cx={0} cy={-R} r={10} fill="url(#lpd-glow)" />
          <circle cx={0} cy={-R} r={2.8} fill={C.accent} />
        </g>
        {/* The centre: the chief, and the eight agents round it. */}
        {!hollow && <circle r={R - STOP_R - 5} fill="url(#lpd-core)" />}
        {!hollow && !scored && A.agents.map((ag, i) => {
          const [x, y] = pt(-90 + i * 45 + 22.5, 34)
          return <AgentNode key={ag.id} id={ag.id as AgentId} x={x} y={y} s={0.27} lit={1} />
        })}
        {hollow ? null : scored ? (
          <circle r={R - STOP_R - 9} fill={C.bg} stroke={C.model} strokeWidth={1.6} />
        ) : (
          <Chief x={0} y={0} s={0.25} busy={0.3} />
        )}
        {/* The five stops. */}
        {STOPS.map((_, i) => {
          const [x, y] = pt(angleOf(i), R)
          const on = i === lit
          const seen = !on && passed(i + 1)
          const back = !!home && i === 0
          return (
            <g key={i}>
              {on && <circle cx={x} cy={y} r={STOP_R * 2.2} fill="url(#lpd-glow)" />}
              {back && <circle cx={x} cy={y} r={STOP_R * 1.8} fill="url(#lpd-glow)" opacity={0.7} />}
              <circle cx={x} cy={y} r={STOP_R} fill={on ? C.accent : seen || back ? C.surface : C.bg} stroke={on || back ? C.accent : seen ? C.ring : C.map.major} strokeWidth={back ? 2.4 : 1.8} />
              <g opacity={on || seen || back ? 1 : 0.75}>
                <StopIcon stop={i as 0 | 1 | 2 | 3 | 4} x={x} y={y} s={0.42} />
              </g>
            </g>
          )
        })}
      </svg>
      {scored && (
        <div className="lp-dial-centre" style={{ fontFamily: FONT_DISPLAY }}>
          <b>{centre[0]}</b>
          {centre[1] && <span>{centre[1]}</span>}
          {wordy && <em>{label('dial_centre_words')}</em>}
        </div>
      )}
      {STOPS.map((name, i) => {
        const deg = angleOf(i)
        const [x, y] = pt(deg, R + STOP_R + 6)
        const c = Math.cos((deg * Math.PI) / 180)
        const s = Math.sin((deg * Math.PI) / 180)
        const side = Math.abs(c) < 0.3 ? 'mid' : c > 0 ? 'right' : 'left'
        const vert = s < -0.5 ? 'above' : s > 0.5 ? 'below' : 'level'
        const on = i === lit
        const seen = !on && passed(i + 1)
        const back = !!home && i === 0
        const key = FIG_KEYS[i]
        const f = key && reached(i + 1) ? label(key) : ''
        const w = f && wordy ? label(`${key}_words`) : ''
        return (
          <button
            key={i}
            type="button"
            className={`lp-stop ${side} ${vert}${on ? ' on' : back ? ' back' : seen ? ' seen' : ''}`}
            style={{ left: `${(50 + x / 2).toFixed(2)}%`, top: `${(50 + y / 2).toFixed(2)}%` }}
            onClick={() => loopGo(i + 1, true)}
            aria-label={`${name}: play this step`}
            tabIndex={-1}
          >
            <span className="lp-stop-name">{name}</span>
            {f && <span className="lp-stop-fig">{f}</span>}
            {w && <span className="lp-stop-words">{w}</span>}
          </button>
        )
      })}
    </div>
  )
}
