// Gate F recheck (F2, 1440x900): open the guide (Space), type a question and click the send arrow: focus must stay in the guide's input, no "Click to play" pill over
// the guide (nor over its input), and Esc closes the guide. Also a second typed question, and Esc with focus on the send button. Report-only.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, ROOM } from './b10-prev-full-desk-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser();
const ctx = await newCtx(browser);
const page = await ctx.newPage();
watch(page, 'r2');
const pill = () => page.getByRole('button', { name: 'Click to play' }).isVisible().catch(() => false);
const focusInfo = () => page.evaluate(() => { const a = document.activeElement; return { tag: a && a.tagName, cls: a && String(a.className).slice(0, 30), inGuide: !!(a && a.closest && a.closest('.gp')), isInput: !!(a && a.matches && a.matches('.gp-ask input')) }; });
const overInput = () => page.evaluate(() => { const i = document.querySelector('.gp-ask input'); if (!i) return null; const r = i.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + 14, r.top + r.height / 2); return { hit: hit && (hit.className || hit.tagName).toString().slice(0, 30), isInput: hit === i }; });
try {
  await page.goto(`${BASE}/?room=${ROOM}&debug`, { waitUntil: 'load' });
  await page.locator('#ch-1').waitFor({ state: 'attached', timeout: 20000 });
  await sleep(2000);
  await page.evaluate(() => document.getElementById('ch-2').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await page.waitForFunction(() => !!window.__rajwada, null, { timeout: 60000 });
  for (let i = 0; i < 20; i++) { const m = await page.evaluate(() => window.__rajwada.state().mode); if (m === 'free') break; await sleep(500); }
  await page.getByRole('button', { name: 'Click to play' }).click();
  await sleep(500);
  await page.keyboard.press('Space');
  await page.locator('.gp').waitFor({ state: 'visible', timeout: 8000 });
  await sleep(800);
  check('F2r', 'Space opens the guide; no "Click to play" pill over it', ok(!(await pill())), 'pill ' + (await pill()));
  // typed question, click the send arrow
  await page.getByLabel('Ask Saathi anything about Rajwada').fill('Who designed the metro?');
  await page.locator('.gp-send').click();
  const f0 = await focusInfo(); const p0 = await pill();
  await sleep(300);
  const f1 = await focusInfo();
  await page.waitForFunction(() => { const b = [...document.querySelectorAll('.gp-b.saathi')].pop(); return b && !b.classList.contains('wait') && b.innerText.length > 5; }, null, { timeout: 25000 }).catch(() => {});
  await sleep(1500);
  const f2 = await focusInfo(); const p2 = await pill(); const o2 = await overInput();
  const ans = (await page.locator('.gp-b.saathi').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
  await shot(page, 'F2R', 'after-send');
  res.timings.focus = { right_after_click: f0, after_300ms: f1, after_answer: f2 };
  check('F2r', 'after a typed question and a click on the send arrow, focus stays in the guide (the input, right after the click, after 0.3 s and after the answer)', ok(f0.inGuide && f1.inGuide && f2.inGuide && f2.isInput), JSON.stringify({ f0, f1, f2 }));
  check('F2r', 'no "Click to play" pill over the guide, and nothing but the input on top of the input\'s left half', ok(!p0 && !p2 && o2 && o2.isInput), `pill after click ${p0}, after answer ${p2}; top element on the input: ${JSON.stringify(o2)}; answer: ${ans.slice(0, 120)}`);
  // second typed question to be sure it is stable
  await page.getByLabel('Ask Saathi anything about Rajwada').fill('Where can I buy a saree?');
  await page.locator('.gp-send').click();
  await page.waitForFunction(() => { const b = [...document.querySelectorAll('.gp-b.saathi')].pop(); return b && !b.classList.contains('wait') && b.innerText.length > 5; }, null, { timeout: 25000 }).catch(() => {});
  await sleep(1200);
  const f3 = await focusInfo(); const p3 = await pill();
  check('F2r', 'a second typed question: focus still in the guide, still no pill', ok(f3.inGuide && !p3), JSON.stringify({ f3, pill: p3 }));
  await shot(page, 'F2R', 'after-second-send');
  // Esc closes the guide
  await page.keyboard.press('Escape');
  await sleep(700);
  const open = await page.locator('.gp').count();
  await shot(page, 'F2R', 'after-escape');
  check('F2r', 'Esc closes the guide', ok(open === 0), `guide panels left: ${open}`);
  // reopen, tap a chip then Esc (focus on a chip), and Esc after clicking the send button with an empty field
  await page.keyboard.press('Space');
  await page.locator('.gp').waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
  await sleep(600);
  await page.getByRole('button', { name: 'Voice on' }).click().catch(() => {}); // no voice spend for this extra
  await page.locator('.gp-chip').nth(3).click();
  await sleep(700);
  await page.keyboard.press('Escape');
  await sleep(600);
  check('F2r', 'Esc also closes it after tapping a question chip (focus on the chip)', ok((await page.locator('.gp').count()) === 0), `guide panels left: ${await page.locator('.gp').count()}`);
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 700)); await shot(page, 'F2R', 'error').catch(() => {}); }
finally { await finish(browser); }
