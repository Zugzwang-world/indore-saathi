#!/usr/bin/env node
// Gate O clean re-check (desktop, plus the phone for the last item): on a freshly reset `demo` with only the two food-court reports,
// (a) /ops first open at 1440x900: the brief's voice (a "Hear the brief" button, or playing), (b) /official's queue has the merged
// garbage pin on top, (c) an emergency report: is the Call 112 button fully visible above the composer after the reply, at both sizes.
//   vercel env run -- node docs/verify/gateO-recheck.mjs --size 1440x900 --label desktop --phase recheck
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, save, sleep, spend, pj, mapState, W, H, arg, overflow, note } from './gateO-lib.mjs';

const T1 = 'Brilliant Convention Centre ke food court ke paas dustbin bhar gaye hain';
const T2 = 'ब्रिलियंट कन्वेंशन सेंटर के फूड कोर्ट के पास कचरा बाहर फैल रहा है, डस्टबिन पूरे भर गए हैं।';
const EM = 'BCC ke parking mein ek aadmi behosh hokar gir gaya hai';
res.spend_before = await spend();
const r0 = await pj('/api/reset?room=demo', { method: 'POST' });
console.log('reset', r0.status);
const browser = await startBrowser();
const say = async (page, txt) => {
  await page.getByRole('textbox', { name: /Your message/i }).fill(txt);
  const t = Date.now();
  await page.getByRole('button', { name: /^Send$/ }).click();
  await page.waitForFunction((t0) => window.__ev.some((e) => e.url === '/api/turn' && e.type === 'done' && e.t >= t0), t, { timeout: 45000 }).catch(() => {});
  return t;
};
const callBtn = (page) => page.evaluate(() => {
  const a = [...document.querySelectorAll('a[href^="tel:"]')].pop();
  const list = document.querySelector('.chat-list');
  const comp = document.querySelector('.composer');
  if (!a) return null;
  const r = a.getBoundingClientRect(); const c = comp ? comp.getBoundingClientRect() : null; const l = list ? list.getBoundingClientRect() : null;
  return { btn: { top: Math.round(r.top), bottom: Math.round(r.bottom) }, composer_top: c ? Math.round(c.top) : null, list_bottom: l ? Math.round(l.bottom) : null, hidden_px: c ? Math.max(0, Math.round(r.bottom - c.top)) : null, list_scroll_left: list ? Math.round(list.scrollHeight - list.scrollTop - list.clientHeight) : null, fully_visible: c ? r.bottom <= c.top + 1 : null };
});
try {
  const citCtx = await newCtx(browser);
  const chat = await citCtx.newPage(); watch(chat, 'chat');
  await chat.goto(`${BASE}/chat?room=demo`, { waitUntil: 'load' });
  await chat.getByRole('textbox', { name: /Your message/i }).waitFor({ state: 'visible', timeout: 15000 });
  await sleep(1000);
  await say(chat, T1); await sleep(1500);
  await say(chat, T2); await sleep(1500);
  console.log('map', JSON.stringify((await mapState()).live.map((p) => `${p.place}:${p.count}`)));

  // (a) City Ops first open, fresh context (no tap, no storage)
  const opsCtx = await newCtx(browser);
  const ops = await opsCtx.newPage(); watch(ops, 'ops');
  const tOpen = Date.now();
  await ops.goto(`${BASE}/ops?room=demo`, { waitUntil: 'load' });
  const seen = {};
  const tw = Date.now();
  let st = {};
  while (Date.now() - tw < 20000) {
    st = await ops.evaluate(() => ({
      brief: /Your top 3/i.test((document.querySelector('section.oc') || {}).innerText || ''),
      plan: !!document.querySelector('.oc-prop'),
      hear: [...document.querySelectorAll('button')].some((b) => /Hear the brief/i.test((b.innerText || '') + ' ' + (b.getAttribute('aria-label') || ''))),
      playing: window.__aud.some((a) => a.ev === 'playing'),
      active: navigator.userActivation ? navigator.userActivation.hasBeenActive : null,
    }));
    for (const k of ['brief', 'plan', 'hear', 'playing']) if (st[k] && seen[k] == null) seen[k] = Date.now() - tOpen;
    if (seen.brief != null && seen.plan != null && (seen.hear != null || seen.playing != null)) break;
    await sleep(150);
  }
  await sleep(800);
  await shot(ops, 'a-ops-open');
  const txt = (await ops.locator('section.oc').innerText()).replace(/\s+/g, ' ');
  check('O1', "desktop: brief lists the food-court pin first with its count; the brief's voice is offered or plays", ok(/Your top 3 right now: 1\. [^.]*Food Court \(reports: 2\)/i.test(txt) && (seen.hear != null || seen.playing != null)), { ms: seen, user_activation: st.active, top3: (/Your top 3[^]{0,260}/i.exec(txt) || [''])[0] });
  await overflow(ops, 'ops-recheck');

  // (b) /official queue
  const offCtx = await newCtx(browser);
  const off = await offCtx.newPage(); watch(off, 'official');
  await off.goto(`${BASE}/official?room=demo`, { waitUntil: 'load' });
  await off.locator('li.qc-li').first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
  await sleep(2000);
  await shot(off, 'b-queue');
  const q = await off.evaluate(() => [...document.querySelectorAll('li.qc-li')].slice(0, 4).map((li) => li.innerText.replace(/\s+/g, ' ').slice(0, 150)));
  check('5', 'desktop: the queue opens with the merged food-court garbage pin (2 reports) on top', ok(/Food Court/i.test(q[0] || '') && /2 reports/.test(q[0] || '') && !/simulated/i.test(q[0] || '')), q.slice(0, 3));
  // (b2) tap path (code only, no AI): Approve and dispatch in City Ops, then /official shows the same tasks and links to /ops
  await ops.bringToFront();
  await ops.getByRole('button', { name: /Approve and dispatch/i }).first().click();
  await ops.waitForFunction(() => /Sanitation: on it/.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {});
  await sleep(1500);
  await off.reload({ waitUntil: 'load' });
  await off.locator('li.qc-li').first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
  await sleep(2500);
  await off.locator('.ov-tasks').first().scrollIntoViewIfNeeded().catch(() => {});
  await shot(off, 'b2-official-tasks');
  const tasksSection = (await off.locator('.ov-tasks').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const cityOpsLink = await off.evaluate(() => [...document.querySelectorAll('a')].filter((a) => /City Ops/i.test(a.innerText) && /\/ops/.test(a.getAttribute('href') || '')).map((a) => a.getAttribute('href')));
  res.official_tasks = { section: tasksSection.slice(0, 400), links: cityOpsLink };
  check('O7', '/official?room=demo shows the same tasks (sweepers, patrol, volunteers) and links to /ops', ok(/sweepers/i.test(tasksSection) && /patrol/i.test(tasksSection) && /volunteers/i.test(tasksSection) && cityOpsLink.length > 0), { tasks: tasksSection.slice(0, 300), links: cityOpsLink });

  // (c) the emergency's Call 112 button, desktop then phone
  await chat.bringToFront();
  const tE = await say(chat, EM);
  await sleep(9000);
  const dBtn = await callBtn(chat);
  await shot(chat, 'c-emergency-desktop');
  console.log('desktop call btn', JSON.stringify(dBtn));
  check('O5', 'desktop: the Call 112 button is fully visible above the composer 9 s after the reply', ok(dBtn && dBtn.fully_visible), dBtn);

  const pCtx = await newCtx(browser, { w: 390, h: 844, mobile: true });
  const pchat = await pCtx.newPage(); watch(pchat, 'chat-phone');
  await pchat.goto(`${BASE}/chat?room=demo`, { waitUntil: 'load' });
  await pchat.getByRole('textbox', { name: /Your message/i }).waitFor({ state: 'visible', timeout: 15000 });
  await sleep(800);
  await say(pchat, EM);
  await sleep(9000);
  const pBtn = await callBtn(pchat);
  await shot(pchat, 'c-emergency-phone');
  console.log('phone call btn', JSON.stringify(pBtn));
  check('O5', 'phone: the Call 112 button is fully visible above the composer 9 s after the reply', ok(pBtn && pBtn.fully_visible), pBtn);
} catch (e) {
  check('script', 'error', 'fail', String(e.stack || e).slice(0, 700));
} finally {
  await browser.close();
  res.spend_after = await spend();
  res.issues.console = [...new Set(res.issues.console)]; res.issues.failed = [...new Set(res.issues.failed)];
  save();
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'pageerrors:', JSON.stringify(res.issues.pageerrors));
  console.log('official tasks', JSON.stringify(res.official_tasks));
  console.log('spend', JSON.stringify(res.spend_before), '->', JSON.stringify(res.spend_after));
}
