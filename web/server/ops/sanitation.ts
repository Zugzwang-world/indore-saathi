// B8 (REPORT lane): a garbage pin that becomes verified gets a Sanitation proposal: one crew to the place, now
// (contract/README.md, Story, "From City Ops"). Once per pin (room key `ops:verified:<pin id>`), only while the pin is
// open and no task acts on it yet, so the story's chapter 5 needs one approve. It reuses taskForPin and the proposal
// cards; "Approve, but send 3" edits the crew size, then approves and dispatches, as for any proposal.
import type { Pin, Proposal } from '../../shared/types.js'
import { insertIfAbsent } from '../sharedState.js'
import { listTasks, opsId, opsMessage, postMessages, putProposal, putTask } from './store.js'
import { bilingual, taskForPin } from './tasks.js'
import { pinPlace, summaryWithoutPlace } from './words.js'

const onceKey = (pinId: string) => `ops:verified:${pinId}`

/** One of these proposals (not routeArrival's urgent women-safety card, which is also source 'auto'): the chief's
 *  unnamed "Approve, but send 3" means the newest of them. */
export function isVerifiedReportProposal(p: Proposal, tasks: { id: string; agent: string; pin_id?: string }[]): boolean {
  const mine = tasks.filter((t) => p.task_ids.includes(t.id))
  return p.source === 'auto' && !p.urgent && mine.length > 0 && mine.every((t) => t.agent === 'sanitation' && !!t.pin_id)
}

/** Post the proposal for a pin that just became verified. True when a proposal was made. */
export async function proposeForVerified(room: string, pin: Pin): Promise<boolean> {
  if (pin.kind !== 'garbage' || pin.status !== 'open' || pin.simulated || !pin.verified) return false
  const busy = (await listTasks(room)).some((t) => t.pin_id === pin.id && t.status !== 'closed')
  if (busy) return false
  if (!(await insertIfAbsent(room, onceKey(pin.id), { at: new Date().toISOString() }))) return false

  const proposalId = opsId('pr')
  const t = taskForPin(room, pin, 'sanitation', { crew_size: 1, source: 'auto', proposal_id: proposalId, now: true })
  const proposal: Proposal = {
    id: proposalId,
    room,
    source: 'auto',
    title_en: `Sanitation: ${t.what_en}`,
    title_hi: `सफ़ाई: ${t.what_hi}`,
    task_ids: [t.id],
    status: 'proposed',
    created_at: t.created_at,
  }
  await putTask(room, t)
  await putProposal(room, proposal)
  const summary = summaryWithoutPlace(pin.summary, pin).replace(/[.]+$/, '')
  await postMessages(room, [
    opsMessage({
      channel: 'group',
      from: 'sanitation',
      type: 'proposal',
      proposal_id: proposalId,
      task_id: t.id,
      pin_id: pin.id,
      ...bilingual('en', (l) =>
        l === 'hi'
          ? `सफ़ाई: ${pinPlace(pin, 'hi')} पर पुष्टि की हुई रिपोर्ट। प्रस्ताव: ${t.what_hi}।`
          : `Sanitation: a verified report at ${pinPlace(pin, 'en')}: ${summary}. Proposed: ${t.what_en}.`,
      ),
    }),
  ])
  return true
}
