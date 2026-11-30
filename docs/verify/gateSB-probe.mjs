import { startBrowser, newCtx, BASE, spend, pj, sleep } from './gateSB-lib.mjs';
console.log('spend', JSON.stringify(await spend()));
const b = await startBrowser(); const c = await newCtx(b); const p = await c.newPage();
await p.goto(`${BASE}/?room=t-sbprob&debug`, { waitUntil: 'load' });
const gl = await p.evaluate(() => { const cv = document.createElement('canvas'); const g = cv.getContext('webgl2') || cv.getContext('webgl'); if (!g) return 'no webgl'; const e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'webgl ok'; });
console.log('gl', gl, 'title', await p.title());
await b.close();
