// The loop's capture (B13 ENGINE): films the dev page (web/src/components/story/loop/dev/README.md). Start the dev page first:
//   cd web && npx vite --config src/components/story/loop/dev/vite.config.ts --port 5301
// Then, from the repo:
//   node scripts/loop/capture.mjs frames --beat N [--size 1280x720] [--at ms,ms,...]   12 frames (or --at) to one contact sheet
//   node scripts/loop/capture.mjs frames --beat 0                                     the arrival (12 frames over 6 s, real time)
//   node scripts/loop/capture.mjs frames --chapter                                    the chapter stepped: arrival, six posters, future
//   node scripts/loop/capture.mjs handoff [--beat N] [--size 1280x720]                 N's poster, then N+1's first 600 ms (all five)
//   node scripts/loop/capture.mjs perf [--beat N] [--size 1920x1080]                  live play: frames over 50 ms (all beats by default)
//   node scripts/loop/capture.mjs still [--beat N|--future] [--size 1920x1080]        the poster (all six by default)
//   node scripts/loop/capture.mjs mp4 --beat N [--size 1920x1080] [--hold 2000]       one beat at 30 fps, held on its poster
//   node scripts/loop/capture.mjs mp4 --chapter [--size 1920x1080] [--hold 2000]      the arrival, the six beats, the future page
//   node scripts/loop/capture.mjs board [--size 1440x900]                             the ?board page, whole
// Options: --url (default $LOOP_URL or http://localhost:5301/), --out (default out/loop/<lane>/, the lane from .kit/lane.json),
//          --bare (the drawing alone, not the stage), --nowords (the stage without the beat's title and line), --reduced (reduced motion).
// It waits for the fonts (window.__ready and document.fonts.ready) before the first frame. A beat's frames come from the
// capture clock (?capture: window.__seek, __tick), never from real time; the arrival's ring light and the future page's
// build run in real time (their CSS animations are paused and set to each frame's time).
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { REPO, launch } from '../reel/paths.mjs'

const argv = process.argv.slice(2)
const what = argv[0] ?? 'frames'
const opt = (k, d) => {
  const i = argv.indexOf(`--${k}`)
  if (i < 0) return d
  const v = argv[i + 1]
  return v === undefined || v.startsWith('--') ? true : v
}
const lane = (() => {
  try { return JSON.parse(readFileSync(join(REPO, '.kit', 'lane.json'), 'utf8')).lane ?? 'lead' } catch { return 'lead' }
})()
const BASE = String(opt('url', process.env.LOOP_URL ?? 'http://localhost:5301/'))
const OUT = resolve(String(opt('out', join(REPO, 'out', 'loop', lane))))
mkdirSync(OUT, { recursive: true })
const sizeOf = (d) => String(opt('size', d)).split('x').map(Number)
const beatArg = opt('beat', undefined)
const bare = Boolean(opt('bare', false))
/** --nowords: the stage as chapter 6 shows it, with the beat's title and line hidden (the lead's stranger test, B13). */
const nowords = Boolean(opt('nowords', false))
const reduced = Boolean(opt('reduced', false))
const FPS = 30

const browser = await launch()
const report = { what, lane, url: BASE }

async function open(w, h, query) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: reduced ? 'reduce' : 'no-preference' })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await page.goto(`${BASE}?${query}`, { waitUntil: 'networkidle' })
  await page.evaluate(() => Promise.all([window.__ready, document.fonts?.ready]))
  if (nowords) await page.addStyleTag({ content: '.lp-words { visibility: hidden !important }' })
  await page.waitForTimeout(250)
  return { ctx, page, errors }
}

const pad = (n, k = 5) => String(Math.round(n)).padStart(k, '0')

/** 12 moments of a beat: its five key moments, then the evenly spaced moments farthest from those, in order. */
function twelve(duration, keys) {
  const pts = [...new Set(keys.map((k) => Math.max(0, Math.min(duration, k))))]
  const even = Array.from({ length: 24 }, (_, i) => Math.round(((i + 0.5) / 24) * duration))
  while (pts.length < 12) {
    let best = even[0]
    let far = -1
    for (const e of even) {
      const d = Math.min(...pts.map((p) => Math.abs(p - e)))
      if (d > far) { far = d; best = e }
    }
    pts.push(best)
  }
  return pts.sort((a, b) => a - b).slice(0, 12)
}

async function sheet(shots, name, title, w, h) {
  const cols = 4
  const cw = 440
  const cell = (s) => `<figure><img src="file://${s.f}"><figcaption>${s.label}</figcaption></figure>`
  const html = `<!doctype html><meta charset=utf-8><style>body{margin:0;padding:16px;background:#0D0919;color:#CDBFD3;font:14px ui-monospace,Menlo,monospace}
  h1{font:700 16px ui-monospace,Menlo,monospace;margin:0 0 10px;color:#FFF3E6}.g{display:grid;grid-template-columns:repeat(${cols},${cw}px);gap:10px}
  figure{margin:0;background:#17112A;outline:1px solid #3B3054}img{display:block;width:${cw}px;height:${Math.round((cw * h) / w)}px}figcaption{padding:3px 6px}</style>
  <h1>${title}</h1><div class="g">${shots.map(cell).join('')}</div>`
  const file = join(OUT, `${name}.html`)
  writeFileSync(file, html)
  const ctx = await browser.newContext({ viewport: { width: cols * cw + (cols - 1) * 10 + 32, height: 600 }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  await page.goto('file://' + file)
  await page.waitForTimeout(200)
  const png = join(OUT, `${name}.png`)
  await page.screenshot({ path: png, fullPage: true })
  await ctx.close()
  return png
}

/** Pause every CSS and Web animation on the page and put it at `ms` from its start (the arrival, the future page). */
const setAnimations = (page, ms) => page.evaluate((t) => {
  for (const a of document.getAnimations()) {
    a.pause()
    a.currentTime = t
  }
}, ms)

/** The hand-offs: beat N's poster, then N+1's first 600 ms after the press, every CSS animation at the same ms. */
async function handoff() {
  const [w, h] = sizeOf('1280x720')
  const list = beatArg !== undefined ? [Number(beatArg)] : [1, 2, 3, 4, 5]
  const at = [0, 60, 120, 180, 240, 300, 400, 600]
  report.handoffs = []
  for (const n of list) {
    const { ctx, page, errors } = await open(w, h, 'chapter&capture')
    await page.evaluate((k) => window.__loop.go(k, false), n)
    await page.waitForTimeout(900)
    const shots = []
    let f = join(OUT, `handoff${n}-${w}-before.png`)
    await page.screenshot({ path: f })
    shots.push({ f, label: `beat ${n}, its poster` })
    await page.evaluate(() => window.__loop.next())
    await page.waitForTimeout(120)
    for (const ms of at) {
      await page.evaluate((t) => window.__seek(t), ms)
      await setAnimations(page, ms)
      await page.waitForTimeout(40)
      f = join(OUT, `handoff${n}-${w}-${pad(ms, 4)}.png`)
      await page.screenshot({ path: f })
      shots.push({ f, label: `beat ${n + 1} at ${ms} ms` })
    }
    await ctx.close()
    const png = await sheet(shots, `handoff${n}-${w}-sheet`, `Hand-off ${n} to ${n + 1}, ${w}x${h}`, w, h)
    report.handoffs.push({ from: n, sheet: png, errors })
  }
}

async function frames() {
  const [w, h] = sizeOf('1280x720')
  const n = Number(beatArg ?? 1)
  const shots = []
  if (opt('chapter', false)) {
    // The chapter stepped by the keys: the arrival, each beat's poster, the future page built (8 screens).
    const { ctx, page, errors } = await open(w, h, 'chapter&capture')
    await setAnimations(page, 4000)
    let f = join(OUT, `chapter-${w}-0.png`)
    await page.screenshot({ path: f })
    shots.push({ f, label: 'arrival' })
    for (let b = 1; b <= 7; b++) {
      await page.evaluate(() => window.__loop.next())
      await page.waitForTimeout(80)
      if (b <= 6) {
        await page.evaluate(() => window.__seek(window.__scene.duration))
        await page.waitForTimeout(900)
        await setAnimations(page, 60000)
      } else {
        await page.waitForTimeout(200)
        await setAnimations(page, 60000)
      }
      await page.waitForTimeout(60)
      f = join(OUT, `chapter-${w}-${b}.png`)
      await page.screenshot({ path: f })
      shots.push({ f, label: b <= 6 ? `beat ${b}, its poster` : 'the future page, built' })
    }
    report.errors = errors
    await ctx.close()
    report.sheet = await sheet(shots, `chapter-${w}-sheet`, `Chapter 6 stepped by the keys, ${w}x${h}`, w, h)
    return
  }
  if (n === 0) {
    const { ctx, page, errors } = await open(w, h, 'chapter&capture')
    for (let i = 0; i < 12; i++) {
      const ms = i * 500
      await setAnimations(page, ms)
      const f = join(OUT, `arrival-${w}-${pad(ms)}.png`)
      await page.screenshot({ path: f })
      shots.push({ f, label: `arrival · ${(ms / 1000).toFixed(1)} s` })
    }
    report.errors = errors
    await ctx.close()
    report.sheet = await sheet(shots, `arrival-${w}-sheet`, `The arrival, ${w}x${h}`, w, h)
    return
  }
  const { ctx, page, errors } = await open(w, h, `beat=${n}&capture${bare ? '&bare' : ''}`)
  const info = await page.evaluate(() => ({ duration: window.__scene?.duration ?? 0, rate: window.__scene?.rate ?? 1, keys: window.__scene?.keys ?? [] }))
  const at = opt('at', undefined)
  const times = at ? String(at).split(',').map(Number) : twelve(info.duration, info.keys)
  await page.evaluate(() => window.__start())
  for (const ms of times) {
    await page.evaluate((t) => window.__seek(t), ms)
    await page.waitForTimeout(16)
    const f = join(OUT, `beat${n}-${w}-${pad(ms)}.png`)
    await page.screenshot({ path: f })
    shots.push({ f, label: `beat ${n} · ${(ms / 1000).toFixed(2)} s${info.keys.includes(ms) ? ' · key' : ''}` })
  }
  report.errors = errors
  report.times = times
  await ctx.close()
  report.sheet = await sheet(shots, `beat${n}-${w}-sheet`, `Beat ${n}, ${w}x${h}, ${(info.duration / 1000).toFixed(1)} s at rate ${info.rate}`, w, h)
}

async function perf() {
  const [w, h] = sizeOf('1920x1080')
  const beats = beatArg !== undefined ? [Number(beatArg)] : [1, 2, 3, 4, 5, 6]
  report.perf = []
  for (const n of beats) {
    const { ctx, page, errors } = await open(w, h, `beat=${n}&still${bare ? '&bare' : ''}`)
    const res = await page.evaluate(async (beat) => {
      const long = []
      try {
        new PerformanceObserver((l) => l.getEntries().forEach((e) => long.push(Math.round(e.duration)))).observe({ type: 'long-animation-frame', buffered: false })
      } catch { /* not supported */ }
      window.__loop.go(beat, true)
      const t0 = performance.now()
      const gaps = []
      let last = t0
      await new Promise((resolve) => {
        const f = (ts) => {
          gaps.push(ts - last)
          last = ts
          const s = window.__loop.snap()
          if (s.state !== 'playing' || ts - t0 > 60000) resolve()
          else requestAnimationFrame(f)
        }
        requestAnimationFrame(f)
      })
      gaps.shift()
      const sorted = [...gaps].sort((a, b) => b - a)
      return {
        lengthMs: Math.round(performance.now() - t0),
        frames: gaps.length,
        over50: gaps.filter((g) => g > 50).length,
        worst: Math.round(sorted[0] ?? 0),
        p95: Math.round(sorted[Math.floor(sorted.length * 0.05)] ?? 0),
        longFrames: long.filter((d) => d > 50),
        nodes: document.querySelector('.lp-scene svg, .dv-svg')?.querySelectorAll('*').length ?? 0,
      }
    }, n)
    const line = `beat ${n} at ${w}x${h}: ${res.over50} of ${res.frames} frames over 50 ms (worst ${res.worst} ms, p95 ${res.p95} ms), ${res.lengthMs} ms, ${res.nodes} SVG nodes on the poster`
    console.log(line)
    report.perf.push({ beat: n, line, ...res, errors })
    await ctx.close()
  }
}

async function still() {
  const [w, h] = sizeOf('1920x1080')
  const list = opt('future', false) ? ['future'] : beatArg !== undefined ? [Number(beatArg)] : [1, 2, 3, 4, 5, 6]
  report.stills = []
  for (const n of list) {
    if (n === 'future') {
      const { ctx, page, errors } = await open(w, h, 'chapter&capture')
      await page.evaluate(() => window.__loop.go(7, false))
      await page.waitForTimeout(300)
      await setAnimations(page, 60000)
      const f = join(OUT, `future-${w}-still.png`)
      await page.screenshot({ path: f })
      report.stills.push({ f, errors })
      await ctx.close()
      continue
    }
    const { ctx, page, errors } = await open(w, h, `beat=${n}&still&capture${bare ? '&bare' : ''}`)
    await page.waitForTimeout(150)
    const f = join(OUT, `beat${n}-${w}-poster.png`)
    await page.screenshot({ path: f })
    report.stills.push({ f, errors })
    await ctx.close()
  }
}

/** Frames of a beat at 30 fps from the capture clock, into dir from index i; returns the next index. */
async function filmBeat(page, dir, i, holdMs) {
  await page.evaluate(() => window.__start())
  const dur = await page.evaluate(() => window.__scene.duration / (window.__scene.rate || 1))
  const n = Math.ceil((dur / 1000) * FPS)
  for (let k = 0; k <= n; k++) {
    if (k > 0) await page.evaluate((d) => window.__tick(d), 1000 / FPS)
    // The stage's own CSS motion at the step (the hand-off, the dial's move, the words' fade) follows the same clock.
    if (k * (1000 / FPS) <= 1100) await setAnimations(page, k * (1000 / FPS))
    await page.screenshot({ path: join(dir, `f${pad(i++, 6)}.jpg`), type: 'jpeg', quality: 92 })
  }
  return hold(dir, i, holdMs)
}

/** The last frame again for holdMs. */
function hold(dir, i, holdMs) {
  const lastFrame = join(dir, `f${pad(i - 1, 6)}.jpg`)
  for (let k = 0; k < Math.round((holdMs / 1000) * FPS); k++) copyFileSync(lastFrame, join(dir, `f${pad(i++, 6)}.jpg`))
  return i
}

/** Real-time-free frames of a screen whose motion is CSS animation (the arrival's ring, the future page's build). */
async function filmAnimations(page, dir, i, ms) {
  const n = Math.round((ms / 1000) * FPS)
  for (let k = 0; k < n; k++) {
    await setAnimations(page, (k * 1000) / FPS)
    await page.screenshot({ path: join(dir, `f${pad(i++, 6)}.jpg`), type: 'jpeg', quality: 92 })
  }
  return i
}

async function mp4() {
  const [w, h] = sizeOf('1920x1080')
  const holdMs = Number(opt('hold', 2000))
  const chapter = Boolean(opt('chapter', false))
  const name = chapter ? `loop-${w}` : `beat${beatArg ?? 1}-${w}`
  const dir = join(OUT, `${name}-frames`)
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })
  let i = 0
  if (!chapter) {
    const { ctx, page, errors } = await open(w, h, `beat=${Number(beatArg ?? 1)}&capture${bare ? '&bare' : ''}`)
    i = await filmBeat(page, dir, i, holdMs)
    report.errors = errors
    await ctx.close()
  } else {
    const { ctx, page, errors } = await open(w, h, 'chapter&capture')
    i = await filmAnimations(page, dir, i, holdMs)
    for (let b = 1; b <= 6; b++) {
      await page.evaluate(() => window.__loop.next())
      await page.waitForTimeout(60)
      i = await filmBeat(page, dir, i, holdMs)
    }
    await page.evaluate(() => window.__loop.next())
    await page.waitForTimeout(100)
    i = await filmAnimations(page, dir, i, 8000 + holdMs)
    report.errors = errors
    await ctx.close()
  }
  const file = join(OUT, `${name}.mp4`)
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(dir, 'f%06d.jpg'), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file])
  rmSync(dir, { recursive: true, force: true })
  report.mp4 = file
  report.seconds = +(i / FPS).toFixed(1)
}

async function board() {
  const [w, h] = sizeOf('1440x900')
  const { ctx, page, errors } = await open(w, h, 'board')
  const f = join(OUT, `board-${w}.png`)
  await page.screenshot({ path: f, fullPage: true })
  report.board = f
  report.errors = errors
  await ctx.close()
}

const RUN = { frames, handoff, perf, still, mp4, board }
if (!RUN[what]) {
  console.error(`capture: unknown "${what}" (frames, handoff, perf, still, mp4, board)`)
  process.exitCode = 2
} else {
  await RUN[what]()
  const rep = join(OUT, `capture-${what}.json`)
  writeFileSync(rep, JSON.stringify(report, null, 1))
  console.log(JSON.stringify({ ...report, perf: report.perf?.map((p) => p.line) }, null, 1))
}
await browser.close()
if (!existsSync(OUT)) process.exitCode = 1
