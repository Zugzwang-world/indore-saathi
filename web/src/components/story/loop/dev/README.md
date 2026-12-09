# The loop's dev page (B13 ENGINE)

Run it from `web/` in your worktree, on your lane's port (lead 5300, ENGINE 5301, FIGS 5302, CAST 5303, S1 5304, S2 5305, S3 5306, S4 5307):

```
cd web && npx vite --config src/components/story/loop/dev/vite.config.ts --port 5301
```

Never part of the production build (the site builds from `web/index.html`). Its dep cache is `<worktree>/out/loop/vite-cache`.

- `?beat=N` beat N (1 to 6) on the stage as chapter 6 shows it, playing once and holding its poster. The bar: Play, a scrub bar, the five key moments, the other beats. → and ← step the stage as the presenter's keys do.
- `?beat=N&still` its poster. `&bare` the drawing alone, filling the window. `&capture` the capture's clock (no bar): `window.__start()`, `__tick(ms)`, `__seek(ms)`, `__scene`, `__loop`.
- `?board` every beat's five key frames (its `keys`) in one grid, at 16:9.
- `?cast` CAST's `CastSheet`, every page (`SHEET_PAGES`), at 1200, 640 and 320 px wide.
- `?trial` CAST's `Trial`, directions 1, 2 and 3 side by side.
- `?chapter` chapter 6's stage from the arrival, stepped by the keys.

The capture films this page: `node scripts/loop/capture.mjs` (usage at the top of that file).
