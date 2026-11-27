// B7: the auto crew (the /presenter toggle, labelled simulated), so the demo runs without a second phone. OPS-API calls
// runAutoCrew inside waitUntil after every dispatch; keep the signature. When `_config/auto_crew` is on, each dispatched
// task's crew acknowledges about 3 seconds later ("On the way.", a simulated crew line), and for Sanitation (garbage)
// only, about 8 seconds after that it sends Done with the cleared sample photo through the same path as
// POST /api/crew/turn, photo check and all. Other agents only acknowledge. One auto attempt per task (marked in its
// notes). It acts only in `demo` and `bench-*` rooms (AUTO_ROOMS): never on the public map, never in a judge's tour room.
import type { Lang, OpsMessage, Task } from '../../shared/types.js'
import { getState } from '../sharedState.js'
import { getAutoCrew, getTask, GROUP_KEY, modifyTask } from '../ops/store.js'
import { errText } from '../util.js'
import { samplePhoto } from './samples.js'
import { AUTO_MARK, runCrewTurn } from './turn.js'

/** The auto crew acts only in the presenting room and in benchmark rooms (tests): never in `city`, and never in a
 *  judge's `t-*` tour room, so a toggle left on after a rehearsal cannot close a judge's pin before the judge sends the
 *  overflowing photo (the B7 lead's decision; contract/README.md, City Ops). */
export const AUTO_ROOMS = /^(demo|bench-[a-z0-9-]{1,20})$/
export const AUTO_ACK_MS = 3_000
export const AUTO_DONE_MS = 8_000

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** The official's language in this room: the last thing they said in City Ops (English when none). */
async function officialLang(room: string): Promise<Lang> {
  const group = (await getState(room, GROUP_KEY).catch(() => undefined)) as OpsMessage[] | undefined
  const last = Array.isArray(group) ? [...group].reverse().find((m) => m.from === 'official' && m.lang) : undefined
  return last?.lang ?? 'en'
}

/** Called (inside waitUntil) after tasks are dispatched: when `_config/auto_crew` is on, each crew acknowledges after
 *  about 3 seconds, and Sanitation sends Done with the cleared sample photo about 8 seconds later (one attempt per task). */
export async function runAutoCrew(room: string, tasks: Task[]): Promise<void> {
  if (!AUTO_ROOMS.test(room)) return
  if (!tasks.some((t) => t.status === 'dispatched')) return
  if (!(await getAutoCrew().catch(() => false))) return
  const lang = await officialLang(room)

  await Promise.all(
    tasks
      .filter((t) => t.status === 'dispatched')
      .map(async (t) => {
        try {
          // Claim the task for the auto crew once; a second dispatch of the same task does nothing.
          const claimed = await modifyTask(room, t.id, (cur) =>
            cur.status !== 'dispatched' || cur.notes.some((n) => n.text.startsWith(AUTO_MARK))
              ? null
              : { ...cur, notes: [...cur.notes, { at: new Date().toISOString(), text: `${AUTO_MARK}: on` }] },
          )
          if (!claimed) return

          await sleep(AUTO_ACK_MS)
          const now = await getTask(room, t.id)
          // A real crew may have answered meanwhile: then the auto crew stays quiet.
          if (now?.status === 'dispatched') {
            const r = await runCrewTurn({ room, agent: t.agent, action: 'ack', task_id: t.id, text: lang === 'hi' ? 'रास्ते में हैं।' : 'On the way.', lang, auto: true })
            if (!r.ok) console.error(`[auto-crew] ${t.id} ack: ${r.status} ${r.error}`)
          }

          if (t.agent !== 'sanitation' || t.kind !== 'garbage') return
          if (!samplePhoto('cleared')) {
            console.error(`[auto-crew] ${t.id}: the cleared sample photo is not ready; acknowledged only`)
            return
          }
          await sleep(AUTO_DONE_MS)
          const later = await getTask(room, t.id)
          if (!later || !['dispatched', 'acknowledged'].includes(later.status) || (later.attempts ?? 0) > 0) return
          const r = await runCrewTurn({ room, agent: t.agent, action: 'done', task_id: t.id, sample: 'cleared', lang, auto: true })
          if (!r.ok) console.error(`[auto-crew] ${t.id} done: ${r.status} ${r.error}`)
        } catch (e) {
          console.error(`[auto-crew] ${t.id}: ${errText(e)}`)
        }
      }),
  )
}
