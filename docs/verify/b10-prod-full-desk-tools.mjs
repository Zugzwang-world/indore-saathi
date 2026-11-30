#!/usr/bin/env node
// Gate S part A, S7 (the tools part): /map, /chat, /ops, /crew, /official, /memory, /how, /explore and /presenter open and work at the size, each with the
// "Back to the story" link (a bottom-left pill on a desktop, a small arrow tab on the left edge on a phone) that must not cover the page's own controls;
// one screenshot per page (and one scrolled to the bottom). Also: /tour?room=t-xxxxxx lands on /?room=t-xxxxxx. The only paid call is the chief's unasked
// opening in `demo` when /ops is opened first (desktop); the phone run finds it already opened.
//   vercel env run -- node docs/verify/gateS-tools.mjs --size 1440x900 --label desktop --phase tools
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, save, sleep, spend, autoCrew, pj, W, H, phone, overflow, LABEL, pointsScan } from './b10-prod-full-desk-lib.mjs';

const ROOM = 'bench-b10-prod-d';
res.spend_before = await spend();
res.auto_crew_before = await autoCrew();
const browser = await startBrowser();
const ctx = await newCtx(browser);

const BACK = async (page) => page.evaluate(() => {
  const back = document.querySelector('a.back-story');
  if (!back) return { present: false };
  const cs = getComputedStyle(back);
  const r = back.getBoundingClientRect();
  const vis = (el) => { const c = getComputedStyle(el); const b = el.getBoundingClientRect(); return c.display !== 'none' && c.visibility !== 'hidden' && Number(c.opacity) > 0.05 && b.width > 1 && b.height > 1; };
  const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
  const inter = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  const sels = 'button, a[href], input, textarea, select, summary, [role="button"], [role="tab"], [role="radio"], [role="checkbox"], [tabindex]:not([tabindex="-1"])';
  const controls = [...document.querySelectorAll(sels)].filter((el) => el !== back && !back.contains(el) && !el.contains(back) && el.tagName !== 'CANVAS' && vis(el)); // a full-bleed map canvas is the page's background, not a control
  const over = controls.map((el) => ({ el, b: el.getBoundingClientRect() })).filter(({ b }) => inter(r, b) > 6)
    .map(({ el, b }) => ({ tag: el.tagName.toLowerCase(), label: (el.getAttribute('aria-label') || el.innerText || el.getAttribute('title') || el.className || '').toString().replace(/\s+/g, ' ').slice(0, 50), px2: Math.round(inter(r, b)) }));
  const heads = [...document.querySelectorAll('h1, h2, h3, .title, [class*="title"], [class*="head"] p')].filter(vis).map((el) => ({ el, b: el.getBoundingClientRect() })).filter(({ b }) => inter(r, b) > 6)
    .map(({ el, b }) => ({ tag: el.tagName.toLowerCase(), text: (el.innerText || '').replace(/\s+/g, ' ').slice(0, 50), px2: Math.round(inter(r, b)) }));
  return { present: true, text: back.innerText.replace(/\s+/g, ' ').trim(), aria: back.getAttribute('aria-label'), href: back.getAttribute('href'), pos: cs.position, box: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }, vw: innerWidth, vh: innerHeight, onTop: !!hit && (hit === back || back.contains(hit)), overControls: over, overHeadings: heads, nControls: controls.length };
});

const PAGES = [
  ['map', `/map?room=${ROOM}`, async (p) => { await p.locator('.map-count b').first().waitFor({ state: 'visible', timeout: 20000 }); await sleep(2500); const n = await p.evaluate(() => ({ canvas: !!document.querySelector('canvas'), pins: document.querySelectorAll('.pin').length, header: (document.querySelector('.map-count') || {}).innerText })); return { pass: n.canvas && n.pins > 10, detail: n }; }],
  ['chat', `/chat?room=${ROOM}`, async (p) => { await p.getByRole('textbox', { name: /Your message/i }).waitFor({ state: 'visible', timeout: 20000 }); const n = { mic: await p.getByRole('button', { name: /Hold to talk/i }).count(), file: await p.getByRole('button', { name: 'Send an audio file' }).count(), chips: await p.locator('.chip, .suggest button, .suggestions button').count() }; return { pass: n.mic >= 1 && n.file >= 1, detail: n }; }],
  ['ops', `/ops?room=${ROOM}`, async (p) => { await p.locator('.oc-prop').first().waitFor({ state: 'visible', timeout: 40000 }).catch(() => {}); await sleep(2500); const t = (await p.locator('section.oc').innerText().catch(() => '')).replace(/\s+/g, ' '); return { pass: /Your top 3/i.test(t) && (await p.locator('.oc-prop').count()) >= 1 && /Approve/i.test(t), detail: { brief: /Your top 3/i.test(t), plan_cards: await p.locator('.oc-prop').count(), tonight: /Actions for tonight|TONIGHT/i.test(t) } }; }],
  ['crew', `/crew?room=${ROOM}&team=sanitation`, async (p) => { await p.locator('.cc-lang').waitFor({ state: 'visible', timeout: 20000 }); await sleep(1500); const t = (await p.locator('.cc-list').innerText().catch(() => '')).replace(/\s+/g, ' '); return { pass: t.length > 5 || (await p.locator('.cc-head').count()) > 0, detail: { list: t.slice(0, 160) } }; }],
  ['official', `/official?room=${ROOM}`, async (p) => { await p.locator('li.qc-li').first().waitFor({ state: 'visible', timeout: 20000 }); await sleep(2000); const n = await p.evaluate(() => ({ cards: document.querySelectorAll('li.qc-li').length, heading: (document.querySelector('.queue-h') || {}).innerText, canvas: !!document.querySelector('canvas') })); return { pass: n.cards > 3 && n.canvas, detail: n }; }],
  ['memory', `/memory?room=${ROOM}`, async (p) => { await sleep(4000); const t = (await p.locator('main, body').first().innerText()).replace(/\s+/g, ' '); return { pass: t.length > 400 && !/Something went wrong/i.test(t) && /model/i.test(t) && /(simulated|forecast)/i.test(t), detail: { chars: t.length, model_view: /model/i.test(t), simulated: /simulated/i.test(t), head: t.slice(0, 200), model_bits: (t.match(/.{0,50}(model|forecast).{0,60}/gi) || []).slice(0, 4) } }; }],
  ['how', `/how?room=${ROOM}`, async (p) => { await sleep(3500); const t = (await p.locator('main, body').first().innerText()).replace(/\s+/g, ' '); return { pass: t.length > 400 && !/Something went wrong/i.test(t), detail: { chars: t.length, head: t.slice(0, 200) } }; }],
  ['explore', `/explore?room=${ROOM}`, async (p) => { await p.locator('canvas').first().waitFor({ state: 'attached', timeout: 30000 }).catch(() => {}); await sleep(6000); const t = (await p.locator('body').innerText()).replace(/\s+/g, ' '); const n = { canvas: await p.locator('canvas').count(), stylised: /Stylised 3D, not to scale/i.test(t), loop_fallback: await p.locator('video').count(), head: t.slice(0, 220) }; return { pass: (n.canvas >= 1 || n.loop_fallback >= 1) && n.stylised, detail: n }; }],
  ['presenter', `/presenter?room=${ROOM}`, async (p) => { await p.getByRole('button', { name: 'Reset the demo room' }).waitFor({ state: 'visible', timeout: 20000 }); await sleep(1500); const auto = (await p.locator('[role="radiogroup"][aria-labelledby="auto-h"] [aria-checked="true"]').innerText().catch(() => '')).trim(); const steps = await p.locator('li.step').count(); const body = (await p.locator('body').innerText()).replace(/\s+/g, ' '); const sheet = await p.locator('li.step').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ').slice(0, 140))); return { pass: steps >= 6 && auto === 'Off' && /(Land|Explore|Report|Together|city acts|city learns|chapter)/i.test(body), detail: { steps, auto_crew_radio: auto, story_step: /Open the story/i.test(body), mentions_new_chapters: { explore: /Explore/i.test(body), report: /Report/i.test(body), together: /Together/i.test(body), acts: /city acts/i.test(body), learns: /city learns|learns/i.test(body) }, run_sheet: sheet } }; }],
];

try {
  for (const [name, path, works] of PAGES) {
    const page = await ctx.newPage();
    watch(page, name);
    const before = { c: res.issues.console.length, f: res.issues.failed.length, p: res.issues.pageerrors.length };
    const t0 = Date.now();
    try {
      await page.goto(`${BASE}${path}`, { waitUntil: 'load', timeout: 45000 });
      let w; try { w = await works(page); } catch (e) { w = { pass: false, detail: String(e).slice(0, 200) }; }
      const loadMs = Date.now() - t0;
      await shot(page, `${name}-1-top`);
      const ov = await overflow(page, name);
      const pts = await pointsScan(page, name);
      check('F7', `${name}: no points or coins anywhere on the page`, ok(pts.length === 0), JSON.stringify(pts));
      const back = await BACK(page);
      // the pill must not cover the page's controls, at the top of the page and after scrolling to the bottom
      await page.evaluate(() => { window.scrollTo(0, document.documentElement.scrollHeight); document.querySelectorAll('main, .oc-list, .chat-list, .cc-list').forEach((e) => { e.scrollTop = e.scrollHeight; }); });
      await sleep(500);
      const backEnd = await BACK(page);
      await shot(page, `${name}-2-bottom`);
      const errs = { console: res.issues.console.slice(before.c), failed: res.issues.failed.slice(before.f), pageerrors: res.issues.pageerrors.slice(before.p) };
      check('F7', `${name} opens and works`, ok(w.pass && !ov && errs.pageerrors.length === 0), { loadMs, works: w.detail, overflow: ov ? 'SIDEWAYS SCROLL' : 'none', errors: errs });
      const cover = (b) => (b.overControls || []).length;
      check('F7', `${name}: "Back to the story" is present, on top, in the right place and covers no control`, ok(back.present && back.onTop && cover(back) === 0 && cover(backEnd) === 0 && /Back to the story/i.test(back.aria || back.text) && (phone ? back.box.x <= 2 && back.box.w <= 60 : back.box.x < 40 && back.box.y > H - 80)),
        { text: back.text, aria: back.aria, href: back.href, box: back.box, viewport: `${back.vw}x${back.vh}`, onTop: back.onTop, overControlsTop: back.overControls, overControlsBottom: backEnd.overControls, overHeadingsTop: back.overHeadings, overHeadingsBottom: backEnd.overHeadings, controlsChecked: back.nControls });
      // the link works: it goes to / and the demo room travels along
      if (back.present) {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.locator('a.back-story').click();
        await sleep(1200);
        const u = new URL(page.url());
        check('F7', `${name}: "Back to the story" lands on the story (/) and keeps the demo room`, ok(u.pathname === '/' && u.searchParams.get('room') === ROOM), page.url().replace(BASE, ''));
        if (name === 'map') await shot(page, `${name}-3-back-on-story`);
      }
    } catch (e) {
      check('F7', `${name} opens and works`, 'fail', String(e.stack || e).slice(0, 400));
    }
    await page.close();
  }

  // /tour?room=t-xxxxxx lands on /?room=t-xxxxxx
  {
    const page = await ctx.newPage(); watch(page, 'tour');
    const room = 't-' + Math.random().toString(36).slice(2, 8);
    await page.goto(`${BASE}/tour?room=${room}`, { waitUntil: 'load' });
    await sleep(2500);
    const u = new URL(page.url());
    await shot(page, 'tour-redirect');
    const h1 = (await page.locator('h1').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
    check('F7', '/tour?room=t-xxxxxx lands on /?room=t-xxxxxx (the story, query kept)', ok(u.pathname === '/' && u.searchParams.get('room') === room && h1.length > 0), { landed: u.pathname + u.search, h1, sent: `/tour?room=${room}` });
    await page.goto(`${BASE}/tour?room=${room}&chapter=3`, { waitUntil: 'load' });
    await sleep(1500);
    const u2 = new URL(page.url());
    check('F7', '/tour?room=t-xxxxxx&chapter=3 keeps both parameters', ok(u2.pathname === '/' && u2.searchParams.get('room') === room && u2.searchParams.get('chapter') === '3'), u2.pathname + u2.search);
    await page.close();
  }
} catch (e) {
  check('script', 'error', 'fail', String(e.stack || e).slice(0, 700));
} finally {
  await browser.close();
  res.spend_after = await spend();
  res.auto_crew_after = await autoCrew();
  res.issues.console = [...new Set(res.issues.console)]; res.issues.failed = [...new Set(res.issues.failed)];
  save();
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'pageerrors:', JSON.stringify(res.issues.pageerrors));
  console.log('spend', JSON.stringify(res.spend_before), '->', JSON.stringify(res.spend_after), 'auto crew', res.auto_crew_before, '->', res.auto_crew_after);
}
