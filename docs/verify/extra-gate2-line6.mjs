#!/usr/bin/env node
// Gate 2, line 6 with an English report: the closing notice reads "Fixed" only for an English reporter (a Hinglish or Hindi
// reporter gets the Hindi notice). Two model turns in all (one per size), in throwaway sandbox rooms t-vfy2g3 and t-vfy2g4.
//
//   node docs/verify/extra-gate2-line6.mjs [--url https://indore-saathi.vercel.app]
//
// Writes docs/verify/2026-11-26-extra-tour-gate2-line6.json and JPGs docs/verify/img/2026-11-26-extra-gate2-line6-*.jpg
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('url', 'https://indore-saathi.vercel.app');
const OUT = '/Users/hrishikesh/code/indore-saathi/docs/verify';
const EN = 'The road to the BCC parking is dark, the street lights are off';
const res = { url: BASE, at: new Date().toISOString(), checks: [] };
const check = (id, ok, detail) => { res.checks.push({ id, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'} ${id}: ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`); };
const browser = await launch();
for (const [W, H, phone, room] of [[1440, 900, false, 't-vfy2g3'], [390, 844, true, 't-vfy2g4']]) {
  const label = phone ? 'phone' : 'desktop';
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: phone, hasTouch: phone });
  const page = await ctx.newPage();
  const shot = (name) => page.screenshot({ path: join(OUT, `img/2026-11-26-extra-gate2-line6-${label}-${name}.jpg`), type: 'jpeg', quality: 60 }).catch(() => {});
  try {
    await fetch(`${BASE}/api/reset?room=${room}`, { method: 'POST' });
    await page.goto(`${BASE}/chat?room=${room}`, { waitUntil: 'load' });
    await page.getByText(EN).first().click();
    await page.locator('.pin-card').first().waitFor({ state: 'visible', timeout: 45000 });
    const card = (await page.locator('.pin-card').first().innerText()).replace(/\s+/g, ' ');
    await shot('1-citizen-pin');
    await page.goto(`${BASE}/official?room=${room}`, { waitUntil: 'load' });
    await page.locator('.queue-list .qc-li').first().waitFor({ state: 'visible', timeout: 20000 });
    await page.locator('.queue-list .qc-li:first-child .qc').first().click();
    await page.locator('.pd-assign').first().click();
    await page.getByText('Assigned to').first().waitFor({ state: 'visible', timeout: 20000 });
    const assigned = (await page.locator('.pd-done').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
    await page.getByRole('button', { name: 'Use sample photo' }).click();
    await page.locator('img[alt="Sample close photo"]').waitFor({ state: 'visible', timeout: 15000 });
    await page.getByPlaceholder('Bins emptied and the area swept').fill('Streetlights repaired and tested');
    await page.locator('.pd-close').first().click();
    await page.getByText('Closed as fixed').first().waitFor({ state: 'visible', timeout: 20000 });
    await page.waitForTimeout(1500);
    await shot('2-official-closed');
    const closedNote = (await page.locator('.pd-done').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
    await page.goto(`${BASE}/chat?room=${room}`, { waitUntil: 'load' });
    const fixed = await page.getByText('Fixed').first().waitFor({ state: 'visible', timeout: 30000 }).then(() => true, () => false);
    await page.waitForTimeout(1500);
    await shot('3-citizen-thread');
    const official = await page.locator('.row.official .bubble').allInnerTexts();
    const photoInChat = await page.locator('img[alt="Photo of the fix"]').count();
    check(`6 ${label}: an English reporter's thread shows "Fixed" with the official's note`, fixed && official.some((t) => /Fixed/i.test(t) && /Streetlights repaired/.test(t)), { official: official.map((t) => t.replace(/\s+/g, ' ')), assigned_notice: assigned, closed_notice: closedNote, card: card.slice(0, 160) });
    check(`6 ${label}: the close photo is in the citizen's thread`, photoInChat > 0, { images: photoInChat });
    const map = await (await fetch(`${BASE}/api/map?room=${room}&cb=${Date.now()}`)).json();
    const live = (map.pins || []).filter((p) => !p.simulated);
    const keys = [...new Set((map.pins || []).flatMap((p) => Object.keys(p)))];
    check(`6 ${label}: the public map says closed and carries no photo`, live.length === 1 && live[0].status === 'closed' && !keys.some((k) => /photo|image|img/i.test(k)), { live: live.map((p) => `${p.kind} ${p.status} x${p.count}`), keys: keys.join(', ') });
    await page.goto(`${BASE}/?room=${room}`, { waitUntil: 'load' });
    await page.locator('.pin.s-closed.live .pin-dot').first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
    await page.locator('.pin.s-closed.live .pin-dot').first().click({ force: true }).catch(() => {});
    await page.waitForTimeout(800);
    const imgs = await page.locator('.maplibregl-popup img, .pp img, .map-panel img').count();
    await shot('4-public-map');
    check(`6 ${label}: no photo is drawn on the public map or in its pop-up`, imgs === 0, { images_on_map_page: imgs });
  } catch (e) {
    check(`6 ${label}: script error`, false, String(e.message || e).split('\n')[0].slice(0, 300));
  }
  await fetch(`${BASE}/api/reset?room=${room}&seed=none`, { method: 'POST' }).catch(() => {});
  await ctx.close();
}
await browser.close();
writeFileSync(join(OUT, '2026-11-26-extra-tour-gate2-line6.json'), JSON.stringify(res, null, 2) + '\n');
console.log(`extra-gate2-line6: ${res.checks.filter((c) => c.ok).length}/${res.checks.length} checks pass`);
