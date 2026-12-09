// Film the Lamp-light trial at 1920x1080 from t. Usage (from the repo root, the page served on 5421):
//   node web/src/components/story/loop/trial/d1/page/capture.mjs OUT_DIR still a 3600 a.png
//   node web/src/components/story/loop/trial/d1/page/capture.mjs OUT_DIR film a 0 4000 30      -> frames/ then ffmpeg
//   node web/src/components/story/loop/trial/d1/page/capture.mjs OUT_DIR sheet a 0 4000 12     -> sheet frames at 1280x720
import { mkdirSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repo = resolve(here, '../../../../../../../..')
const { launch } = await import(pathToFileURL(join(repo, 'scripts/reel/paths.mjs')).href)
const [out, mode, frame, a, b, c] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const small = mode === 'sheet'
const browser = await launch()
const page = await browser.newPage({ viewport: small ? { width: 1280, height: 720 } : { width: 1920, height: 1080 } })
await page.goto(`http://localhost:5421/?frame=${frame}&t=0`, { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)
const shot = async (t, file) => {
  await page.evaluate((n) => window.__setT(n), t)
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
  await page.screenshot({ path: file })
}
if (mode === 'still') {
  await shot(Number(a), join(out, b))
} else {
  const t0 = Number(a)
  const t1 = Number(b)
  const n = mode === 'film' ? Math.round(((t1 - t0) / 1000) * Number(c)) : Number(c)
  const dir = join(out, mode === 'film' ? `frames-${frame}` : `sheet-${frame}`)
  mkdirSync(dir, { recursive: true })
  for (let i = 0; i < n; i++) {
    const t = mode === 'film' ? t0 + (i * 1000) / Number(c) : t0 + ((t1 - t0) * i) / (n - 1)
    await shot(t, join(dir, `${String(i).padStart(4, '0')}.png`))
  }
}
await browser.close()
