// Gate S part B, S6 (desktop): chapter 6 in the room S2 to S5 used. The model is code (no AI): the risk layer, three decision cards with "because" lines,
// "Updated from your issue" (before -> after), time to fix by area, the backtest and its chart, Approve creates tasks in City Ops, Under the hood with measured numbers.
import { arg, BASE, startBrowser, newCtx, watch, shot, pack, res, check, ok, save, sleep, spend, pj, overflow, note, join, ROOM, W, H, LABEL, REPO, stateFile, since } from './gateSB-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser();
const ctx = await newCtx(browser, { storageState: stateFile() });
const page = await ctx.newPage();
watch(page, 's6');
const opsState = async () => (await pj(`/api/ops/state?room=${ROOM}`)).body;
const txt = async (sel) => (await page.locator(sel).first().innerText().catch(() => '')).replace(/\s+/g, ' ');
try {
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('.s-oneline').waitFor({ state: 'visible', timeout: 15000 });
  const modelTasksBefore = (((await opsState()) || {}).tasks || []).filter((t) => t.source === 'model').length;
  await page.getByRole('button', { name: /^Chapter 6: The city learns/ }).click();
  await page.locator('#ch-6 .s-learn .md-card').first().waitFor({ state: 'visible', timeout: 30000 });
  await sleep(2500);
  const head = await txt('#ch-6 .s-learn-head');
  check('S6', '"Tonight in central Indore" with the simulated-history label', ok(/Tonight in central Indore/i.test(head) && /simulated/i.test(head)), head);
  const map = await page.locator('#ch-6 .s-mapbox.risk canvas').count();
  const mapBox = await page.locator('#ch-6 .s-mapbox.risk').boundingBox();
  check('S6', 'the risk layer on the map (a map is drawn in the panel; judged by the screenshot)', ok(map >= 1 && mapBox && mapBox.height > 200), `canvases ${map}, box ${mapBox && Math.round(mapBox.width)}x${mapBox && Math.round(mapBox.height)}`);
  await shot(page, 's6-risk-map', { clip: { x: Math.round(mapBox.x), y: Math.max(0, Math.round(mapBox.y)), width: Math.round(mapBox.width), height: Math.min(Math.round(mapBox.height), 880) } });
  const cards = await page.locator('#ch-6 .md-card').evaluateAll((els) => els.map((e) => ({ text: e.innerText.replace(/\s+/g, ' '), because: (e.querySelector('.md-because') || {}).innerText, yours: !!e.querySelector('.md-yours'), approve: !!e.querySelector('.md-approve') })));
  res.s6_cards = cards;
  check('S6', 'three decision cards, each with a "because" line and an Approve button', ok(cards.length === 3 && cards.every((c) => c.because && /because/i.test(c.because) && c.approve)), cards.map((c) => `${c.text.slice(0, 150)} || BECAUSE ${c.because}`).join(' ### '));
  check('S6', 'cards: the Sarafa lane (lights + one patrol before 21:00), the Rajwada stalls after 22:00 (includes your issue), the TiE Summit plan at BCC', ok(/Sarafa/i.test(cards[0].text) && /21:00/.test(cards[0].text) && /Rajwada/i.test(cards[1].text) && cards[1].yours && /22:00/.test(cards[1].text) && /(TiE|Summit)/i.test(cards[2].text) && /BCC/i.test(cards[2].text)), cards.map((c) => (c.yours ? '[yours] ' : '') + c.text.slice(0, 90)).join(' | '));
  const learned = await txt('#ch-6 .md-learned');
  const deltas = await page.locator('#ch-6 .md-learned .md-delta').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ')));
  check('S6', '"Updated from your issue": before → after for the slot\'s risk and for Rajwada\'s time to fix', ok(/Updated from your issue/.test(learned) && deltas.length >= 2 && deltas.every((d) => /→/.test(d))), `${learned.slice(0, 380)} | deltas ${JSON.stringify(deltas)}`);
  const ttf = await page.locator('#ch-6 .md-ttf li').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ')));
  check('S6', 'time to fix by area, with the slowest flagged', ok(ttf.length >= 3 && ttf.some((r) => /slow/i.test(r))), JSON.stringify(ttf));
  const bt = await txt('#ch-6 .md-backtest');
  const bigs = await page.locator('#ch-6 .md-bt-big').allInnerTexts();
  const charts = await page.locator('#ch-6 .md-backtest .md-chart').count();
  check('S6', "the backtest: N of M against the baseline, in simulated history", ok(bigs.length >= 3 && /of \d+/.test(bigs[0]) && /of \d+/.test(bigs[1]) && /baseline/i.test(bt) && /simulated/i.test(bt)), `${bigs.map((b) => b.replace(/\s+/g, ' ')).join(' | ')} || ${bt.slice(0, 520)}`);
  check('S6', 'the chart of forecasts getting sharper with more history', ok(charts >= 1 && /(days|d\b|history)/i.test(bt)), `${charts} chart(s); ${await page.locator('#ch-6 .md-backtest .md-chart svg').first().getAttribute('aria-label')}`);
  await shot(page, 's6-cards-and-learned');
  // Approve the Rajwada card
  const rajwadaCard = page.locator('#ch-6 .md-card').nth(1);
  await rajwadaCard.locator('.md-approve').click();
  await rajwadaCard.locator('.md-done').waitFor({ state: 'visible', timeout: 25000 }).catch(() => {});
  await sleep(2500);
  const done = (await rajwadaCard.locator('.md-done').innerText().catch(() => '')).replace(/\s+/g, ' ');
  const sT = await opsState();
  const modelTasks = ((sT && sT.tasks) || []).filter((t) => t.source === 'model');
  const noteTxt = await txt('#ch-6 .s-note');
  check('S6', 'approving a card creates tasks in City Ops', ok(modelTasks.length > modelTasksBefore && /Approved/i.test(done)), `card: "${done}"; chapter note: "${noteTxt}"; model tasks in City Ops ${modelTasksBefore} -> ${modelTasks.length}: ${modelTasks.map((t) => `${t.agent}:${t.status}:${(t.what_en || '').slice(0, 60)}`).join(' | ')}`);
  await shot(page, 's6-approved');
  // City Ops in chapter 5 now has the decision's task: the chief's group chat is polled; check via state
  const hood = await txt('#ch-6 .sg-hood');
  check('S6', "Under the hood: the loop (channels → assistant core → AI and code steps → store → City Ops agents → learning model → decisions) with measured numbers", ok(/Channels?/i.test(hood) && /(assistant|core)/i.test(hood) && /store/i.test(hood) && /(City Ops|agents)/i.test(hood) && /(learning|model)/i.test(hood) && /\d/.test(hood) && /(AI|code)/i.test(hood)), hood.slice(0, 900));
  const sim = await page.locator('#ch-6 .md-sim, #ch-6 .honest-tag').allInnerTexts();
  check('S6', 'simulated labels are visible in chapter 6', ok(sim.some((s) => /simulated/i.test(s))), JSON.stringify([...new Set(sim.map((s) => s.replace(/\s+/g, ' ')))].slice(0, 8)));
  await overflow(page, 's6');
  await ctx.storageState({ path: stateFile() });
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 800)); await shot(page, 's6-error').catch(() => {}); }
finally {
  await browser.close();
  res.spend_after = await spend();
  res.issues.console = [...new Set(res.issues.console)]; res.issues.failed = [...new Set(res.issues.failed)];
  save();
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'pageerrors:', JSON.stringify(res.issues.pageerrors));
  console.log('spend', JSON.stringify(res.spend_before), '->', JSON.stringify(res.spend_after));
}
