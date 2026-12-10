// B17's mock: the end frames of the two tree screens (presses 4 and 5), drawn with the real numbers.
// A still to judge the idea by, not the build: the run draws these with the chapter's own kit and reads every figure
// from loop.figs.json. The numbers here come from mock-data.json, made by docs/briefs/B17/tree_read.py.
//
//   node docs/briefs/B17/mock.cjs [outDir]      writes press4-grown.jpg and press5-tonight.jpg (3200x1800)
//
// Needs Playwright (the kit's launcher has one). Nunito: from node_modules/@fontsource/nunito beside this file when it
// is there, else the site's own Google Fonts link.
const fs = require('fs')
const path = require('path')
const { chromium } = require('playwright')

const here = __dirname
const D = JSON.parse(fs.readFileSync(path.join(here, fs.existsSync(path.join(here, 'mock-data.json')) ? 'mock-data.json' : 'data.json'), 'utf8'))
const N = D.nodes
const C = {
  fg: '#FFF3E6', muted: '#CDBFD3', haze: '#8E7394', line: 'rgba(255,236,220,0.14)', line2: 'rgba(255,236,220,0.26)',
  accent: '#FFB547', accentInk: '#2A1704', model: '#B89CFF', glass: 'rgba(28,20,48,0.76)', panel: 'rgba(36,27,59,0.62)',
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
const num = (n) => Number(n).toLocaleString('en-US')
function T(x, y, s, o = {}) {
  const { size = 18, weight = 600, fill = C.fg, anchor = 'start', ls = 0, opacity = 1 } = o
  return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${ls ? ` letter-spacing="${ls}"` : ''}${opacity !== 1 ? ` opacity="${opacity}"` : ''}>${esc(s)}</text>`
}
const R = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 8}" fill="${o.fill ?? 'none'}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw ?? 1.5}"` : ''}${o.opacity !== undefined ? ` opacity="${o.opacity}"` : ''}${o.filter ? ` filter="${o.filter}"` : ''}/>`

// quiet (dim) to busy (amber): a group's reports per slot, on a log scale
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const mix = (a, b, k) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * k).toString(16).padStart(2, '0')).join('')
const leaves = Object.values(N).filter((n) => n.leaf)
const lo = Math.log(Math.min(...leaves.map((n) => n.mean))), hi = Math.log(Math.max(...leaves.map((n) => n.mean)))
const heat = (mean) => mix('#4A3F63', '#FFB547', Math.pow((Math.log(mean) - lo) / (hi - lo), 0.85))

// the tree's shape: groups left (quiet) to right (busy); a question sits over the middle of its two sides
function order(i, out = []) { const n = N[i]; if (n.leaf) out.push(i); else { order(n.no, out); order(n.yes, out) } return out }
function layout(root, leafX, yOf, leafY) {
  const pos = {}
  order(root).forEach((id, k) => { pos[id] = { x: leafX(k), y: leafY } })
  const place = (i) => { const n = N[i]; if (n.leaf) return pos[i]; const a = place(n.no), b = place(n.yes); pos[i] = { x: (a.x + b.x) / 2, y: yOf(n.depth) }; return pos[i] }
  place(root)
  return pos
}
const edge = (a, b, o = {}) => `<path d="M${a.x},${a.y} C${a.x},${a.y + (b.y - a.y) * 0.55} ${b.x},${a.y + (b.y - a.y) * 0.45} ${b.x},${b.y}" fill="none" stroke="${o.stroke ?? C.line2}" stroke-width="${o.sw ?? 1.6}" stroke-linecap="round"${o.opacity ? ` opacity="${o.opacity}"` : ''}/>`
const qmark = (p) => `<rect x="${p.x - 6}" y="${p.y - 6}" width="12" height="12" rx="3" fill="#1B1430" stroke="rgba(184,156,255,0.7)" stroke-width="1.6"/>`

const defs = `
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0C0A10"/><stop offset="0.5" stop-color="#141017"/><stop offset="0.85" stop-color="#1C151A"/><stop offset="1" stop-color="#241A1E"/></linearGradient>
  <radialGradient id="lamp" cx="0.5" cy="0.08" r="0.75"><stop offset="0" stop-color="#FFD27A" stop-opacity="0.10"/><stop offset="1" stop-color="#FFD27A" stop-opacity="0"/></radialGradient>
  <pattern id="slots" width="6" height="56" patternUnits="userSpaceOnUse"><rect width="6" height="56" fill="#2B2145"/><rect x="5" width="1" height="56" fill="#17112A"/></pattern>
  <pattern id="slotsDim" width="6" height="24" patternUnits="userSpaceOnUse"><rect width="6" height="24" fill="#5A4E78"/><rect x="5" width="1" height="24" fill="#1B1430"/></pattern>
  <filter id="glow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>`
const frame = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900" font-family="Nunito, sans-serif">${defs}<rect width="1600" height="900" fill="url(#bg)"/><rect width="1600" height="900" fill="url(#lamp)"/>${inner}</svg>`
const head = (line) => T(72, 82, 'Decision trees learn the patterns', { size: 42, weight: 800 }) + T(72, 120, line, { size: 23, weight: 600, fill: C.muted })

// "Why trees": three reasons, one lit by each part of the two screens (an unlit reason is an empty slot: no words yet)
function why(lit) {
  const tags = ['Learned from history', 'Every answer can be traced', 'Milliseconds. No paid AI call.']
  const w = [300, 352, 380], gap = 22
  let x = (1600 - (w[0] + w[1] + w[2] + 2 * gap)) / 2
  let s = ''
  tags.forEach((t, i) => {
    const on = lit.includes(i + 1)
    s += R(x, 792, w[i], 46, { rx: 23, fill: on ? 'rgba(184,156,255,0.14)' : 'rgba(255,236,220,0.03)', stroke: on ? C.model : C.line, sw: on ? 1.8 : 1.2 })
    s += `<rect x="${x + 9}" y="801" width="28" height="28" rx="8" fill="${on ? C.model : 'rgba(255,236,220,0.10)'}"/>` + T(x + 23, 822, String(i + 1), { size: 17, weight: 900, fill: on ? '#1B1430' : C.haze, anchor: 'middle' })
    if (on) s += T(x + 50, 822, t, { size: 19, weight: 700, fill: C.fg }) // a reason's words arrive when it lights
    x += w[i] + gap
  })
  return s + T(800, 872, 'Simulated history, a real model: it proves the method, not the city’s numbers', { size: 15, weight: 600, fill: C.haze, anchor: 'middle' })
}

// ------------------------------------------------------------------------------- press 4: a tree is grown from history
function frameA() {
  let s = head('Grown from history. Nobody writes the questions.')
  const bx = 100, bw = 1400, by = 168, bh = 54
  s += R(bx, by, bw, bh, { rx: 10, fill: 'url(#slots)', stroke: C.line2 })
  s += R(bx + bw / 2 - 230, by + 7, 460, bh - 14, { rx: 8, fill: 'rgba(23,17,42,0.86)' }) + R(bx + bw - 400, by + 7, 392, bh - 14, { rx: 8, fill: 'rgba(23,17,42,0.86)' })
  s += R(bx + 8, by + 7, 232, bh - 14, { rx: 8, fill: 'rgba(23,17,42,0.86)' }) + T(bx + 24, by + 34, 'SIMULATED HISTORY', { size: 15, weight: 800, fill: C.muted, ls: 1.4 })
  s += T(bx + bw / 2, by + 37, `${num(D.total)} past time slots`, { size: 29, weight: 900, anchor: 'middle' })
  s += T(bx + bw - 22, by + 34, '56 places × 6 slots a day × 180 days', { size: 17, weight: 700, fill: C.muted, anchor: 'end' })
  // the question the computer picked
  const qx = 380, qw = 840, qy = 256, qh = 92
  s += `<path d="M800,${by + bh} L800,${qy}" stroke="${C.line2}" stroke-width="2"/>`
  s += R(qx, qy, qw, qh, { rx: 14, fill: C.glass, stroke: C.model, sw: 2 })
  s += T(800, qy + 32, 'THE COMPUTER’S FIRST QUESTION', { size: 14, weight: 800, fill: C.model, anchor: 'middle', ls: 1.6 })
  s += T(800, qy + 68, 'More than 9 garbage reports here at this time of day, last 7 days?', { size: 24, weight: 800, anchor: 'middle' })
  // the split, in proportion: 59,821 quiet slots and 659 busy ones
  const q = N[1], b = N[22]
  const py = 404, ph = 92
  const total = 910
  const wq = Math.round(total * q.n / D.total), wb = Math.max(10, total - wq)
  const pqx = 100, pqw = 960, pbx = 1090, pbw = 410
  s += edge({ x: 700, y: qy + qh }, { x: pqx + pqw / 2, y: py }, { stroke: C.line2, sw: 2 }) + edge({ x: 900, y: qy + qh }, { x: pbx + pbw / 2, y: py }, { stroke: C.accent, sw: 2, opacity: 0.8 })
  s += T(596, qy + qh + 30, 'No', { size: 19, weight: 800, fill: C.muted, anchor: 'end' }) + T(1070, qy + qh + 18, 'Yes', { size: 19, weight: 800, fill: C.accent })
  s += R(pqx, py, pqw, ph, { rx: 12, fill: C.panel, stroke: C.line2 })
  s += R(pqx + 30, py + 14, wq, 24, { rx: 4, fill: 'url(#slotsDim)' })
  s += T(pqx + 30, py + 72, 'QUIET', { size: 15, weight: 900, fill: C.muted, ls: 1.6 })
  s += T(pqx + 112, py + 74, `${num(q.n)} slots`, { size: 27, weight: 800 })
  s += T(pqx + 330, py + 74, q.mean.toFixed(2), { size: 27, weight: 900, fill: C.muted }) + T(pqx + 402, py + 74, 'reports each', { size: 20, weight: 600, fill: C.muted })
  s += R(pbx, py, pbw, ph, { rx: 12, fill: 'rgba(255,181,71,0.07)', stroke: C.accent, sw: 1.6 })
  s += R(pbx + 30, py + 14, wb, 24, { rx: 3, fill: C.accent, filter: 'url(#glow)' })
  s += T(pbx + 30, py + 72, 'BUSY', { size: 15, weight: 900, fill: C.accent, ls: 1.6 })
  s += T(pbx + 92, py + 74, `${num(b.n)} slots`, { size: 27, weight: 800 })
  s += T(pbx + 222, py + 74, b.mean.toFixed(1), { size: 30, weight: 900, fill: C.accent }) + T(pbx + 272, py + 74, 'reports each', { size: 20, weight: 600, fill: C.fg })
  // again, inside each group: the rest of this tree, down to its 15 groups
  const leafY = 712
  const yOf = (d) => 536 + (d - 1) * 42
  const pos = { ...layout(1, (k) => 150 + k * 80, yOf, leafY), ...layout(22, (k) => 1166 + k * 88, yOf, leafY) }
  pos[1].y = py + ph; pos[22].y = py + ph
  for (const n of Object.values(N)) if (!n.leaf && n.id !== 0) s += edge(pos[n.id], pos[n.no]) + edge(pos[n.id], pos[n.yes])
  for (const n of Object.values(N)) {
    if (n.id === 0) continue
    const p = pos[n.id]
    if (n.leaf) s += R(p.x - 27, p.y - 2, 54, 26, { rx: 7, fill: heat(n.mean) })
    else if (n.id !== 1 && n.id !== 22) s += qmark(p)
  }
  s += T(pqx + pqw / 2 + 236, 580, 'Again, inside each group', { size: 21, weight: 800 })
  const first = pos[order(1)[0]], last = pos[28]
  s += T(first.x - 27, leafY + 56, '0.02', { size: 26, weight: 900, fill: C.muted }) + T(first.x + 36, leafY + 56, 'quietest group', { size: 19, weight: 700, fill: C.muted })
  s += T(last.x + 27, leafY + 56, '9.6', { size: 28, weight: 900, fill: C.accent, anchor: 'end' }) + T(last.x - 26, leafY + 56, 'busiest: festival days', { size: 19, weight: 700, fill: C.fg, anchor: 'end' })
  return frame(s + why([1]))
}

// ----------------------------------------------------------------------------- press 5: tonight goes down the tree
function frameB() {
  let s = head('Tonight’s report goes down the same questions.')
  const P = D.path.filter((p) => p.node !== undefined)
  const leafId = D.path[D.path.length - 1].leaf
  const onPath = new Set(P.map((p) => p.node))
  // tonight
  s += R(72, 150, 336, 44, { rx: 22, fill: 'rgba(255,181,71,0.10)', stroke: C.accent, sw: 1.6 })
  s += T(92, 179, 'TONIGHT', { size: 14, weight: 900, fill: C.accent, ls: 1.6 }) + T(176, 180, 'Bins · BCC Food Court', { size: 20, weight: 800 })
  // the same tree, bigger
  const leafY = 628
  const yOf = (d) => 330 + d * 60
  const pos = layout(0, (k) => 112 + k * 68, yOf, leafY)
  const root = pos[0]
  // the first question, again, with tonight's answer
  const qw = 700, qx = root.x - qw / 2 - 90, qy = 216, qh = 66
  s += R(qx, qy, qw, qh, { rx: 14, fill: C.glass, stroke: C.model, sw: 2 })
  s += T(qx + 24, qy + 41, 'More than 9 garbage reports here at this time of day, last 7 days?', { size: 20, weight: 800 })
  s += `<path d="M${root.x},${qy + qh} L${root.x},${root.y - 11}" stroke="${C.accent}" stroke-width="4.5"/>`
  s += R(qx + qw + 14, qy + 9, 208, 48, { rx: 24, fill: C.accent })
  s += T(qx + qw + 36, qy + 41, 'Tonight: 1', { size: 21, weight: 900, fill: C.accentInk }) + T(qx + qw + 202, qy + 41, '→ No', { size: 21, weight: 900, fill: C.accentInk, anchor: 'end' })
  for (const n of Object.values(N)) if (!n.leaf) for (const c of [n.no, n.yes]) {
    if (!(onPath.has(n.id) && (onPath.has(c) || c === leafId))) s += edge(pos[n.id], pos[c], { stroke: 'rgba(255,236,220,0.20)', sw: 1.6 })
  }
  for (const n of Object.values(N)) if (!n.leaf) for (const c of [n.no, n.yes]) {
    if (onPath.has(n.id) && (onPath.has(c) || c === leafId)) s += edge(pos[n.id], pos[c], { stroke: C.accent, sw: 4.5 })
  }
  for (const n of Object.values(N)) {
    const p = pos[n.id]
    if (n.leaf) s += R(p.x - 24, p.y - 2, 48, 26, { rx: 7, fill: n.id === leafId ? C.accent : heat(n.mean), opacity: n.id === leafId ? 1 : 0.6, filter: n.id === leafId ? 'url(#glow)' : undefined })
    else s += onPath.has(n.id) ? `<rect x="${p.x - 11}" y="${p.y - 11}" width="22" height="22" rx="6" fill="${C.accent}"/>` : qmark(p)
  }
  const first = pos[order(0)[0]], last = pos[28], lf = pos[leafId]
  s += T(root.x - 92, root.y + 10, 'No', { size: 16, weight: 800, fill: C.accent, anchor: 'end' }) + T(root.x + 92, root.y + 8, 'Yes', { size: 16, weight: 800, fill: C.haze })
  s += T(430, 179, 'TREE 1 OF 199', { size: 14.5, weight: 900, fill: C.model, ls: 1.6 })
  s += T(last.x + 24, leafY + 52, 'busy', { size: 16, weight: 800, fill: C.accent, anchor: 'end', opacity: 0.85 })
  s += T(first.x - 24, leafY + 52, 'quiet', { size: 16, weight: 800, fill: C.haze })
  // where tonight lands
  const cx = lf.x + 96, cy = 690, cw = 548
  s += `<path d="M${lf.x},${leafY + 26} L${lf.x},${cy + 29} L${cx},${cy + 29}" fill="none" stroke="${C.accent}" stroke-width="2.5"/>`
  s += R(cx, cy, cw, 58, { rx: 12, fill: 'rgba(255,181,71,0.10)', stroke: C.accent, sw: 1.8 })
  s += T(cx + 22, cy + 38, '5 questions', { size: 20, weight: 700, fill: C.muted }) + T(cx + 136, cy + 38, '→', { size: 22, weight: 800, fill: C.muted })
  s += T(cx + 170, cy + 39, num(N[leafId].n), { size: 31, weight: 900, fill: C.accent }) + T(cx + 266, cy + 38, 'past slots like tonight', { size: 22, weight: 800 })
  // right: 198 more trees, the answer, what it means
  const rx = 1236, rw = 296
  s += T(rx, 176, '198 MORE TREES CORRECT IT', { size: 14.5, weight: 900, fill: C.model, ls: 1.6 })
  const gx = rx, gy = 200, gw = rw, gh = 132
  const st = D.stair, ymax = 0.22
  const X = (k) => gx + (k / (st.length - 1)) * gw, Y = (v) => gy + gh - (v / ymax) * gh
  let d = `M${X(0)},${Y(st[0])}`
  for (let k = 1; k < st.length; k++) d += ` H${X(k)} V${Y(st[k])}`
  s += `<path d="M${gx},${gy + gh} H${gx + gw}" stroke="${C.line2}" stroke-width="1.2"/>`
  s += `<path d="${d} V${gy + gh} H${gx} Z" fill="rgba(184,156,255,0.13)"/><path d="${d}" fill="none" stroke="${C.model}" stroke-width="2.4" stroke-linejoin="round"/>`
  s += `<rect x="${X(st.length - 1) - 6}" y="${Y(st[st.length - 1]) - 6}" width="12" height="12" rx="4" fill="${C.accent}" filter="url(#soft)"/>`
  s += T(gx, gy + gh + 22, 'tree 1', { size: 15, weight: 700, fill: C.haze }) + T(gx + gw, gy + gh + 22, 'tree 199', { size: 15, weight: 700, fill: C.haze, anchor: 'end' })
  s += T(rx - 4, 468, '0.20', { size: 104, weight: 900, fill: C.accent })
  s += T(rx, 503, 'garbage reports expected', { size: 21, weight: 700 }) + T(rx, 529, 'here tonight', { size: 21, weight: 700 })
  const my = 578
  s += T(rx, my - 12, 'EXPECTED HERE', { size: 14.5, weight: 900, fill: C.haze, ls: 1.6 })
  s += R(rx - 16, my, rw + 32, 128, { rx: 12, fill: C.panel, stroke: C.line })
  const b1 = 0.0658, b2 = 0.2025, bwMax = 150
  s += T(rx, my + 30, 'An ordinary Monday here', { size: 17, weight: 700, fill: C.muted })
  s += R(rx, my + 40, bwMax * b1 / b2, 15, { rx: 4, fill: '#7A6A92' }) + T(rx + bwMax * b1 / b2 + 10, my + 54, '0.07', { size: 19, weight: 900, fill: C.muted })
  s += T(rx, my + 88, 'Tonight', { size: 17, weight: 700 })
  s += R(rx, my + 98, bwMax, 15, { rx: 4, fill: C.accent }) + T(rx + bwMax + 10, my + 112, '0.20', { size: 19, weight: 900, fill: C.accent })
  s += T(rx + rw + 2, my + 58, 'about', { size: 15, weight: 700, fill: C.muted, anchor: 'end' }) + T(rx + rw + 4, my + 102, '3×', { size: 50, weight: 900, fill: C.fg, anchor: 'end' })
  return frame(s + why([1, 2, 3]))
}

;(async () => {
  const out = process.argv[2] ? path.resolve(process.argv[2]) : here
  const local = path.join(here, 'node_modules/@fontsource/nunito/files')
  const fonts = fs.existsSync(local)
    ? `<style>${[500, 600, 700, 800, 900].map((w) => `@font-face{font-family:Nunito;font-weight:${w};src:url('file://${path.join(local, `nunito-latin-${w}-normal.woff2`)}') format('woff2');}`).join('')}</style>`
    : '<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@500;600;700;800;900&display=swap" rel="stylesheet">'
  const frames = { 'press4-grown': frameA(), 'press5-tonight': frameB() }
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: Number(process.env.DSF || 2) })
  for (const [name, svg] of Object.entries(frames)) {
    const f = path.join(out, `${name}.html`)
    fs.writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8">${fonts}<style>html,body{margin:0;background:#0C0A10}svg{display:block}</style></head><body>${svg}</body></html>`)
    await page.goto('file://' + f)
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(250)
    await page.screenshot({ path: path.join(out, `${name}.jpg`), type: 'jpeg', quality: 92 })
    fs.unlinkSync(f)
    console.log('wrote', name)
  }
  await browser.close()
})()
