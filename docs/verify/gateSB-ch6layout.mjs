import { startBrowser, newCtx, BASE, sleep, stateFile, ROOM, W, H, shot, res, save, check, ok, phone } from './gateSB-lib.mjs';
const b = await startBrowser({ gl: false }); const c = await newCtx(b, { storageState: stateFile() }); const p = await c.newPage();
await p.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
await p.getByRole('button', { name: /^Chapter 6/ }).click(); await sleep(3500);
await p.locator('#ch-6 .s-learn-row').scrollIntoViewIfNeeded(); await sleep(800);
const m = await p.evaluate(() => {
  const r = (e) => { const b = e.getBoundingClientRect(); return { x: Math.round(b.x), w: Math.round(b.width), right: Math.round(b.right) }; };
  const row = document.querySelector('#ch-6 .s-learn-row');
  const kids = [...row.children].map((k) => ({ ...r(k), scrollW: k.scrollWidth, clientW: k.clientWidth, cls: k.className }));
  const bt = document.querySelector('#ch-6 .md-backtest'); const svgs = [...bt.querySelectorAll('svg')].map((s) => ({ ...r(s) }));
  const learned = document.querySelector('#ch-6 .md-learned'); const lw = learned && r(learned);
  const grid = document.querySelector('#ch-6 .s-learn-grid') ? r(document.querySelector('#ch-6 .s-learn-grid')) : null;
  const cs = getComputedStyle(row);
  return { vw: innerWidth, row: r(row), cols: cs.gridTemplateColumns, kids, btSvgs: svgs, bt: r(bt), btScrollW: bt.scrollWidth, btClientW: bt.clientWidth, learned: lw, grid, display: cs.display };
});
console.log(JSON.stringify(m, null, 1));
await shot(p, 'ch6-bottom-row');
await b.close();
