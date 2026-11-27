// The City Ops chat as one embeddable component: /ops renders it in its phone frame, and the tour's chapter 4 embeds it.
// A working stub from the B7 lead with the agreed props; the OPS-UI lane builds the real one (look A, hold-to-talk,
// voice replies, proposal and task cards, one tap into each agent's chat). Keep the props: the tour lane codes against them.
import { useEffect, useRef, useState } from 'react'
import type { AgentId, Lang, OpsMessage, OpsStateResponse } from '../../../shared/types'
import { getOpsState, openOps, opsTurn } from '../../lib/ops'

export interface OpsChatProps {
  room: string
  /** The official's language for the agents' lines and the brief ('hi' or 'en'). */
  lang?: Lang
  /** Post the unasked brief, plan and lessons when it opens (default true). */
  autoOpen?: boolean
  /** Every state it polls or receives, so the page can draw the tasks on its map. */
  onState?: (s: OpsStateResponse) => void
  /** The official tapped an agent's chat or a task's crew: the page may switch to that crew's view (the tour does). */
  onOpenCrew?: (agent: AgentId) => void
  /** Speak the chief's replies and the brief (default true). */
  voice?: boolean
  className?: string
}

export function OpsChat({ room, lang = 'en', autoOpen = true, onState, voice = true, className }: OpsChatProps) {
  const [group, setGroup] = useState<OpsMessage[]>([])
  const [text, setText] = useState('')
  const cb = useRef({ onState })
  cb.current = { onState }

  useEffect(() => {
    let live = true
    const poll = async () => {
      try {
        const { data } = await getOpsState(room)
        if (!live) return
        setGroup(data.group)
        cb.current.onState?.(data)
      } catch { /* keep the last state */ }
    }
    if (autoOpen) void openOps(room, lang, voice, () => {}).then(poll)
    else void poll()
    const t = setInterval(poll, 2000)
    return () => { live = false; clearInterval(t) }
  }, [room, lang, autoOpen, voice])

  const send = () => {
    const said = text.trim()
    if (!said) return
    setText('')
    void opsTurn({ room, text: said, lang, voice }, () => {})
  }

  return (
    <section className={className} aria-label="City Ops">
      <ol>
        {group.map((m) => <li key={m.id}><b>{m.from}</b>: {m.text}</li>)}
      </ol>
      <form onSubmit={(e) => { e.preventDefault(); send() }}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Message City Ops" aria-label="Message City Ops" />
        <button type="submit">Send</button>
      </form>
    </section>
  )
}
