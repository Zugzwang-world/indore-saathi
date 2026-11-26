#!/usr/bin/env node
// Re-walk of the gate 3 fixes, item 3 (DEMO line 13): /presenter at a true 390x844 and at 1440x900. No turn, no write, no reset.
// "True" width: everything is measured against the SET width W, never against innerWidth, because under mobile emulation the layout
// viewport grows to fit an overflowing page (innerWidth then equals the content, which hides the very bug).
//   node gate3fix-presenter.mjs --stamp 20261127-0400
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('url', 'https://indore-saathi.vercel.app');
const STAMP = arg('stamp', '20261127-0400');
const OUT = '/Users/hrishikesh/code/indore-saathi/docs/verify';
mkdirSync(join(OUT, 'img'), { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const res = { url: BASE, started: new Date().toISOString(), checks: [], issues: { console: [], failed: [] } };
const check = (id, ok, detail) => { res.checks.push({ id, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'} ${id}: ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`); };
const watch = (page, tag) => {
  page.on('console', (m) => { if (m.type() === 'error') res.issues.console.push(`${tag}: ${m.text().slice(0, 200)}`); });
  page.on('pageerror', (e) => res.issues.console.push(`${tag} uncaught: ${String(e.message).slice(0, 200)}`));
  page.on('response', (r) => { if (r.status() >= 400) res.issues.failed.push(`${tag}: HTTP ${r.status()} ${r.url().slice(0, 140)}`); });
};
const browser = await launch({});
try {
  for (const [label, W, H, mobile] of [['phone', 390, 844, true], ['desktop', 1440, 900, false]]) {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
    const pg = await ctx.newPage(); watch(pg, `${label}-presenter`);
    await pg.goto(`${BASE}/presenter`, { waitUntil: 'load' });
    await pg.locator('.lights .light').first().waitFor({ state: 'visible', timeout: 15000 });
    await sleep(2000);
    const m = await pg.evaluate((W) => {
      const de = document.documentElement;
      const before = window.scrollX;
      window.scrollTo(120, 0);
      const scrolled = window.scrollX;
      window.scrollTo(0, 0);
      const off = [...document.querySelectorAll('body *')].map((e) => ({ e, r: e.getBoundingClientRect() })).filter(({ r }) => r.width > 0 && r.right > W + 0.5)
        .slice(0, 8).map(({ e, r }) => `${e.tagName.toLowerCase()}${typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).join('.') : ''} right=${Math.round(r.right * 10) / 10}`);
      const steps = [...document.querySelectorAll('.steps > li')].map((li) => { const r = li.getBoundingClientRect(); return { left: Math.round(r.left), right: Math.round(r.right * 10) / 10, w: Math.round(r.width * 10) / 10 }; });
      const vv = window.visualViewport;
      return { set_width: W, scrollWidth_html: de.scrollWidth, scrollWidth_body: document.body.scrollWidth, clientWidth_html: de.clientWidth, innerWidth: window.innerWidth, visualViewport_width: vv ? Math.round(vv.width * 10) / 10 : null, visualViewport_scale: vv ? vv.scale : null,
        scrollX_before: before, scrollX_after_scrollTo_120: scrolled, widest_right_edge: Math.max(...[...document.querySelectorAll('body *')].map((e) => e.getBoundingClientRect().right)), offenders_past_set_width: off, step_cards: steps };
    }, W);
    const noOver = m.scrollWidth_html <= W + 1 && m.scrollWidth_body <= W + 1 && m.scrollX_after_scrollTo_120 === 0 && m.offenders_past_set_width.length === 0 && m.step_cards.every((s) => s.right <= W + 0.5);
    res[`presenter_${label}`] = m;
    await pg.screenshot({ path: join(OUT, `img/gate3fix-presenter-${STAMP}-${label}.jpg`), type: 'jpeg', quality: 70 });
    check(`item 3 ${label} ${W}x${H}: /presenter has no horizontal scroll (measured against the set width ${W}: scrollWidth ${m.scrollWidth_html}, scrollX after scrollTo(120) ${m.scrollX_after_scrollTo_120}, widest edge ${Math.round(m.widest_right_edge)}, step cards right edges ${m.step_cards.map((s) => s.right).join('/')})`, noOver, m);
    await ctx.close();
  }
} catch (e) {
  check('script error', false, String(e.stack || e).slice(0, 700));
} finally {
  await browser.close();
  res.finished = new Date().toISOString();
  res.issues.console = [...new Set(res.issues.console)];
  res.issues.failed = [...new Set(res.issues.failed)];
  const p = join(OUT, `gate3fix-presenter-${STAMP}.json`);
  writeFileSync(p, JSON.stringify(res, null, 2) + '\n');
  console.log(`gate3fix-presenter: ${res.checks.filter((c) => c.ok).length}/${res.checks.length} pass; data ${p}`);
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed));
}
