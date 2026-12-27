# Phase 05 Testing Report

## Environment

- Workspace: `H:\noelw4ang`
- OS shell: Git Bash on Windows
- Node: `v22.23.2`
- npm: `12.0.0`
- Browser automation: Playwright Chromium and Pixel 5 mobile Chrome emulation
- Camera source: Chromium fake media device (`--use-fake-device-for-media-stream`, `--use-fake-ui-for-media-stream`, `--autoplay-policy=no-user-gesture-required`)
- Unit/component DOM: Vitest + jsdom + React Testing Library

## Re-verification and sharpness pass (Linux sandbox)

The original session ran on Windows. The sharpness/viewfinder pass was verified separately on Linux with dependencies reinstalled from `package-lock.json` (`npm ci`), Node v22.23.5, TypeScript 5.9.3 and Vite 5.4.21. Playwright could not download its own Chromium there (the download host was unreachable), so e2e ran against Chromium 131 obtained from the `@sparticuz/chromium` npm package, launched through a temporary Playwright config kept outside the deliverable. It was driven with the same fake-camera flags as `playwright.config.ts`.

| Check | Result |
| --- | --- |
| `prettier --check .` | Pass |
| `tsc --noEmit` | Pass |
| `eslint .` | Pass |
| `vitest run` | Pass — 9 files, 62 tests |
| `vite build` | Pass |
| Playwright E2E (chromium + mobile-chrome) | Four full runs: 24/24, 24/24, **23/24**, 24/24. The one failure was "captures, reviews, retakes, and saves a single photo strip" (the Retake step). It did not reproduce in 6 solo repeats or in 36 repeats at 3 workers, and its cause was not identified. Treat it as one unexplained transient failure. |

Measured in Chromium with the fake camera (not a real device): stream 1920×1080; stored original 1440×1080 WebP; saved single-photo strip 2400×2104 PNG.

## Commands and Results (original session, Windows)

| Check | Command | Result |
| --- | --- | --- |
| Typecheck | `npm run typecheck` | Pass |
| Lint | `npm run lint` | Pass |
| Format check | `npm run format:check` | Pass |
| Unit/component tests | `npm run test` | Pass — 8 files, 53 tests |
| Production build | `npm run build` | Pass — Vite 5.4.21 |
| Playwright E2E | `npm run test:e2e` | Pass — 24 tests |

## Unit and Component Tests

### New Phase 05 test files (50 tests after the sharpness pass)

- `src/test/cameraService.test.ts` — 12 tests (9 lifecycle + 3 image quality: 1080p constraints with continuous focus, retry on `OverconstrainedError`, focus failure never blocks the camera)
  - explicit start and `markReady` gating
  - cancellation while `getUserMedia` is pending
  - concurrent start serialization and stale stream cleanup
  - device switching and previous stream cleanup
  - permission denial mapping
  - unsupported API detection
  - `NotSupportedError` mapping
  - disconnected track handling
  - repeated `stopAll` idempotency
- `src/test/shutterButton.test.tsx` — 4 tests (capture, cancel during countdown, disabled, duplicate-press block)
- `src/test/photoboothEngine.test.ts` — 18 tests (adds 16:9 → 4:3 center-crop and renderer scale/cap override tests)
  - countdown: off, 3-second ticks, cancel, overlapping starts, unmount
  - capture: mirrored frame + metadata + thumbnail, WebP → JPEG fallback, validation failures, long-edge bounding
  - renderer: all five P0 layouts with exact 2× sizes and 4096px / 14 MP caps, rounded-rect fallback, `roundRect` path, localized date, JPEG output, image-element decode fallback, insufficient-photo rejection
- `src/test/photoboothSession.test.ts` — 7 tests
  - immediate photo persistence
  - duplicate capture prevention
  - remove photo and delete asset
  - compose + save with `sessionMetadata`
  - quota failure keeps recoverable draft
  - draft auto-save and restore on remount
  - layout locked after photos exist
- `src/test/photoboothUi.test.tsx` — 9 tests
  - permission screen and explicit enable
  - error state recovery actions
  - live preview attributes, mirroring, countdown, cancel, flash, error overlay
  - camera controls: device select, switch, mirror, stop, timer, capture, cancel, restart
  - layout selector: all five layouts, selection, locked state
  - countdown overlay semantics
  - capture progress retake/remove
  - review navigation/actions/error/warning
  - save confirmation actions and memory fallback warning
  - confirmation dialog confirm/cancel

### Existing tests still passing (12 tests)

- `src/test/app.test.tsx` — 6 tests
- `src/test/database.test.ts` — 2 tests
- `src/test/stores.test.ts` — 3 tests
- `src/test/i18n.test.ts` — 1 test (en/vi key parity)

## Playwright E2E Tests

`e2e/photobooth.spec.ts` has 9 tests, run on both `chromium` and `mobile-chrome` projects (18 tests). Existing `e2e/smoke.spec.ts` adds 3 tests × 2 projects (6 tests). Total: 24 passed.

Phase 05 coverage:

1. Photobooth loads and camera is not requested automatically; Enable Camera makes exactly one request.
2. Permission denial shows recovery actions.
3. Unsupported browser without `navigator.mediaDevices` shows fallback.
4. Layout selection updates capture target (2-Strip and Single).
5. Real 3-second countdown runs before capture and reaches review.
6. Capture → review → retake → render strip → save flow works.
7. Multi-photo review navigation works (2-Strip, next/previous).
8. Mobile 390px layout is usable with no horizontal overflow.
9. No horizontal overflow at 375, 390, 430, 768, 1024, 1280, 1440px on permission and capture screens.

## Mocked/Fake Camera vs Real Device

- Unit and component tests mock `MediaDevices`, canvas contexts, encoders, and renderer dependencies.
- Playwright uses Chromium’s synthetic fake camera and init-script mocks for permission denial/unsupported API.
- **No physical camera, iPhone iOS Safari, Android Chrome, or real multi-camera switching was tested.** These remain real-device validation items.

## Visual Evidence

Screenshots captured in Chromium with the fake camera:

- `docs/05_camera_photobooth/screenshots/01-permission-desktop.png`
- `docs/05_camera_photobooth/screenshots/02-capture-desktop.png`
- `docs/05_camera_photobooth/screenshots/03-review-desktop.png`
- `docs/05_camera_photobooth/screenshots/04-save-confirmation-desktop.png`
- `docs/05_camera_photobooth/screenshots/05-permission-mobile.png`
- `docs/05_camera_photobooth/screenshots/06-capture-mobile.png`
- `docs/05_camera_photobooth/screenshots/08-viewfinder-shutter-desktop.png` (viewfinder + shutter, after the sharpness pass)
- `docs/05_camera_photobooth/screenshots/09-viewfinder-shutter-mobile.png`
- `docs/05_camera_photobooth/screenshots/07-review-mobile.png`

The screenshots show the permission screen, live fake-camera preview, review with composed strip, and save confirmation. Mobile images are full-page captures; fixed navigation/header elements repeat in the stitched image due to the capture method.
