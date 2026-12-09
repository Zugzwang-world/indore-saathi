// B14 KIT: runs ?check (dev/Check.tsx) and prints what the kit promises: a still layer drawn once while the camera
// moves, a Count of one width that ends on its string, helpers that repeat and stay in range.
//   node web/src/components/story/loop/kit/dev/verify.mjs [--url http://localhost:5402/]
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const REPO = resolve(HERE, '../../../../../../..')
const { launch } = await import(join(REPO, 'scripts/reel/paths.mjs'))
const argv = process.argv.slice(2)
const i = argv.indexOf('--url')
const BASE = i < 0 ? 'http://localhost:5402/' : argv[i + 1]
const browser = await launch()
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
await page.goto(`${BASE}?check`, { waitUntil: 'networkidle' })
await page.evaluate(() => Promise.all([window.__kready, document.fonts.ready]))
await page.waitForTimeout(300)
const r = await page.evaluate(() => window.__kcheck())
await browser.close()
console.log(JSON.stringify({ ...r, errors }, null, 1))
