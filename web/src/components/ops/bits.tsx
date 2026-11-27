// Small City Ops pieces shared by /ops, the tour's chapter 4 and /crew: an agent's glyph and avatar, the crew's
// simulated name, the task status chip. Each agent's icon and colour come from web/content/agents.json (lib/ops.ts).
import type { CSSProperties } from 'react'
import type { AgentId, Task } from '../../../shared/types'
import { AGENT_BY_ID, agentName, CHIEF, TASK_TONE, TASK_WORD } from '../../lib/ops'
import { taskWordHi, type UiLang } from './strings'

export type Who = AgentId | 'chief'

/** A 16x16 line glyph drawn with currentColor (agents.json `icon`, stroked like KIND_GLYPH). */
export function Glyph({ d, size = 16, stroke = 1.6 }: { d: string; size?: number; stroke?: number }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={stroke}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

export const whoIcon = (w: Who): string => (w === 'chief' ? CHIEF.icon : AGENT_BY_ID.get(w)?.icon ?? CHIEF.icon)
/** The agent's own colour (data from agents.json, readable on the dusk). */
export const whoColor = (w: Who): string => (w === 'chief' ? CHIEF.color : AGENT_BY_ID.get(w)?.color ?? 'var(--muted)')
export const whoName = (w: Who, lang: UiLang): string => (w === 'chief' ? (lang === 'hi' ? CHIEF.name_hi : CHIEF.name_en) : agentName(w, lang))
export const isAgent = (x: string): x is AgentId => AGENT_BY_ID.has(x as AgentId)

/** A round avatar: the agent's glyph in its colour on a dusk disc ringed with the same colour. */
export function Avatar({ who, size = 30, ring, className }: { who: Who; size?: number; ring?: string; className?: string }) {
  const style = { '--a': whoColor(who), width: size, height: size, ...(ring ? { '--ring-t': ring } : {}) } as CSSProperties
  return (
    <span className={`oc-av${ring ? ' ringed' : ''}${className ? ` ${className}` : ''}`} style={style} aria-hidden="true">
      <Glyph d={whoIcon(who)} size={Math.round(size * 0.52)} stroke={1.7} />
    </span>
  )
}

/** The crew's names are simulated: "Ramesh (simulated)" → { name: 'Ramesh' }, shown with a "simulated" tag. */
export const crewName = (name: string | undefined) => (name ?? '').replace(/\s*\(simulated\)\s*$/i, '').trim()
export function CrewName({ name }: { name?: string }) {
  const n = crewName(name)
  if (!n) return null
  return <span className="oc-crewname">{n}<span className="oc-sim">simulated</span></span>
}

export const statusWord = (s: Task['status'], lang: UiLang) => (lang === 'hi' ? taskWordHi(s) : TASK_WORD[s])

/** A task's status as a chip in its tone (TASK_TONE): proposed and approved lighter, the rest filled. */
export function StatusChip({ status, lang }: { status: Task['status']; lang: UiLang }) {
  const quiet = status === 'proposed' || status === 'approved'
  return (
    <span className={`oc-status${quiet ? ' quiet' : ''}`} style={{ '--t': TASK_TONE[status] } as CSSProperties}>
      <i aria-hidden="true" />{statusWord(status, lang)}
    </span>
  )
}

/** A crew photo from the two samples (web/public/samples/) is labelled "sample photo" wherever it is shown. */
export const isSamplePhoto = (url?: string) => Boolean(url && /\/samples\//.test(url))

export const hhmm = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
