// B9 OPS: chapter 5's flow fixtures (FlowFixture, contract/README.md, "Chapter 5's flows"). DATA writes the real ones in
// web/content/flows.json; until they land on this branch this stand-in, shaped exactly like the contract, keeps the
// flows running. Pure data (no server imports), so the browser reads the same list for its flow buttons and checklist.
// Everything here is simulated: the reports are sample reports, the crews are simulated, the photos are sample photos.
import type { FlowFixture, FlowId } from '../../shared/types.js'
import { FULL_FLOWS, SHORT_FLOWS } from '../../shared/types.js'

export const STANDIN_FLOWS: FlowFixture[] = [
  {
    id: 'sanitation',
    agent: 'sanitation',
    title_en: 'Your Rajwada bins',
    title_hi: 'राजवाड़ा के आपके डस्टबिन',
    full: true,
    place_id: 'rajwada-stalls',
    report: { text: 'Rajwada ke food stalls ke paas dustbin bhar gaye hain, kachra sadak par phail raha hai', lang: 'hinglish', kind: 'garbage', signals: [] },
    crew_lines: [
      { step: 'ack', text: 'On the way to the Rajwada food stalls with the sweepers.', lang: 'en', crew: 1 },
      { step: 'done', text: 'Done at the stalls.', lang: 'en', crew: 1 },
      { step: 'done', text: 'Cleared now, bins emptied and the road swept.', lang: 'en', crew: 1 },
    ],
    photos: { rejected: '/samples/story-crew-overflowing.jpg', verified: '/samples/story-crew-cleared.jpg' },
    close: 'photo',
    close_note_en: 'Closed by the checked photo, after one photo was turned down.',
    close_note_hi: 'जाँची गई फ़ोटो से बंद, एक फ़ोटो लौटाए जाने के बाद।',
    simulated: true,
  },
  {
    id: 'women_safety',
    agent: 'women_safety',
    with: ['streetlights'],
    title_en: 'The dark lane behind Rajwada',
    title_hi: 'राजवाड़ा के पीछे की अँधेरी गली',
    full: true,
    place_id: 'rajwada',
    report: { text: 'The lane behind Rajwada is dark at night, unsafe for girls', lang: 'en', kind: 'safety', signals: ['women_safety', 'dark_spot'] },
    crew_lines: [
      { step: 'ack', text: 'Patrol on the way to the lane behind Rajwada.', lang: 'en', crew: 1 },
      { step: 'visit', text: 'Patrol walked the lane end to end. All quiet; a second round at 23:00.', lang: 'en', crew: 1 },
      { step: 'done', text: 'Two lamps replaced. The lane is lit now.', lang: 'en', crew: 1 },
    ],
    photos: { verified: '/samples/close-2.jpg' },
    close: 'visit_log',
    close_note_en: "Closed by the patrol's logged visit and the photo of the lit lamp. No photo of people.",
    close_note_hi: 'गश्त की दर्ज विज़िट और जलते लैंप की फ़ोटो से बंद। लोगों की कोई फ़ोटो नहीं।',
    simulated: true,
  },
  {
    id: 'traffic',
    agent: 'traffic',
    title_en: 'Jam at MG Road',
    title_hi: 'एमजी रोड पर जाम',
    full: true,
    place_id: 'mg-road',
    report: { text: 'Traffic jam on MG Road near Rajwada, nothing is moving', lang: 'en', kind: 'crowd', signals: ['congestion'] },
    crew_lines: [
      { step: 'ack', text: 'Two marshals at MG Road, diverting the traffic now.', lang: 'en', crew: 1 },
      { step: 'note', text: 'Traffic is moving again. We stay till it clears.', lang: 'en', crew: 2 },
    ],
    close: 'ack',
    close_note_en: "Closed on the marshal's acknowledgement. No photo check for traffic.",
    close_note_hi: 'मार्शल की पुष्टि पर बंद। ट्रैफ़िक की फ़ोटो जाँच नहीं।',
    simulated: true,
  },
  {
    id: 'emergency',
    agent: 'emergency',
    title_en: 'Someone collapsed at Rajwada',
    title_hi: 'राजवाड़ा पर कोई गिर पड़ा',
    full: true,
    place_id: 'rajwada',
    report: { text: 'Someone collapsed near the Rajwada gate, please help', lang: 'en', kind: 'emergency', signals: ['medical'] },
    crew_lines: [
      { step: 'ack', text: 'Control room has it. 112 is informed; we are tracking it.', lang: 'en', crew: 1 },
    ],
    close: 'tracked',
    close_note_en: 'Tracked with the control room after the fixed 112 reply. Never marked fixed by us.',
    close_note_hi: '112 वाले तय जवाब के बाद कंट्रोल रूम के साथ नज़र। हम इसे कभी ठीक नहीं बताते।',
    simulated: true,
  },
  {
    id: 'roads',
    agent: 'roads',
    title_en: 'Pothole on MG Road',
    title_hi: 'एमजी रोड पर गड्ढा',
    full: false,
    place_id: 'mg-road',
    report: { text: 'Big pothole on MG Road, two-wheelers are swerving', lang: 'en', kind: 'road', signals: [] },
    crew_lines: [
      { step: 'ack', text: 'Repair crew on the way.', lang: 'en', crew: 1 },
      { step: 'done', text: 'Filled and levelled.', lang: 'en', crew: 1 },
    ],
    photos: { after: '/samples/close-3.jpg' },
    close: 'photo',
    close_note_en: 'Closed by the checked photo of the repair.',
    close_note_hi: 'मरम्मत की जाँची गई फ़ोटो से बंद।',
    simulated: true,
  },
  {
    id: 'water',
    agent: 'water',
    title_en: 'Leak at Sarafa',
    title_hi: 'सराफ़ा में लीक',
    full: false,
    place_id: 'sarafa',
    report: { text: 'A water pipe is leaking on the Sarafa road since morning', lang: 'en', kind: 'water', signals: [] },
    crew_lines: [
      { step: 'ack', text: 'Plumbers on the way to Sarafa.', lang: 'en', crew: 1 },
      { step: 'done', text: 'Pipe joint replaced, the road is dry.', lang: 'en', crew: 1 },
    ],
    photos: { after: '/samples/close-3.jpg' },
    close: 'photo',
    close_note_en: 'Closed by the checked photo of the repair.',
    close_note_hi: 'मरम्मत की जाँची गई फ़ोटो से बंद।',
    simulated: true,
  },
  {
    id: 'event_ops',
    agent: 'event_ops',
    title_en: 'Queue at BCC Gate 2',
    title_hi: 'बीसीसी गेट 2 पर कतार',
    full: false,
    place_id: 'bcc-gate-2',
    report: { text: 'Long queue and pushing at BCC Gate 2', lang: 'en', kind: 'event', signals: [] },
    crew_lines: [
      { step: 'ack', text: 'Volunteers at Gate 2, splitting the queue in two.', lang: 'en', crew: 1 },
    ],
    close: 'ack',
    close_note_en: "Closed on the volunteers' acknowledgement.",
    close_note_hi: 'स्वयंसेवकों की पुष्टि पर बंद।',
    simulated: true,
  },
  {
    id: 'sanitation_2',
    agent: 'sanitation',
    title_en: 'Bins at the BCC food court',
    title_hi: 'बीसीसी फ़ूड कोर्ट के डस्टबिन',
    full: false,
    place_id: 'bcc-food-court',
    report: { text: 'Dustbins are full at the BCC food court', lang: 'en', kind: 'garbage', signals: [] },
    crew_lines: [
      { step: 'ack', text: 'Sweeper on the way to the food court.', lang: 'en', crew: 2 },
      { step: 'done', text: 'Bins emptied.', lang: 'en', crew: 2 },
    ],
    photos: { verified: '/samples/crew-cleared.jpg' },
    close: 'photo',
    close_note_en: 'Closed by the checked photo.',
    close_note_hi: 'जाँची गई फ़ोटो से बंद।',
    simulated: true,
  },
]

/** The flows in the contract's order: the four full ones, then the four short ones. */
export function orderFlows(list: FlowFixture[]): FlowFixture[] {
  const order = [...FULL_FLOWS, ...SHORT_FLOWS]
  const by = new Map(list.map((f) => [f.id, f]))
  return order.map((id) => by.get(id)).filter((f): f is FlowFixture => Boolean(f))
}

export const FLOWS: FlowFixture[] = orderFlows(STANDIN_FLOWS)
export const FLOW_BY_ID = new Map<FlowId, FlowFixture>(FLOWS.map((f) => [f.id, f]))
