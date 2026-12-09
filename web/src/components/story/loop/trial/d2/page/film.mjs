// B14 trial d2's film: stills, a 12-frame sheet and a 30 fps mp4 of the trial page, stepped by t (never real time).
// Run from the repo, with the page up on 5422:
//   node web/src/components/story/loop/trial/d2/page/film.mjs still a 4000 OUT/a.png
//   node web/src/components/story/loop/trial/d2/page/film.mjs sheet a OUT/a-sheet.png
//   node web/src/components/story/loop/trial/d2/page/film.mjs mp4 a OUT/a-motion.mp4
//   node web/src/components/story/loop/trial/d2/page/film.mjs perf a
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { launch } from '../../../../../../../../scripts/reel/paths.mjs'

const [what, frame, arg, out] = process.argv.slice(2)
const URL = process.env.D2_URL ?? 'http://localhost:5422/'
const { browser, page } = await (async () => {
  const b = await launch()
  const browser = b.browser ?? b
  const ctx = browser.newContext ? await browser.newContext({ viewport: { width: 1920, height: 1080 } }) : null
  const page = ctx ? await ctx.newPage() : await browser.newPage()
  await page.setViewportSize({ width: 1920, height: 1080 })
  return { browser, page }
})()
await page.goto(`${URL}?frame=${frame}&t=0${process.env.D2_STILL ? "&still" : ""}`)
await page.waitForFunction(() => window.__ready === true, null, { timeout: 20000 })
await page.waitForTimeout(1800) // the plate becomes a bitmap once (index.tsx useBitmap)
const at = async (t) => { await page.evaluate((t) => window.__set(t), t); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))) }

if (what === 'still') {
  mkdirSync(dirname(arg === undefined ? out : out), { recursive: true })
  await at(Number(arg)); await page.screenshot({ path: out })
} else if (what === 'sheet') {
  const dir = join(dirname(arg), 'sheet-tmp'); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true })
  for (let i = 0; i < 12; i++) { await at(Math.round((i / 11) * 4000)); await page.screenshot({ path: join(dir, `${String(i).padStart(2, '0')}.png`) }) }
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(dir, '%02d.png'), '-vf', 'scale=640:360,tile=4x3:padding=8:color=0x17112A', arg])
  rmSync(dir, { recursive: true, force: true })
} else if (what === 'mp4') {
  const dir = join(dirname(arg), 'mp4-tmp'); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true })
  for (let i = 0; i <= 120; i++) { await at(Math.round((i * 1000) / 30)); await page.screenshot({ path: join(dir, `${String(i).padStart(4, '0')}.png`) }) }
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', join(dir, '%04d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', arg])
  rmSync(dir, { recursive: true, force: true })
} else if (what === 'perf') {
  // how long one frame takes to draw at 1920x1080: set t, then wait for the paint
  const ms = await page.evaluate(async () => {
    const out = []
    for (let i = 0; i <= 120; i++) {
      const a = performance.now()
      window.__set(location.search.includes("still") ? 4000 : Math.round((i * 1000) / 30))
      await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)))
      out.push(performance.now() - a)
    }
    return out
  })
  const s = [...ms].sort((a, b) => a - b)
  console.log(`frame ${frame}: median ${s[60].toFixed(1)} ms, max ${s[s.length - 1].toFixed(1)} ms (set t, rAF, paint)`)
}
await browser.close()
