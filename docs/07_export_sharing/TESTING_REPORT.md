> **HISTORICAL: state at the end of that phase. Postcards, Frames and their export were added afterwards.** See `docs/08_release/`.

# Testing Report (Phases 06 and 07)

Environment: Linux sandbox, Node 22, dependencies from `package-lock.json`. Playwright could not download its browser, so e2e used Chromium 131 from the `@sparticuz/chromium` npm package through a temporary config outside the deliverable.

| Check | Result |
| --- | --- |
| Prettier, `tsc --noEmit`, ESLint | Pass |
| Vitest | 14 files, 131 tests pass |
| `vite build` | Pass |
| Playwright, chromium | 25 pass, 3 marked `fixme` |
| Playwright, mobile-chrome (Pixel 5 emulation) | 25 pass, 3 marked `fixme` |

The `fixme` tests are the framed-photo export and the two postcard flows. They are not implemented and are not passing tests.

Measured downloads: scrapbook PNG 2400×2400 on desktop and 1920×1920 on mobile; single-frame composition 2400×2104 on desktop and 1920×1683 on mobile. PNG, JPEG and WebP signatures were checked, and ZIP entries parsed.

Horizontal overflow checked at 375, 390, 430, 768, 1024, 1280 and 1440 px for `/memories` and `/export`. The album and scrapbook pages were not measured at every width.

Not tested: real phones, iOS Safari, real native sharing, screen readers, web-font rendering (unreachable offline).
