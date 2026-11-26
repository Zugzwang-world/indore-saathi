// A citizen's conversation, `thread:<user>` (ChatMessage[], the last 50). Every writer appends through here, by
// compare-and-set on the latest row, so a turn that was running while an official acted never drops the official's
// notice (and the other way round).
import type { ChatMessage } from '../shared/types.js'
import { casModify, getRow, insertIfAbsent } from './sharedState.js'

export const THREAD_MAX = 50

/** Append messages to a thread: create it when it does not exist, else compare-and-set on the latest version. Messages
 *  already in the thread (same id) are not added twice. */
export async function appendThread(room: string, user: string, msgs: ChatMessage[]): Promise<void> {
  if (msgs.length === 0) return
  const key = `thread:${user}`
  let row = await getRow(room, key)
  if (!row) {
    if (await insertIfAbsent(room, key, msgs.slice(-THREAD_MAX))) return
    row = await getRow(room, key)
  }
  await casModify<ChatMessage[]>(
    room,
    key,
    (cur) => {
      const list = Array.isArray(cur) ? cur : []
      const have = new Set(list.map((m) => m.id))
      return [...list, ...msgs.filter((m) => !have.has(m.id))].slice(-THREAD_MAX)
    },
    row,
  )
}
