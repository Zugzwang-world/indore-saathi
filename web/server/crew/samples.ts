// B7: the crew's two sample photos for the garbage task (the Data lane makes them with fal; each is labelled "sample
// photo" wherever shown). The server reads its own bundled copies as data URLs from web/content/crew-samples.json, so it
// never fetches its own (protected) deployment. A JSON import attribute makes Vercel's file tracer bundle the file.
import samplesJson from '../../content/crew-samples.json' with { type: 'json' }

export type Sample = 'cleared' | 'overflowing'
export const SAMPLES: Sample[] = ['cleared', 'overflowing']

const RAW = samplesJson as unknown as Partial<Record<Sample, string>>
const IMAGE_DATA_URL = /^data:image\/(?:jpeg|jpg|png|webp);base64,/

/** The sample as an image data URL, or null while the Data lane has not filled the file. */
export function samplePhoto(s: Sample): string | null {
  const v = RAW[s]
  return typeof v === 'string' && IMAGE_DATA_URL.test(v) ? v : null
}

export const SAMPLES_NOT_READY = 'sample photos not ready: web/content/crew-samples.json is still empty (the Data lane fills it); upload a photo instead'
