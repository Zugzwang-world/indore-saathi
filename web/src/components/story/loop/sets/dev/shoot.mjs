// SETS' shooter: stills of the look-at page (and ENGINE's ?sets) into $OUT2/sets/. Start the look-at page first:
//   cd web && npx vite --config src/components/story/loop/sets/dev/vite.config.ts --port 5417
// Then from the repo:  node web/src/components/story/loop/sets/dev/shoot.mjs [--size 1280x720] [--only name,...] [--film]
// --film: each set's short films (the lamp relit, the calm, the pan through the machine) as 30 fps mp4 via ffmpeg.
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const argv = process.argv.slice(2)
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1] ?? true }
const REPO = resolve(new URL('.', import.meta.url).pathname, '../../../../../../..')
const { launch } = await import(pathToFileURL(join(REPO, 'scripts/reel/paths.mjs')).href)
const OUT = resolve(String(opt('out', process.env.OUT2 ? join(process.env.OUT2, 'sets') : '/Users/hrishikesh/code/indore-saathi/.claude/worktrees/loop2/out/loop-2/sets')))
const BASE = String(opt('url', 'http://localhost:5417/'))
const [W, H] = String(opt('size', '1280x720')).split('x').map(Number)
const only = opt('only', '') ? String(opt('only', '')).split(',') : null
mkdirSync(OUT, { recursive: true })

const SHOTS = [
  ['bcc-dusk-wide', 'set=bcc&time=dusk'],
  ['bcc-night-wide', 'set=bcc&time=night'],
  ['bcc-dawn-wide', 'set=bcc&time=dawn&lamp=1&calm=1'],
  ['bcc-night-calm', 'set=bcc&time=night&lamp=1&calm=1'],
  ['bcc-hour-1.5', 'set=bcc&hour=1.5'],
  ['bcc-firstLight-wide', 'set=bcc&time=firstLight&lamp=1&calm=1'],
  ['bcc-late-wide', 'set=bcc&time=late&lamp=1'],
  ['bcc-dusk-anchors', 'set=bcc&time=dusk&anchors&safe'],
  ['bcc-night-parkingRoad', 'set=bcc&time=night&shot=parkingRoad'],
  ['bcc-night-gate2', 'set=bcc&time=night&shot=gate2'],
  ['bcc-night-foodCourt', 'set=bcc&time=night&shot=foodCourt'],
  ['bcc-night-woman', 'set=bcc&time=night&shot=woman'],
  ['bcc-night-rise', 'set=bcc&time=night&shot=rise'],
  ['city-wide', 'set=city'],
  ['city-anchors', 'set=city&anchors&safe'],
  ['city-bcc', 'set=city&shot=bcc'],
  ['machine-buckets', 'set=machine&part=buckets'],
  ['machine-history', 'set=machine&part=history'],
  ['machine-grove', 'set=machine&part=grove'],
  ['machine-arcade', 'set=machine&part=history&shot=arcade'],
  ['machine-buckets-anchors', 'set=machine&part=buckets&anchors&safe'],
  ['machine-history-anchors', 'set=machine&part=history&anchors&safe'],
  ['machine-grove-anchors', 'set=machine&part=grove&anchors&safe'],
]

const browser = await launch()
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
const page = await ctx.newPage()
for (const [name, query] of SHOTS) {
  if (only && !only.some((o) => name.startsWith(o))) continue
  await page.goto(`${BASE}?${query}`)
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 })
  await page.waitForTimeout(150)
  await page.screenshot({ path: join(OUT, `${name}-${W}x${H}.png`) })
  console.log(join(OUT, `${name}-${W}x${H}.png`))
}

if (argv.includes('--film')) {
  const films = [
    ['bcc-lamp', 'set=bcc&time=night&shot=parkingRoad', (k) => ({ lamp: Math.min(1, Math.max(0, (k - 0.2) / 0.5)) })],
    ['bcc-calm', 'set=bcc&time=night', (k) => ({ calm: k, lamp: k })],
    ['bcc-hour', 'set=bcc&hour=1', (k) => ({ hour: 1 + k })],
    ['bcc-sunrise', 'set=bcc&hour=5&lamp=1&calm=1', (k) => ({ hour: 5 + k })],
    ['machine-pan', 'set=machine&part=buckets', (k) => ({ at: 2 * (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k)) })],
  ]
  for (const [name, query, at] of films) {
    if (only && !only.some((o) => name.startsWith(o))) continue
    const dir = join(OUT, `film-${name}`)
    rmSync(dir, { recursive: true, force: true })
    mkdirSync(dir, { recursive: true })
    await page.goto(`${BASE}?${query}`)
    await page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 })
    const N = 90
    for (let i = 0; i < N; i++) {
      await page.evaluate((p) => window.__set(p), at(i / (N - 1)))
      await page.waitForTimeout(20)
      await page.screenshot({ path: join(dir, `${String(i).padStart(4, '0')}.png`) })
    }
    const mp4 = join(OUT, `${name}-${W}x${H}.mp4`)
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', join(dir, '%04d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', mp4])
    rmSync(dir, { recursive: true, force: true })
    console.log(mp4)
  }
}
await browser.close()
