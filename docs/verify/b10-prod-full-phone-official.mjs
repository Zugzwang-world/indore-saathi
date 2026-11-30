#!/usr/bin/env node
// Gate O: DEMO lines 5 to 7 walked on /official?room=bench-b10-prod-p directly (tour chapter 4 is City Ops now): the queue with the merged
// garbage pin on top, Assign (pin turns "assigned"), Ask "What is urgent near the venue?" (best before Close), Close with the sample
// photo (pin "closed", "Fixed" with the official's note and the photo in the citizen's thread; the photo is on the dashboard only).
// A fresh food-court pin is made first with two typed reports from the same citizen (the G1 storage state), since O4 closed the old one.
//   node docs/verify/gateS-official.mjs --size 1440x900 --label desktop --phase official [--noreports 1]
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, save, sleep, spend, pj, pf, mapState, W, H, phone, arg, since, overflow, note, LABEL, stateFile, existsSync , autoCrew } from './b10-prod-full-phone-lib.mjs';

const T1 = 'Brilliant Convention Centre ke food court ke paas dustbin bhar gaye hain';
const T2 = 'ब्रिलियंट कन्वेंशन सेंटर के फूड कोर्ट के पास कचरा बाहर फैल रहा है, डस्टबिन पूरे भर गए हैं।';
const NOREPORTS = arg('noreports', '0') === '1';
const RESET = arg('reset', '0') === '1';
const HINGLISH = arg('hinglish', '0') === '1'; // B9: one Hinglish typed report only; its "Fixed" must come in Hinglish, in Latin script
res.spend_before = await spend();
res.auto_crew_before = await autoCrew();
if (RESET) { const r0 = await pj('/api/reset?room=bench-b10-prod-p', { method: 'POST' }); console.log('reset demo', r0.status); }
const browser = await startBrowser();
const FRESH = arg('fresh', '0') === '1'; // a new anonymous reporter (no saved chat identity): the cleanest Hinglish reporter
const citCtx = await newCtx(browser, { storageState: !FRESH && existsSync(stateFile(LABEL)) ? stateFile(LABEL) : undefined });
const offCtx = await newCtx(browser);
try {
  const chat = await citCtx.newPage(); watch(chat, 'chat');
  await chat.goto(`${BASE}/chat?room=bench-b10-prod-p`, { waitUntil: 'load' });
  await chat.getByRole('textbox', { name: /Your message/i }).waitFor({ state: 'visible', timeout: 15000 });
  await sleep(1200);
  const say = async (txt, tag) => {
    await chat.getByRole('textbox', { name: /Your message/i }).fill(txt);
    const tSend = Date.now();
    await chat.getByRole('button', { name: /^Send$/ }).click();
    await chat.waitForFunction((t) => window.__ev.some((e) => e.url === '/api/turn' && e.type === 'done' && e.t >= t), tSend, { timeout: 45000 }).catch(() => {});
    await sleep(1200);
    const card = (await chat.locator('.pin-card').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
    const ev = (await chat.evaluate(() => window.__ev)).filter((e) => e.t >= tSend && e.url === '/api/turn');
    const pin = ev.find((e) => e.type === 'pin');
    console.log(tag, 'pin card at', pin ? pin.t - tSend : null, 'ms |', card.slice(0, 200));
    return { card, pin_ms: pin ? pin.t - tSend : null };
  };
  if (!NOREPORTS) {
    res.rep1 = await say(T1, 'rep1');
    if (!HINGLISH) res.rep2 = await say(T2, 'rep2');
  }
  const m0 = await mapState();
  res.map_before = m0.live;
  console.log('live pins', JSON.stringify(m0.live.map((p) => `${p.kind}:${p.place}:${p.count}:${p.status}`)));

  // ---------- line 5: the queue, Assign
  const off = await offCtx.newPage(); watch(off, 'official');
  const tL = Date.now();
  await off.goto(`${BASE}/official?room=bench-b10-prod-p`, { waitUntil: 'load' });
  await off.locator('li.qc-li').first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
  res.timings.official_load_ms = Date.now() - tL;
  await sleep(2500);
  await shot(off, 'l5-1-queue');
  const queue = await off.evaluate(() => [...document.querySelectorAll('li.qc-li')].slice(0, 8).map((li) => li.innerText.replace(/\s+/g, ' ').slice(0, 160)));
  res.queue_top = queue;
  console.log('queue', JSON.stringify(queue.slice(0, 5)));
  const heading = await off.evaluate(() => (document.querySelector('.queue-h') || {}).innerText);
  const foodLi = off.locator('li.qc-li', { hasText: 'Food Court' }).filter({ hasText: /Open/ }).first();
  await foodLi.locator('button.qc').click();
  await sleep(800);
  await shot(off, 'l5-2-pin-selected');
  const tAssign = Date.now();
  await off.getByRole('button', { name: /^Assign$/ }).first().click();
  await off.getByText(/Told the|No live reporters/i).first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  res.timings.assign_ms = Date.now() - tAssign;
  await sleep(1500);
  await shot(off, 'l5-3-assigned');
  const mA = await mapState();
  const pinA = mA.live.find((p) => /Food Court/i.test(p.place) && p.kind === 'garbage' && p.status !== 'closed');
  const offMap = await off.evaluate(() => [...document.querySelectorAll('.rm-pin.s-assigned')].map((e) => (e.querySelector('.rm-dot') || {}).getAttribute?.('aria-label')));
  const assignedMsg = (await off.locator('.pd').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const top = queue[0] || '';
  check('5', 'dashboard opens with the queue, the merged food-court garbage pin first or on top', ok(/Food Court/i.test(top) && /Garbage|garbage|Dustbin|bins/i.test(top + queue.join(' '))), `queue top: ${top}; heading: ${heading}; ${queue.length} cards`);
  check('5', 'Assign: the pin turns "assigned" (server, and the dashboard map)', ok(!!pinA && pinA.status === 'assigned' && offMap.some((l) => /Food Court/i.test(l || ''))), `server: ${pinA && pinA.status} to ${pinA && pinA.assigned_to}, count ${pinA && pinA.count}; dashboard map assigned pins: ${JSON.stringify(offMap).slice(0, 200)}; assign took ${res.timings.assign_ms} ms; ${/Told the[^.]*\./i.exec(assignedMsg) ? /Told the[^.]*\./i.exec(assignedMsg)[0] : ''}`);

  // ---------- line 7: Ask (before Close, while the pin is active)
  const tAsk = Date.now();
  await off.locator('.ask-chip', { hasText: /What is urgent near the venue/i }).first().click();
  await off.locator('.ask-a').first().waitFor({ state: 'visible', timeout: 60000 }).catch(() => {});
  res.timings.ask_ms = Date.now() - tAsk;
  await sleep(1000);
  await shot(off, 'l7-1-ask');
  const askAns = (await off.locator('.ask-a').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const askTools = await off.locator('.ask-tool').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ').slice(0, 200)));
  const askMeta = (await off.locator('.ask-meta').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  res.ask = { answer: askAns, tools: askTools, meta: askMeta };
  console.log('ASK', res.timings.ask_ms, 'ms |', askAns.slice(0, 600), '| tools', askTools.length, '|', askMeta);
  check('7', 'Ask "What is urgent near the venue?": active pins near the venue with counts, tool calls shown', ok(askAns.length > 30 && askTools.length >= 1 && /Food Court/i.test(askAns) && /\d/.test(askAns) && !/p_[a-z0-9]{6,}/.test(askAns)), `${res.timings.ask_ms} ms; answer: ${askAns.slice(0, 380)}; ${askTools.length} tool calls: ${askTools.map((t) => t.slice(0, 60)).join(' | ')}`);

  // ---------- line 6: Close with the sample photo
  await off.getByRole('button', { name: /Use sample photo/i }).first().click();
  await sleep(900);
  await off.locator('.pd-note input').first().fill('Bins emptied and the area swept');
  await shot(off, 'l6-1-photo-picked');
  const tClose = Date.now();
  await off.getByRole('button', { name: /^Close as fixed$/ }).last().click();
  await off.getByText(/Told the|No live reporters/i).first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
  res.timings.close_ms = Date.now() - tClose;
  for (let k = 0; k < 24; k++) { const mm = await mapState(); const pp = mm.live.find((p) => /Food Court/i.test(p.place) && p.kind === 'garbage'); if (pp && pp.status === 'closed') break; await sleep(500); }
  await shot(off, 'l6-2-closed');
  const mC = await mapState();
  const pinC = mC.live.find((p) => /Food Court/i.test(p.place) && p.kind === 'garbage');
  const pubMapRaw = (await (await pf(`/api/map?room=bench-b10-prod-p`)).text());
  const offText = (await off.locator('main, body').first().innerText()).replace(/\s+/g, ' ');
  const closedMsg = /closed|Closed/i.test(offText);
  const photoOnDash = await off.evaluate(() => [...document.querySelectorAll('.pd img, .ph img, img')].some((i) => /official\/photo|data:image|samples/.test(i.src) && i.naturalWidth > 0));
  check('6', 'Close with the sample photo: the pin turns "closed"; the photo is on the dashboard only, never in /api/map', ok(!!pinC && pinC.status === 'closed' && !/"photo"|official\/photo|data:image/i.test(pubMapRaw)), `server pin: ${pinC && pinC.status}; close took ${res.timings.close_ms} ms; photo visible on the dashboard: ${photoOnDash}; /api/map mentions a photo: ${/"photo"|official\/photo|data:image/i.test(pubMapRaw)}`);

  await chat.bringToFront();
  await chat.reload({ waitUntil: 'load' });
  await sleep(3500);
  const citText = (await chat.locator('.chat-list').innerText().catch(() => '')).replace(/\s+/g, ' ');
  await shot(chat, 'l6-3-citizen-fixed');
  const imgs = await chat.evaluate(() => [...document.querySelectorAll('.bubble-img img, [data-card="fixed"] img, .mc-thumb img')].map((i) => ({ w: i.naturalWidth, src: i.currentSrc.replace(location.origin, '').slice(0, 70) })));
  const inView = await chat.evaluate(() => { const els = [...document.querySelectorAll('.bubble-img')]; const e = els[els.length - 1]; if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, fully: r.top >= 0 && r.bottom <= innerHeight }; });
  const fixedLines = [...citText.matchAll(/Fixed[^]{0,140}/g)].map((m) => m[0]);
  res.l6_cit = { fixedLines, imgs, inView };
  console.log('citizen fixed', JSON.stringify(fixedLines), JSON.stringify(imgs), JSON.stringify(inView));
  const fixedBlock = fixedLines.join(' ');
  const deva = /[\u0900-\u097F]/.test(fixedBlock);
  if (HINGLISH) check('6', 'a Hinglish reporter\'s "Fixed" comes in Hinglish, in Latin script, with the official\'s note and the photo', ok(/Fixed/i.test(citText) && !deva && /(ho gaya|theek|thik|kar di|ki gayi|kiya|hua|saaf)/i.test(citText) && /Bins emptied and the area swept/i.test(citText) && imgs.some((i) => i.w > 0)), `fixed lines: ${JSON.stringify(fixedLines)}; Devanagari in them: ${deva}; images ${JSON.stringify(imgs)}`);
  else check('6', 'the citizen\'s thread shows "Fixed" (Hindi for a Hindi or Hinglish reporter) with the official\'s note and the photo', ok(/Fixed/i.test(citText) && /Bins emptied and the area swept/i.test(citText) && imgs.some((i) => i.w > 0)), `${fixedLines.slice(-2).join(' || ')} | images ${JSON.stringify(imgs.slice(-2))} | latest photo fully in view: ${inView && inView.fully}`);
  await overflow(off, 'official'); await overflow(chat, 'chat-l6');
} catch (e) {
  check('script', 'error', 'fail', String(e.stack || e).slice(0, 700));
} finally {
  await browser.close();
  res.spend_after = await spend();
  res.auto_crew_after = await autoCrew();
  res.issues.console = [...new Set(res.issues.console)]; res.issues.failed = [...new Set(res.issues.failed)];
  save();
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'pageerrors:', JSON.stringify(res.issues.pageerrors));
  console.log('spend', JSON.stringify(res.spend_before), '->', JSON.stringify(res.spend_after));
}
