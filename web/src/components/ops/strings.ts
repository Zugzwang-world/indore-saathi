// The City Ops chat's own words, in English and Hindi (the official's language switch). The agents' and the chief's
// lines come from the server (their templates in agents.json); these are only the screen's labels. "simulated" and
// "sample photo" stay in English in both languages: they are honesty labels the gate checks for.
import type { Lang, TaskStatus } from '../../../shared/types'

export type UiLang = 'en' | 'hi'
export const uiLang = (l?: Lang | string | null): UiLang => (l === 'hi' ? 'hi' : 'en')

const S = {
  cityOps: { en: 'City Ops', hi: 'City Ops' },
  groupSub: { en: 'The chief and {n} agents', hi: 'मुख्य सहायक और {n} एजेंट' },
  chief: { en: 'Chief', hi: 'चीफ़' },
  chiefSub: { en: 'One chief, {n} agents', hi: 'एक चीफ़, {n} एजेंट' },
  backChief: { en: 'Back to the chief', hi: 'चीफ़ पर वापस' },
  waiting: { en: '{agent} has a plan waiting', hi: '{agent} की योजना मंज़ूरी का इंतज़ार कर रही है' },
  openWaiting: { en: 'Open {agent}’s chat to approve it', hi: '{agent} की चैट खोलकर मंज़ूर करें' },
  crewSub: { en: 'With its crew', hi: 'अपने दल के साथ' },
  today: { en: 'Today', hi: 'आज' },
  you: { en: 'You', hi: 'आप' },
  crew: { en: 'crew', hi: 'दल' },
  brief: { en: 'Brief', hi: 'ब्रीफ़' },
  plan: { en: 'Plan, counted from stored reports', hi: 'योजना, पिछली रिपोर्टों से गिनकर' },
  proposal: { en: 'Proposed for a report', hi: 'एक रिपोर्ट के लिए प्रस्ताव' },
  lessons: { en: 'Lessons, counted from stored reports', hi: 'सबक, पिछली रिपोर्टों से गिनकर' },
  flag: { en: 'Flagged', hi: 'ध्यान दें' },
  risk: { en: "Tonight's actions, from simulated history", hi: 'आज रात के कदम, सिम्युलेटेड इतिहास से' },
  approve: { en: 'Approve and dispatch', hi: 'मंज़ूर करें और भेजें' },
  dispatch: { en: 'Dispatch', hi: 'भेजें' },
  dispatching: { en: 'Dispatching', hi: 'भेजा जा रहा है' },
  dispatchedAll: { en: 'Approved and dispatched', hi: 'मंज़ूर और भेजा गया' },
  edit: { en: 'Edit', hi: 'बदलें' },
  save: { en: 'Save', hi: 'सहेजें' },
  cancel: { en: 'Cancel', hi: 'रद्द करें' },
  crewSize: { en: 'Crew size', hi: 'दल का आकार' },
  less: { en: 'One fewer', hi: 'एक कम' },
  more: { en: 'One more', hi: 'एक ज़्यादा' },
  edited: { en: 'edited by the official', hi: 'अधिकारी ने बदला' },
  counted: { en: 'counted {n}', hi: 'गिनती {n}' },
  from: { en: 'from {t}', hi: '{t} से' },
  place: { en: 'Place', hi: 'जगह' },
  crewLead: { en: 'Crew lead', hi: 'दल प्रमुख' },
  openCrew: { en: 'Open the crew’s chat', hi: 'दल की चैट खोलें' },
  crewChat: { en: 'Crew chat', hi: 'दल की चैट' },
  readOnlyCrew: { en: 'You are reading this agent’s chat with its crew. The crew replies from its own phone.', hi: 'आप इस एजेंट और उसके दल की चैट पढ़ रहे हैं। दल अपने फ़ोन से जवाब देता है।' },
  noCrewYet: { en: 'Nothing here yet. Tasks this agent takes arrive here for its crew.', hi: 'अभी यहाँ कुछ नहीं। इस एजेंट के काम यहाँ उसके दल को मिलते हैं।' },
  message: { en: 'Message the chief', hi: 'मुख्य सहायक को लिखें' },
  holdToTalk: { en: 'Hold to talk', hi: 'दबाकर बोलें' },
  send: { en: 'Send', hi: 'भेजें' },
  recording: { en: 'Recording', hi: 'रिकॉर्डिंग' },
  releaseToSend: { en: 'Release to send', hi: 'छोड़ें, भेज दिया जाएगा' },
  tapToSend: { en: 'Tap the mic to send', hi: 'भेजने के लिए माइक दबाएँ' },
  cancelRec: { en: 'Cancel the recording', hi: 'रिकॉर्डिंग रद्द करें' },
  sendVoice: { en: 'Send the voice note', hi: 'वॉइस नोट भेजें' },
  micLabel: { en: 'Hold to talk, or tap to start', hi: 'दबाकर बोलें, या शुरू करने के लिए दबाएँ' },
  listening: { en: 'Listening to you', hi: 'आपकी बात सुन रहा है' },
  thinking: { en: 'The chief is working on it', hi: 'मुख्य सहायक काम कर रहा है' },
  turning: { en: 'Turning your voice into words…', hi: 'आपकी आवाज़ को शब्दों में बदल रहा है…' },
  opening: { en: 'The chief is reading the room', hi: 'मुख्य सहायक हालात देख रहा है' },
  tryHead: { en: 'Try saying', hi: 'ऐसे बोलकर देखें' },
  play: { en: 'Play', hi: 'सुनें' },
  playing: { en: 'Playing', hi: 'चल रहा है' },
  playBrief: { en: 'Hear the brief', hi: 'ब्रीफ़ सुनें' },
  voiceOn: { en: 'Spoken replies on', hi: 'बोलकर जवाब चालू' },
  voiceOff: { en: 'Spoken replies off', hi: 'बोलकर जवाब बंद' },
  langSwitch: { en: 'Language', hi: 'भाषा' },
  back: { en: 'Back to City Ops', hi: 'City Ops पर वापस' },
  agents: { en: 'Agents', hi: 'एजेंट' },
  fixed: { en: 'Fixed', hi: 'ठीक हुआ' },
  not_fixed: { en: 'Not fixed', hi: 'ठीक नहीं हुआ' },
  unsure: { en: 'Not sure', hi: 'पक्का नहीं' },
  photoCheck: { en: 'AI photo check', hi: 'AI फ़ोटो जाँच' },
  photoMissing: { en: 'The photo is not available here.', hi: 'फ़ोटो यहाँ उपलब्ध नहीं है।' },
  openPhoto: { en: 'Open the photo full size', hi: 'फ़ोटो बड़ी करके देखें' },
  roNote: { en: 'This is the public city room, so City Ops is read-only here.', hi: 'यह शहर का सार्वजनिक कमरा है, इसलिए यहाँ City Ops सिर्फ़ पढ़ने के लिए है।' },
  roLink: { en: 'Use the demo room to act', hi: 'काम करने के लिए डेमो रूम खोलें' },
  sample: { en: 'Sample data: the City Ops API is not reachable from this page.', hi: 'नमूना डेटा: City Ops API इस पेज से नहीं जुड़ा है।' },
  urgent: { en: 'Urgent', hi: 'ज़रूरी' },
  tasksN: { en: '{n} tasks', hi: '{n} काम' },
  map: { en: 'Map', hi: 'नक्शा' },
  mapTitle: { en: 'Tasks on the map', hi: 'नक्शे पर काम' },
  openMap: { en: 'Open the map with the tasks', hi: 'काम वाला नक्शा खोलें' },
  closeMap: { en: 'Close the map', hi: 'नक्शा बंद करें' },
  controlRoom: { en: 'Control room', hi: 'कंट्रोल रूम' },
  controlRoomLong: { en: 'Open the desktop control room', hi: 'डेस्कटॉप कंट्रोल रूम खोलें' },
  room: { en: 'room {r}', hi: 'रूम {r}' },
  liveTasks: { en: '{n} live', hi: '{n} चालू' },
  pinsWord: { en: 'Pins in their kind’s colour; tasks as the agent’s icon', hi: 'पिन अपने प्रकार के रंग में; काम एजेंट के आइकन में' },
} as const
export type StringKey = keyof typeof S

export function tr(lang: UiLang, key: StringKey, vars?: Record<string, string | number>): string {
  let s: string = S[key][lang]
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v))
  return s
}

const TASK_WORD_HI: Record<TaskStatus, string> = {
  proposed: 'प्रस्तावित', approved: 'मंज़ूर', dispatched: 'भेजा गया', acknowledged: 'दल ने पुष्टि की',
  done: 'पूरा, फ़ोटो की जाँच', verified: 'जाँचा गया', closed: 'जाँचा और बंद',
}
export const taskWordHi = (s: TaskStatus) => TASK_WORD_HI[s]

/** B12 (R32): the chief's chips in the story, each shown until it is asked. Hinglish in Hindi mode, as people speak. */
export const CHIEF_SUGGESTIONS: Record<UiLang, { text: string; lang: Lang }[]> = {
  en: [
    { text: 'Which cases are still open?', lang: 'en' },
    { text: 'What needs my approval?', lang: 'en' },
  ],
  hi: [
    { text: 'Abhi kaun se cases khule hain?', lang: 'hinglish' },
    { text: 'Mujhe kya approve karna hai?', lang: 'hinglish' },
  ],
}

/** Lines to send to the chief, shown until the official has said something; the plan's lines only while a plan waits.
 *  Hinglish in Hindi mode, as people speak. */
export const OPS_SUGGESTIONS: Record<UiLang, { text: string; lang: Lang; plan?: boolean }[]> = {
  en: [
    { text: 'Approve the plan, but make it 5 sweepers', lang: 'en', plan: true },
    { text: 'Pehle police bhejo', lang: 'hinglish', plan: true },
    { text: 'What is still open at BCC?', lang: 'en' },
  ],
  hi: [
    { text: 'Plan approve karo, par 5 safai karmi bhejo', lang: 'hinglish', plan: true },
    { text: 'Pehle police bhejo', lang: 'hinglish', plan: true },
    { text: 'BCC पर अभी क्या खुला है?', lang: 'hi' },
  ],
}
