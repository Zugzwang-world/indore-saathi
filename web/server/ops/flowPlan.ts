// B9 OPS: a flow's checklist, one list for the server (each act names the item it ticks) and the browser (chapter 5's
// right side draws it before and during a run). Pure (no server imports). The items follow the fixture's crew lines in
// order and end with the flow's honest close (FlowClose): a checked photo, the patrol's logged visit plus the lit lamp,
// the marshal's word, or tracked after the 112 reply.
import type { AgentId, FlowFixture } from '../../shared/types.js'
import { linePhoto } from './flowFixtures.js'

export type FlowCheckId =
  | 'report' | 'reply112' | 'route' | 'propose' | 'approve' | 'ack' | 'visit' | 'reject' | 'verify' | 'fixed' | 'closed_ack' | 'tracked'

export interface FlowCheck { id: FlowCheckId; en: string; hi: string }

/** The official's one edit in the story's own flow ("Approve, but send 3"): the story's scripted line, the same number
 *  as web/src/lib/story.ts APPROVE_CREW. */
export const STORY_CREW = 3

const NAME: Record<AgentId, [string, string]> = {
  sanitation: ['Sanitation', 'सफ़ाई'], women_safety: ['Women safety', 'महिला सुरक्षा'], traffic: ['Traffic', 'ट्रैफ़िक'],
  emergency: ['Emergency', 'आपातकाल'], roads: ['Roads', 'सड़कें'], water: ['Water', 'पानी'], streetlights: ['Streetlights', 'स्ट्रीटलाइट'],
  event_ops: ['Event operations', 'इवेंट ऑपरेशंस'],
}
const names = (ids: AgentId[], l: 0 | 1) => ids.map((a) => NAME[a][l]).join(' + ')

/** The checklist for one flow, in order. */
export function flowChecks(f: FlowFixture): FlowCheck[] {
  const agents = [f.agent, ...(f.with ?? [])]
  const own = f.id === 'sanitation'
  const out: FlowCheck[] = [{ id: 'report', en: own ? 'Your report' : 'A report comes in', hi: own ? 'आपकी रिपोर्ट' : 'एक रिपोर्ट आई' }]
  const has = (id: FlowCheckId) => out.some((c) => c.id === id)
  if (f.close === 'tracked') out.push({ id: 'reply112', en: 'Call 112 now: the fixed reply', hi: 'अभी 112 पर कॉल करें: तय जवाब' })
  out.push({ id: 'route', en: `Routed to ${names(agents, 0)}`, hi: `${names(agents, 1)} को भेजा` })
  if (f.close === 'tracked') {
    out.push({ id: 'ack', en: 'The control room has it', hi: 'कंट्रोल रूम के पास' })
    out.push({ id: 'tracked', en: 'Tracked, never “fixed” by us', hi: 'नज़र में, हम “ठीक” नहीं कहते' })
    return out
  }
  out.push({ id: 'propose', en: `${NAME[f.agent][0]} proposes a crew`, hi: `${NAME[f.agent][1]} दल का प्रस्ताव` })
  out.push(own
    ? { id: 'approve', en: `Approve, but send ${STORY_CREW}`, hi: `मंज़ूर, पर ${STORY_CREW} भेजो` }
    : { id: 'approve', en: 'Approved and dispatched', hi: 'मंज़ूर और रवाना' })
  for (const l of f.crew_lines) {
    if ((l.step === 'ack' || l.step === 'note') && !has('ack')) out.push({ id: 'ack', en: 'The crew is on the way', hi: 'दल रास्ते में' })
    if (l.step === 'visit' && !has('visit')) out.push({ id: 'visit', en: 'Patrol visit logged, no photo of people', hi: 'गश्त दर्ज, लोगों की फ़ोटो नहीं' })
    const p = linePhoto(f, l)
    if (p === 'rejected' && !has('reject')) out.push({ id: 'reject', en: 'A photo turned down', hi: 'एक फ़ोटो लौटाई गई' })
    if (p === 'verified' && !has('verify')) out.push(verifyCheck(f))
  }
  if (!has('ack')) out.splice(out.findIndex((c) => c.id === 'approve') + 1, 0, { id: 'ack', en: 'The crew is on the way', hi: 'दल रास्ते में' })
  if (f.close === 'ack') {
    out.push({ id: 'closed_ack', en: f.agent === 'traffic' ? 'Closed on the marshal’s word' : 'Closed on the crew’s word', hi: f.agent === 'traffic' ? 'मार्शल की पुष्टि पर बंद' : 'दल की पुष्टि पर बंद' })
    return out
  }
  if (f.close === 'visit_log' && !has('visit')) out.push({ id: 'visit', en: 'Patrol visit logged, no photo of people', hi: 'गश्त दर्ज, लोगों की फ़ोटो नहीं' })
  if (!has('verify')) out.push(verifyCheck(f))
  out.push({ id: 'fixed', en: own ? 'Fixed, in your chat' : 'Fixed, in the reporter’s chat', hi: own ? 'आपकी चैट में: ठीक हुआ' : 'रिपोर्टर की चैट में: ठीक हुआ' })
  return out
}

function verifyCheck(f: FlowFixture): FlowCheck {
  return f.close === 'visit_log'
    ? { id: 'verify', en: 'The lit lamp, verified', hi: 'जलता लैंप, जाँचा गया' }
    : { id: 'verify', en: 'The photo, verified', hi: 'फ़ोटो जाँची गई' }
}
