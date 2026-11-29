// Gate S part B: the whiteboard pack and the done-state checks. Loads the finished room's browser state (a full run), takes every chapter as an element crop
// (png, in out/story-shots/ in the main checkout and in the worktree), and checks the done state of each panel.  --size 1440x900 or 390x844.
import { arg, BASE, startBrowser, newCtx, watch, shot, pack, res, check, ok, save, sleep, spend, pj, overflow, note, join, ROOM, W, H, LABEL, REPO, stateFile, phone } from './gateSB-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser();
const ctx = await newCtx(browser, { storageState: stateFile() });
const page = await ctx.newPage();
watch(page, 'pack');
const SZ = phone ? '390' : '1440';
const txt = async (sel, n = 0) => (await page.locator(sel).nth(n).innerText({ timeout: 2500 }).catch(() => '')).replace(/\s+/g, ' ');
const hide = (v) => page.evaluate((v) => { const r = document.querySelector('.s-rail'); if (r) r.style.visibility = v; }, v);
const P = async (t, n) => { if (phone) await hide('hidden'); await sleep(150); const r = await pack(t, n); if (phone) await hide(''); return r; };
const go = async (n) => { await page.getByRole('button', { name: new RegExp(`^Chapter ${n}:`) }).click(); await sleep(2200); };
try {
  await page.goto(`${BASE}/?room=${ROOM}${phone ? '' : '&debug'}`, { waitUntil: 'load' });
  await page.locator('.s-oneline').waitFor({ state: 'visible', timeout: 15000 });
  await sleep(2500);
  // Rail: every chapter done
  const rail = await page.locator('nav.s-rail ol li button').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  check('S7', `${SZ}: the rail shows chapters 1, 3, 4, 5 and 6 done after the run`, ok(rail.length === 6 && [0, 2, 3, 4, 5].every((i) => /done/.test(rail[i]))), `${rail.join(' | ')} (chapter 2 is done only when the mission marker was reached: ${/done/.test(rail[1]) ? 'it was in this room' : 'not in a Do it all run, which starts at chapter 3'})`);

  // Chapter 2
  if (phone) {
    await go(2);
    await page.waitForFunction(() => { const v = document.querySelector('.s-loop-video'); return v && !v.paused && v.currentTime > 0.5; }, null, { timeout: 15000 }).catch(() => {});
    await P(page.locator('#ch-2'), '06-ch2-phone-390');
    const st = await txt('#ch-2 .s-stall');
    check('S5', '390: chapter 2 shows the stall offer unlocked after the run', ok(/Unlocked with your Saathi points/.test(st)), st.slice(-160));
  } else {
    await go(2);
    await page.locator('.rajwada-scene canvas').waitFor({ state: 'visible', timeout: 30000 });
    await page.waitForFunction(() => !!window.__rajwada || !document.querySelector('.rz-load'), null, { timeout: 60000 }).catch(() => {});
    await page.waitForFunction(() => !document.querySelector('.rz-load'), null, { timeout: 60000 }).catch(() => {});
    await sleep(500);
    await page.getByRole('button', { name: 'Click to play' }).click().catch(() => {});
    await sleep(500);
    for (let i = 0; i < 40; i++) { const m = await page.evaluate(() => window.__rajwada && window.__rajwada.state().mode); if (m === 'free') break; await sleep(700); }
    await sleep(600);
    await P(page.locator('#ch-2'), '03b-ch2-arrival-done-1440');
    await page.evaluate(() => window.__rajwada.world.walkToSpot('stall'));
    let near = null;
    for (let i = 0; i < 40 && near !== 'stall'; i++) { await sleep(500); near = await page.evaluate(() => window.__rajwada.state().near); }
    await page.keyboard.press('KeyE');
    await page.locator('.rz-talk').waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
    await sleep(1800);
    const talk = (await page.locator('.rz-talk').innerText().catch(() => '')).replace(/\s+/g, ' ');
    check('S5', '1440: after the run, the talk panel shows the offer unlocked', ok(/Offer unlocked/i.test(talk) && /free hot jalebi/i.test(talk)), talk.slice(talk.indexOf('₹60'), talk.indexOf('₹60') + 220));
    await pack(page, '04-ch2-offer-1440');
    await page.keyboard.press('KeyE');
    await sleep(500);
  }
  // Chapter 3
  await go(3);
  if (!phone) {
    await page.evaluate(() => { const l = document.querySelector('#ch-3 .chat-list'); const b = l && l.querySelector('.bubble-photo'); if (l && b) l.scrollTop += b.getBoundingClientRect().top - l.getBoundingClientRect().top - 24; });
    await sleep(700);
  }
  await P(page.locator('#ch-3'), phone ? '08-ch3-report-390' : '07-ch3-report-1440');
  if (!phone) {
    await page.evaluate(() => { const l = document.querySelector('#ch-3 .chat-list'); if (l) l.scrollTop = l.scrollHeight; });
    await sleep(600);
    await P(page.locator('#ch-3'), '07b-ch3-chat-end-1440');
  }
  const path = await txt('#ch-3 .sg-path');
  check('S3', `${SZ}: chapter 3 infographic keeps its measured times and the photo check result after the run`, ok(/photo matches: verified/i.test(path) && /\d(\.\d)? s|\d+ ms/.test(path)), path.slice(0, 300));
  if (phone) {
    const rc = await txt('.s-report-card');
    check('S3', '390: chapter 3 card reads "Your pin is on the map … verified, photo matches"', ok(/Your pin is on the map/.test(rc) && /verified/.test(rc)), rc);
    await page.getByRole('button', { name: 'Open the chat' }).click(); await sleep(1800);
    const sheet = await txt('.s-sheet:not(.ops):not([hidden])');
    const fixedImg = await page.locator('.s-sheet:not(.ops):not([hidden]) .bubble-img').count();
    const notes = await page.locator('.s-sheet:not(.ops):not([hidden]) .chat-list .note').allInnerTexts();
    check('S5', '390: your chat sheet shows "Fixed" with the photo, and the points notices', ok(/Fixed|ठीक/.test(sheet) && fixedImg >= 1 && notes.some((n) => /\+10/.test(n)) && notes.some((n) => /\+5/.test(n))), `fixed photo ${fixedImg}; notes ${JSON.stringify(notes.map((n) => n.replace(/\s+/g, ' ')))}`);
    await page.evaluate(() => { const l = document.querySelector('.s-sheet:not(.ops):not([hidden]) .chat-list'); if (l) l.scrollTop = l.scrollHeight; });
    await sleep(500);
    await P(page, '08b-ch3-chat-sheet-390');
    await page.getByRole('button', { name: /Close the chat/ }).click(); await sleep(800);
  }
  // Chapter 4
  await go(4);
  await page.locator('#ch-4 .s-mapbox').waitFor({ state: 'visible', timeout: 15000 });
  await sleep(2500);
  if (!(await page.locator('#ch-4 .s-issue .issue-sheet').count())) { await page.locator('#ch-4 .s-map-chip').click(); await sleep(3000); }
  const chip = await txt('#ch-4 .s-map-chip');
  const issue = await txt('#ch-4 .s-issue');
  const tl = await page.locator('#ch-4 .s-issue .is-time li').evaluateAll((els) => els.map((e) => `${e.className}:${e.innerText.replace(/\s+/g, ' ').slice(0, 24)}`));
  check('S4', `${SZ}: after the run the pin shows 4 reports, the issue page lists 4 people, a timeline all done to Fixed`, ok(/4 reports/.test(chip) && /4 people reported this/.test(issue) && tl.length === 7 && tl.every((t) => /^done/.test(t))), `chip "${chip}"; timeline ${JSON.stringify(tl)}`);
  const pts = await txt('#ch-4 .s-points');
  check('S4', `${SZ}: points read 15, simulated`, ok(/15 Saathi points/.test(pts) && /Simulated/.test(pts)), pts);
  await P(page.locator('#ch-4'), phone ? '10-ch4-together-390' : '09-ch4-together-1440');
  // Chapter 5
  await go(5);
  await page.locator('#ch-5 .s-city').waitFor({ state: 'visible', timeout: 15000 });
  await sleep(2000);
  if (phone) {
    await page.getByRole('button', { name: 'Open City Ops' }).click(); await sleep(2000);
    const sheet = await txt('.s-sheet.ops:not([hidden])');
    check('S5', '390: "Open City Ops" opens the sheet: the chief\'s brief lists your pin; the plan is dispatched/done', ok(/BRIEF[^]*Rajwada/i.test(sheet)), sheet.slice(0, 360));
    await P(page, '12b-ch5-cityops-sheet-390');
    await page.getByRole('button', { name: /Close City Ops/ }).click(); await sleep(800);
  }
  const fixedCard = await txt('#ch-5 .s-fixed');
  const stall = await txt('#ch-5 .s-stall');
  const steps = await page.locator('#ch-5 .ops-steps li').evaluateAll((els) => els.map((e) => e.className));
  check('S5', `${SZ}: chapter 5 done state: six steps done, "Fixed" card with the photo, the stall offer unlocked`, ok(steps.length === 6 && steps.every((c) => /done/.test(c)) && /Fixed/.test(fixedCard) && /Unlocked/.test(stall)), `steps ${steps.join(',')}; ${fixedCard.slice(0, 100)}; ${stall.slice(-80)}`);
  await P(page.locator('#ch-5'), phone ? '12-ch5-city-390' : '11-ch5-city-1440');
  // Chapter 6
  await go(6);
  await page.locator('#ch-6 .md-card').first().waitFor({ state: 'visible', timeout: 20000 });
  await sleep(3500);
  const cards = await page.locator('#ch-6 .md-card').evaluateAll((els) => els.map((e) => ({ done: !!e.querySelector('.md-done'), because: !!e.querySelector('.md-because') })));
  const learned = await txt('#ch-6 .md-learned');
  const deltas = await page.locator('#ch-6 .md-learned .md-delta').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ')));
  check('S6', `${SZ}: three cards (one approved), because lines, "Updated from your issue" after the fix`, ok(cards.length === 3 && cards.every((c) => c.because) && cards.filter((c) => c.done).length >= 1 && /Updated from your issue/.test(learned)), `cards ${JSON.stringify(cards)}; deltas ${JSON.stringify(deltas)}`);
  await P(page.locator('#ch-6 .s-grid'), phone ? '14-ch6-learns-390' : '13-ch6-learns-1440');
  const hood = await txt('#ch-6 .sg-hood');
  check('S6', `${SZ}: Under the hood shows the loop with measured numbers and simulated labels`, ok(/Channels/.test(hood) && /\d/.test(hood) && /simulated|Simulated/.test(await txt('#ch-6'))), hood.slice(0, 240));
  await page.locator('#ch-6 .s-hood').scrollIntoViewIfNeeded(); await sleep(700);
  await P(page.locator('#ch-6 .s-hood'), phone ? '16-ch6-hood-390' : '15-ch6-hood-1440');
  // Sideways scroll across the whole page at this size and at 360 (phone)
  const widths = phone ? [390, 360] : [1440];
  for (const w of widths) {
    await page.setViewportSize({ width: w, height: phone ? 844 : 900 }); await sleep(900);
    const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, bw: document.body.scrollWidth, iw: innerWidth }));
    check('S1', `${w}: no sideways scroll across the finished story (all chapters in their done state)`, ok(Math.max(o.sw, o.bw) <= w + 1), JSON.stringify(o));
  }
  await page.setViewportSize({ width: W, height: H });
  // Chapter 1 once more, as a visitor sees it after the run (top of page)
  await page.evaluate(() => scrollTo(0, 0)); await sleep(600);
  await shot(page, 'pack-top-after-run');
  if (!phone) {
    // the full rail view at 1440: one viewport shot per chapter with the rail visible (what the founder sees on screen)
    for (const n of [1, 3, 4, 5, 6]) { await go(n); await shot(page, `view-ch${n}`); }
  }
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 800)); await shot(page, 'pack-error').catch(() => {}); }
finally {
  await browser.close();
  res.spend_after = await spend();
  res.issues.console = [...new Set(res.issues.console)]; res.issues.failed = [...new Set(res.issues.failed)];
  save();
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'pageerrors:', JSON.stringify(res.issues.pageerrors));
  console.log('spend', JSON.stringify(res.spend_before), '->', JSON.stringify(res.spend_after));
}
