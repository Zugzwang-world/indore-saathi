// B9 OPS: the ops poll's diff onto the activity bus. City Ops changes no flow stream carried (the chief answering
// "Approve, but send 3", an approve by tap on the phone, the auto crew, another tab) still make the tree blink: each
// new message becomes one act (lib/ops.ts activityOfMessage). What was on screen when the chapter opened is not replayed.
import { useEffect, useRef } from 'react'
import type { OpsStateResponse } from '../../../../shared/types'
import { emitActivity } from '../../../lib/activity'
import { activityOfMessage } from '../../../lib/ops'
import { flowSeen } from './flowStore'

export function useOpsActivity(ops: OpsStateResponse | null, room: string) {
  const seen = useRef<Set<string> | null>(null)
  const roomRef = useRef(room)
  useEffect(() => {
    if (roomRef.current !== room) { roomRef.current = room; seen.current = null }
    if (!ops || ops.room !== room) return
    const all = [...ops.group, ...Object.values(ops.chats).flatMap((l) => l ?? [])]
    if (!seen.current) { seen.current = new Set(all.map((m) => m.id)); return }
    const fresh = all.filter((m) => !seen.current!.has(m.id)).sort((a, b) => a.at.localeCompare(b.at))
    fresh.forEach((m, i) => {
      seen.current!.add(m.id)
      if (flowSeen.has(m.id)) return
      const a = activityOfMessage(m, ops.tasks)
      if (a) setTimeout(() => emitActivity(a), i * 350)
    })
  }, [ops, room])
}
