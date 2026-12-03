# От души — HANDOFF

Baseline: 2026-12-03, repository commit `838aa202d4962c7d7c299eba39487a4403bc6224`. Verify live state again before claiming a fresh release.

## Current objective
Build a usable greeting card studio and keep filling it with distinct, visually polished assets. For photographic cards, source artwork from the intended image-generation workflow, not programmatic vector or canvas drawings. Separate tasteful photo/print designs from humorous cards, GIFs and memes.

## Verified / not verified
- The baseline commit adds 14 distinct photographic card assets, catalog changes, digital-only labels for small scenes and GIF effects. The browser smoke workflow and Vercel reported success on that commit. Playwright covers photo uniqueness and dimensions, mobile browsing and multiple studio paths; do not treat it as proof of a physical-device test.
- Catalog truth is in the actual assets and loaders; the older `release.json` counters can lag the current batch. Do not claim arbitrary live generation, payments or commercial availability from mock routes or smoke tests.

## Resume with acceptance checks
1. Prioritize a meaningful catalog batch or a blocker in the real create/export path. Check that every new unique asset is wired to the correct category and language, loads on mobile, and has accurate digital-versus-print export eligibility.
2. Use the physical or emulated mobile entry point to browse, select, edit and export, plus test the requested GIF/meme behavior if touched. Report live checks separately from mocks and from CI.
3. Keep portraits/photographic assets faithful to supplied references, and reuse only material you are allowed to use. Do not include private photos, account/access data or unreleased material in this public handoff.

## Entry points
`index.html`, `catalog.js`, `creative.js`, `gif-studio.js`, `meme-library.js`, `templates/photos/`, and [browser smoke](tests/browser-smoke.cjs). For local browser checks, follow [.github/workflows/browser-smoke.yml](.github/workflows/browser-smoke.yml).
