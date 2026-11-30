// Gate F, F7: the standalone /chat carries the upgrades: the report's moments are motion cards; tapping the pin card opens the issue and its conversation (owned by one agent on
// the corporation's side); no points. A typed Hinglish report in a fresh t-* room. Report-only.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, overflow, ROOM, pointsScan } from './b10-prod-full-phone-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser({ gl: false });
const ctx = await newCtx(browser);
const page = await ctx.newPage();
watch(page, 'chatconv');
const flat = (s) => (s || '').replace(/\s+/g, ' ').trim();
try {
  await page.goto(`${BASE}/chat?room=${ROOM}`, { waitUntil: 'load' });
  await page.getByRole('textbox', { name: /Your message/i }).waitFor({ state: 'visible', timeout: 20000 });
  await sleep(1500);
  await page.getByRole('textbox', { name: /Your message/i }).fill('Palasia chauraha par bada gaddha hai, gaadiyan phans rahi hain');
  const t = Date.now();
  await page.getByRole('button', { name: /^Send$/ }).click();
  await page.waitForFunction((t0) => window.__ev.some((e) => e.type === 'done' && e.t >= t0), t, { timeout: 45000 }).catch(() => {});
  await sleep(2500);
  const kinds = await page.evaluate(() => [...document.querySelectorAll('.chat [data-card]')].map((e) => e.getAttribute('data-card')));
  await shot(page, 'F7', 'chat-cards');
  check('F7', '/chat: the report\'s moments are motion cards (understood, placed, pin, category, routed, params), not plain bubbles', ok(['understood', 'placed', 'pin', 'category', 'routed', 'params'].every((k) => kinds.includes(k))), kinds.join(', '));
  const pinBtn = page.locator('.chat button[data-card="pin"]').last();
  const clickable = await pinBtn.count();
  await (clickable ? pinBtn : page.locator('.chat [data-card="pin"]').last()).click();
  await page.locator('.ic').first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  await sleep(1500);
  const conv = flat(await page.locator('.ic').first().innerText().catch(() => ''));
  await shot(page, 'F7', 'chat-issue-conversation');
  check('F7', '/chat: the pin card opens the issue and its conversation, owned by one agent on the corporation\'s side (Open)', ok(/owns this issue/i.test(conv) && /Open/.test(conv)), conv.slice(0, 300));
  const pts = await pointsScan(page, 'chat');
  check('F7', '/chat: no points or coins', ok(pts.length === 0), JSON.stringify(pts));
  await overflow(page, 'chat');
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 700)); await shot(page, 'F7', 'chat-error').catch(() => {}); }
finally { await finish(browser); }
