// Draws the share preview (web/public/og.jpg, 1200 by 630, under 300 KB) from our own look: design/look.json (the dusk background,
// the cream text, Nunito), the name, the site's line and a map pin drawn in code. No AI image, no logo, no photo.
//   node scripts/share/make_og.mjs            writes web/public/og.jpg (a JPEG: the dusk gradients make a PNG too heavy)
// Needs Playwright (playwright-core) and a Chromium; it looks for them in the kit's cache (~/.cache/kit/verify), in
// ./node_modules, or in PW_CORE_DIR. Nunito loads from Google Fonts, as the site does (look.json fonts.import).
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const LOOK = JSON.parse(readFileSync(join(ROOT, 'design', 'look.json'), 'utf8'))
const C = LOOK.colors
const K = LOOK.kind
const OUT = join(ROOT, 'web', 'public', 'og.jpg')
const LINE = 'Indore’s AI companion for visitors, citizens and the city'

async function loadPlaywright() {
  const cands = [
    process.env.PW_CORE_DIR,
    join(process.env.XDG_CACHE_HOME || join(homedir(), '.cache'), 'kit', 'verify', 'node_modules', 'playwright-core'),
    join(ROOT, 'web', 'node_modules', 'playwright-core'),
    join(ROOT, 'node_modules', 'playwright-core'),
  ].filter(Boolean)
  for (const dir of cands) {
    const entry = join(dir, 'index.mjs')
    if (existsSync(entry)) return import(pathToFileURL(entry).href)
  }
  throw new Error('playwright-core not found: set PW_CORE_DIR to its folder')
}

function cachedChromium() {
  const base = process.env.PLAYWRIGHT_BROWSERS_PATH || join(homedir(), 'Library', 'Caches', 'ms-playwright')
  if (!existsSync(base)) return undefined
  const rels = ['chrome-headless-shell-mac-arm64/chrome-headless-shell', 'chrome-headless-shell-mac-x64/chrome-headless-shell', 'chrome-headless-shell-linux64/chrome-headless-shell']
  for (const d of readdirSync(base).filter((x) => x.startsWith('chromium_headless_shell-')).sort().reverse()) {
    for (const r of rels) if (existsSync(join(base, d, r))) return join(base, d, r)
  }
  return undefined
}

// A few small pins in the kinds' colours around the big one: the live map, in a glance (x, y in the card's pixels).
const DOTS = [
  [712, 128, K.water], [1104, 92, K.safety], [1128, 300, K.crowd], [716, 312, K.garbage],
  [1086, 520, K.place], [706, 486, K.event], [990, 566, K.road], [1148, 420, K.garbage],
]
const dots = DOTS.map(([x, y, c], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 === 0 ? 9 : 7}" fill="${c}" opacity="0.9"/><circle cx="${x}" cy="${y}" r="${i % 3 === 0 ? 20 : 16}" fill="none" stroke="${c}" stroke-opacity="0.28" stroke-width="2"/>`).join('')

const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="${LOOK.fonts.import}" rel="stylesheet">
<style>
  html,body{margin:0;width:1200px;height:630px;background:${C.bg};overflow:hidden}
  .card{position:relative;width:1200px;height:630px;font-family:${LOOK.fonts.display},system-ui,sans-serif;color:${C.fg};
    background:
      radial-gradient(620px 520px at 905px 330px, rgba(255,181,71,.20), rgba(255,181,71,0) 70%),
      radial-gradient(760px 600px at 1120px 640px, ${C.surface}, rgba(36,27,59,0) 75%),
      ${C.bg}}
  svg.map{position:absolute;left:0;top:0}
  .text{position:absolute;left:84px;top:150px;width:640px}
  .eyebrow{font-weight:800;font-size:22px;letter-spacing:.14em;text-transform:uppercase;color:${C.accent}}
  h1{margin:14px 0 22px;font-weight:900;font-size:112px;line-height:1.0;letter-spacing:-.01em}
  .line{font-weight:600;font-size:34px;line-height:1.3;color:${C.muted};max-width:600px}
  .foot{position:absolute;left:84px;bottom:52px;font-weight:700;font-size:24px;color:${C.haze}}
</style></head><body><div class="card">
<svg class="map" width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <g stroke="${C.line}" stroke-width="2" fill="none">
    <path d="M 640 40 C 760 120 760 250 880 300 S 1060 330 1200 250"/>
    <path d="M 620 560 C 740 470 840 520 960 440 S 1120 380 1200 410"/>
    <path d="M 760 0 C 800 160 740 360 800 630"/>
    <path d="M 980 0 C 960 120 1040 220 1010 330 S 1060 520 1040 630"/>
    <path d="M 600 220 L 1200 150" stroke-opacity=".6"/>
    <path d="M 640 400 L 1200 560" stroke-opacity=".6"/>
  </g>
  <g>${dots}</g>
  <g transform="translate(905 330)">
    <ellipse cx="0" cy="146" rx="62" ry="15" fill="#000" opacity=".35"/>
    <path d="M 0 140 C -112 18 -128 -34 -128 -78 A 128 128 0 0 1 128 -78 C 128 -34 112 18 0 140 Z" fill="${C.accent}"/>
    <circle cx="0" cy="-78" r="50" fill="${C.accentInk}"/>
    <circle cx="0" cy="-78" r="20" fill="${C.accent2}"/>
  </g>
</svg>
<div class="text"><div class="eyebrow">Hack2skill Build 2036</div><h1>Indore<br>Saathi</h1><div class="line">${LINE}</div></div>
<div class="foot">indore-saathi.vercel.app</div>
</div></body></html>`

const pw = await loadPlaywright()
const exe = cachedChromium()
let browser
try { browser = await pw.chromium.launch() } catch { browser = await pw.chromium.launch({ executablePath: exe }) }
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
// Nunito must really load (a card in the fallback font is refused): up to 4 tries, then stop.
let loaded = false
for (let i = 0; i < 4 && !loaded; i++) {
  await page.setContent(html, { waitUntil: 'networkidle' })
  await page.evaluate(() => Promise.all(['600 30px Nunito', '800 22px Nunito', '900 112px Nunito'].map((f) => document.fonts.load(f)))).catch(() => {})
  await page.evaluate(() => document.fonts.ready)
  loaded = await page.evaluate(() => [...document.fonts].some((f) => /nunito/i.test(f.family) && f.status === 'loaded'))
  if (!loaded) await page.waitForTimeout(1500)
}
if (!loaded) { await browser.close(); throw new Error('Nunito did not load from Google Fonts: nothing written') }
await page.screenshot({ path: OUT, type: 'jpeg', quality: 88, clip: { x: 0, y: 0, width: 1200, height: 630 } })
await browser.close()
console.log(`${OUT}: ${Math.round(statSync(OUT).size / 1024)} KB`)
