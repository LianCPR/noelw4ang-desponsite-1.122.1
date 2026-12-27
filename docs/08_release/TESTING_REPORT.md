# Release Testing Report

Run on the extracted release archive after `npm ci` (Linux, Node 22).

| Check | Result |
| --- | --- |
| Prettier, `tsc --noEmit`, ESLint | Pass |
| Vitest | 15 files, 141 tests pass (unit and integration together) |
| `vite build` | Pass |
| Playwright desktop Chromium | 30 pass, 0 skipped |
| Playwright mobile emulation (Pixel 5) | 30 pass, 0 skipped |

Playwright could not download its own browser, so Chromium 131 from the `@sparticuz/chromium` npm package was used through a temporary config that only sets the executable path and fake-camera flags.

Not verified: any physical phone, iOS Safari, a real camera, a real share sheet (simulated only), screen readers, web-font rendering (Google Fonts was unreachable, so fallback fonts were used).

One Phase 05 e2e test failed once in an earlier session (retake step) and has passed in every run since; its cause was never found.
