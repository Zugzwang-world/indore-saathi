// B7: a citizen's pin arrives (called in waitUntil after the turn stores it, so it never delays the pin or the reply).
// Routing is code (route.ts). Two kinds of pin post in City Ops at once, each once per pin (a later report that joins
// it does not post again):
//   - an emergency: the Emergency agent's `tracking` line and an urgent task that only tracks; it never says help was
//     sent (the citizen was told to call 112 now);
//   - a women's-safety pin: the Women safety agent's `urgent` line as an urgent proposal card, 1 patrol now, with
//     Streetlights joining when the pin is a dark spot.
// Every other pin posts nothing here (it shows in the next brief).
import type { Pin, Proposal } from '../../shared/types.js'
import { insertIfAbsent } from '../sharedState.js'
import { routePin } from './route.js'
import { agentLine, agentOf, opsId, opsMessage, postMessages, putProposal, putTask } from './store.js'
import { bilingual, taskForPin } from './tasks.js'
import { midSentence, pinPlace, plainSummaryHi, summaryWithoutPlace } from './words.js'

const routedKey = (pinId: string) => `ops:routed:${pinId}`
/** How long the arrival waits for the Hindi summary that is still being written. */
const HINDI_WAIT_MS = 4000

export async function routeArrival(room: string, pin: Pin, summaryHi: Promise<string>): Promise<void> {
  const r = routePin(pin)
  const emergency = pin.kind === 'emergency'
  const women = !emergency && r.primary === 'women_safety'
  if (!emergency && !women) return
  if (!(await insertIfAbsent(room, routedKey(pin.id), { at: new Date().toISOString(), agent: r.primary }))) return

  const hi = (await Promise.race([summaryHi.catch(() => ''), new Promise<string>((res) => setTimeout(() => res(''), HINDI_WAIT_MS))])) || pin.summary_hi || ''
  // `tracking` puts the summary mid-sentence ("tracking a man who collapsed at ..."); `urgent` starts a sentence with it.
  const vars = (l: 'en' | 'hi', mid: boolean) => ({
    summary: l === 'hi' ? (hi || plainSummaryHi(pin.kind)).replace(/[.।]+$/, '') : mid ? midSentence(summaryWithoutPlace(pin.summary, pin)) : summaryWithoutPlace(pin.summary, pin),
    place: pinPlace(pin, l),
  })

  if (emergency) {
    const t = taskForPin(room, pin, 'emergency', { crew_size: 1, urgent: true, source: 'auto' })
    t.unit_en = 'coordinator'
    t.unit_hi = 'समन्वयक'
    t.what_en = `Track the emergency at ${pinPlace(pin, 'en')} with the control room; the citizen was told to call 112`
    t.what_hi = `${pinPlace(pin, 'hi')} की आपात स्थिति पर कंट्रोल रूम के साथ नज़र रखें; नागरिक को 112 पर कॉल करने को कहा गया है`
    await putTask(room, t)
    await postMessages(room, [
      opsMessage({ channel: 'group', from: 'emergency', type: 'task', task_id: t.id, pin_id: pin.id, ...bilingual('en', (l) => agentLine('emergency', 'tracking', l, vars(l, true))) }),
    ])
    return
  }

  const dark = (pin.signals ?? []).includes('dark_spot') || r.secondary.includes('streetlights')
  const proposalId = opsId('pr')
  const t = taskForPin(room, pin, 'women_safety', { crew_size: 1, urgent: true, source: 'pin', proposal_id: proposalId, now: true, ...(dark ? { with: ['streetlights'] } : {}) })
  if (dark) {
    t.what_en += ', with Streetlights to check the lights'
    t.what_hi += `, ${agentOf('streetlights').name_hi} लाइटों की जाँच करेगा`
  }
  const proposal: Proposal = {
    id: proposalId,
    room,
    source: 'auto',
    title_en: `Urgent: ${t.what_en}`,
    title_hi: `ज़रूरी: ${t.what_hi}`,
    task_ids: [t.id],
    status: 'proposed',
    urgent: true,
    created_at: t.created_at,
  }
  await putTask(room, t)
  await putProposal(room, proposal)
  await postMessages(room, [
    opsMessage({ channel: 'group', from: 'women_safety', type: 'proposal', proposal_id: proposalId, task_id: t.id, pin_id: pin.id, ...bilingual('en', (l) => agentLine('women_safety', 'urgent', l, vars(l, false))) }),
  ])
}
