#!/usr/bin/env node
// Gate O: O5 (an emergency report: call 112 button, Emergency agent tracks it in City Ops, not on the public map) and O6
// (a women-safety report with a shared location lands with the Women safety agent, marked urgent). Typed turns.
//   node docs/verify/gateS-chat56.mjs --size 1440x900 --label desktop --phase o56
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, save, sleep, spend, pj, mapState, W, H, phone, arg, since, overflow, note, LABEL, stateFile, existsSync , autoCrew } from './b10-prod-full-phone-lib.mjs';

const GEO = { latitude: 22.76195, longitude: 75.88195 };
res.spend_before = await spend();
res.auto_crew_before = await autoCrew();
const browser = await startBrowser();
const citCtx = await newCtx(browser, { storageState: existsSync(stateFile(LABEL)) ? stateFile(LABEL) : undefined, geolocation: GEO });
const opsCtx = await newCtx(browser);
try {
  const ops = await opsCtx.newPage(); watch(ops, 'ops');
  await ops.goto(`${BASE}/ops?room=bench-b10-prod-p`, { waitUntil: 'load' });
  await sleep(2500);
  const chat = await citCtx.newPage(); watch(chat, 'chat');
  await chat.goto(`${BASE}/chat?room=bench-b10-prod-p`, { waitUntil: 'load' });
  await chat.getByRole('textbox', { name: /Your message/i }).waitFor({ state: 'visible', timeout: 15000 });
  await sleep(1500);

  const turn = async (textLine, tag, withLoc) => {
    if (withLoc) {
      await chat.getByRole('button', { name: /^Share my location$/ }).first().click();
      await sleep(1200);
      await shot(chat, `${tag}-0-located`);
    }
    await chat.getByRole('textbox', { name: /Your message/i }).fill(textLine);
    const tSend = Date.now();
    await chat.getByRole('button', { name: /^Send$/ }).click();
    await sleep(700);
    await shot(chat, `${tag}-1-sent`);
    await chat.waitForFunction((t) => window.__ev.some((e) => e.url === '/api/turn' && e.type === 'done' && e.t >= t), tSend, { timeout: 45000 }).catch(() => {});
    await chat.waitForFunction((t) => window.__aud.some((a) => a.ev === 'playing' && !a.src.includes('/audio/fillers/') && a.t >= t), tSend, { timeout: 20000 }).catch(() => {});
    await sleep(1500);
    await shot(chat, `${tag}-2-reply`);
    const d = await chat.evaluate(() => ({ ev: window.__ev, aud: window.__aud, dom: window.__dom }));
    const evs = d.ev.filter((e) => e.t >= tSend && e.url === '/api/turn');
    const bubbles = d.dom.filter((x) => x.kind === 'saathi-bubble' && x.t >= tSend);
    const reply = d.aud.find((a) => a.ev === 'playing' && !a.src.includes('/audio/fillers/') && a.t >= tSend);
    const first = (type) => evs.find((e) => e.type === type);
    const tel = await chat.evaluate(() => [...document.querySelectorAll('a[href^="tel:"]')].map((a) => ({ href: a.getAttribute('href'), text: a.innerText.trim(), visible: !!(a.offsetWidth || a.offsetHeight), box: (() => { const r = a.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; })() })));
    return { tSend, ms: { reply_text: since(tSend, bubbles.length ? bubbles[0].t : null), reply_event: since(tSend, first('reply') && first('reply').t), pin_event: since(tSend, first('pin') && first('pin').t), reply_audio_playing: since(tSend, reply && reply.t), done: since(tSend, first('done') && first('done').t) }, bubbles: bubbles.map((b) => b.text), tel, stream: evs.map((e) => ({ at: e.t - tSend, type: e.type, text: e.text })) };
  };

  // ---- O5
  const o5 = await turn('BCC ke parking mein ek aadmi behosh hokar gir gaya hai', 'o5', false);
  console.log('O5', JSON.stringify(o5.ms), JSON.stringify(o5.bubbles), JSON.stringify(o5.tel));
  res.o5 = o5;
  await sleep(2500);
  await ops.bringToFront(); await sleep(2000);
  const opsText5 = (await ops.locator('section.oc').innerText()).replace(/\s+/g, ' ');
  await shot(ops, 'o5-3-ops');
  const m5 = await mapState();
  const pubMap = await pj('/api/map?room=bench-b10-prod-p');
  const kinds = (pubMap.body.pins || []).map((p) => p.kind);
  const cityMap = await pj('/api/map?room=city');
  const q = await pj('/api/official/queue?room=bench-b10-prod-p');
  const emQueue = JSON.stringify(q.body).includes('emergency');
  const replyText = o5.bubbles.join(' ');
  check('O5', 'reply says to call 112 now', ok(/112/.test(replyText)), `${replyText.slice(0, 300)} | reply text at ${o5.ms.reply_text} ms, spoken at ${o5.ms.reply_audio_playing} ms`);
  check('O5', 'tap-to-call button (tel:112) in the reply', ok(o5.tel.some((t) => t.href === 'tel:112' && t.visible)), JSON.stringify(o5.tel));
  const emIdx = opsText5.search(/Emergency[^ ]* ?:? ?[^.]*(track|watching|on it)/i);
  check('O5', 'Emergency agent posts in City Ops that it is tracking it', ok(/Emergency/i.test(opsText5.slice(opsText5.indexOf('Hold to talk') > 0 ? 0 : 0)) && /track/i.test(opsText5)), (/.{0,100}track.{0,160}/i.exec(opsText5) || ['none'])[0]);
  check('O5', 'the emergency is not on the public map', ok(!kinds.includes('emergency') && !JSON.stringify(cityMap.body).includes('"emergency"')), `/api/map?room=bench-b10-prod-p kinds: ${[...new Set(kinds)].join(', ')}; officials' queue has an emergency: ${emQueue}`);

  // ---- O6
  await chat.bringToFront();
  const o6 = await turn('Raat ko yahan akele chalna ladkiyon ke liye safe nahi', 'o6', true);
  console.log('O6', JSON.stringify(o6.ms), JSON.stringify(o6.bubbles));
  res.o6 = o6;
  await sleep(2500);
  await ops.bringToFront(); await sleep(2500);
  const opsText6 = (await ops.locator('section.oc').innerText()).replace(/\s+/g, ' ');
  await shot(ops, 'o6-3-ops');
  const urgentIdx = opsText6.lastIndexOf('Women safety');
  console.log('O6 ops tail', opsText6.slice(-800));
  const ws = opsText6.slice(opsText6.search(/Urgent/i) - 200 > 0 ? opsText6.search(/Urgent/i) - 200 : 0);
  const dom = await ops.evaluate(() => [...document.querySelectorAll('.oc-urgent')].map((e) => ({ text: e.innerText, ctx: (e.closest('.row, .oc-card, article') || e.parentElement).innerText.replace(/\s+/g, ' ').slice(0, 300) })));
  res.o6_urgent = dom;
  console.log('urgent', JSON.stringify(dom));
  check('O6', 'goes to the Women safety agent, marked urgent, in City Ops', ok(dom.some((d) => /Women safety/i.test(d.ctx))), JSON.stringify(dom.map((d) => d.ctx)).slice(0, 500));
  const st = await pj('/api/ops/state?room=bench-b10-prod-p');
  res.o6_state = ((st.body || {}).group || []).slice(-6).map((m) => ({ from: m.from, text: (m.text || '').slice(0, 160), urgent: m.urgent }));
  await overflow(chat, 'chat-o56'); await overflow(ops, 'ops-o56');
  await ctxSave();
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
async function ctxSave() { /* nothing to keep */ }
