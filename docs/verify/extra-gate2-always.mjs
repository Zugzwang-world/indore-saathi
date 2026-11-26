#!/usr/bin/env node
// Gate 2, the "always" lines that verify.mjs measures too coarsely (no model call, no spend):
//   12  / shows the QR card on desktop and the "Talk to Saathi" button on a phone; the QR encodes /chat; the button opens /chat
//   13  /presenter: one tap resets the demo room; the API then holds no live pin, now and 6 seconds later
//
//   node docs/verify/extra-gate2-always.mjs [--url https://indore-saathi.vercel.app]
//
// Writes docs/verify/2026-11-26-extra-tour-gate2-always.json and JPGs docs/verify/img/2026-11-26-extra-gate2-always-*.jpg
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { launch } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('url', 'https://indore-saathi.vercel.app');
const OUT = '/Users/hrishikesh/code/indore-saathi/docs/verify';
const res = { url: BASE, at: new Date().toISOString(), checks: [] };
const check = (id, ok, detail) => { res.checks.push({ id, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'} ${id}: ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const demoLive = async () => {
  const r = await fetch(`${BASE}/api/map?room=demo&cb=${Date.now()}`);
  const j = await r.json();
  const pins = j.pins || [];
  return { pins: pins.length, live: pins.filter((p) => !p.simulated).map((p) => `${p.kind} at ${p.place_name} x${p.count}`) };
};
const QRCode = createRequire('/Users/hrishikesh/code/indore-saathi/web/package.json')('qrcode');
const d = (s) => (s.match(/<path[^>]* d="([^"]+)"/g) || []).join('|');

const browser = await launch();
for (const [W, H, phone] of [[1440, 900, false], [390, 844, true]]) {
  const label = phone ? 'phone' : 'desktop';
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: phone, hasTouch: phone });
  const page = await ctx.newPage();
  const shot = (name) => page.screenshot({ path: join(OUT, `img/2026-11-26-extra-gate2-always-${label}-${name}.jpg`), type: 'jpeg', quality: 60 }).catch(() => {});

  // ---- 12 ----
  await page.goto(`${BASE}/`, { waitUntil: 'load' });
  await page.locator('.map-count b').first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  const qrVisible = await page.locator('.qr-card').isVisible();
  const ctaVisible = await page.locator('.phone-cta').isVisible();
  await shot('12-home');
  check(`12 ${label}: ${phone ? 'the "Talk to Saathi" button shows and the QR card does not' : 'the QR card shows and the phone button does not'}`,
    phone ? ctaVisible && !qrVisible : qrVisible && !ctaVisible, { qrVisible, ctaVisible });
  if (!phone) {
    const expectSvg = await QRCode.toString(`${BASE}/chat`, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#1d2433', light: '#ffffff' } });
    const domSvg = await page.evaluate(() => document.querySelector('.qr-card .qr')?.innerHTML ?? '');
    check('12 desktop: the QR picture is the library\'s QR for the /chat URL (compared, not scanned)', Boolean(domSvg) && d(domSvg) === d(expectSvg), { expected: `${BASE}/chat` });
    check('12 desktop: the card offers "Try Saathi in this browser" to /chat', (await page.getByRole('link', { name: 'Try Saathi in this browser' }).getAttribute('href')) === '/chat', 'href /chat');
  } else {
    const talk = page.getByRole('link', { name: 'Talk to Saathi' });
    check('12 phone: the button reads "Talk to Saathi"', (await talk.count()) > 0, await talk.first().innerText().catch(() => ''));
    await talk.first().click();
    await page.waitForURL(/\/chat/, { timeout: 10000 }).catch(() => {});
    check('12 phone: the button opens /chat', new URL(page.url()).pathname === '/chat', page.url());
    await shot('12-opened-chat');
  }

  // ---- 13 ----
  await page.goto(`${BASE}/presenter`, { waitUntil: 'load' });
  await page.getByRole('button', { name: 'Reset the demo room' }).click();
  await page.getByText('Reset at').first().waitFor({ state: 'visible', timeout: 20000 });
  const resetText = (await page.locator('.pr-result').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  await shot('13-presenter-after-reset');
  const now = await demoLive();
  await sleep(6000);
  const later = await demoLive();
  check(`13 ${label}: after one tap the demo room holds only the seed (no live pin, now and 6 s later)`, now.live.length === 0 && later.live.length === 0, { resetText: resetText.slice(0, 160), now, later });
  await page.goto(`${BASE}/?room=demo`, { waitUntil: 'load' });
  await page.locator('.map-count').first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  await sleep(2500);
  const mapText = (await page.locator('.map-count').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const livePinsOnMap = await page.locator('.pin.live').count();
  await shot('13-map-after-reset');
  check(`13 ${label}: the demo map shows only simulated pins afterwards`, livePinsOnMap === 0, { header: mapText, live_pin_markers: livePinsOnMap });
  await ctx.close();
}
await browser.close();
writeFileSync(join(OUT, '2026-11-26-extra-tour-gate2-always.json'), JSON.stringify(res, null, 2) + '\n');
console.log(`extra-gate2-always: ${res.checks.filter((c) => c.ok).length}/${res.checks.length} checks pass`);
