// B7: the crew's two sample photos for the garbage task (the Data lane makes them with fal; each is labelled "sample
// photo" wherever shown). The server reads its own bundled copies as data URLs from web/content/crew-samples.json, so it
// never fetches its own (protected) deployment. A JSON import attribute makes Vercel's file tracer bundle the file.
// B8: `by_place` holds a pair per place (the story's Rajwada stalls); a task at that place gets its own pair, every other
// task the existing one.
import samplesJson from '../../content/crew-samples.json' with { type: 'json' }

export type Sample = 'cleared' | 'overflowing'
export const SAMPLES: Sample[] = ['cleared', 'overflowing']

type Pair = Partial<Record<Sample, string>>
const RAW = samplesJson as unknown as Pair & { by_place?: Record<string, Pair> }
const IMAGE_DATA_URL = /^data:image\/(?:jpeg|jpg|png|webp);base64,/
const ok = (v: unknown): v is string => typeof v === 'string' && IMAGE_DATA_URL.test(v)

/** The sample as an image data URL (the place's own pair when there is one), or null while the Data lane has not
 *  filled the file. */
export function samplePhoto(s: Sample, placeId?: string): string | null {
  const own = placeId ? RAW.by_place?.[placeId]?.[s] : undefined
  if (ok(own)) return own
  const v = RAW[s]
  return ok(v) ? v : null
}

export const SAMPLES_NOT_READY = 'sample photos not ready: web/content/crew-samples.json is still empty (the Data lane fills it); upload a photo instead'
