#!/usr/bin/env node
// Gate O: O3 (overflowing sample photo rejected, chief flags) and O4 (cleared sample photo verified, pin closed, City Ops says so,
// the citizen's chat shows "Fixed" with that photo) in room demo, after gateS-g1g3 (the food-court pin and the citizen's chat state)
// and gateS-ops12 (the plan approved and dispatched).
//   node docs/verify/gateS-crew34.mjs --size 1440x900 --label desktop --phase o34
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, save, sleep, spend, pj, mapState, W, H, phone, arg, since, overflow, note, LABEL, stateFile, existsSync , autoCrew } from './b10-prod-full-phone-lib.mjs';

res.spend_before = await spend();
res.auto_crew_before = await autoCrew();
const browser = await startBrowser();
const crewCtx = await newCtx(browser);
const citCtx = await newCtx(browser, { storageState: existsSync(stateFile(LABEL)) ? stateFile(LABEL) : undefined });
const opsCtx = await newCtx(browser);
try {
  // watchers first: the citizen's chat and City Ops, both open before the crew acts
  const cit = await citCtx.newPage(); watch(cit, 'citizen');
  await cit.goto(`${BASE}/chat?room=bench-b10-prod-p`, { waitUntil: 'load' });
  await sleep(2500);
  const citBefore = (await cit.locator('.chat-list').innerText().catch(() => '')).replace(/\s+/g, ' ');
  res.cit_before_has_fixed = /Fixed/i.test(citBefore);
  await shot(cit, 'o4-0-citizen-before');
  const ops = await opsCtx.newPage(); watch(ops, 'ops');
  await ops.goto(`${BASE}/ops?room=bench-b10-prod-p`, { waitUntil: 'load' });
  await sleep(2500);

  const crew = await crewCtx.newPage(); watch(crew, 'crew');
  const t0 = Date.now();
  await crew.goto(`${BASE}/crew?room=bench-b10-prod-p&team=sanitation`, { waitUntil: 'load' });
  await crew.locator('.cc-task').first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
  res.timings.crew_card_ms = Date.now() - t0;
  await sleep(2500);
  await shot(crew, 'o3-1-task-card');
  const card = (await crew.locator('.cc-task').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const mapBox = await crew.locator('.cc-map').first().boundingBox().catch(() => null);
  const mapPins = await crew.evaluate(() => ({ dots: document.querySelectorAll('.cc-map .rm-dot').length, tasks: document.querySelectorAll('.cc-map .rm-tpin, .cc-map .rm-task').length, canvas: !!document.querySelector('.cc-map canvas') }));
  const names = (await crew.locator('.cc-names').innerText().catch(() => ''));
  check('O3', 'task card shows the food court with its map pin', ok(/Food Court/i.test(card) && !!mapBox && mapPins.canvas && mapPins.dots + mapPins.tasks >= 1), `card: ${card.slice(0, 220)} | map box ${mapBox ? Math.round(mapBox.width) + 'x' + Math.round(mapBox.height) : 'none'}, markers ${JSON.stringify(mapPins)} | names note: ${names}`);
  await overflow(crew, 'crew-o3');

  const sendSample = async (which, tag) => {
    await crew.getByRole('button', { name: /^Done/ }).first().click();
    await sleep(600);
    await shot(crew, `${tag}-sheet`);
    const tClick = Date.now();
    await crew.locator('.cc-sample').nth(which === 'overflowing' ? 0 : 1).click();
    await sleep(800);
    await shot(crew, `${tag}-sent`);
    await crew.waitForFunction((t) => window.__ev.some((e) => e.url === '/api/crew/turn' && e.type === 'stream-closed' && e.t >= t), tClick, { timeout: 60000 }).catch(() => {});
    const evs = (await crew.evaluate(() => window.__ev)).filter((e) => e.t >= tClick && /crew\/turn/.test(e.url || ''));
    const verdictMs = (evs.find((e) => e.type === 'stream-closed') || {}).t - tClick;
    await sleep(1200);
    await shot(crew, `${tag}-verdict`);
    const text = (await crew.locator('.cc-list').innerText()).replace(/\s+/g, ' ');
    return { tClick, verdictMs, text, evs: evs.map((e) => ({ at: e.t - tClick, type: e.type, status: e.status })) };
  };

  // ---- O3
  const o3 = await sendSample('overflowing', 'o3-2');
  res.o3 = { verdictMs: o3.verdictMs, tail: o3.text.slice(-700) };
  console.log('O3 verdict ms', o3.verdictMs, '\n', o3.text.slice(-900));
  const st3 = await pj('/api/ops/state?room=bench-b10-prod-p');
  const task3 = ((st3.body || {}).tasks || []).find((t) => t.agent === 'sanitation');
  const map3 = await mapState();
  const pin3 = map3.live.find((p) => /Food Court/i.test(p.place) && p.kind === 'garbage');
  await ops.bringToFront(); await sleep(2500);
  await shot(ops, 'o3-3-ops-flag');
  const opsText3 = (await ops.locator('section.oc').innerText()).replace(/\s+/g, ' ');
  const flagIdx = opsText3.search(/Flagged|rejected|not fixed|did not|overflow/i);
  res.o3_ops_tail = opsText3.slice(-900);
  console.log('O3 ops tail', opsText3.slice(-900));
  const rejected = /not fixed|reject|overflow|still|full|not cleared|cannot|can't|did not/i.test(o3.text.slice(-500));
  check('O3', 'overflowing sample photo is rejected with a one-line reason', ok(rejected && task3 && !['verified', 'closed'].includes(task3.status)), `verdict ${o3.verdictMs} ms after the tap; crew chat tail: ${o3.text.slice(-420)}`);
  check('O3', 'the task stays open and the pin stays open', ok(task3 && !['verified', 'closed'].includes(task3.status) && pin3 && pin3.status !== 'closed'), `task ${task3 && task3.status}; pin ${pin3 && pin3.status}`);
  check('O3', 'the chief flags it in City Ops', ok(/Flagged/i.test(opsText3) || /flag/i.test(opsText3)), opsText3.slice(Math.max(0, flagIdx - 60), flagIdx + 300));
  check('O3', '"sample photo" label on the crew photo', ok(/sample photo/i.test(o3.text)), (/.{0,40}sample photo.{0,40}/i.exec(o3.text) || [''])[0]);

  // ---- O4
  await crew.bringToFront();
  const o4 = await sendSample('cleared', 'o4-1');
  res.o4 = { verdictMs: o4.verdictMs, tail: o4.text.slice(-700) };
  console.log('O4 verdict ms', o4.verdictMs, '\n', o4.text.slice(-900));
  await sleep(1500);
  const st4 = await pj('/api/ops/state?room=bench-b10-prod-p');
  const task4 = ((st4.body || {}).tasks || []).find((t) => t.agent === 'sanitation');
  const map4 = await mapState();
  const pin4 = map4.live.find((p) => /Food Court/i.test(p.place) && p.kind === 'garbage');
  await ops.bringToFront(); await sleep(2500);
  await shot(ops, 'o4-2-ops-verified');
  const opsText4 = (await ops.locator('section.oc').innerText()).replace(/\s+/g, ' ');
  console.log('O4 ops tail', opsText4.slice(-700));
  check('O4', 'cleared sample photo is verified', ok(task4 && ['verified', 'closed'].includes(task4.status)), `task ${task4 && task4.status}; verdict ${o4.verdictMs} ms after the tap; crew chat tail: ${o4.text.slice(-300)}`);
  check('O4', 'the food-court pin closes', ok(!pin4 || pin4.status === 'closed'), pin4 ? `pin ${pin4.status}` : `no live food-court pin in /api/map (closed pins: ${JSON.stringify(map4.live.map((p) => p.place + ':' + p.status))})`);
  check('O4', 'City Ops shows "Sanitation: done and verified"', ok(/Sanitation: done and verified/i.test(opsText4)), (/.{0,80}done and verified.{0,80}/i.exec(opsText4) || ['none'])[0]);

  await cit.bringToFront();
  await cit.reload({ waitUntil: 'load' });
  await sleep(3500);
  const citText = (await cit.locator('.chat-list').innerText().catch(() => '')).replace(/\s+/g, ' ');
  await shot(cit, 'o4-3-citizen-fixed');
  const img = await cit.evaluate(() => [...document.querySelectorAll('.bubble-img img, .chat-list img')].map((i) => ({ src: i.currentSrc.slice(0, 90), w: i.naturalWidth })));
  res.o4_cit = { text_tail: citText.slice(-500), imgs: img };
  console.log('citizen', citText.slice(-500), JSON.stringify(img));
  check('O4', "the citizen's chat shows \"Fixed\" with that photo", ok(/Fixed/i.test(citText) && img.some((i) => i.w > 0)), `${(/.{0,60}Fixed.{0,160}/i.exec(citText) || ['no Fixed'])[0]} | images ${JSON.stringify(img)}`);
  await overflow(cit, 'citizen-o4'); await overflow(ops, 'ops-o4');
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
