// B14 KIT: the frame budget of the light layer. Opens ?busy (a scene heavier than any step) at 1920x1080 with each
// light: bloom (Lights: one blurred layer, added), glow (Glow gradients only) and none, and steps it 360 frames.
// work: from a frame's start to the task after its paint (React, style, layout, paint), the budget's "frame time";
// gaps: between frames (60 fps is 16.7 ms; a gap over 33 ms is a dropped frame, raster included).
//   node web/src/components/story/loop/kit/dev/perf.mjs [--url http://localhost:5402/] [--frames 360] [--gpu]
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const REPO = resolve(HERE, '../../../../../../..')
const { launch } = await import(join(REPO, 'scripts/reel/paths.mjs'))
const argv = process.argv.slice(2)
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1] }
const BASE = opt('url', 'http://localhost:5402/')
const FRAMES = Number(opt('frames', 360))
const GPU = argv.includes('--gpu')
const OUT2 = process.env.OUT2 ?? '/Users/hrishikesh/code/indore-saathi/.claude/worktrees/loop2/out/loop-2'
const OUT = resolve(opt('out', join(OUT2, 'kit')))
mkdirSync(OUT, { recursive: true })

const browser = await launch(GPU ? { args: ['--use-angle=metal', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'] } : {})
const res = []
for (const light of String(opt('light', 'bloom,glow,none')).split(',')) {
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto(`${BASE}?busy&light=${light}`, { waitUntil: 'networkidle' })
  await page.evaluate(() => window.__kready)
  await page.waitForTimeout(400)
  const r = await page.evaluate((n) => window.__kperf(n), FRAMES)
  await page.screenshot({ path: join(OUT, `busy-${light}.png`) })
  const line = `${light}${GPU ? ' (gpu flags)' : ''} at 1920x1080, ${r.nodes} SVG nodes: work median ${r.work.median} ms, p95 ${r.work.p95}, worst ${r.work.worst}; gaps median ${r.gaps.median}, worst ${r.gaps.worst}, ${r.over33} over 33 ms of ${r.frames}`
  console.log(line)
  res.push({ ...r, line, errors })
  await ctx.close()
}
await browser.close()
writeFileSync(join(OUT, `perf${GPU ? '-gpu' : ''}.json`), JSON.stringify({ when: new Date().toISOString(), runs: res }, null, 1))
