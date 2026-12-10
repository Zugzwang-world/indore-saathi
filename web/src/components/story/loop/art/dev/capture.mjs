// Film the art page (B14 ART). From the repo root, with the page served on 5404:
//   node web/src/components/story/loop/art/dev/capture.mjs OUT_DIR            -> script.png, palette.png, light.png, faces.png, labels.png
//   node web/src/components/story/loop/art/dev/capture.mjs OUT_DIR grain      -> also writes web/public/loop/grain.png
import { mkdirSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repo = resolve(here, '../../../../../../..')
const { launch } = await import(pathToFileURL(join(repo, 'scripts/reel/paths.mjs')).href)
const [out, what] = process.argv.slice(2)
const port = process.env.PORT ?? '5404'
mkdirSync(out, { recursive: true })
const browser = await launch()
const shot = async (query, file, viewport, full = false, clip) => {
  const page = await browser.newPage({ viewport })
  await page.goto(`http://localhost:${port}/?${query}`, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
  await page.screenshot({ path: file, fullPage: full, clip })
  await page.close()
}
if (what === 'grain') {
  mkdirSync(join(repo, 'web/public/loop'), { recursive: true })
  await shot('grain', join(repo, 'web/public/loop/grain.png'), { width: 256, height: 256 }, false, { x: 0, y: 0, width: 256, height: 256 })
}
if (what === 'round4') {
  await shot('sheet=round4', join(out, 'round4.png'), { width: 1920, height: 1044 })
  await shot('sheet=things', join(out, 'things.png'), { width: 1920, height: 1080 })
  await browser.close()
  console.log('filmed', join(out, 'round4.png'))
  process.exit(0)
}
if (what === 'things') {
  await shot('sheet=things', join(out, 'things.png'), { width: 1920, height: 1080 })
  await browser.close()
  console.log('filmed', join(out, 'things.png'))
  process.exit(0)
}
await shot('cols=8&w=220', join(out, 'script.png'), { width: 1920, height: 640 })
await shot('cols=4&w=440', join(out, 'script-large.png'), { width: 1920, height: 1260 })
await shot('sheet=palette', join(out, 'palette.png'), { width: 1920, height: 1500 })
await shot('sheet=light', join(out, 'light.png'), { width: 1920, height: 1080 })
await shot('sheet=faces', join(out, 'faces.png'), { width: 1920, height: 1080 })
await shot('sheet=labels', join(out, 'labels.png'), { width: 1920, height: 1080 })
await shot('sheet=things', join(out, 'things.png'), { width: 1920, height: 1080 })
await browser.close()
console.log('filmed into', out)
