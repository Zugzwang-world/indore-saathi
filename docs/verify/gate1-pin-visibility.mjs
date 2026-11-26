#!/usr/bin/env node
// Is the live food-court pin visible to a judge on the map? Probes the demo room as left by gate1-run.mjs (a live pin with count 2).
// Report-only: reads the map, never writes. Output: JSON on stdout and JPGs docs/verify/img/gate1-<stamp>-pinvis-*.jpg
import { join } from 'node:path';
import { launch } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('url', 'https://indore-saathi.vercel.app');
const STAMP = arg('stamp', 'x');
const OUT = '/Users/hrishikesh/code/indore-saathi/docs/verify/img';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const j = await (await fetch(`${BASE}/api/map?room=demo&cb=${Date.now()}`)).json();
const live = j.pins.filter((p) => !p.simulated);
console.log('live pins on server:', JSON.stringify(live.map((p) => ({ id: p.id, place: p.place_name, count: p.count, lat: p.lat, lon: p.lon }))));
if (!live.length) { console.log('no live pin; run gate1-run.mjs first'); process.exit(1); }
const pin = live[0];

const browser = await launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();

const probe = (label) => page.evaluate((label) => {
  const el = [...document.querySelectorAll('.pin.live')][0];
  if (!el) return { label, found: false };
  const dot = el.querySelector('.pin-dot'); const r = dot.getBoundingClientRect();
  const cx = r.x + r.width / 2, cy = r.y + r.height / 2;
  const top = document.elementFromPoint(cx, cy);
  const topPin = top && top.closest('.pin');
  const onScreen = cx > 0 && cy > 0 && cx < innerWidth && cy < innerHeight;
  // how many pins overlap the live pin's box
  const overlaps = [...document.querySelectorAll('.pin')].filter((p) => p !== el).filter((p) => { const b = p.querySelector('.pin-dot').getBoundingClientRect(); return Math.abs(b.x - r.x) < 26 && Math.abs(b.y - r.y) < 26; }).map((p) => p.className + ' | ' + (p.querySelector('.pin-dot').getAttribute('aria-label') || '').slice(0, 70));
  const zi = (e) => getComputedStyle(e.closest('.maplibregl-marker') || e).zIndex;
  return { label, found: true, centre: { x: Math.round(cx), y: Math.round(cy) }, onScreen, topElementAtCentre: topPin ? topPin.className : (top ? top.className : null), liveIsOnTop: topPin === el, liveZ: zi(el), overlappingPins: overlaps, overlappingZ: [...document.querySelectorAll('.pin')].filter((p) => p !== el).filter((p) => { const b = p.querySelector('.pin-dot').getBoundingClientRect(); return Math.abs(b.x - r.x) < 26 && Math.abs(b.y - r.y) < 26; }).map(zi) };
}, label);

const out = [];
// 1. default view
await page.goto(`${BASE}/?room=demo`, { waitUntil: 'load' });
await page.locator('.pin.live .pin-dot').first().waitFor({ state: 'attached', timeout: 20000 });
await sleep(3000);
out.push(await probe('default view'));
await page.screenshot({ path: join(OUT, `gate1-${STAMP}-pinvis-1-default.jpg`), type: 'jpeg', quality: 70 });

// 2. the "See it on the live map" focus link from the chat card
await page.goto(`${BASE}/?room=demo&pin=${pin.id}`, { waitUntil: 'load' });
await page.locator('.pin.live .pin-dot').first().waitFor({ state: 'attached', timeout: 20000 });
await sleep(5000);
out.push(await probe('focus link (?pin=)'));
await page.screenshot({ path: join(OUT, `gate1-${STAMP}-pinvis-2-focus-link.jpg`), type: 'jpeg', quality: 70 });
const popup = await page.locator('.maplibregl-popup, .pin-popup, .pp').first().innerText().catch(() => '');
out.push({ label: 'focus link popup text', popup: popup.replace(/\s+/g, ' ').slice(0, 300) });

// 3. the Fly from Rajwada to the venue button
await page.goto(`${BASE}/?room=demo`, { waitUntil: 'load' });
await page.locator('.pin.live .pin-dot').first().waitFor({ state: 'attached', timeout: 20000 });
await sleep(2000);
await page.getByRole('button', { name: /Fly from Rajwada to the venue/ }).click();
await sleep(14000);
out.push(await probe('after Fly from Rajwada to the venue'));
await page.screenshot({ path: join(OUT, `gate1-${STAMP}-pinvis-3-fly.jpg`), type: 'jpeg', quality: 70 });

console.log(JSON.stringify(out, null, 2));
await browser.close();
