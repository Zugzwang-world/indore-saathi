// The loop's capture (B14 ENGINE): films the dev page (web/src/components/story/loop/dev/README.md). Start your dev page first
// (each lane on its own port, docs/loop2/LANES.md):
//   cd web && npx vite --config src/components/story/loop/dev/vite.config.ts --port 5401
// Then, from the repo (N a beat 1 to 6, K a step from 1):
//   node scripts/loop/capture.mjs frames --beat N --step K [--dense]       12 frames of the step (36 with --dense) on one sheet
//   node scripts/loop/capture.mjs frames --beat N                          every step of the beat, one sheet each
//   node scripts/loop/capture.mjs frames --arrival                         the arrival over 6 s of its life clock
//   node scripts/loop/capture.mjs frames --chapter                         every screen's end frame: arrival, 14 steps, closing
//   node scripts/loop/capture.mjs ghost --beat N --step K [--every 100] [--mode lighten|average]
//                                                                          one picture of the step: its frames every 100 ms laid
//                                                                          over each other, so arcs and spacing read from a still
//   node scripts/loop/capture.mjs sitting --steps 1.1,4.3,... [--out DIR]   for each step: the 12-frame sheet with words
//                                                                          (b{n}s{k}-W-sheet.png), without (-sheet-nowords.png)
//                                                                          and the ghost (-ghost.png), in one browser session
//   node scripts/loop/capture.mjs still --beat N [--step K] | --arrival | --closing | (nothing: every block and the closing page)   end frames
//   node scripts/loop/capture.mjs perf [--beat N] [--step K] [--handoffs]  each step's work per frame (median, p95, worst) and
//                                                                          the gaps between frames, at 1920x1080 (KIT's measure)
//   node scripts/loop/capture.mjs mp4 --beat N --step K | --beat N | --chapter [--hold 2000]   30 fps, silent; each screen
//                                                                          plays its build to its end (gate M8's measure:
//                                                                          the arrival's hook line whole on the life clock, a
//                                                                          step's CSS build), then holds --hold ms
//   node scripts/loop/capture.mjs flight [--move arrival,grow,shrink,closing]   the floating ring's moves: ghosts and paths
//   node scripts/loop/capture.mjs words [--sizes 1280x720,1440x900,1920x1080] [--steps all|1.1,...] [--arrival] [--closing]
//                                                                          gate M3: every visible word's drawn size on each
//                                                                          screen's end frame; words.json; exit 1 if any < 18 px
//   node scripts/loop/capture.mjs overlap [--steps 1.1,... | --arrival | --closing] [--sizes 1280x720,1920x1080] [--every 250] [--gap 4|auto] [--rail 148] [--handoffs [--hand-every 30]]
//                                                                          craft: every --every ms and the end frame, text
//                                                                          too close (<4 px), off the frame, over a band;
//                                                                          overlap.json; exit 1 if any at an end frame
//   node scripts/loop/capture.mjs board [--keys]                           the ?board page, whole; --keys the storyboard
//                                                                          (two key poses and the end frame a step), 1920 wide
//   node scripts/loop/capture.mjs strip [--tile 1280] [--out DIR]          every screen's end frame, eight to a row, under
//                                                                          ART's colour script: chapter-strip-TILE.png
//   node scripts/loop/capture.mjs pair --a A.png --b B.png [--seed 7]       two pictures side by side, sides shuffled by the
//                                                                          seed; the mapping is written to a JSON beside it
// Options: --url (default $LOOP_URL or http://localhost:5401/), --port P (http://localhost:P/), --out (default
//          $OUT2/<lane> or out/loop-2/<lane>; the lane from --lane, else .kit/lane.json, else "lead"), --size WxH,
//          --nowords (the band's words hidden), --noskin [grain|edge] (the stage's grain and edge off, or one), --gpu (composite on the GPU), --query K=V (more of the dev page's query), --bare (the drawing alone), --reduced (reduced motion), --name (file prefix).
// Deterministic: every frame comes from the capture clocks (?capture: window.__start, __tick, __seek), never real time. The
// stage's own CSS motion (the band's fade, the arrival's and the closing page's builds) is paused and set to each frame's ms.
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { REPO, launch } from '../reel/paths.mjs'

const argv = process.argv.slice(2)
const what = argv[0] ?? 'frames'
const opt = (k, d) => {
  const i = argv.indexOf(`--${k}`)
  if (i < 0) return d
  const v = argv[i + 1]
  return v === undefined || v.startsWith('--') ? true : v
}
const lane = String(opt('lane', (() => {
  try { return JSON.parse(readFileSync(join(REPO, '.kit', 'lane.json'), 'utf8')).lane ?? 'lead' } catch { return 'lead' }
})()))
const port = opt('port', undefined)
const BASE = String(opt('url', port ? `http://localhost:${port}/` : process.env.LOOP_URL ?? 'http://localhost:5401/'))
const OUT = resolve(String(opt('out', process.env.OUT2 ? join(process.env.OUT2, lane) : join(REPO, 'out', 'loop-2', lane))))
mkdirSync(OUT, { recursive: true })
const sizeOf = (d) => String(opt('size', d)).split('x').map(Number)
const beatArg = opt('beat', undefined)
const stepArg = opt('step', undefined)
const bare = Boolean(opt('bare', false))
const nowords = Boolean(opt('nowords', false))
const reduced = Boolean(opt('reduced', false))
const noskin = opt('noskin', false)
const extra = opt('query', '')
const prefix = opt('name', undefined)
const FPS = 30
const FRAME = 1000 / FPS

const report = { what, lane, url: BASE, out: OUT }
const pad = (n, k = 5) => String(Math.round(n)).padStart(k, '0')
const tag = (s) => (prefix ? `${prefix}-${s}` : s) + (nowords ? '-nowords' : '')
/** A step's sheet and ghost: b{n}s{k}-W-sheet[-dense][-nowords].png, b{n}s{k}-W-ghost[-avg].png (with --name, a prefix). */
const stepName = (n, k, w, what) => `${prefix ? `${prefix}-` : ''}b${n}s${k + 1}-${w}-${what}`

// `pair` needs no page.
if (what === 'pair') {
  const a = resolve(String(opt('a', ''))), b = resolve(String(opt('b', '')))
  if (!existsSync(a) || !existsSync(b)) { console.error('pair: --a and --b must be PNG files'); process.exit(2) }
  const seed = Number(opt('seed', 7))
  // A small seeded generator (mulberry32): the same seed, the same sides.
  let s = seed >>> 0
  const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let x = s; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296 }
  const swap = rnd() < 0.5
  const [L, R] = swap ? [b, a] : [a, b]
  const name = String(prefix ?? `pair-${seed}`)
  const png = join(OUT, `${name}.png`)
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', L, '-i', R, '-filter_complex', '[0:v]scale=-2:1080,pad=iw+24:ih:0:0:color=0x0D0919[l];[1:v]scale=-2:1080[r];[l][r]hstack=inputs=2', '-frames:v', '1', png])
  const map = { seed, left: basename(L), right: basename(R), a: basename(a), b: basename(b), a_is: swap ? 'right' : 'left' }
  writeFileSync(join(OUT, `${name}.json`), JSON.stringify(map, null, 1))
  console.log(JSON.stringify({ png, ...map }, null, 1))
  process.exit(0)
}

// Filming: --disable-partial-raster, so each frame is rastered whole and a picture depends only on the page as it is now
// (KIT's bridge proof: byte-equal frames in order and shuffled). perf measures the browser as a visitor has it, without.
// --gpu: composite on the machine's GPU (ANGLE on Metal; the same switches as SETS's sets/dev/perf.mjs). Without it
// headless Chromium composites in software (SwiftShader). Checked 10 Dec 2026 on this Mac: WebGL's renderer reads
// "ANGLE Metal Renderer: Apple M4" with these switches, "SwiftShader" without; report.renderer says which ran.
const GPU = opt('gpu', false) ? ['--use-angle=metal', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'] : []
const browser = await launch({ args: what === 'perf' ? GPU : ['--disable-partial-raster', ...GPU] })
{
  const p = await (await browser.newContext()).newPage()
  report.renderer = await p.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl')
    const d = gl?.getExtension('WEBGL_debug_renderer_info')
    return gl ? (d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)) : 'no webgl'
  })
  await p.context().close()
}

async function open(w, h, query, nw = nowords) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: reduced ? 'reduce' : 'no-preference' })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  const qs = `${query}${nw ? '&nowords' : ''}${noskin === true ? '&noskin' : noskin ? `&noskin=${noskin}` : ''}${extra ? `&${extra}` : ''}`
  await page.goto(`${BASE}?${qs}`, { waitUntil: 'networkidle' })
  await page.evaluate(() => Promise.all([window.__ready, document.fonts?.ready]))
  await page.waitForTimeout(200)
  return { ctx, page, errors }
}

/** Pause every CSS and Web animation on the page and put it at `ms` from its start. */
const setAnimations = (page, ms) => page.evaluate((t) => {
  for (const a of document.getAnimations()) { a.pause(); a.currentTime = t }
}, ms)

/** The beat's steps as the page reports them. */
const sceneInfo = (page) => page.evaluate(() => {
  const s = window.__scene ?? {}
  return { beat: s.beat, steps: s.steps ?? [], duration: s.duration ?? 0, rate: s.rate ?? 1 }
})
const spanOf = (steps, k) => [k > 0 ? steps[k - 1].end : 0, steps[k].end]

/** n moments of a step: its keys, then the evenly spaced moments farthest from those, in order; never the step's start
 *  (which is the last step's end frame). */
function moments(start, end, keys, n) {
  const pts = [...new Set(keys.filter((k) => k > start && k <= end))]
  const even = Array.from({ length: n * 2 }, (_, i) => Math.round(start + ((i + 1) / (n * 2)) * (end - start)))
  while (pts.length < n) {
    let best = even[0], far = -1
    for (const e of even) {
      const d = Math.min(...pts.map((p) => Math.abs(p - e)), Infinity)
      if (d > far) { far = d; best = e }
    }
    if (far <= 0) break
    pts.push(best)
  }
  return pts.sort((a, b) => a - b).slice(0, n)
}

async function sheet(shots, name, title, w, h, cols = 4) {
  const cw = cols > 4 ? 320 : 440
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
  await page.waitForTimeout(250)
  const png = join(OUT, `${name}.png`)
  await page.screenshot({ path: png, fullPage: true })
  await ctx.close()
  rmSync(file, { force: true })
  return png
}

/** Open beat n at step k (0-based) under the capture clocks, at the step's start, playing. */
async function openStep(w, h, n, k, nw = nowords) {
  const o = await open(w, h, `beat=${n}&step=${k + 1}&capture${bare ? '&bare' : ''}`, nw)
  await setAnimations(o.page, 5000)
  return o
}

async function frames() {
  const [w, h] = sizeOf('1280x720')
  if (opt('chapter', false)) {
    const shots = await screens(w, h, (s) => join(OUT, `${tag('chapter')}-${w}-${s}.png`))
    report.sheet = await sheet(shots, `${tag('chapter')}-${w}-sheet`, `Chapter 6, every screen's end frame, ${w}x${h}`, w, h)
    return
  }
  if (opt('arrival', false) || beatArg === '0') {
    const { ctx, page, errors } = await open(w, h, 'chapter&capture')
    const shots = []
    for (let i = 0; i < 12; i++) {
      const ms = i * 500
      await page.evaluate((t) => window.__seek(t), ms)
      await setAnimations(page, ms)
      const f = join(OUT, `${tag('arrival')}-${w}-${pad(ms)}.png`)
      await page.screenshot({ path: f })
      shots.push({ f, label: `arrival · life ${(ms / 1000).toFixed(1)} s` })
    }
    report.errors = errors
    await ctx.close()
    report.sheet = await sheet(shots, `${tag('arrival')}-${w}-sheet`, `The arrival, ${w}x${h}, its life clock`, w, h)
    return
  }
  const n = Number(beatArg ?? 1)
  const info = await stepsOf(w, h, n)
  const list = stepArg !== undefined ? [Number(stepArg) - 1] : info.steps.map((_, i) => i)
  const count = opt('dense', false) ? 36 : 12
  const at = opt('at', undefined)
  report.sheets = []
  for (const k of list) {
    if (!info.steps[k]) { console.error(`frames: beat ${n} has no step ${k + 1}`); continue }
    report.sheets.push({ step: k + 1, ...(await stepSheet(w, h, n, k, info, { nw: nowords, count, at })) })
  }
}

/** A beat's steps, as its page reports them (one probe per beat, kept). */
const infos = new Map()
async function stepsOf(w, h, n) {
  if (!infos.has(n)) {
    const probe = await open(w, h, `beat=${n}&capture`, false)
    infos.set(n, await sceneInfo(probe.page))
    await probe.ctx.close()
  }
  return infos.get(n)
}

/** One step's contact sheet: `count` moments (its keys first), words on or off (nw). The frames are scratch. */
async function stepSheet(w, h, n, k, info, { nw = false, count = 12, at } = {}) {
  const { ctx, page, errors } = await openStep(w, h, n, k, nw)
  const [start, end] = spanOf(info.steps, k)
  const times = at ? String(at).split(',').map(Number) : moments(start, end, info.steps[k].keys, count)
  const shots = []
  for (const ms of times) {
    await page.evaluate(([t, st]) => window.__seek(t, t, st), [ms, k])
    const f = join(OUT, `${stepName(n, k, w, pad(ms))}${nw ? '-nowords' : ''}.png`)
    await page.screenshot({ path: f })
    const isKey = info.steps[k].keys.includes(ms)
    shots.push({ f, label: `${n}.${k + 1} · ${((ms - start) / 1000).toFixed(2)} s${isKey ? ' · key' : ''}${ms === end ? ' · end' : ''}` })
  }
  await ctx.close()
  const png = await sheet(shots, stepName(n, k, w, `sheet${count > 12 ? '-dense' : ''}${nw ? '-nowords' : ''}`),
    `Beat ${n}, step ${k + 1} (${info.steps[k].id}), ${w}x${h}, ${((end - start) / 1000).toFixed(1)} s at rate 1${nw ? ', no words' : ''}`, w, h, count > 12 ? 6 : 4)
  for (const x of shots) rmSync(x.f, { force: true })
  return { sheet: png, times, errors }
}

/** Every screen's end frame in the presenter's order (the arrival, the 14 steps, the closing page), via the keys. */
async function screens(w, h, fileOf) {
  const { ctx, page, errors } = await open(w, h, 'chapter&capture')
  const shots = []
  await page.evaluate(() => window.__seek(0, 4000))
  await setAnimations(page, 60000)
  let f = fileOf('00-arrival')
  await page.screenshot({ path: f })
  shots.push({ f, label: 'the arrival' })
  // B18: every block (43) then the closing page; was 15 steps.
  for (let i = 1; i <= 60; i++) {
    await page.evaluate(() => window.__loop.next())
    const s = await page.evaluate(() => window.__loop.snap())
    if (s.at >= 1 && s.at <= 6) {
      // Land on the step's end, with life a little on.
      await page.evaluate(() => window.__loop.next())
      await page.evaluate(() => { const t = window.__loop.snap().t; window.__seek(t, t + 1200, window.__loop.snap().step) })
    } else {
      // B15 (EDGE, the lead's 17:55): the closing page filmed built, its drawings (life-driven, in code) and its CSS build
      // both at their end: life on 9 s in 100 ms ticks (the build is at most 8 s), as the mp4 holds it. Was 1.5 s, half drawn.
      await page.evaluate(() => { for (let k = 0; k < 9000; k += 100) window.__tick(100) })
    }
    await setAnimations(page, 60000)
    await page.waitForTimeout(40)
    const at = await page.evaluate(() => window.__loop.snap())
    const name = at.at >= 7 ? '99-closing' : `${pad(i, 2)}-b${at.at}s${at.step + 1}`
    f = fileOf(name)
    await page.screenshot({ path: f })
    shots.push({ f, label: at.at >= 7 ? 'the closing page' : `${at.at}.${at.step + 1}` })
    if (at.at >= 7) break
  }
  report.errors = errors
  await ctx.close()
  return shots
}

async function ghost() {
  const [w, h] = sizeOf('1280x720')
  const n = Number(beatArg ?? 1)
  const k = Number(stepArg ?? 1) - 1
  const r = await stepGhost(w, h, n, k, { nw: nowords, every: Number(opt('every', 100)), mode: String(opt('mode', 'lighten')) })
  report.ghost = r.ghost
  report.frames = r.frames
  report.errors = r.errors
}

/** One picture of a step: its frames every `every` ms laid over each other (life held still, so only the story's motion
 *  leaves a trail). lighten keeps every bright thing where it passed; average shows the spacing. */
async function stepGhost(w, h, n, k, { nw = false, every = 100, mode = 'lighten' } = {}) {
  const { ctx, page, errors } = await openStep(w, h, n, k, nw)
  const info = await sceneInfo(page)
  if (!info.steps[k]) throw new Error(`ghost: beat ${n} has no step ${k + 1}`)
  const [start, end] = spanOf(info.steps, k)
  const dir = join(OUT, `ghost-b${n}s${k + 1}-frames`)
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })
  const files = []
  for (let ms = start; ms <= end; ms += every) {
    await page.evaluate(([t, st]) => window.__seek(t, 0, st), [ms, k])
    const f = join(dir, `g${pad(files.length, 4)}.png`)
    await page.screenshot({ path: f })
    files.push(f)
  }
  await ctx.close()
  const imgs = files.map((f) => `<img src="file://${f}">`).join('')
  const html = `<!doctype html><meta charset=utf-8><style>body{margin:0;background:#000}img{display:none}canvas{display:block}</style>${imgs}
  <canvas id=c width=${w} height=${h}></canvas><script>
  window.done = new Promise((ok) => { window.onload = () => {
    const c = document.getElementById('c').getContext('2d'); const im = [...document.images]
    if (${JSON.stringify(mode)} === 'average') { im.forEach((m, i) => { c.globalAlpha = 1 / (i + 1); c.drawImage(m, 0, 0) }) }
    else { c.drawImage(im[0], 0, 0); c.globalCompositeOperation = 'lighten'; im.forEach((m) => c.drawImage(m, 0, 0));
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 0.35; c.drawImage(im[im.length - 1], 0, 0) }
    ok() } })</script>`
  const file = join(dir, 'ghost.html')
  writeFileSync(file, html)
  const gctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })
  const gp = await gctx.newPage()
  await gp.goto('file://' + file)
  await gp.evaluate(() => window.done)
  const png = join(OUT, `${stepName(n, k, w, `ghost${mode === 'average' ? '-avg' : ''}`)}${nw ? '-nowords' : ''}.png`)
  await gp.screenshot({ path: png })
  await gctx.close()
  rmSync(dir, { recursive: true, force: true })
  return { ghost: png, frames: files.length, errors }
}

/** A critics' sitting: for each step named in --steps (1.1,4.3,...), the 12-frame sheet with words, the same without, and
 *  the ghost, all in one browser. */
async function sitting() {
  const [w, h] = sizeOf('1280x720')
  const list = String(opt('steps', '')).split(',').map((x) => x.trim()).filter(Boolean).map((x) => x.split('.').map(Number))
  if (!list.length || list.some(([n, k]) => !(n >= 1 && n <= 6) || !(k >= 1))) throw new Error('sitting: --steps 1.1,4.3,... (beat.step, from 1)')
  report.sitting = []
  for (const [n, k1] of list) {
    const k = k1 - 1
    const info = await stepsOf(w, h, n)
    if (!info.steps[k]) { console.error(`sitting: beat ${n} has no step ${k1}`); continue }
    const words = await stepSheet(w, h, n, k, info, { nw: false })
    const plain = await stepSheet(w, h, n, k, info, { nw: true })
    const g = await stepGhost(w, h, n, k, { nw: false, every: Number(opt('every', 100)), mode: String(opt('mode', 'lighten')) })
    const errors = [...words.errors, ...plain.errors, ...g.errors]
    console.log(`${n}.${k1}: ${basename(words.sheet)}, ${basename(plain.sheet)}, ${basename(g.ghost)}${errors.length ? `; ${errors.length} page errors` : ''}`)
    report.sitting.push({ step: `${n}.${k1}`, sheet: words.sheet, nowords: plain.sheet, ghost: g.ghost, errors })
  }
}

async function still() {
  const [w, h] = sizeOf('1920x1080')
  report.stills = []
  if (beatArg !== undefined && !opt('arrival', false) && !opt('closing', false)) {
    const n = Number(beatArg)
    const probe = await open(w, h, `beat=${n}&capture`)
    const info = await sceneInfo(probe.page)
    await probe.ctx.close()
    const list = stepArg !== undefined ? [Number(stepArg) - 1] : info.steps.map((_, i) => i)
    for (const k of list) {
      const { ctx, page, errors } = await openStep(w, h, n, k)
      const end = info.steps[k].end
      await page.evaluate(([t, s]) => window.__seek(t, t, s), [end, k])
      await page.waitForTimeout(30)
      const f = join(OUT, `${tag(`b${n}s${k + 1}`)}-${w}-end.png`)
      await page.screenshot({ path: f })
      report.stills.push({ f, errors })
      await ctx.close()
    }
    return
  }
  const all = await screens(w, h, (s) => join(OUT, `${tag('screen')}-${w}-${s}.png`))
  const want = opt('arrival', false) ? ['the arrival'] : opt('closing', false) ? ['the closing page'] : null
  for (const s of all) {
    if (want && !want.includes(s.label)) { rmSync(s.f, { force: true }); continue }
    report.stills.push({ f: s.f, label: s.label })
  }
}

async function perf() {
  const [w, h] = sizeOf('1920x1080')
  const beats = beatArg !== undefined ? [Number(beatArg)] : [1, 2, 3, 4, 5, 6]
  report.perf = []
  if (opt('handoffs', false)) return perfHandoffs(w, h, beatArg !== undefined ? beats : [1, 2, 3, 4, 5, 6, 7])
  for (const n of beats) {
    const probe = await open(w, h, `beat=${n}&capture`)
    const info = await sceneInfo(probe.page)
    await probe.ctx.close()
    const list = stepArg !== undefined ? [Number(stepArg) - 1] : info.steps.map((_, i) => i)
    for (const k of list) {
      const { ctx, page, errors } = await openStep(w, h, n, k)
      // KIT's measure (loop/kit/dev/perf.mjs): in each animation frame, the capture clock's tick renders the step
      // (flushSync); `work` runs from the frame's start to the task after its paint (React, style, layout, paint);
      // `gaps` are between frames (16.7 ms at 60 fps; over 33 ms is a dropped frame, raster included).
      const res = await page.evaluate(async ([kk, fr]) => {
        const s = window.__scene
        const start = kk > 0 ? s.steps[kk - 1].end : 0
        const end = s.steps[kk].end
        window.__seek(start, 20000, kk)
        const work = []
        const gaps = []
        let last = 0
        for (let i = 0; i < 3000 && window.__loop.snap().t < end && window.__loop.snap().state === 'playing'; i++) {
          await new Promise((done) => {
            requestAnimationFrame((ts) => {
              if (last) gaps.push(ts - last)
              last = ts
              const t0 = performance.now()
              window.__tick(fr)
              const ch = new MessageChannel()
              ch.port1.onmessage = () => { work.push(performance.now() - t0); done() }
              ch.port2.postMessage(0)
            })
          })
        }
        const stat = (a) => {
          const b = a.slice(5).sort((x, y) => x - y)
          if (!b.length) return { median: 0, p95: 0, worst: 0 }
          return { median: +b[Math.floor(b.length / 2)].toFixed(1), p95: +b[Math.floor(b.length * 0.95)].toFixed(1), worst: +b[b.length - 1].toFixed(1) }
        }
        return {
          frames: work.length, work: stat(work), gaps: stat(gaps), over33: gaps.slice(5).filter((g) => g > 33.4).length,
          nodes: document.querySelector('.lp-scenebox svg, .dv-svg')?.querySelectorAll('*').length ?? 0,
        }
      }, [k, 1000 / 60])
      const ok = res.work.median <= 12 && res.work.worst <= 33
      const line = `${n}.${k + 1}${GPU.length ? ' (gpu)' : ''} at ${w}x${h}, ${res.nodes} SVG nodes: work median ${res.work.median} ms, p95 ${res.work.p95}, worst ${res.work.worst}; gaps median ${res.gaps.median}, worst ${res.gaps.worst}, ${res.over33} over 33 ms of ${res.frames}: ${ok ? 'inside' : 'OVER'} the budget`
      console.log(line)
      report.perf.push({ beat: n, step: k + 1, line, ok, ...res, errors })
      await ctx.close()
    }
  }
}

/** perf --handoffs: each hand-off into a beat's first step on the chapter page (from the arrival or beat n-1's held end
 *  frame, then next), its first 24 frames measured the way perf measures a step, the first frame (the mount of the new
 *  beat, the outgoing frame and its words) counted too; and the hold's first second before it (life 5000 to 6000 ms),
 *  where the next beat is mounted ahead, its worst frame. */
async function perfHandoffs(w, h, beats) {
  const { ctx, page, errors } = await open(w, h, 'chapter&capture', false)
  for (const at of beats) {
    const res = await page.evaluate(async ([a, fr]) => {
      // The hold before the press, its life ticked from 5000 to 6000 ms: the frame that mounts the next beat is in it.
      let hold = () => window.__seek(0, 5000)
      if (a === 1) window.__loop.go(0, 0, false); else {
        window.__loop.go(a - 1, 0, false)
        const ends = (window.__scene?.steps ?? []).map((s) => s.end)
        window.__loop.go(a - 1, ends.length - 1, false)
        hold = (l) => window.__seek(ends[ends.length - 1], l ?? 5000, ends.length - 1)
      }
      hold(5000)
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      const held = []
      for (let l = 5000 + fr; l <= 6000; l += fr) {
        await new Promise((done) => requestAnimationFrame(() => {
          const t0 = performance.now()
          if (a === 1) window.__seek(0, l); else hold(l)
          const ch = new MessageChannel()
          ch.port1.onmessage = () => { held.push(performance.now() - t0); done() }
          ch.port2.postMessage(0)
        }))
      }
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      const work = []
      for (let i = 0; i < 24; i++) {
        await new Promise((done) => requestAnimationFrame(() => {
          const t0 = performance.now()
          if (i === 0) window.__loop.next(); else window.__tick(fr)
          const ch = new MessageChannel()
          ch.port1.onmessage = () => { work.push(performance.now() - t0); done() }
          ch.port2.postMessage(0)
        }))
      }
      const b = [...work].sort((x, y) => x - y)
      const hb = [...held].sort((x, y) => x - y)
      return { hold: +hb[hb.length - 1].toFixed(1), holdAt: Math.round(held.indexOf(hb[hb.length - 1]) * fr), first: +work[0].toFixed(1), median: +b[Math.floor(b.length / 2)].toFixed(1), worst: +b[b.length - 1].toFixed(1), over: work.filter((x) => x > 33).length, worstAt: work.indexOf(b[b.length - 1]), frames: work.map((x) => +x.toFixed(1)) }
    }, [at, 1000 / 60])
    const line = `hand-off into ${at === 7 ? 'the closing page' : `${at}.1`} at ${w}x${h}: the hold's worst frame ${res.hold} ms (${res.holdAt} ms in); first frame ${res.first} ms, median ${res.median}, worst ${res.worst} (frame ${res.worstAt + 1}), ${res.over} of 24 over 33 ms`
    console.log(line)
    report.perf.push({ into: at, line, ...res })
  }
  if (errors.length) console.error(`${errors.length} page errors: ${errors[0]}`)
  await ctx.close()
}

/** Frames at 30 fps from the capture clocks into dir from index i; returns the next index. */
/** The films' own clock (ms of film), for CSS animations: each runs from the frame the film first saw it, as it does on
 *  the page, so an animation started at a beat's start (the band's title coming in) is not started again at every step. */
let filmT = 0, filmSince = null
const filmAnimations = (page, t) => page.evaluate((now) => {
  for (const a of document.getAnimations()) { a.pause(); if (a.__born === undefined) a.__born = now; a.currentTime = now - a.__born }
}, t)

async function shoot(page, dir, i, sinceChange) {
  // sinceChange counts from the step's start; going back (a new step) is one frame of film
  filmT += filmSince === null ? 0 : sinceChange > filmSince ? sinceChange - filmSince : FRAME
  filmSince = sinceChange
  await filmAnimations(page, filmT)
  await page.screenshot({ path: join(dir, `f${pad(i, 6)}.jpg`), type: 'jpeg', quality: 90 })
  return i + 1
}

/** The end (ms since the screen changed) of the last finite CSS animation on screen, outside the dev page's controls:
 *  gate M8's measure of a build in CSS (check.mjs --timing reads the closing page's the same way). */
const cssBuild = (page) => page.evaluate(() => document.getAnimations().reduce((m, a) => {
  const el = a.effect?.target
  if (el && el.closest && el.closest('.dv-bar, .dv-note, .dv-steps, .dv-links, [data-dev], .lp-slot-pre')) return m
  const end = Number(a.effect?.getComputedTiming().endTime)
  return Number.isFinite(end) ? Math.max(m, end) : m
}, 0))

/**
 * The arrival's build, gate M8's way (check.mjs --timing): on the capture clock, step its life from 0 by 50 ms to 6 s and
 * take the first time from which the hook line (.lp-a-hook) stays whole (opacity 0.999 or more); the later of that and
 * its CSS build. Its own page, so the film's clocks are not touched. null when there is no hook line.
 */
async function arrivalBuild(w, h) {
  const { ctx, page } = await open(w, h, 'chapter&capture')
  const life = await page.evaluate(async () => {
    const op = () => { const e = document.querySelector('.lp-a-hook'); return e ? Number(getComputedStyle(e).opacity) : null }
    let whole = null
    for (let t = 0; t <= 6000; t += 50) {
      window.__seek(0, t)
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      const o = op()
      if (o === null) return null
      if (o >= 0.999) { if (whole === null) whole = t } else whole = null
    }
    return whole
  })
  const css = await cssBuild(page)
  await ctx.close()
  return life === null ? null : Math.max(life, css)
}

/** Play the step on screen from its start to its end at 30 fps; if its build outlasts that (a CSS build still running,
 *  gate M8's measure), play on, life going, until it is whole; then hold for holdMs. */
async function filmStep(page, dir, i, holdMs) {
  await page.evaluate(() => window.__start())
  let since = 0
  i = await shoot(page, dir, i, since)
  for (let guard = 0; guard < 30 * 60; guard++) {
    const s = await page.evaluate(() => window.__loop.snap())
    if (s.state !== 'playing') break
    await page.evaluate((d) => window.__tick(d), FRAME)
    since += FRAME
    i = await shoot(page, dir, i, since)
  }
  const built = await cssBuild(page)
  const snap = await page.evaluate(() => window.__loop.snap())
  ;(report.builds ??= []).push({ screen: `${snap.at}.${snap.step + 1}`, played: Math.round(since), built: Math.round(Math.max(since, built)) })
  if (built > since) {
    i = await holdFor(page, dir, i, built - since, since)
    since = built
  }
  return holdFor(page, dir, i, holdMs, since)
}

async function holdFor(page, dir, i, holdMs, since) {
  if (opt('copyhold', false)) {
    if (i === 0) i = await shoot(page, dir, i, since)
    const last = join(dir, `f${pad(i - 1, 6)}.jpg`)
    for (let k = 0; k < Math.round(holdMs / FRAME); k++) copyFileSync(last, join(dir, `f${pad(i++, 6)}.jpg`))
    return i
  }
  for (let k = 0; k < Math.round(holdMs / FRAME); k++) {
    await page.evaluate((d) => window.__tick(d), FRAME)
    since += FRAME
    i = await shoot(page, dir, i, since)
  }
  return i
}

async function mp4() {
  const [w, h] = sizeOf('1920x1080')
  const holdMs = Number(opt('hold', 2000))
  const chapter = Boolean(opt('chapter', false))
  const n = Number(beatArg ?? 1)
  const one = stepArg !== undefined ? Number(stepArg) - 1 : null
  const name = tag(chapter ? `loop-${w}` : one !== null ? `b${n}s${one + 1}-${w}` : `b${n}-${w}`)
  const dir = join(OUT, `${name}-frames`)
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })
  let i = 0
  let errs = []
  if (!chapter) {
    const { ctx, page, errors } = await openStep(w, h, n, one ?? 0)
    errs = errors
    const info = await sceneInfo(page)
    const steps = one !== null ? [one] : info.steps.map((_, k) => k)
    for (const k of steps) {
      if (k !== (one ?? 0)) await page.evaluate(() => window.__loop.next())
      i = await filmStep(page, dir, i, holdMs)
    }
    await ctx.close()
  } else {
    // The arrival plays its build to its end (gate M8's measure: the hook line whole on the life clock), then holds.
    const built = await arrivalBuild(w, h)
    if (built === null) console.error('mp4: the arrival has no hook line (.lp-a-hook); it holds holdMs from its start')
    ;(report.builds ??= []).push({ screen: 'arrival', played: 0, built: built ?? 0 })
    const { ctx, page, errors } = await open(w, h, 'chapter&capture')
    errs = errors
    i = await holdFor(page, dir, i, (built ?? 0) + holdMs, 0)
    for (let guard = 0; guard < 16; guard++) {
      await page.evaluate(() => window.__loop.next())
      const s = await page.evaluate(() => window.__loop.snap())
      if (s.at >= 7) {
        // The closing page builds by itself (CSS) in at most 8 s; then the hold.
        i = await holdFor(page, dir, i, 8000 + holdMs, 0)
        break
      }
      i = await filmStep(page, dir, i, holdMs)
    }
    await ctx.close()
  }
  const file = join(OUT, `${name}.mp4`)
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(dir, 'f%06d.jpg'), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file])
  rmSync(dir, { recursive: true, force: true })
  report.mp4 = file
  report.seconds = +(i / FPS).toFixed(1)
  report.errors = errs
}

/** The chapter strip for the sittings: every screen's end frame in the presenter's order (the arrival, the 14 steps, the
 *  closing page) shot at --size (1280x720), laid eight to a row at --tile px wide (default 1280, full size), with ART's
 *  colour script (the dev page's ?script) above it at the same width, for comparison. One PNG: chapter-strip-W.png. */
async function strip() {
  const [w, h] = sizeOf('1280x720')
  const tileW = Number(opt('tile', w))
  const cols = 8, gap = Math.round(tileW / 64), pad = gap * 2
  const tileH = Math.round((tileW * h) / w)
  const total = cols * tileW + (cols - 1) * gap
  const fs = Math.max(14, Math.round(tileW / 40))
  const shots = await screens(w, h, (n) => join(OUT, `strip-${n}.png`))
  // The colour script, drawn crisp at the strip's width.
  let script = null
  const sw = 1440
  const sctx = await browser.newContext({ viewport: { width: sw, height: 900 }, deviceScaleFactor: Math.min(4, Math.max(1, total / sw)) })
  const sp = await sctx.newPage()
  await sp.goto(`${BASE}?script`, { waitUntil: 'networkidle' })
  await sp.evaluate(() => Promise.all([window.__ready, document.fonts?.ready]))
  await sp.waitForTimeout(300)
  const el = await sp.$('.dv-board')
  if (el) { script = join(OUT, 'strip-script.png'); await el.screenshot({ path: script }) }
  else console.error('strip: no colour script on the dev page (?script); the strip has none above it')
  await sctx.close()
  const cell = (x) => `<figure><img src="file://${x.f}"><figcaption>${x.label}</figcaption></figure>`
  const html = `<!doctype html><meta charset=utf-8><style>body{margin:0;padding:${pad}px;background:#0D0919;color:#CDBFD3;font:${fs}px ui-monospace,Menlo,monospace;width:${total}px}
  h1{font:700 ${Math.round(fs * 1.2)}px ui-monospace,Menlo,monospace;margin:0 0 ${gap}px;color:#FFF3E6}.s{display:block;width:${total}px;margin:0 0 ${pad}px}
  .g{display:grid;grid-template-columns:repeat(${cols},${tileW}px);gap:${gap}px}figure{margin:0;background:#17112A;outline:1px solid #3B3054}
  img.t,figure img{display:block;width:${tileW}px;height:${tileH}px}figcaption{padding:${Math.round(fs / 4)}px ${Math.round(fs / 2)}px}</style>
  <h1>Chapter 6: ART's colour script, then every screen's end frame (${w}x${h}), in the presenter's order</h1>
  ${script ? `<img class="s" src="file://${script}">` : ''}<div class="g">${shots.map(cell).join('')}</div>`
  const file = join(OUT, 'strip.html')
  writeFileSync(file, html)
  const ctx = await browser.newContext({ viewport: { width: total + 2 * pad, height: 800 }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  await page.goto('file://' + file)
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))))
  const png = join(OUT, `${prefix ? `${prefix}-` : ''}chapter-strip-${tileW}.png`)
  await page.screenshot({ path: png, fullPage: true })
  await ctx.close()
  rmSync(file, { force: true })
  for (const x of shots) rmSync(x.f, { force: true })
  if (script) rmSync(script, { force: true })
  report.strip = png
  report.screens = shots.length
}

/** Every visible word on a screen, measured in CSS px as it is drawn: SVG text by its font-size times the screen CTM's
 *  vertical scale, HTML text by its computed font-size times any transform's scale. Skips what is not drawn (display
 *  none, visibility hidden, opacity 0 through its ancestors, an SVG halo copy with no fill, defs and the like), what lies
 *  off the stage, and the dev page's own chrome. Runs in the page. */
const MEASURE = () => {
  const vw = innerWidth, vh = innerHeight
  const stage = document.querySelector('.lp-root')
  const SKIP = 'defs, clipPath, mask, symbol, marker, pattern, title, desc, style, script, noscript, .dv-bar, .dv-note, figcaption, .sr-only'
  const out = []
  const seen = new Map()
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = (n.textContent ?? '').replace(/\s+/g, ' ').trim()
    if (!text) continue
    const el = n.parentElement
    if (!el || el.closest(SKIP)) continue
    if (stage && !stage.contains(el)) continue
    if (el.checkVisibility && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true, opacityProperty: true, visibilityProperty: true })) continue
    // Opacity through the ancestors (SVG opacity attributes included), and the fill for SVG text.
    let op = 1
    for (let e = el; e && e !== document.body; e = e.parentElement) op *= Number(getComputedStyle(e).opacity)
    if (op < 0.02) continue
    const cs = getComputedStyle(el)
    const svg = el instanceof SVGElement
    if (svg && (cs.fill === 'none' || Number(cs.fillOpacity) === 0)) continue
    const range = document.createRange()
    range.selectNodeContents(n)
    const r = svg ? el.getBoundingClientRect() : range.getBoundingClientRect()
    if (r.width < 2 || r.height < 2) continue
    if (r.right <= 0 || r.bottom <= 0 || r.left >= vw || r.top >= vh) continue
    const fs = parseFloat(cs.fontSize)
    let px
    if (svg) {
      const m = el.getScreenCTM?.()
      px = m ? fs * Math.hypot(m.c, m.d) : fs
    } else {
      const k = el.offsetHeight > 0 ? el.getBoundingClientRect().height / el.offsetHeight : 1
      px = fs * (Number.isFinite(k) && k > 0 ? k : 1)
    }
    // One entry per piece of text: an SVG <text> with its tspans, and sibling <text>s at the same size under one parent
    // (a card set a word to a <text>) together, at the smallest size; an HTML element's own text.
    const host = svg ? el.closest('text') ?? el : el
    const v = Math.round(px * 10) / 10
    const key = svg ? host.parentElement : host
    const bySize = seen.get(key) ?? new Map()
    seen.set(key, bySize)
    const had = bySize.get(Math.round(v))
    if (had) {
      if (!had.hosts.has(host)) { had.hosts.add(host); if (had.text.length < 30) had.text = `${had.text} ${text}`.slice(0, 30) }
      had.px = Math.min(had.px, v)
      continue
    }
    const item = { text: text.slice(0, 30), px: v, svg, op: Math.round(op * 100) / 100, x: Math.round(r.left), y: Math.round(r.top), hosts: new Set([host]) }
    bySize.set(Math.round(v), item)
    out.push(item)
  }
  return out.map(({ hosts, ...x }) => ({ ...x, pieces: hosts.size }))
}

/** Gate M's M3: no word under 18 px. Each screen's end frame (and the arrival and the closing page once built) at each
 *  size; words.json and one line per screen; exits non-zero when any word is under 18 px. */
async function words() {
  const sizes = String(opt('sizes', '1280x720,1440x900,1920x1080')).split(',').map((x) => x.split('x').map(Number))
  const stepsOpt = opt('steps', undefined)
  const wantArr = Boolean(opt('arrival', false)), wantClo = Boolean(opt('closing', false))
  const everything = stepsOpt === undefined && !wantArr && !wantClo
  const pick = stepsOpt === undefined || stepsOpt === true || stepsOpt === 'all' ? null : new Set(String(stepsOpt).split(',').map((x) => x.trim()))
  const want = (name) => name === 'arrival' ? everything || wantArr : name === 'closing' ? everything || wantClo
    : (everything || stepsOpt !== undefined) && (!pick || pick.has(name))
  const MIN = 18
  const all = []
  let under = 0
  for (const [w, h] of sizes) {
    const { ctx, page, errors } = await open(w, h, 'chapter&capture', false)
    const measure = async (name) => {
      await setAnimations(page, 60000)
      await page.waitForTimeout(60)
      const items = await page.evaluate(MEASURE)
      items.sort((a, b) => a.px - b.px)
      const small = items.filter((x) => x.px < MIN)
      under += small.length
      all.push({ screen: name, size: `${w}x${h}`, words: items.length, under: small.length, smallest: items.slice(0, 5), small })
      const five = items.slice(0, 5).map((x) => `"${x.text}" ${x.px}`).join(', ')
      console.log(`${name.padEnd(8)} ${`${w}x${h}`.padEnd(10)} ${String(small.length).padStart(3)} under ${MIN} px of ${String(items.length).padStart(3)}; smallest: ${five}`)
    }
    // The arrival, built (life well on).
    await page.evaluate(() => window.__seek(0, 8000))
    if (want('arrival')) await measure('arrival')
    for (let i = 1; i <= 15; i++) {
      await page.evaluate(() => window.__loop.next())
      const s0 = await page.evaluate(() => window.__loop.snap())
      if (s0.at >= 1 && s0.at <= 6) {
        await page.evaluate(() => window.__loop.next())
        await page.evaluate(() => { const t = window.__loop.snap().t; window.__seek(t, t + 1200, window.__loop.snap().step) })
      } else {
        await page.evaluate(() => window.__tick(9000))
      }
      const s = await page.evaluate(() => window.__loop.snap())
      const name = s.at >= 7 ? 'closing' : `${s.at}.${s.step + 1}`
      if (want(name)) await measure(name)
      if (s.at >= 7) break
    }
    if (errors.length) console.error(`${w}x${h}: ${errors.length} page errors: ${errors[0]}`)
    await ctx.close()
  }
  const file = join(OUT, 'words.json')
  writeFileSync(file, JSON.stringify({ when: new Date().toISOString(), url: BASE, min: MIN, under, screens: all }, null, 1))
  report.words = file
  report.under = under
  report.screens = all.length
  console.log(`${under} words under ${MIN} px on ${all.filter((x) => x.under).length} of ${all.length} screens; ${file}`)
  if (under > 0) process.exitCode = 1
}

async function board() {
  // --keys: the storyboard (?board&keys), each step's two key poses and its end frame in a row, 1920 wide.
  const keys = Boolean(opt('keys', false))
  const [w, h] = sizeOf(keys ? '1920x1080' : '1440x900')
  const tw = Math.floor((w - 48 - 24) / 3)
  const { ctx, page, errors } = await open(w, h, keys ? `board&keys&w=${tw}&capture` : 'board&capture')
  await page.waitForTimeout(400)
  const f = join(OUT, `${tag(keys ? 'board-keys' : 'board')}-${w}.png`)
  await page.screenshot({ path: f, fullPage: true })
  report.board = f
  report.errors = errors
  await ctx.close()
}

/**
 * The floating ring's moves (the lead's task at 01:33): `flight [--move arrival,grow,shrink,closing] [--every 40]`.
 * arrival: the arrival into beat 1 (the loop shrinks to its thumbnail); grow: 6.1, the thumbnail to the large loop (in
 * place); shrink: 6.2's start, back to the thumbnail; closing: beat 6's end to the closing page (the life clock). For each,
 * the screen every --every ms through the move as two ghosts (flight-<move>-W.png, the whole screen lightened;
 * flight-<move>-W-ring.png, the ring alone), a sheet of twelve frames (flight-<move>-W-sheet.png) and its path in
 * flight-<move>-W.json: the ring's centre, side and opacity per
 * frame, with the bow off the straight way (px), the overshoot past the end (px, and the side's, %) and the year row seen.
 */
async function flight() {
  const [w, h] = sizeOf('1280x720')
  const every = Number(opt('every', 40))
  const want = String(opt('move', 'arrival,grow,shrink,closing')).split(',')
  report.flight = []
  const ONLY = 'body * { visibility: hidden !important } .lp-ring, .lp-ring * { visibility: visible !important }'
  for (const mv of want) {
    let o, step, count
    if (mv === 'closing') {
      const info = await stepsOf(w, h, 6)
      const k = info.steps.length - 1
      o = await openStep(w, h, 6, k)
      await o.page.evaluate(([t, st]) => window.__seek(t, 0, st), [info.steps[k].end, k])
      await o.page.evaluate(() => window.__loop.next())
      count = Math.ceil(1100 / every) + 1
      step = (i) => (i > 0 ? o.page.evaluate((ms) => window.__tick(ms), every) : null)
    } else if (mv === 'arrival') {
      o = await open(w, h, 'chapter&capture')
      await o.page.evaluate(() => window.__seek(6000))
      await o.page.evaluate(() => window.__loop.next())
      await setAnimations(o.page, 5000)
      count = Math.ceil(1100 / every) + 1
      step = (i) => o.page.evaluate((t) => window.__seek(t, 6000 + t, 0), i * every)
    } else {
      const [n, k] = mv === 'grow' ? [6, 0] : [6, 1]
      const info = await stepsOf(w, h, n)
      const r = info.steps[k].ring ?? {}
      const [start] = spanOf(info.steps, k)
      const t0 = start + (r.at ?? 0) - every, dur = (r.dur ?? 900) + 2 * every
      o = await openStep(w, h, n, k)
      count = Math.ceil(dur / every) + 1
      step = (i) => o.page.evaluate(([t, st]) => window.__seek(t, t, st), [t0 + i * every, k])
    }
    const dir = join(OUT, `flight-${mv}-frames`)
    rmSync(dir, { recursive: true, force: true })
    mkdirSync(dir, { recursive: true })
    const full = [], ring = [], path = []
    for (let i = 0; i < count; i++) {
      await step(i)
      const at = await o.page.evaluate(() => {
        const e = document.querySelector('.lp-ring')
        if (!e) return null
        const r = e.getBoundingClientRect()
        const yr = [...e.querySelectorAll('text')].filter((t) => /^20\d\d$/.test(t.textContent.trim()) && getComputedStyle(t).opacity !== '0')
        return { x: r.x + r.width / 2, y: r.y + r.height / 2, d: r.width, o: Number(getComputedStyle(e).opacity), years: yr.length }
      })
      path.push({ i, ms: i * every, ...(at ?? { gone: true }) })
      const f = join(dir, `f${pad(i, 3)}.png`)
      await o.page.screenshot({ path: f })
      full.push(f)
      const g = join(dir, `r${pad(i, 3)}.png`)
      const tagEl = await o.page.addStyleTag({ content: ONLY })
      await o.page.screenshot({ path: g })
      await tagEl.evaluate((n) => n.remove())
      ring.push(g)
    }
    await o.ctx.close()
    const pics = {}
    for (const [key, files] of [['full', full], ['ring', ring]]) {
      const imgs = files.map((f) => `<img src="file://${f}">`).join('')
      const html = `<!doctype html><meta charset=utf-8><style>body{margin:0;background:#000}img{display:none}canvas{display:block}</style>${imgs}
      <canvas id=c width=${w} height=${h}></canvas><script>
      window.done = new Promise((ok) => { window.onload = () => {
        const c = document.getElementById('c').getContext('2d'); const im = [...document.images]
        c.drawImage(im[0], 0, 0); c.globalCompositeOperation = 'lighten'; im.forEach((m) => c.drawImage(m, 0, 0)); ok() } })</script>`
      const file = join(dir, `${key}.html`)
      writeFileSync(file, html)
      const gctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })
      const gp = await gctx.newPage()
      await gp.goto('file://' + file)
      await gp.evaluate(() => window.done)
      pics[key] = join(OUT, `flight-${mv}-${w}${key === 'ring' ? '-ring' : ''}.png`)
      await gp.screenshot({ path: pics[key] })
      await gctx.close()
    }
    // The sheet: twelve frames through the move, the first two first (what a cut shows), then evenly to the end.
    const pick = [...new Set([0, 1, ...Array.from({ length: 10 }, (_, j) => Math.round(2 + (j * (full.length - 3)) / 9))])].filter((j) => j < full.length)
    pics.sheet = await sheet(pick.map((j) => ({ f: full[j], label: `${mv} · ${j * every} ms` })), `flight-${mv}-${w}-sheet`, `The ring's move: ${mv}, every ${every} ms, ${w}x${h}`, w, h)
    rmSync(dir, { recursive: true, force: true })
    // The path's measures: the bow off the chord (first seen to last), the overshoot past the end along the chord, the side's.
    const pts = path.filter((p) => !p.gone && p.o > 0.02)
    const a = pts[0], b = pts[pts.length - 1]
    const cx = b.x - a.x, cy = b.y - a.y, L = Math.hypot(cx, cy) || 1
    let bow = 0, past = 0
    for (const p of pts) {
      const off = ((p.x - a.x) * cy - (p.y - a.y) * cx) / L
      if (Math.abs(off) > Math.abs(bow)) bow = off
      past = Math.max(past, ((p.x - a.x) * cx + (p.y - a.y) * cy) / L - L)
    }
    const dEnd = b.d, dMax = Math.max(...pts.map((p) => p.d)), dMin = Math.min(...pts.map((p) => p.d))
    // In place (the ring jumps from one place to the other between two frames): the overshoot is the last ring's, at its
    // own place, the way it approaches (a growth from 40% of a thumbnail overshoots above its side).
    const jump = pts.some((p, j) => j > 0 && Math.hypot(p.x - pts[j - 1].x, p.y - pts[j - 1].y) > L / 2)
    const atEnd = pts.filter((p) => Math.hypot(p.x - b.x, p.y - b.y) < 1)
    const side = jump
      ? (atEnd[0].d <= dEnd ? (Math.max(...atEnd.map((p) => p.d)) / dEnd - 1) * 100 : (1 - Math.min(...atEnd.map((p) => p.d)) / dEnd) * 100)
      : dEnd >= a.d ? (dMax / dEnd - 1) * 100 : (1 - dMin / dEnd) * 100
    const sum = {
      move: mv, frames: count, every, from: { x: +a.x.toFixed(1), y: +a.y.toFixed(1), d: +a.d.toFixed(1) }, to: { x: +b.x.toFixed(1), y: +b.y.toFixed(1), d: +b.d.toFixed(1) },
      way: +L.toFixed(1), bow: +bow.toFixed(1), bowShare: +(Math.abs(bow) / L).toFixed(3), past: +past.toFixed(1), sideOver: +side.toFixed(1),
      yearsSeen: Math.max(0, ...path.map((p) => p.years ?? 0)), errors: o.errors, ghost: pics.full, ring: pics.ring, sheet: pics.sheet,
    }
    writeFileSync(join(OUT, `flight-${mv}-${w}.json`), JSON.stringify({ ...sum, path }, null, 1))
    report.flight.push(sum)
  }
}

/** Every visible piece of text on the stage as a box, for `overlap` (runs in the page). A piece is an SVG <text> (its
 *  tspans with it) or an HTML element's own text; visible means drawn (checkVisibility), not an SVG halo copy with no fill,
 *  at least 0.35 opacity through its ancestors, with area. Each says whose it is: ENGINE's band words (own 'band'), the
 *  honest label ('foot'), the arrival's head ('head'), or the scene's (null); and its parent's id, so words a scene set
 *  one to a <text> can be put back together. Also the frames: the stage (the root inside the window), the title band and
 *  the bottom band. */
const COLLECT = () => {
  const vw = innerWidth, vh = innerHeight
  const root = document.querySelector('.lp-root')
  if (!root) return null
  const rr = root.getBoundingClientRect()
  const box = (r) => ({ l: r.left, t: r.top, r: r.right, b: r.bottom })
  // The frame runs to the window's left edge: the strip left of the stage is the rail's (a band, below), not off the frame.
  const frame = { l: 0, t: Math.max(0, rr.top), r: Math.min(vw, rr.right), b: Math.min(vh, rr.bottom) }
  const rail = rr.left > 0.5 ? { l: 0, t: 0, r: rr.left, b: vh } : null
  const bandEl = root.querySelector('.lp-band'), footEl = root.querySelector('.lp-foot')
  const SKIP = 'defs, clipPath, mask, symbol, marker, pattern, title, desc, style, script, noscript, .dv-bar, .dv-note, figcaption, .sr-only, .lp-ring.small'
  const ids = (window.__ovIds ??= new WeakMap())
  let next = (window.__ovNext ??= 1)
  const idOf = (e) => { if (!e) return 0; let v = ids.get(e); if (!v) { v = next++; ids.set(e, v) } window.__ovNext = next; return v }
  const pieces = new Map()
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = (n.textContent ?? '').replace(/\s+/g, ' ').trim()
    if (!text) continue
    const el = n.parentElement
    if (!el || el.closest(SKIP)) continue
    if (el.checkVisibility && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true, opacityProperty: true, visibilityProperty: true })) continue
    const svg = el instanceof SVGElement
    // HTML: the nearest box that is not inline (a line's <span>s are part of its paragraph).
    let host = el
    if (svg) host = el.closest('text') ?? el
    else while (host.parentElement && host !== root && getComputedStyle(host).display === 'inline') host = host.parentElement
    let op = 1
    for (let e = el; e && e !== document.body; e = e.parentElement) op *= Number(getComputedStyle(e).opacity)
    const cs = getComputedStyle(el)
    // SVG text: its fill's opacity too (the floating ring lets its names go through fill-opacity).
    if (svg) op *= Number(cs.fillOpacity)
    if (op < 0.35) continue
    if (svg && cs.fill === 'none') continue
    let r
    if (svg) r = host.getBoundingClientRect()
    else { const range = document.createRange(); range.selectNodeContents(n); r = range.getBoundingClientRect() }
    if (r.width <= 0 || r.height <= 0) continue
    if (r.right <= frame.l || r.bottom <= frame.t || r.left >= frame.r || r.top >= frame.b) continue
    const fs = parseFloat(getComputedStyle(host).fontSize)
    let px
    if (svg) { const m = host.getScreenCTM?.(); px = m ? fs * Math.hypot(m.c, m.d) : fs }
    else { const k = el.offsetHeight > 0 ? el.getBoundingClientRect().height / el.offsetHeight : 1; px = fs * (Number.isFinite(k) && k > 0 ? k : 1) }
    const own = host.closest('.lp-band') ? 'band' : host.closest('.lp-foot') ? 'foot' : host.closest('.lp-head') ? 'head' : null
    const had = pieces.get(host)
    if (had) {
      had.box = { l: Math.min(had.box.l, r.left), t: Math.min(had.box.t, r.top), r: Math.max(had.box.r, r.right), b: Math.max(had.box.b, r.bottom) }
      if (!svg) had.text = `${had.text} ${text}`
      continue
    }
    // Its frame: the stage's, cut by every box on the way up that clips (an <svg>'s viewport, overflow other than visible).
    const clip = { ...frame }
    for (let e = host.parentElement; e && e !== root.parentElement; e = e.parentElement) {
      const ov = getComputedStyle(e).overflow
      if (ov && ov !== 'visible' && !(e instanceof SVGElement && e.tagName.toLowerCase() !== 'svg')) {
        const q = e.getBoundingClientRect()
        clip.l = Math.max(clip.l, q.left); clip.t = Math.max(clip.t, q.top); clip.r = Math.min(clip.r, q.right); clip.b = Math.min(clip.b, q.bottom)
      }
      // An SVG clip-path (a torn card's half): its shapes' box, in the user space of the element that names it.
      const cp = e instanceof SVGGraphicsElement ? (e.getAttribute('clip-path') ?? '').match(/url\(#([^)]+)\)/) : null
      const ce = cp ? document.getElementById(cp[1]) : null
      if (ce && ce.tagName === 'clipPath' && (ce.getAttribute('clipPathUnits') ?? 'userSpaceOnUse') === 'userSpaceOnUse') {
        const m = e.getScreenCTM()
        let L = Infinity, T = Infinity, R = -Infinity, B = -Infinity
        for (const sh of ce.children) {
          if (!(sh instanceof SVGGraphicsElement)) continue
          const bb = sh.getBBox()
          for (const [x, y] of [[bb.x, bb.y], [bb.x + bb.width, bb.y], [bb.x, bb.y + bb.height], [bb.x + bb.width, bb.y + bb.height]]) {
            const sx = m.a * x + m.c * y + m.e, sy = m.b * x + m.d * y + m.f
            L = Math.min(L, sx); T = Math.min(T, sy); R = Math.max(R, sx); B = Math.max(B, sy)
          }
        }
        if (m && R > L && B > T) { clip.l = Math.max(clip.l, L); clip.t = Math.max(clip.t, T); clip.r = Math.min(clip.r, R); clip.b = Math.min(clip.b, B) }
      }
    }
    pieces.set(host, { text: svg ? (host.textContent ?? '').replace(/\s+/g, ' ').trim() : text, px: Math.round(px * 10) / 10, op: Math.round(op * 100) / 100, svg, own, pid: idOf(host.parentElement), box: box(r), clip })
  }
  return { frame, rail, band: bandEl ? box(bandEl.getBoundingClientRect()) : null, foot: footEl ? box(footEl.getBoundingClientRect()) : null, items: [...pieces.values()] }
}

/** Words a scene set one to an SVG <text> (single words, one size, one parent, on one line, a space or so apart) put
 *  back together as one piece, so a card's line is not read as its words touching each other. */
function joinWords(items) {
  const out = []
  const groups = new Map()
  for (const it of items) {
    if (!it.svg || it.own || /\s/.test(it.text)) { out.push(it); continue }
    const key = `${it.pid}:${Math.round(it.px)}`
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(it)
  }
  for (const list of groups.values()) {
    list.sort((a, b) => a.box.t - b.box.t || a.box.l - b.box.l)
    const lines = []
    for (const it of list) {
      const h = it.box.b - it.box.t
      const line = lines.find((L) => Math.abs(L.box.t - it.box.t) < 0.3 * h && it.box.l - L.box.r > -0.1 * it.px && it.box.l - L.box.r < 0.7 * it.px)
      if (line) {
        line.text = `${line.text} ${it.text}`
        line.box = { l: Math.min(line.box.l, it.box.l), t: Math.min(line.box.t, it.box.t), r: Math.max(line.box.r, it.box.r), b: Math.max(line.box.b, it.box.b) }
        line.words++
      } else lines.push({ ...it, box: { ...it.box }, words: 1 })
    }
    out.push(...lines)
  }
  return out
}

const gapOf = (a, b) => {
  const dx = Math.max(0, Math.max(a.l, b.l) - Math.min(a.r, b.r))
  const dy = Math.max(0, Math.max(a.t, b.t) - Math.min(a.b, b.b))
  const ox = Math.min(a.r, b.r) - Math.max(a.l, b.l), oy = Math.min(a.b, b.b) - Math.max(a.t, b.t)
  return dx === 0 && dy === 0 ? -Math.min(ox, oy) : Math.hypot(dx, dy) // negative: they overlap by that much
}
const hits = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 0.5 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 0.5

/** One sample's findings: (a) two pieces overlapping or under 4 px apart (not ENGINE's own band, head or label words,
 *  not a paragraph's own lines, not a halo's twin); (b) a piece partly outside the window or clipped; (c) a scene's piece
 *  over the title band, the bottom band or the story's rail. */
/** The "too close" gap for two pieces: --gap N (default 4) px; --gap auto: 4 px, or for labels at 18 px or larger half
 *  the smaller font's size (the critics read 18 px labels 4 to 9 px apart as touching). */
const GAP = String(opt('gap', 4))
const gapFor = (a, b) => {
  if (GAP !== 'auto') return Number(GAP)
  const small = Math.min(a.px, b.px)
  return small >= 18 ? Math.max(4, small / 2) : 4
}
function findings(snap) {
  const out = []
  if (!snap) return out
  // (a) measures the ink, not the em box: a band 0.8 font sizes tall about the box's middle (capitals and most of the
  // descenders), so tightly set lines whose em boxes overlap are not read as touching.
  const ink = (x) => { const c = (x.box.t + x.box.b) / 2, k = Math.min((x.box.b - x.box.t) / 2, 0.4 * x.px); return { l: x.box.l, r: x.box.r, t: c - k, b: c + k } }
  const items = joinWords(snap.items)
  const scene = items.filter((x) => !x.own)
  const r1 = (v) => Math.round(v * 10) / 10
  for (let i = 0; i < scene.length; i++) {
    for (let j = i + 1; j < scene.length; j++) {
      const a = scene[i], b = scene[j]
      const g = gapOf(ink(a), ink(b))
      const need = gapFor(a, b)
      if (g >= need) continue
      // Words of one set text (one parent, one size, a single word among them): the scene's own layout, moving or not.
      if (a.svg && b.svg && a.pid === b.pid && Math.abs(a.px - b.px) < 0.6 && (!/\s/.test(a.text) || !/\s/.test(b.text))) continue
      // A halo's twin: the same words at the same place.
      if (a.text === b.text && Math.abs(a.box.l - b.box.l) < 2 && Math.abs(a.box.t - b.box.t) < 2) continue
      // A paragraph's own lines: one parent, one size, stacked and overlapping sideways, their em boxes within 0.6 em.
      const stacked = Math.min(a.box.r, b.box.r) - Math.max(a.box.l, b.box.l) > 0
      const dy = Math.max(a.box.t, b.box.t) - Math.min(a.box.b, b.box.b)
      if (a.pid === b.pid && Math.abs(a.px - b.px) < 0.6 && stacked && dy > -0.6 * a.px && dy < 0.6 * a.px) continue
      out.push({ kind: 'a', a: a.text.slice(0, 40), b: b.text.slice(0, 40), px: [a.px, b.px], gap: r1(g), need: r1(need) })
    }
  }
  for (const x of items) {
    if (x.own) continue
    const f = x.clip ?? snap.frame
    if (x.box.r <= f.l || x.box.l >= f.r || x.box.b <= f.t || x.box.t >= f.b) continue // wholly cut off: not seen
    const over = Math.max(f.l - x.box.l, x.box.r - f.r, f.t - x.box.t, x.box.b - f.b)
    if (over > 0.5) out.push({ kind: 'b', a: x.text.slice(0, 40), px: [x.px], out: r1(over) })
    if (snap.band && hits(x.box, snap.band)) out.push({ kind: 'c', a: x.text.slice(0, 40), b: 'the title band', px: [x.px], into: r1(x.box.b - snap.band.b < 0 ? x.box.b - snap.band.t : snap.band.b - x.box.t) })
    if (snap.foot && hits(x.box, snap.foot)) out.push({ kind: 'c', a: x.text.slice(0, 40), b: 'the honest label', px: [x.px], into: r1(x.box.b - snap.foot.t) })
    if (snap.rail && hits(x.box, snap.rail)) out.push({ kind: 'c', a: x.text.slice(0, 40), b: 'the rail', px: [x.px], into: r1(snap.rail.r - x.box.l) })
  }
  return out
}

/**
 * Gate craft's machine half (the lead's task at 02:26): `overlap [--steps 1.1,... | --arrival | --closing]
 * [--sizes 1280x720,1920x1080] [--every 250]`. Each screen sampled every --every ms from its start to its end, then its
 * end frame (built: life on, CSS animations done). At each sample, every visible piece of text (opacity 0.35 or more
 * through its ancestors, with area) is checked for (a) two pieces overlapping or under 4 px apart, (b) a piece partly
 * outside the window or cut by something that clips it (its <svg>'s viewport, an overflow, an SVG clip-path's box), (c) a scene's piece over the title band, the bottom band (the honest label) or the story's rail (the dev page stands
 * the stage --rail px from the left under one, 148 by default, as the site does; --rail 0 for none). ENGINE's own
 * band, head and label words are left out of (a), and so are words of one set text (an SVG parent's <text>s at one size
 * with a single word among them) and a paragraph's own lines; (a) measures each piece's ink band (0.8 of its font size
 * about the middle of its box), not its em box. Text a scene draws in a canvas (a map's labels) is not seen. Prints each
 * finding once per run of samples (the ms span, the worst gap), writes overlap.json, and exits 1 if anything is found at
 * an end frame.
 */
async function overlap() {
  const sizes = String(opt('sizes', '1280x720,1920x1080')).split(',').map((x) => x.split('x').map(Number))
  const every = Number(opt('every', 250))
  const stepsOpt = opt('steps', undefined)
  const wantArr = Boolean(opt('arrival', false)), wantClo = Boolean(opt('closing', false))
  const handOnly = Boolean(opt('handoffs', false))
  const everything = stepsOpt === undefined && !wantArr && !wantClo && !handOnly
  const pick = stepsOpt === undefined || stepsOpt === true || stepsOpt === 'all' ? null : new Set(String(stepsOpt).split(',').map((x) => x.trim()))
  const want = (name) => handOnly ? false : name === 'arrival' ? everything || wantArr : name === 'closing' ? everything || wantClo
    : (everything || stepsOpt !== undefined) && (!pick || pick.has(name))
  // The hand-offs (on with everything, or alone with --handoffs): each beat's first step reached the way the chapter plays
  // it (from the arrival or beat n-1's held end frame, then next), sampled every --hand-every ms (30) over its first 330
  // ms, so the outgoing screen's words over the incoming one are seen. --handoffs --steps 1.1,5.1: only those two.
  const wantHand = handOnly || everything
  const handEvery = Number(opt('hand-every', 30))
  const handInto = (at) => wantHand && (!pick || pick.has(`${at}.1`))
  const all = []
  let atEnd = 0
  const KIND = { a: 'too close', b: 'cut off', c: 'over a band' }
  for (const [w, h] of sizes) {
    // The site's rail (--s-rail, 148 px) over the window's left strip, unless --rail 0.
    const railPx = Number(opt('rail', 148))
    const { ctx, page, errors } = await open(w, h, `chapter&capture${railPx > 0 && w >= 768 ? `&rail=${railPx}` : ''}`, false)
    const screens = []
    const sample = async (name, ms, end) => {
      const snap = await page.evaluate(COLLECT)
      for (const f of findings(snap)) screens.push({ screen: name, ms: Math.round(ms), end, ...f })
    }
    const names = []
    // The arrival: its life from 0 to its build (4 s), then built.
    if (want('arrival')) {
      names.push('arrival')
      for (let ms = 0; ms <= 4000; ms += every) {
        await page.evaluate((l) => window.__seek(0, l), ms)
        await setAnimations(page, ms)
        await sample('arrival', ms, false)
      }
      await page.evaluate(() => window.__seek(0, 8000))
      await setAnimations(page, 60000)
      await sample('arrival', 8000, true)
    }
    for (let at = 1; at <= 6; at++) {
      const info = await page.evaluate((a) => { window.__loop.go(a, 0, false); return (window.__scene?.steps ?? []).map((s) => s.end) }, at)
      for (let k = 0; k < info.length; k++) {
        const name = `${at}.${k + 1}`
        if (!want(name)) continue
        names.push(name)
        await page.evaluate(([a, s]) => window.__loop.go(a, s, false), [at, k])
        const start = k > 0 ? info[k - 1] : 0, end = info[k]
        for (let ms = start; ms < end; ms += every) {
          await page.evaluate(([t, s, l]) => window.__seek(t, l, s), [ms, k, ms - start])
          await setAnimations(page, ms - start)
          await sample(name, ms - start, false)
        }
        await page.evaluate(([t, s, l]) => window.__seek(t, l, s), [end, k, end - start + 1200])
        await setAnimations(page, 60000)
        await sample(name, end - start, true)
      }
    }
    // The hand-offs: arrival > 1.1, then n.last > (n+1).1.
    for (let at = 1; at <= 6; at++) {
      if (!handInto(at)) continue
      const from = await page.evaluate((a) => {
        if (a === 1) { window.__loop.go(0, 0, false); window.__seek(0, 5000); window.__seek(0, 6000); return 'arrival' }
        window.__loop.go(a - 1, 0, false)
        const ends = (window.__scene?.steps ?? []).map((s) => s.end)
        window.__loop.go(a - 1, ends.length - 1, false)
        window.__seek(ends[ends.length - 1], 5000, ends.length - 1); window.__seek(ends[ends.length - 1], 6000, ends.length - 1)
        return `${a - 1}.${ends.length}`
      }, at)
      const name = `${from}>${at}.1`
      names.push(name)
      await page.evaluate(() => window.__loop.next())
      for (let ms = 0; ms <= 330; ms += handEvery) {
        await page.evaluate(([t, l]) => window.__seek(t, l, 0), [ms, 6000 + ms])
        await setAnimations(page, ms)
        await sample(name, ms, false)
      }
    }
    if (want('closing')) {
      names.push('closing')
      await page.evaluate(() => window.__loop.go(7, 0, true))
      let since = 0
      for (; since <= 8000; since += every) {
        if (since > 0) await page.evaluate((d) => window.__tick(d), every)
        await setAnimations(page, since)
        await sample('closing', since, false)
      }
      await page.evaluate(() => window.__tick(1000))
      await setAnimations(page, 60000)
      await sample('closing', since + 1000, true)
    }
    if (errors.length) console.error(`${w}x${h}: ${errors.length} page errors: ${errors[0]}`)
    await ctx.close()
    // One line per finding per run of samples.
    const runs = new Map()
    for (const f of screens) {
      const key = `${f.screen}|${f.kind}|${f.a}|${f.b ?? ''}`
      const r = runs.get(key)
      const worst = f.kind === 'a' ? f.gap : f.kind === 'b' ? -f.out : -f.into
      if (r) { r.to = f.ms; r.n++; r.end ||= f.end; if (worst < r.worst) { r.worst = worst; r.px = f.px } }
      else runs.set(key, { screen: f.screen, kind: f.kind, a: f.a, b: f.b, from: f.ms, to: f.ms, n: 1, end: f.end, worst, px: f.px })
    }
    const lines = [...runs.values()]
    for (const name of names) {
      const mine = lines.filter((r) => r.screen === name)
      const ends = mine.filter((r) => r.end).length
      atEnd += ends
      all.push({ screen: name, size: `${w}x${h}`, a: mine.filter((r) => r.kind === 'a').length, b: mine.filter((r) => r.kind === 'b').length, c: mine.filter((r) => r.kind === 'c').length, atEnd: ends, findings: mine, samples: screens.filter((f) => f.screen === name) })
      console.log(`${name.padEnd(8)} ${`${w}x${h}`.padEnd(10)} ${String(mine.length).padStart(3)} (a ${mine.filter((r) => r.kind === 'a').length}, b ${mine.filter((r) => r.kind === 'b').length}, c ${mine.filter((r) => r.kind === 'c').length}), ${ends} at the end frame`)
      for (const r of mine) {
        const what = r.kind === 'a' ? (r.worst < 0 ? `overlap by ${-r.worst} px` : `${r.worst} px apart`) : r.kind === 'b' ? `${-r.worst} px outside` : `${-r.worst} px into`
        const ms = r.from === r.to ? `${r.from} ms` : `${r.from}-${r.to} ms`
        console.log(`    ${KIND[r.kind]}: "${r.a}"${r.b ? ` / ${r.kind === 'c' ? r.b : `"${r.b}"`}` : ''} (${r.px.join(' / ')} px), ${what}, ${ms}${r.end ? ', END' : ''}`)
      }
    }
  }
  const file = join(OUT, 'overlap.json')
  writeFileSync(file, JSON.stringify({ when: new Date().toISOString(), url: BASE, every, gap: GAP, atEnd, screens: all }, null, 1))
  report.overlap = file
  report.atEnd = atEnd
  console.log(`${all.reduce((t, s) => t + s.findings.length, 0)} findings on ${all.filter((s) => s.findings.length).length} of ${all.length} screens, ${atEnd} at an end frame; ${file}`)
  if (atEnd > 0) process.exitCode = 1
}

/**
 * slots: the pre-mount's checks on the chapter page (1440x900). At each beat's last step held: two slots, the next beat's
 * hidden (visibility hidden, inert, its CSS animations paused at 0) and unchanged over 30 ticks of the clocks (no DOM
 * mutation: it runs no clock). Pressed on: the leaving and the live slot, then only the live one after the hand-off. ← and
 * PageUp each step back (the step or the beat changes). Under reduced motion one slot at every hold. Exits 1 on a failure.
 */
async function slots() {
  const lines = []
  const fail = (s) => { lines.push(`FAIL ${s}`); process.exitCode = 1 }
  const ok = (s) => lines.push(`ok   ${s}`)
  const { ctx, page, errors } = await open(1440, 900, 'chapter&capture', false)
  let most = 0
  // The arrival: nothing mounted while it builds; beat 1 hidden from PRE_AFTER_MS after it has built; shown on the press.
  const arr = await page.evaluate(() => {
    window.__loop.go(0, 0, false)
    const n = (life) => { window.__seek(0, life); return document.querySelectorAll('.lp-slot-pre').length }
    const out = { building: n(2000), due: n(4500), built: n(5200) }
    const pre = document.querySelector('.lp-slot-pre')
    out.vis = pre ? getComputedStyle(pre).visibility : ''
    window.__loop.next()
    window.__seek(0, 5300, 0)
    out.live = document.querySelectorAll('.lp-slot-live').length
    out.slots = document.querySelectorAll('.lp-slot').length
    return out
  })
  if (arr.building === 0 && arr.due === 0 && arr.built === 1 && arr.vis === 'hidden' && arr.live === 1 && arr.slots === 1) ok(`arrival: none while it builds, 1.1 hidden 600 ms after it has built, live on the press`)
  else fail(`arrival: ${JSON.stringify(arr)}`)
  for (let at = 1; at <= 5; at++) {
    const r = await page.evaluate(async (a) => {
      window.__loop.go(a, 0, false)
      const ends = (window.__scene?.steps ?? []).map((s) => s.end)
      window.__loop.go(a, ends.length - 1, false)
      window.__seek(ends[ends.length - 1], 5000, ends.length - 1); window.__seek(ends[ends.length - 1], 6000, ends.length - 1)
      await new Promise((d) => requestAnimationFrame(() => requestAnimationFrame(d)))
      const pre = document.querySelector('.lp-slot-pre')
      const out = { slots: document.querySelectorAll('.lp-slot').length, pre: Boolean(pre), vis: '', inert: false, anims: 0, moving: 0, muts: 0, words: 0 }
      if (pre) {
        out.vis = getComputedStyle(pre).visibility
        out.inert = pre.hasAttribute('inert')
        const an = document.getAnimations().filter((x) => pre.contains(x.effect?.target))
        out.anims = an.length
        out.moving = an.filter((x) => x.playState !== 'paused' || (x.currentTime ?? 0) > 0).length
        const mo = new MutationObserver((m) => { out.muts += m.length })
        mo.observe(pre, { subtree: true, attributes: true, childList: true, characterData: true })
        for (let i = 0; i < 30; i++) window.__seek(ends[ends.length - 1], 6000 + 16 * (i + 1), ends.length - 1)
        await new Promise((d) => setTimeout(d, 0))
        mo.disconnect()
      }
      out.words = document.querySelector('.lp-slot-live .lp-slot-words')?.querySelectorAll('text').length ?? 0
      window.__loop.next()
      window.__seek(0, 6000, 0)
      out.handSlots = document.querySelectorAll('.lp-slot').length
      out.handLeaving = Boolean(document.querySelector('.lp-slot-leaving'))
      window.__seek(400, 6400, 0)
      out.afterSlots = document.querySelectorAll('.lp-slot').length
      return out
    }, at)
    most = Math.max(most, r.slots, r.handSlots, r.afterSlots)
    const name = `${at}.last held`
    if (r.slots === 2 && r.pre && r.vis === 'hidden' && r.inert && r.moving === 0 && r.muts === 0) ok(`${name}: 2 slots, ${at + 1}.1 hidden, inert, ${r.anims} CSS animations paused at 0, no DOM change over 30 ticks; words clone ${r.words} texts`)
    else fail(`${name}: ${JSON.stringify(r)}`)
    if (r.handSlots === 2 && r.handLeaving && r.afterSlots === 1) ok(`${at} > ${at + 1}.1: leaving and live, then the live one alone at 400 ms`)
    else fail(`${at} > ${at + 1}.1: ${JSON.stringify(r)}`)
  }
  // The closing page: hidden from PRE_AFTER_MS into 6.3's hold, its life held (no DOM change), shown on the press.
  const clo = await page.evaluate(async () => {
    window.__loop.go(6, 0, false)
    const ends = (window.__scene?.steps ?? []).map((s) => s.end)
    window.__loop.go(6, ends.length - 1, false)
    const end = ends[ends.length - 1], k = ends.length - 1
    window.__seek(end, 5000, k)
    const early = document.querySelectorAll('.lp-futurebox').length
    window.__seek(end, 6000, k)
    await new Promise((d) => requestAnimationFrame(() => requestAnimationFrame(d)))
    const box = document.querySelector('.lp-futurebox.lp-pre')
    const out = { early, pre: Boolean(box), vis: box ? getComputedStyle(box).visibility : '', inert: box?.hasAttribute('inert') ?? false, anims: 0, moving: 0, muts: 0 }
    if (box) {
      const an = document.getAnimations().filter((x) => box === x.effect?.target || box.contains(x.effect?.target))
      out.anims = an.length
      out.moving = an.filter((x) => x.playState !== 'paused' || (x.currentTime ?? 0) > 0).length
      const mo = new MutationObserver((m) => { out.muts += m.length })
      mo.observe(box, { subtree: true, attributes: true, childList: true, characterData: true })
      for (let i = 0; i < 30; i++) window.__seek(end, 6000 + 16 * (i + 1), k)
      await new Promise((d) => setTimeout(d, 0))
      mo.disconnect()
    }
    window.__loop.next()
    window.__tick(16)
    await new Promise((d) => requestAnimationFrame(() => requestAnimationFrame(d)))
    const shown = document.querySelector('.lp-futurebox')
    out.shown = Boolean(shown && !shown.classList.contains('lp-pre') && getComputedStyle(shown).visibility === 'visible')
    out.running = shown ? document.getAnimations().filter((x) => shown.contains(x.effect?.target) && x.playState === 'running').length : 0
    return out
  })
  if (clo.early === 0 && clo.pre && clo.vis === 'hidden' && clo.inert && clo.moving === 0 && clo.muts === 0 && clo.shown) ok(`6.last held: the closing page hidden from 600 ms, inert, ${clo.anims} CSS animations paused at 0, no DOM change over 30 ticks; shown on the press (${clo.running} animations running)`)
  else fail(`closing: ${JSON.stringify(clo)}`)
  // ← and PageUp step back (the page's key listener, as a presenter's clicker sends them).
  for (const key of ['ArrowLeft', 'PageUp']) {
    const before = await page.evaluate(() => { window.__loop.go(3, 0, false); window.__loop.go(3, 1, false); return window.__loop.snap() })
    await page.keyboard.press(key)
    const after = await page.evaluate(() => window.__loop.snap())
    if (after.at !== before.at || after.step !== before.step) ok(`${key}: ${before.at}.${before.step + 1} to ${after.at}.${after.step + 1}`)
    else fail(`${key}: stayed at ${before.at}.${before.step + 1}`)
    await page.evaluate(() => { const s = window.__loop.snap(); window.__loop.go(s.at, s.step, false) })
    const n = await page.evaluate(() => document.querySelectorAll('.lp-slot').length)
    most = Math.max(most, n)
  }
  await ctx.close()
  // Reduced motion: nothing mounted ahead.
  const rctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' })
  const rp = await rctx.newPage()
  await rp.goto(`${BASE}?chapter&capture`, { waitUntil: 'networkidle' })
  await rp.evaluate(() => Promise.all([window.__ready, document.fonts?.ready]))
  const red = await rp.evaluate(async () => {
    const n = []
    for (let a = 1; a <= 5; a++) {
      window.__loop.go(a, 0, false)
      const ends = (window.__scene?.steps ?? []).map((s) => s.end)
      window.__loop.go(a, ends.length - 1, false)
      window.__seek(ends[ends.length - 1], 5000, ends.length - 1); window.__seek(ends[ends.length - 1], 6000, ends.length - 1)
      await new Promise((d) => requestAnimationFrame(() => requestAnimationFrame(d)))
      n.push(document.querySelectorAll('.lp-slot').length)
    }
    return n
  })
  await rctx.close()
  if (red.every((x) => x === 1)) ok(`reduced motion: one slot at each beat's last hold (${red.join(', ')})`)
  else fail(`reduced motion: slots ${red.join(', ')}`)
  lines.push(`at most ${most} slots mounted`)
  if (most > 2) fail(`more than two slots mounted (${most})`)
  if (errors.length) fail(`${errors.length} page errors: ${errors[0]}`)
  for (const l of lines) console.log(l)
  report.slots = lines
}

const RUN = { frames, ghost, still, perf, mp4, board, sitting, strip, words, flight, overlap, slots }
if (!RUN[what]) {
  console.error(`capture: unknown "${what}" (frames, ghost, sitting, strip, words, flight, overlap, slots, still, perf, mp4, board, pair)`)
  process.exitCode = 2
} else {
  try {
    await RUN[what]()
  } finally {
    writeFileSync(join(OUT, `capture-${what}.json`), JSON.stringify(report, null, 1))
  }
  console.log(JSON.stringify({ ...report, perf: report.perf?.map((p) => p.line) }, null, 1))
}
await browser.close()
void dirname
