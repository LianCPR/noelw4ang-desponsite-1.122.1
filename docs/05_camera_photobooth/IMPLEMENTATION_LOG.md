# Phase 05 Implementation Log

## Starting Point

- Phase 00–04 were implemented and passing baseline validation.
- `/photobooth` mounted `ModuleShellPage`.
- `CameraService`, `useCamera`, `useCountdown`, `PhotoCaptureService`, `PhotoStripRenderer`, `usePhotoboothSession`, and `photoboothStore` existed in provisional form.
- Prettier failed on `CameraService.ts` and `photoboothStore.ts`.
- `vite` and `globals` were not direct dev dependencies.
- No Git repository existed in the workspace.

## Work Completed

### 1. Domain and Store

- Extended `src/domain/models/creative.ts` with `PhotoboothSessionMetadata`, optional `MemoryItemRecord.sessionMetadata`, and draft ID `"active-photobooth"`.
- Rewrote `src/stores/photoboothStore.ts` around `session: PhotoboothSession` while keeping compatibility fields.
- Added `CountdownOption` covering Off, 3s, 5s, 10s.

### 2. Camera Engine

- Rewrote `CameraService.ts` with request sequencing, single-flight `pendingStart`, stale stream stopping, `markReady()`, device enumeration, device-change handling, track-ended handling, and idempotent `stopAll()`.
- Rewrote `useCamera.ts` to bind `srcObject`, set mobile video attributes, wait for usable dimensions and readiness events, handle `play()` rejection with an 8-second timeout, and clean up listeners/timers/video on unmount, visibility change, and page hide.
- Added `NotSupportedError` → `UNSUPPORTED` mapping in `cameraErrors.ts`.

### 3. Capture, Countdown, Session, Renderer

- Rewrote `useCountdown.ts` with cancellation, overlap protection, and unmount resolution.
- Rewrote `PhotoCaptureService.ts` with dimension validation, 1920px cap, WebP → JPEG fallback, thumbnail generation, metadata, and canvas cleanup.
- Rewrote `usePhotoboothSession.ts` with capture locking, immediate photo persistence, draft restore/auto-save, safe save cleanup, quota/storage error mapping, and session metadata.
- Rewrote `PhotoStripRenderer.ts` with `roundRect` fallback, image decode fallback, localized date stamp, output format fallback, 1920px cap, and cleanup.
- Adjusted layout canvas dimensions so every slot is exact 4:3.

### 4. UI and Routing

- Created `PhotoboothPage.tsx` and components:
  - `CameraPermissionScreen`
  - `CameraPreview`
  - `CameraControls`
  - `CameraStatus`
  - `CountdownOverlay`
  - `LayoutSelector`
  - `CaptureProgress`
  - `PhotoReview`
  - `PhotoStripPreview`
  - `SessionCompleteView`
  - `PhotoboothErrorState`
  - `ConfirmDialog`
- Wired `/photobooth` to lazy-load `PhotoboothPage`.
- Implemented explicit permission, capture, countdown/cancel, review, retake, remove confirm, restart confirm, compose, save, confirmation, and error recovery.
- Added `cancelled` session status when countdown is cancelled.

### 5. i18n

- Extended English and Vietnamese `photobooth.json` with all Phase 05 UI strings.
- Added `errors:camera.title` in both languages.
- Preserved key parity.

### 6. Dependencies and Formatting

- Added direct dev dependencies `vite ^5.4.21` and `globals ^14.0.0`.
- Refreshed `package-lock.json` with `npm install --package-lock-only --ignore-scripts`.
- Ran Prettier on all Phase 05 files; `format:check` passes.
- Fixed a TypeScript `this` annotation in a canvas `toBlob` test mock.

### 7. Tests

- Added `src/test/cameraService.test.ts`.
- Added `src/test/photoboothEngine.test.ts`.
- Added `src/test/photoboothSession.test.ts`.
- Added `src/test/photoboothUi.test.tsx`.
- Added `e2e/photobooth.spec.ts`.
- Added URL, animation-frame, and requestAnimationFrame fallbacks in `src/test/setup.ts` for jsdom.
- Updated `playwright.config.ts` with fake media flags.

### 8. E2E Investigation and Fix

Initial E2E success-path tests failed because Chromium returned `NotSupportedError` for the fake device. Probing showed:

- `--use-fake-device-for-media-stream` alone was not sufficient in this Chromium build.
- `--use-fake-ui-for-media-stream` alone used a real/synthetic device path and worked.
- Both flags together produced a deterministic fake camera stream.

Resolution:

- Added both fake media flags plus `--autoplay-policy=no-user-gesture-required`.
- Mapped `NotSupportedError` to `UNSUPPORTED`.
- Rebuilt and reran Playwright; all 24 tests passed.

### 9. Visual Evidence

- Captured desktop and mobile screenshots into `docs/05_camera_photobooth/screenshots/`.
- Reviewed screenshots for permission, live preview, review, strip preview, and save confirmation.
- Noted that full-page mobile screenshots repeat fixed header/bottom navigation elements due to Playwright’s stitched capture.

### 10. Documentation

- Created/updated the 17 Phase 05 documents under `docs/05_camera_photobooth/`.
- Updated README with Phase 04 and Phase 05 documentation links.

## Final Validation Summary

- `npm run typecheck` — pass
- `npm run lint` — pass
- `npm run format:check` — pass
- `npm run test` — 8 files, 53 tests passed
- `npm run build` — pass
- `npm run test:e2e` — 24 tests passed

## Notes

- No Git repository exists; no commit or diff history is available.
- `npm install --package-lock-only` reported 9 dependency vulnerabilities from npm audit. No audit fix was applied as part of Phase 05.
- Real-device validation was not performed.

## Addendum — Sharpness and Viewfinder Pass

Goal: sharper photos and a more polished camera screen. Existing services and hooks were extended, not replaced.

Findings that drove the changes:

- The stream was requested at 1280×960 only.
- The stored photo was the full camera frame (typically 16:9) while the viewfinder showed a 4:3 crop; the renderer cropped later, so originals did not match what the user saw.
- `renderPhotoStrip` never upscaled (`Math.min(1, …)`), so output was capped at the design size (a 4-photo strip was 720px wide).

Changes:

- New `domain/photobooth.quality.ts` holds the Photobooth quality profile. `APP_CONFIG.exportBounds` was not touched (AUDIT-04 is still pending).
- `CameraService`: 1080p@30 ideal constraints, one retry without size hints on `OverconstrainedError`, best-effort continuous focus/exposure/white balance.
- `PhotoCaptureService`: center-crop to 4:3 at capture, 2560px cap, quality 0.95, thumbnail quality 0.85.
- `PhotoStripRenderer`: default 2× scale with a 4096px long-edge cap and a 14 MP area cap; optional `scale` parameter; default quality 0.95. `usePhotoboothSession` no longer passes the old 1920px cap.
- New `ShutterButton`; `CameraControls` gained an optional `hideCaptureAction`; `CameraPreview` gained the paper mat, vignette, grain and corner marks; viewfinder CSS added to `globals.css` in `@layer components`.
- Tests: 3 old assertions that encoded the previous caps/quality were rewritten for the new contract; 9 tests added (62 total).

Defect found and fixed during the pass: the first version of the corner-mark CSS was declared outside `@layer`, so its `border-width: 0` overrode Tailwind's border utilities and the corners did not render. Found by screenshot, fixed by moving the rules into `@layer components`.

Verification (Linux sandbox, details in TESTING_REPORT.md): prettier, tsc, eslint, build pass; 62/62 unit tests pass; e2e passed in three of four full runs with one unexplained transient failure. Measured in Chromium with the fake camera: stream 1920×1080, stored original 1440×1080 WebP, saved strip 2400×2104 PNG.

Not verified: any real camera, iOS Safari, Android Chrome, or the continuous-focus path on hardware.
