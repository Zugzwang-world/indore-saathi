// B9 OPS: a flow's checklist, one list for the server (each act names the item it ticks) and the browser (chapter 5's
// right side draws it before and during a run). Pure (no server imports). The items follow the flow's honest close
// (FlowClose): a checked photo, the patrol's logged visit plus the lit lamp, the marshal's word, or tracked after 112.
import type { AgentId, FlowFixture } from '../../shared/types.js'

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
  const out: FlowCheck[] = [{ id: 'report', en: f.id === 'sanitation' ? 'Your report' : 'A report comes in', hi: f.id === 'sanitation' ? 'आपकी रिपोर्ट' : 'एक रिपोर्ट आई' }]
  if (f.close === 'tracked') out.push({ id: 'reply112', en: 'Call 112 now: the fixed reply', hi: 'अभी 112 पर कॉल करें: तय जवाब' })
  out.push({ id: 'route', en: `Routed to ${names(agents, 0)}`, hi: `${names(agents, 1)} को भेजा` })
  if (f.close === 'tracked') {
    out.push({ id: 'ack', en: 'The control room has it', hi: 'कंट्रोल रूम के पास' })
    out.push({ id: 'tracked', en: 'Tracked, never “fixed” by us', hi: 'नज़र में, हम “ठीक” नहीं कहते' })
    return out
  }
  out.push({ id: 'propose', en: `${NAME[f.agent][0]} proposes a crew`, hi: `${NAME[f.agent][1]} दल का प्रस्ताव` })
  out.push(f.id === 'sanitation'
    ? { id: 'approve', en: `Approve, but send ${STORY_CREW}`, hi: `मंज़ूर, पर ${STORY_CREW} भेजो` }
    : { id: 'approve', en: 'Approved and dispatched', hi: 'मंज़ूर और रवाना' })
  out.push({ id: 'ack', en: 'The crew is on the way', hi: 'दल रास्ते में' })
  if (f.close === 'ack') {
    out.push({ id: 'closed_ack', en: f.agent === 'traffic' ? 'Closed on the marshal’s word' : 'Closed on the crew’s word', hi: f.agent === 'traffic' ? 'मार्शल की पुष्टि पर बंद' : 'दल की पुष्टि पर बंद' })
    return out
  }
  if (f.close === 'visit_log') out.push({ id: 'visit', en: 'Patrol visit logged, no photo of people', hi: 'गश्त दर्ज, लोगों की फ़ोटो नहीं' })
  if (f.close === 'photo' && f.photos?.rejected) out.push({ id: 'reject', en: 'A photo turned down', hi: 'एक फ़ोटो लौटाई गई' })
  out.push({ id: 'verify', en: f.close === 'visit_log' ? 'The lit lamp, verified' : 'The photo, verified', hi: f.close === 'visit_log' ? 'जलता लैंप, जाँचा गया' : 'फ़ोटो जाँची गई' })
  out.push({ id: 'fixed', en: f.id === 'sanitation' ? 'Fixed, in your chat' : 'Fixed, in the reporter’s chat', hi: f.id === 'sanitation' ? 'आपकी चैट में: ठीक हुआ' : 'रिपोर्टर की चैट में: ठीक हुआ' })
  return out
}
