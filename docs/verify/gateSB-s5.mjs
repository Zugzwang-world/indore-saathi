// Gate S part B, S5 (desktop): chapter 5 in the room S2 to S4 used: the chief's brief lists the pin, Sanitation's proposal, "Approve, but send 3" (the story's voice button: the line goes to the chief, whose spoken reply plays),
// the crew acknowledges, the overflowing sample is rejected with a reason, the cleared sample is verified, the pin closes, "Fixed" with the photo, +5, the offer unlocks.
import { arg, BASE, startBrowser, newCtx, watch, shot, pack, res, check, ok, save, sleep, spend, pj, overflow, note, join, ROOM, W, H, LABEL, REPO, stateFile, since } from './gateSB-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser();
const ctx = await newCtx(browser, { storageState: stateFile() });
const page = await ctx.newPage();
watch(page, 's5');
const story = () => page.evaluate((r) => JSON.parse(localStorage.getItem(`saathi.story.state.${r}`) || '{}'), ROOM);
const opsState = async () => (await pj(`/api/ops/state?room=${ROOM}`)).body;
const stepsTxt = async () => page.locator('#ch-5 .ops-steps li').evaluateAll((els) => els.map((e) => ({ cls: e.className, t: e.innerText.replace(/\s+/g, ' ').slice(0, 140) })));
const myTask = (s, pin) => (s && s.tasks || []).find((t) => t.agent === 'sanitation' && t.pin_id === pin && t.source !== 'model');
try {
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('.s-oneline').waitFor({ state: 'visible', timeout: 15000 });
  const st0 = await story(); const pinId = st0.report.pin.id;
  await page.getByRole('button', { name: /^Chapter 5: The city acts/ }).click();
  await page.locator('#ch-5 .s-ops .phone-screen').waitFor({ state: 'visible', timeout: 20000 });
  const tOpen = Date.now();
  // The chief's brief lists the pin; Sanitation proposes
  let brief = '';
  for (let i = 0; i < 40; i++) { brief = (await page.locator('#ch-5 .ops-pane:not([hidden])').innerText().catch(() => '')).replace(/\s+/g, ' '); if (/BRIEF[^]*Rajwada/i.test(brief)) break; await sleep(500); }
  const briefMs = Date.now() - tOpen;
  const sA = await opsState();
  const t0 = myTask(sA, pinId);
  const briefPost = ((sA && sA.group) || []).filter((m) => m.part === 'brief').length;
  check('S5', "the chief's brief lists your Rajwada pin", ok(/BRIEF[^]*Rajwada/i.test(brief)), `brief in the panel after ${briefMs} ms; group brief posts ${briefPost}; excerpt: ${brief.slice(0, 420)}`);
  check('S5', 'Sanitation proposes a crew for your pin (one proposal, from the room state)', ok(!!t0 && t0.status === 'proposed'), t0 ? `task ${t0.id} ${t0.status}, crew ${t0.crew_size}: ${t0.what_en}` : `no task; tasks ${JSON.stringify(((sA && sA.tasks) || []).map((t) => `${t.agent}:${t.status}:${t.pin_id}`))}`);
  const steps0 = await stepsTxt();
  check('S5', 'the steps panel shows "Sanitation proposes a crew" done', ok(steps0.length >= 6 && /done/.test(steps0[0].cls)), JSON.stringify(steps0.map((s) => `${s.cls}: ${s.t.slice(0, 50)}`)));
  await shot(page, 's5-brief-and-proposal');
  // Approve with the edit by voice (the story's say-button: the line goes to the chief; the spoken reply plays)
  const say = page.locator('#ch-5 .os-say');
  const sayTxt = (await say.innerText().catch(() => '')).replace(/\s+/g, ' ');
  const tSay = Date.now();
  await say.click();
  await page.waitForFunction((t) => window.__aud.some((a) => a.ev === 'playing' && !/fillers/.test(a.src) && a.t >= t), tSay, { timeout: 40000 }).catch(() => {});
  const firstAudio = await page.evaluate((t) => { const a = window.__aud.find((x) => x.ev === 'playing' && !/fillers/.test(x.src) && x.t >= t); return a ? a.t - t : null; }, tSay);
  for (let i = 0; i < 40; i++) { const s = await opsState(); const tk = myTask(s, pinId); if (tk && tk.status !== 'proposed') break; await sleep(500); }
  await sleep(1500);
  const sB = await opsState(); const t1 = myTask(sB, pinId);
  const chiefMsgs = ((sB && sB.group) || []).filter((m) => m.at >= new Date(tSay - 2000).toISOString()).map((m) => `${m.from}${m.part ? ':' + m.part : ''}: ${(m.text || '').slice(0, 160)}`);
  const sanAck = ((sB && sB.chats && sB.chats.sanitation) || []).slice(-3).map((m) => `${m.from}: ${(m.text || '').slice(0, 140)}`);
  check('S5', 'approve with one edit, "Approve, but send 3" (button reads the line): the plan edited to 3 and dispatched', ok(/Approve, but send 3/.test(sayTxt) && t1 && t1.crew_size === 3 && ['approved', 'dispatched', 'acknowledged'].includes(t1.status)), `button "${sayTxt}"; task now ${t1 ? t1.status + ', crew ' + t1.crew_size + (t1.edited_by_official ? ', edited by the official' : '') : 'none'}; chief's spoken reply started ${firstAudio} ms after the tap; chief/group: ${chiefMsgs.join(' || ').slice(0, 500)}`);
  check('S5', 'the agents acknowledge (Sanitation posts in its own chat / the group)', ok(sanAck.length > 0 || chiefMsgs.some((m) => /sanitation/i.test(m))), `Sanitation chat tail: ${sanAck.join(' || ')}`);
  await shot(page, 's5-approved');
  // Crew steps
  const clickStep = async (rx) => {
    const b = page.locator('#ch-5 .ops-steps .os-act button', { hasText: rx }).first();
    await b.waitFor({ state: 'visible', timeout: 25000 });
    await b.click();
  };
  await clickStep(/Reply as the crew: on the way/);
  await sleep(2500);
  await clickStep(/Send the overflowing sample/);
  let rejText = '';
  for (let i = 0; i < 50; i++) { rejText = (await page.locator('#ch-5 .ops-steps .os-bad').innerText().catch(() => '')).replace(/\s+/g, ' '); if (rejText) break; await sleep(500); }
  const sC = await opsState();
  const rejMsg = [...((sC && sC.chats && sC.chats.sanitation) || [])].reverse().find((m) => m.verdict);
  check('S5', 'the overflowing sample is rejected with a reason', ok(/Not accepted/i.test(rejText) && rejMsg && rejMsg.verdict.result !== 'fixed'), `${rejText} | verdict ${rejMsg && rejMsg.verdict.result}`);
  await shot(page, 's5-rejected');
  await clickStep(/Send the cleared sample/);
  let closedAt = null;
  const tClear = Date.now();
  for (let i = 0; i < 80; i++) { const m = await pj(`/api/issue/pin?room=${ROOM}&id=${pinId}`); const p = m.body && m.body.pin; if (p && p.status === 'closed') { closedAt = Date.now() - tClear; break; } await sleep(700); }
  const sD = await opsState(); const t2 = myTask(sD, pinId);
  const okMsg = [...((sD && sD.chats && sD.chats.sanitation) || [])].reverse().find((m) => m.verdict && m.verdict.result === 'fixed');
  check('S5', 'the cleared sample is verified and the pin closes', ok(closedAt !== null && !!okMsg), `pin closed ${closedAt} ms after sending the cleared sample; task ${t2 && t2.status}; verdict ${okMsg && okMsg.verdict.result}: ${okMsg && okMsg.verdict.reason}`);
  await sleep(4500);
  const fixed = (await page.locator('#ch-5 .s-fixed').innerText().catch(() => '')).replace(/\s+/g, ' ');
  const fixedImg = await page.locator('#ch-5 .s-fixed img').count();
  check('S5', 'your chat shows "Fixed" with the crew\'s photo', ok(/Fixed/i.test(fixed) && fixedImg === 1), `${fixed} (img ${fixedImg})`);
  const pts = await pj(`/api/issue/points?room=${ROOM}&user=${encodeURIComponent(await page.evaluate(() => JSON.parse(localStorage.getItem('saathi.user') || '""')))}`);
  const stall = (await page.locator('#ch-5 .s-stall').innerText().catch(() => '')).replace(/\s+/g, ' ');
  const pts4 = (await page.locator('#ch-4 .s-points').innerText().catch(() => '')).replace(/\s+/g, ' ');
  res.s5_points = { api: pts.body, ch4: pts4 };
  check('S5', 'points go up (+5, to 15) and the offer unlocks', ok(/15 Saathi points/.test(pts4) && /Unlocked with your Saathi points/.test(stall)), `chapter 4 panel: ${pts4}; stall card: ${stall.slice(0, 260)}`);
  const fin = await stepsTxt();
  res.s5_steps = fin;
  check('S5', 'all six steps done in the checklist', ok(fin.length === 6 && fin.every((s) => /done/.test(s.cls))), JSON.stringify(fin.map((s) => s.cls + ': ' + s.t.slice(0, 40))));
  await shot(page, 's5-final');
  await overflow(page, 's5');
  await ctx.storageState({ path: stateFile() });
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 800)); await shot(page, 's5-error').catch(() => {}); }
finally {
  await browser.close();
  res.spend_after = await spend();
  res.issues.console = [...new Set(res.issues.console)]; res.issues.failed = [...new Set(res.issues.failed)];
  save();
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'pageerrors:', JSON.stringify(res.issues.pageerrors));
  console.log('spend', JSON.stringify(res.spend_before), '->', JSON.stringify(res.spend_after));
}
