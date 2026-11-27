// B7 City Ops fixtures, in the contract's shapes, for UI work under plain `vite` (no /api) and ?mock=1. Owned by the
// B7 lead. The numbers here are sample values for layout only; live numbers are always counted in code on the server.
import type { OpsMessage, OpsStateResponse, Proposal, Task } from './types'

const at = (minAgo: number) => new Date(Date.now() - minAgo * 60_000).toISOString()

export const fixtureTasks: Task[] = [
  {
    id: 't_fix00001', room: 'demo', pin_id: 'p_fxfood01', agent: 'sanitation', kind: 'garbage', place_id: 'bcc-food-court',
    place_name: 'BCC Food Court', lat: 22.76305, lon: 75.88275, what_en: '4 extra sweepers at BCC Food Court', what_hi: 'BCC फ़ूड कोर्ट पर 4 अतिरिक्त सफ़ाईकर्मी',
    crew_size: 4, counted_size: 4, unit_en: 'sweepers', unit_hi: 'सफ़ाईकर्मी', from_time: '22:00', source: 'plan', plan_id: 'pl_fix0001', plan_item: 0,
    proposal_id: 'pr_fix00001', order: 1, status: 'proposed', notes: [], created_at: at(1),
  },
  {
    id: 't_fix00002', room: 'demo', pin_id: 'p_fxdark01', agent: 'women_safety', with: ['streetlights'], kind: 'safety', place_id: 'bcc-parking-road',
    place_name: 'BCC parking road', lat: 22.7615, lon: 75.8836, what_en: 'Lights checked on BCC parking road, and 1 patrol', what_hi: 'BCC पार्किंग रोड पर लाइटों की जाँच, और 1 गश्ती दल',
    crew_size: 1, counted_size: 1, unit_en: 'patrol', unit_hi: 'गश्ती दल', from_time: '21:00', source: 'plan', plan_id: 'pl_fix0001', plan_item: 1,
    proposal_id: 'pr_fix00001', order: 2, status: 'proposed', notes: [], created_at: at(1),
  },
  {
    id: 't_fix00003', room: 'demo', agent: 'traffic', kind: 'crowd', place_id: 'bcc-gate-2', place_name: 'BCC Gate 2', lat: 22.7633, lon: 75.8815,
    what_en: '2 marshals at BCC Gate 2', what_hi: 'BCC गेट 2 पर 2 मार्शल', crew_size: 2, counted_size: 2, unit_en: 'marshals', unit_hi: 'मार्शल',
    from_time: '18:00', source: 'plan', plan_id: 'pl_fix0001', plan_item: 2, proposal_id: 'pr_fix00001', order: 3, status: 'proposed', notes: [], created_at: at(1),
  },
]

export const fixtureProposals: Proposal[] = [
  { id: 'pr_fix00001', room: 'demo', source: 'plan', title_en: 'The plan for Demo Day, counted from the last event', title_hi: 'डेमो डे की योजना, पिछले आयोजन से गिनकर', plan_id: 'pl_fix0001', task_ids: fixtureTasks.map((t) => t.id), status: 'proposed', created_at: at(1) },
]

export const fixtureGroup: OpsMessage[] = [
  { id: 'm_fixops01', at: at(1), channel: 'group', from: 'chief', type: 'text', part: 'brief', lang: 'en', text: '3 things need you now:\n1. Bins overflowing near the food court at BCC Food Court, 4 reports.\n2. Road to the parking is dark at BCC parking road, 1 report.\n3. Pothole at the signal at Palasia Square, 2 reports.' },
  { id: 'm_fixops02', at: at(1), channel: 'group', from: 'chief', type: 'proposal', part: 'plan', lang: 'en', text: 'The plan for Demo Day, counted from the last event:', proposal_id: 'pr_fix00001' },
  { id: 'm_fixops03', at: at(1), channel: 'group', from: 'chief', type: 'text', part: 'lessons', lang: 'en', text: 'Two lessons from stored reports:\n• Garbage at Sarafa: reported on 3 of the last 7 days.\n• Safety reports on BCC parking road peak at 21:00.' },
]

export const fixtureOpsState: OpsStateResponse = {
  room: 'demo', group: fixtureGroup, chats: {}, tasks: fixtureTasks, proposals: fixtureProposals, auto_crew: false, opened: true, updated_at: at(0),
}
