// B7: the crew's two sample photos for the garbage task (the Data lane makes them with fal; each is labelled "sample
// photo" wherever shown). The server reads its own bundled copies as data URLs from web/content/crew-samples.json, so it
// never fetches its own (protected) deployment. A JSON import attribute makes Vercel's file tracer bundle the file.
import samplesJson from '../../content/crew-samples.json' with { type: 'json' }

export type Sample = 'cleared' | 'overflowing'
export const SAMPLES: Sample[] = ['cleared', 'overflowing']

const RAW = samplesJson as unknown as Partial<Record<Sample, string>>
const IMAGE_DATA_URL = /^data:image\/(?:jpeg|jpg|png|webp);base64,/

// TEMPORARY test seam (CREW-API lane, removed before hand-back): the preview-only test route sets a sample for its own
// function instance, so the auto crew can be run end to end before the Data lane fills crew-samples.json.
const TEST_OVERRIDE: Partial<Record<Sample, string>> = {}
export function setTestSample(s: Sample, dataUrl: string): void {
  if (process.env.VERCEL_ENV !== 'production') TEST_OVERRIDE[s] = dataUrl
}

/** The sample as an image data URL, or null while the Data lane has not filled the file. */
export function samplePhoto(s: Sample): string | null {
  const v = TEST_OVERRIDE[s] ?? RAW[s]
  return typeof v === 'string' && IMAGE_DATA_URL.test(v) ? v : null
}

export const SAMPLES_NOT_READY = 'sample photos not ready: web/content/crew-samples.json is still empty (the Data lane fills it); upload a photo instead'
