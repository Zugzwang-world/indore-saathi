// Gate S part B, S5 by VOICE: a fresh room; Do it for me reports (chapter 3); then the chief's own hold-to-talk in chapter 5 says "Approve, but send three" (fake microphone). Checks the edit, the spoken reply and the story's one-tap button.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, save, sleep, spend, pj, note, join, ROOM, REPO, stateFile } from './gateSB-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser({ wav: join(REPO, 'out', 'tts', 'approve-send3.wav') });
const ctx = await newCtx(browser);
const page = await ctx.newPage();
watch(page, 's5v');
const opsState = async () => (await pj(`/api/ops/state?room=${ROOM}`)).body;
const story = () => page.evaluate((r) => JSON.parse(localStorage.getItem(`saathi.story.state.${r}`) || '{}'), ROOM);
try {
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('.s-oneline').waitFor({ state: 'visible', timeout: 15000 });
  await sleep(2500);
  await page.getByRole('button', { name: /^Chapter 3: Report/ }).click();
  await page.locator('#ch-3 .s-do-btn').click();
  for (let i = 0; i < 80; i++) { const s = await story(); if (s.report && s.report.photo) break; await sleep(500); }
  const pinId = (await story()).report.pin.id;
  await page.getByRole('button', { name: /^Chapter 5: The city acts/ }).click();
  await page.locator('#ch-5 .s-ops .phone-screen').waitFor({ state: 'visible', timeout: 20000 });
  let task = null;
  for (let i = 0; i < 40; i++) { const s = await opsState(); task = ((s && s.tasks) || []).find((t) => t.agent === 'sanitation' && t.pin_id === pinId && t.source !== 'model'); if (task) break; await sleep(1000); }
  check('S5v', 'Sanitation proposes (precondition)', ok(!!task), task ? `${task.status}, crew ${task.crew_size}` : 'none');
  const mic = page.locator('#ch-5 .ops-pane:not([hidden]) .talk .round-btn.mic');
  const label = await mic.getAttribute('aria-label');
  await mic.scrollIntoViewIfNeeded();
  const mb = await mic.boundingBox();
  await page.mouse.move(mb.x + mb.width / 2, mb.y + mb.height / 2);
  await page.mouse.down(); await sleep(2700); await page.mouse.up();
  const tSend = Date.now();
  await page.waitForFunction((t) => window.__aud.some((a) => a.ev === 'playing' && !/fillers/.test(a.src) && a.t >= t), tSend, { timeout: 45000 }).catch(() => {});
  const audMs = await page.evaluate((t) => { const a = window.__aud.find((x) => x.ev === 'playing' && !/fillers/.test(x.src) && x.t >= t); return a ? a.t - t : null; }, tSend);
  for (let i = 0; i < 30; i++) { const s = await opsState(); task = ((s && s.tasks) || []).find((t) => t.agent === 'sanitation' && t.pin_id === pinId && t.source !== 'model'); if (task && task.status !== 'proposed') break; await sleep(700); }
  const heard = (await page.locator('#ch-5 .ops-pane:not([hidden]) .row.mine .heard').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
  check('S5v', 'by voice (chief\'s hold-to-talk): heard, plan edited to 3 and dispatched, the chief\'s reply spoken', ok(task && task.crew_size === 3 && task.status !== 'proposed' && audMs !== null), `mic "${label}"; heard "${heard}"; task ${task && task.status} crew ${task && task.crew_size}; spoken reply started ${audMs} ms after release`);
  await shot(page, 's5v-voice-approved');
  await ctx.storageState({ path: stateFile() });
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 800)); await shot(page, 's5v-error').catch(() => {}); }
finally {
  await browser.close();
  res.spend_after = await spend();
  res.issues.console = [...new Set(res.issues.console)]; res.issues.failed = [...new Set(res.issues.failed)];
  save();
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'pageerrors:', JSON.stringify(res.issues.pageerrors));
  console.log('spend', JSON.stringify(res.spend_before), '->', JSON.stringify(res.spend_after));
}
