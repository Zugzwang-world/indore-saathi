#!/usr/bin/env node
// Gate P: the setup for O1 to O4 (DEMO.md): reset `demo`, then in /chat?room=bench-b10-prod-p report the food court's bins twice (Hinglish, then
// Hindi; typed, so no STT is spent), so the garbage pin is open with 2 reports and the citizen's own thread is on it. Saves the
// citizen's browser storage for the O3/O4 "Fixed" check.
//   node docs/verify/gateS-setup.mjs --size 1440x900 --label desktop --phase setup
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, save, sleep, spend, pj, mapState, stateFile, LABEL , autoCrew } from './b10-prod-full-phone-lib.mjs';

const T1 = 'Brilliant Convention Centre ke food court ke paas dustbin bhar gaye hain';
const T2 = 'ब्रिलियंट कन्वेंशन सेंटर के फूड कोर्ट के पास कचरा बाहर फैल रहा है, डस्टबिन पूरे भर गए हैं।';
res.spend_before = await spend();
res.auto_crew_before = await autoCrew();
const r0 = await pj('/api/reset?room=bench-b10-prod-p', { method: 'POST' });
console.log('reset', r0.status);
const browser = await startBrowser();
try {
  const ctx = await newCtx(browser);
  const chat = await ctx.newPage(); watch(chat, 'chat');
  await chat.goto(`${BASE}/chat?room=bench-b10-prod-p`, { waitUntil: 'load' });
  await chat.getByRole('textbox', { name: /Your message/i }).waitFor({ state: 'visible', timeout: 15000 });
  await sleep(1000);
  const say = async (txt) => {
    await chat.getByRole('textbox', { name: /Your message/i }).fill(txt);
    const t = Date.now();
    await chat.getByRole('button', { name: /^Send$/ }).click();
    await chat.waitForFunction((t0) => window.__ev.some((e) => e.url === '/api/turn' && e.type === 'done' && e.t >= t0), t, { timeout: 45000 }).catch(() => {});
    await sleep(1500);
  };
  await say(T1); await say(T2);
  await shot(chat, 'setup-chat');
  const m = await mapState();
  const food = m.live.find((p) => /Food Court/i.test(p.place) && p.kind === 'garbage');
  check('setup', 'demo has one open food-court garbage pin with 2 reports, from the citizen\'s own thread', ok(m.live.length === 1 && !!food && food.count === 2 && food.status === 'open'), m.live);
  await ctx.storageState({ path: stateFile(LABEL) });
} catch (e) {
  check('script', 'error', 'fail', String(e.stack || e).slice(0, 600));
} finally {
  await browser.close();
  res.spend_after = await spend();
  res.auto_crew_after = await autoCrew();
  save();
  console.log('spend', JSON.stringify(res.spend_before), '->', JSON.stringify(res.spend_after));
}
