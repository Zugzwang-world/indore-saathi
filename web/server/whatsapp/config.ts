// The WhatsApp adapter's settings (contract/README.md, WhatsApp; B2 item 3). Meta's endpoints and fields were checked
// against the Cloud API docs on developers.facebook.com on 26 Nov 2026 (their examples use Graph API v27.0).
import { createHash } from 'node:crypto'

export const GRAPH = 'https://graph.facebook.com'
export const GRAPH_VERSION = (process.env.WHATSAPP_GRAPH_VERSION || 'v27.0').trim()

/** Dry-run: no WHATSAPP_TOKEN or WHATSAPP_PHONE_NUMBER_ID, or WHATSAPP_DRY_RUN=1. Every outbound call is recorded in
 *  `_wa/outbox:<id>` instead of sent, and media downloads are stubbed (audio returns test note n01). */
export function dryRun(): boolean {
  return !token() || !phoneNumberId() || process.env.WHATSAPP_DRY_RUN === '1'
}
/** A generic client name on every Meta request (no personal details). */
export const USER_AGENT = 'IndoreSaathi/0.1 (hackathon prototype)'
export function token(): string {
  return (process.env.WHATSAPP_TOKEN ?? '').trim()
}
export function phoneNumberId(): string {
  return (process.env.WHATSAPP_PHONE_NUMBER_ID ?? '').trim()
}
/** The endpoint path as recorded in the outbox: the real phone number id when set, else a placeholder. */
export function phonePath(): string {
  return `/${phoneNumberId() || '<phone-number-id>'}`
}

/** The quick reply sent at once, before the turn runs (B2 item 3, Replies 1). */
export const QUICK_TEXT = 'मिल गया! इसे मैप पर लगा रहे हैं। Got it, placing it on the map.'

/** B10: a plain greeting or thanks ("hi", "namaste ji", "thank you 🙏") is not a report, so it gets no quick line, only
 *  the core's own reply (NOW.md, "For the final brief"). A cheap rule in code before the quick line; voice notes, photos
 *  and locations keep the quick line. */
const PLAIN_GREETING =
  /^(?:hi+|hello+|helo|hey+|hiya|namaste|namaskar|namaskaar|pranam|ram ram|jai shri krishna|jai shree krishna|radhe radhe|salaam|salam|assalamu alaikum|good (?:morning|afternoon|evening|night)|thanks?|thank you|thanks a lot|thx|ty|shukriya|dhanyavaad|dhanyawad|dhanyavad|ok|okay|okk|नमस्ते|नमस्कार|प्रणाम|राम राम|जय श्री कृष्ण|राधे राधे|हैलो|हेलो|हाय|धन्यवाद|शुक्रिया|ठीक है)(?:\s+(?:ji|जी|saathi|साथी|there|bhai|भाई|sir|सर|everyone|all))*$/iu
export function isPlainGreeting(text: string): boolean {
  const t = text.replace(/[\p{Extended_Pictographic}‍️!.,?।]+/gu, ' ').replace(/\s+/g, ' ').trim()
  return t.length > 0 && t.length <= 40 && PLAIN_GREETING.test(t)
}
/** Anything we cannot read (stickers, video, documents, contacts). */
export const POLITE_TEXT =
  'हम टेक्स्ट, वॉइस नोट, लोकेशन और फ़ोटो पढ़ सकते हैं। कृपया अपनी शिकायत लिखकर या बोलकर भेजें। I can read text, voice notes, locations and photos. Please send your report as a message or a voice note.'
/** A photo with no words: we need to know what and where. */
export const PHOTO_ONLY_TEXT =
  'फ़ोटो मिल गई। कृपया बताइए समस्या क्या है और कहाँ है। Got the photo. Please tell me what the problem is and where.'
/** The turn failed: a fixed line, never the internal error. */
export const ERROR_TEXT = 'माफ़ कीजिए, कुछ गड़बड़ हुई। कृपया फिर से भेजें। Sorry, something went wrong. Please send it again.'

/** 24 hours: Meta's customer service window; notices go out only inside it (no templates). */
export const WINDOW_MS = 24 * 60 * 60 * 1000

/** The anonymous user id: 'wa-' + 10 hex of a salted SHA-256 of the WhatsApp number (or of the business-scoped user id
 *  when Meta leaves the number out). The salt is WHATSAPP_USER_SALT, else the verify token, both server-only. */
export function userIdFor(identity: string): string {
  const salt = process.env.WHATSAPP_USER_SALT || process.env.WHATSAPP_VERIFY_TOKEN || 'indore-saathi-wa'
  return `wa-${createHash('sha256').update(`${salt}:${identity}`).digest('hex').slice(0, 10)}`
}
