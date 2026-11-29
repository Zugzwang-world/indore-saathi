// B9 OPS: the flows' sample photos as data URLs on the server, so the photo check runs on them without the server
// fetching its own (protected) deployment. DATA's copies live in web/content/crew-samples.json under `by_flow`
// (`{ <flow id>: { rejected?, verified?, before?, after? } }`); until they land, the existing samples stand in: the
// Rajwada stalls' pair (B8), the BCC food court pair (B7), and two of the close samples (stand-in file beside this one).
// Every one is a sample photo, AI-generated, with no people, no text and no brands.
import samplesJson from '../../content/crew-samples.json' with { type: 'json' }
import standinJson from './flow-standin-samples.json' with { type: 'json' }
import type { FlowFixture } from '../../shared/types.js'

export type FlowPhoto = 'rejected' | 'verified' | 'before' | 'after'
type Pair = Partial<Record<string, string>>
const RAW = samplesJson as unknown as Pair & { by_place?: Record<string, Pair>; by_flow?: Record<string, Pair> }
const STANDIN = standinJson as unknown as { lit: string; street: string }
const IMAGE_DATA_URL = /^data:image\/(?:jpeg|jpg|png|webp);base64,/
const ok = (v: unknown): v is string => typeof v === 'string' && IMAGE_DATA_URL.test(v)

/** The stand-ins, by the photo's public path (the fixture names it). */
function standin(path: string | undefined): string | undefined {
  if (!path) return undefined
  const file = path.split('/').pop() ?? ''
  const rajwada = RAW.by_place?.['rajwada-stalls']
  const table: Record<string, string | undefined> = {
    'story-crew-overflowing.jpg': rajwada?.overflowing,
    'story-crew-cleared.jpg': rajwada?.cleared,
    'crew-overflowing.jpg': RAW.overflowing,
    'crew-cleared.jpg': RAW.cleared,
    'close-1.jpg': RAW.cleared,
    'close-2.jpg': STANDIN.lit,
    'close-3.jpg': STANDIN.street,
  }
  return table[file]
}

/** The flow's photo as an image data URL: DATA's own copy first, else the stand-in for the path the fixture names. */
export function flowPhoto(f: FlowFixture, which: FlowPhoto): string | null {
  const own = RAW.by_flow?.[f.id]?.[which]
  if (ok(own)) return own
  const s = standin(f.photos?.[which])
  return ok(s) ? s : null
}

/** The photo the crew's "done" ends with: `verified`, else `after`. */
export function finalPhoto(f: FlowFixture): string | null {
  return flowPhoto(f, 'verified') ?? flowPhoto(f, 'after')
}
