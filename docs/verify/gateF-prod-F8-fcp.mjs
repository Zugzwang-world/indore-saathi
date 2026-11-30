// First paint of `/`: B8's final story deploy against production, alternating, cold loads, both sizes. Report-only.
import { launch } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';
const B8 = 'https://indore-saathi-n9s8cmdbw-hrizzup.vercel.app';
const PROD = 'https://indore-saathi.vercel.app';
const TOK = process.env.VERCEL_OIDC_TOKEN || '';
const N = 7;
const browser = await launch();
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const out = {};
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const res = { b8: [], prod: [] };
  for (let i = 0; i < N; i++) {
    for (const [k, base] of [['b8', B8], ['prod', PROD]]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 600 });
      const host = new URL(base).host;
      if (k === 'b8' && TOK) await ctx.route((u) => u.host === host, (r) => r.continue({ headers: { ...r.request().headers(), 'x-vercel-trusted-oidc-idp-token': TOK } }));
      const page = await ctx.newPage();
      await page.goto(`${base}/?room=t-fcp${i}${k === 'b8' ? 'a' : 'b'}0`.slice(0, 1000), { waitUntil: 'load' });
      await page.waitForTimeout(600);
      const fcp = await page.evaluate(() => performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null);
      if (fcp) res[k].push(Math.round(fcp));
      await ctx.close();
    }
  }
  out[`${w}x${h}`] = { b8_median_ms: median(res.b8), prod_median_ms: median(res.prod), b8: res.b8, prod: res.prod };
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
