// Gate S part B, recheck 1 (717f9cf): G1 in `demo`. Reset demo, send n01 then n02 from ONE chat (the file button, real audio notes); n02's reply must not say "2 people" / "2 लोग";
// it should say it was added to your report, matching the card's "2 reports, 1 person". Reset demo again after.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, save, sleep, spend, pj, pf, since, join, REPO } from './gateSB-lib.mjs';
const NOTES = join(REPO, 'web', 'content', 'test-notes', 'audio');
res.spend_before = await spend();
const live = async () => { const { body } = await pj(`/api/map?room=demo&cb=${Date.now()}`); return ((body && body.pins) || []).filter((p) => !p.simulated).map((p) => ({ id: p.id, place: p.place_name, count: p.count, verified: p.verified })); };
const r0 = await pj('/api/reset?room=demo', { method: 'POST' });
res.reset_before = { status: r0.status, live_pins: (await live()).length };
const browser = await startBrowser({ gl: false });
const ctx = await newCtx(browser, { w: 1440, h: 900, mobile: false });
const page = await ctx.newPage();
watch(page, 'g1');
try {
  await page.goto(`${BASE}/chat?room=demo`, { waitUntil: 'load' });
  await page.getByRole('button', { name: 'Send an audio file' }).waitFor({ state: 'visible', timeout: 15000 });
  const turn = async (id, tag) => {
    const tSend = Date.now();
    const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Send an audio file' }).click()]);
    await fc.setFiles(join(NOTES, `${id}.mp3`));
    await page.waitForFunction((t) => window.__ev.some((e) => e.type === 'done' && e.t >= t), tSend, { timeout: 50000 }).catch(() => {});
    await sleep(2500);
    const ev = await page.evaluate((t) => window.__ev.filter((e) => e.t >= t), tSend);
    const replyEv = ev.filter((e) => e.type === 'reply').map((e) => e.text);
    const pointsEv = ev.filter((e) => e.type === 'points').map((e) => e.text);
    const heard = (await page.locator('.row.citizen .heard').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
    const card = (await page.locator('.pin-card').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
    const bubbles = await page.locator('.row.saathi .bubble.saathi').allInnerTexts();
    await shot(page, `g1-${tag}`);
    return { id, heard, card, replyEv, pointsEv, lastBubble: (bubbles[bubbles.length - 1] || '').replace(/\s+/g, ' '), ms: { pin: (ev.find((e) => e.type === 'pin') || {}).t - tSend, done: (ev.find((e) => e.type === 'done') || {}).t - tSend } };
  };
  const t1 = await turn('n01', 'n01');
  const t2 = await turn('n02', 'n02');
  res.n01 = t1; res.n02 = t2;
  const pins = await live();
  const said = `${t2.replyEv.join(' | ')} || ${t2.lastBubble}`;
  check('G1', 'n01: a garbage pin at BCC food court, first to report', ok(/Garbage/i.test(t1.card) && /Food Court/i.test(t1.card) && /first to report/i.test(t1.card)), `${t1.card}; reply: ${t1.replyEv.join(' | ')}`);
  check('G1', 'n02 joins the same pin: the card says "2 reports, 1 person"', ok(/2 reports/i.test(t2.card) && /1 person/i.test(t2.card)) , t2.card);
  check('G1', 'n02\'s reply does NOT say "2 people" / "2 लोग" (recheck of 7f53f11)', ok(!/\b2 people\b/i.test(said) && !/2 लोग/.test(said)), said);
  check('G1', 'n02\'s reply says it was added to your report', ok(/added to your report|आपकी रिपोर्ट में जोड़|your report/i.test(said)), said);
  check('G1', 'server holds one live pin with 2 reports', ok(pins.length === 1 && pins[0].count === 2), JSON.stringify(pins));
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 800)); await shot(page, 'g1-error').catch(() => {}); }
finally {
  await browser.close();
  const r1 = await pj('/api/reset?room=demo', { method: 'POST' });
  res.reset_after = { status: r1.status, live_pins: (await live()).length };
  console.log('reset after', JSON.stringify(res.reset_after));
  res.spend_after = await spend();
  res.issues.console = [...new Set(res.issues.console)]; res.issues.failed = [...new Set(res.issues.failed)];
  save();
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'pageerrors:', JSON.stringify(res.issues.pageerrors));
  console.log('spend', JSON.stringify(res.spend_before), '->', JSON.stringify(res.spend_after));
}
