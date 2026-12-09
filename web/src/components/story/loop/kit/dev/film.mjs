// B14 KIT: the timeline bridge's proof. Films ?proof (one 6-second GSAP timeline: MorphSVG, DrawSVG, MotionPath, back,
// elastic and a CustomEase, put at t by useTimeline) at 20 times: in order; then shuffled on the same page; then shuffled
// on a fresh page; then 4 fresh pages that each build the timeline at a time other than 0. Every picture of a time must
// equal the in-order one byte for byte, and so must the animated attributes. Start the kit's dev page first (README).
//   node web/src/components/story/loop/kit/dev/film.mjs [--url http://localhost:5402/] [--out DIR] [--size 1280x720]
import { createHash } from 'node:crypto'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const REPO = resolve(HERE, '../../../../../../..')
const { launch } = await import(join(REPO, 'scripts/reel/paths.mjs'))

const argv = process.argv.slice(2)
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1] }
const BASE = opt('url', 'http://localhost:5402/')
const OUT2 = process.env.OUT2 ?? '/Users/hrishikesh/code/indore-saathi/.claude/worktrees/loop2/out/loop-2'
const OUT = resolve(opt('out', join(OUT2, 'kit', 'proof')))
const [W, H] = String(opt('size', '1280x720')).split('x').map(Number)
// --raw: Chromium as the capture launches it. Default: also --disable-partial-raster, so a frame is rastered whole and
// a picture depends only on the page as it is now, not on which tiles the frame before had already drawn.
const RAW = argv.includes('--raw')
const ARGS = RAW ? [] : ['--disable-partial-raster']
rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })

const TIMES = Array.from({ length: 20 }, (_, i) => Math.round((i * 6000) / 19))
function shuffled(a, seed) {
  const r = (() => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let x = s; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296 } })()
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] }
  return b
}
const sha = (b) => createHash('sha256').update(b).digest('hex').slice(0, 16)

const browser = await launch({ args: ARGS })
const errors = []
async function open(query) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await page.goto(`${BASE}?${query}`, { waitUntil: 'networkidle' })
  await page.evaluate(() => window.__kready)
  await page.waitForTimeout(200)
  return { ctx, page }
}
const attrs = (page) => page.evaluate(() => {
  const g = document.querySelector('.pf-stroke')?.parentElement
  if (!g) return ''
  return [...g.querySelectorAll('*')].map((e) => ['d', 'transform', 'style', 'fill', 'stroke-dasharray', 'stroke-dashoffset'].map((a) => e.getAttribute(a) ?? '').join('|')).join('\n')
})
async function shoot(page, t) {
  await page.evaluate((x) => window.__kseek(x), t)
  return { png: await page.screenshot({ type: 'png', animations: 'disabled', caret: 'hide' }), dom: await attrs(page) }
}

const runs = {}
// A: in order.
{
  const { ctx, page } = await open('proof')
  runs.inOrder = {}
  for (const t of TIMES) runs.inOrder[t] = await shoot(page, t)
  // B: shuffled, on the same page (the timeline has already been everywhere).
  runs.shuffledSamePage = {}
  for (const t of shuffled(TIMES, 7)) runs.shuffledSamePage[t] = await shoot(page, t)
  await ctx.close()
}
// C: shuffled, on a fresh page.
{
  const { ctx, page } = await open('proof')
  runs.shuffledFresh = {}
  for (const t of shuffled(TIMES, 1234)) runs.shuffledFresh[t] = await shoot(page, t)
  await ctx.close()
}
// D: fresh pages whose timeline is built at t (never at 0 first).
runs.builtAtT = {}
for (const t of [TIMES[17], TIMES[5], TIMES[11], TIMES[19]]) {
  const { ctx, page } = await open(`proof&t=${t}`)
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
  runs.builtAtT[t] = { png: await page.screenshot({ type: 'png', animations: 'disabled', caret: 'hide' }), dom: await attrs(page) }
  await ctx.close()
}
await browser.close()

const lines = []
let pass = true
for (const t of TIMES) {
  const a = runs.inOrder[t]
  writeFileSync(join(OUT, `inorder-${String(t).padStart(4, '0')}.png`), a.png)
  for (const k of ['shuffledSamePage', 'shuffledFresh', 'builtAtT']) {
    const b = runs[k][t]
    if (!b) continue
    const samePng = Buffer.compare(a.png, b.png) === 0
    const sameDom = a.dom === b.dom
    if (!samePng || !sameDom) {
      pass = false
      const da = a.dom.split('\n'), db = b.dom.split('\n')
      const which = da.map((l, i) => (l === db[i] ? null : `#${i}: ${l.slice(0, 160)} || ${String(db[i]).slice(0, 160)}`)).filter(Boolean)
      lines.push(`DIFFERS at ${t} ms in ${k}: png ${samePng ? 'equal' : `${sha(a.png)} vs ${sha(b.png)}`}, attributes ${sameDom ? 'equal' : 'differ ' + which.join(' ; ')}`)
      writeFileSync(join(OUT, `${k}-${String(t).padStart(4, '0')}.png`), b.png)
    }
  }
}
const distinct = new Set(TIMES.map((t) => sha(runs.inOrder[t].png))).size
const distinctDom = new Set(TIMES.map((t) => runs.inOrder[t].dom)).size
if (errors.length) pass = false
const verdict = {
  pass,
  when: new Date().toISOString(),
  size: `${W}x${H}`,
  chromiumArgs: ARGS,
  times: TIMES,
  compared: { shuffledSamePage: TIMES.length, shuffledFresh: TIMES.length, builtAtT: Object.keys(runs.builtAtT).length },
  distinctPictures: distinct,
  distinctAttributeStates: distinctDom,
  differences: lines,
  errors,
}
writeFileSync(join(OUT, 'verdict.json'), JSON.stringify(verdict, null, 1))
console.log(JSON.stringify(verdict, null, 1))
process.exit(pass ? 0 : 1)
