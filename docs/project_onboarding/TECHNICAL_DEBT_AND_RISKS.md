> **OBSOLETE: this describes the project before Phase 05 was finished.** See `docs/08_release/`.

# Technical Debt and Risks

## 1. Severity Legend

- **Critical:** Can break a core privacy, safety, or user flow requirement.
- **High:** Likely to block Phase 05 or cause user-visible failure.
- **Medium:** Important quality/maintainability issue; should be fixed before release.
- **Low:** Minor cleanup or documentation issue.

## 2. Critical and High Risks for Phase 05

### R-01 — Camera stream can stay active after leaving (Critical)

**Where:** `src/features/photobooth/services/CameraService.ts`, `src/features/photobooth/hooks/useCamera.ts`

`startCamera()` awaits `getUserMedia()`. If the component unmounts or the route changes while the permission prompt is pending, `stopAll()` runs before a stream exists. When `getUserMedia()` later resolves, `startCamera()` still sets the stream and device state. The hook is already unsubscribed, so no UI is left to stop it.

**Impact:** Violates `REQ-BOOTH-07` and the privacy rule that the camera indicator must turn off on exit.

**Required fix:** Add a request generation/cancellation token. Invalidate it on `stopAll()` and unmount. After `getUserMedia()` resolves, stop the stream immediately if the request is stale.

### R-02 — Photobooth UI and route are missing (Critical for Phase 05)

**Where:** `src/app/router/routes.tsx`, `src/features/photobooth/`

The route still mounts `ModuleShellPage`. There is no `PhotoboothPage`, permission screen, camera stage, countdown overlay, layout selector, progress strip, review screen, or upload fallback.

**Impact:** None of the Phase 05 user-facing requirements can be used.

### R-03 — No tests for the partial engine (High)

There are no unit, component, or E2E tests for:

- `CameraService` lifecycle, errors, switching, cleanup
- `useCamera` cleanup and pending-request race
- `useCountdown` cancellation and unmount
- `PhotoCaptureService` mirroring, encoding, thumbnail, failure
- `PhotoStripRenderer` layout math, drawing, cleanup
- `usePhotoboothSession` capture, retake, compose, save, quota failure
- Photobooth permission, countdown, capture, review, retake UI

**Impact:** Phase 05 cannot be verified against privacy or capture requirements.

### R-04 — Camera start can race with itself (High)

**Where:** `CameraService.startCamera()`

Rapid double-clicks or quick camera switches can overlap two `getUserMedia()` calls. There is no single-flight lock or latest-request guard. An older stream can resolve later and overwrite a newer stream, leaking tracks.

**Required fix:** Serialize or cancel in-flight start requests; only the latest request may become active.

### R-05 — Video playback readiness is not confirmed (High)

**Where:** `CameraService.startCamera()`, future camera stage UI

The service sets `status: "ready"` immediately after acquiring the stream and enumerating devices. It does not wait for the `<video>` element to load metadata or render a frame.

**Impact:** The shutter could be enabled before `videoWidth > 0`, causing capture failure. On iOS Safari, autoplay/playsinline behavior needs explicit handling.

**Required fix:** In the camera stage, bind the stream to a muted, `autoPlay`, `playsInline` video element, wait for `loadedmetadata`/`canplay` and `videoWidth > 0`, and only then enable capture. Report playback errors through `reportPlaybackError()`.

### R-06 — Renderer compatibility and export bounds (High)

**Where:** `src/features/photobooth/services/PhotoStripRenderer.ts`

- Uses `ctx.roundRect` without a fallback. Older Safari/iOS versions may not support it.
- Uses fixed layout dimensions. The 4-photo layout is 720×2120, above the documented mobile long-edge cap of 1920px.
- Does not implement device-aware bounds or OffscreenCanvas.
- Date stamp is hard-coded to `en-US`, not the active language.
- `createImageBitmap` is used without a fallback when it exists but rejects.

**Impact:** Strip composition can fail on older iOS Safari, use too much memory on mobile, or show English dates in Vietnamese UI.

### R-07 — Save path is not atomic and leaves orphans (High)

**Where:** `src/features/photobooth/hooks/usePhotoboothSession.ts`

`confirmAndSaveLocally()` writes each photo with `putPhoto()` in a loop, then writes the memory. If a later write fails, earlier photos remain in IndexedDB without a memory. There is no transaction API and no orphan cleanup.

**Impact:** Storage leaks and confusing partial saves. On quota failure, the user may have orphan photos and no saved memory.

### R-08 — Captured photos are not persisted until save (High)

**Where:** `usePhotoboothSession`

Captured blobs live only in hook state. Only asset IDs are stored in `photoboothStore`. Reload, route change, or remount loses all captured photos. The documented data flow says photo assets are persisted during capture.

**Impact:** Users lose a session on accidental navigation or refresh. No draft recovery exists.

### R-09 — Photobooth store and engine are not synchronized (High)

**Where:** `photoboothStore.ts`, `useCamera.ts`, `usePhotoboothSession.ts`

- `permissionState` is not updated by `useCamera`.
- `activeDeviceId` is not updated from camera snapshots.
- `isCapturing` is not updated by `usePhotoboothSession` (only `CameraService.setCapturing` is called).
- `mirrorPreview` and `countdownSeconds` are not consumed by the engine.

**Impact:** UI state and engine state can disagree; two sources of truth emerge.

### R-10 — Upload fallback has no destination yet (High for requirement completeness)

`REQ-BOOTH-08` requires a direct upload fallback to Creative Studio/Postcard Studio. Both routes are placeholders. Phase 05 can route to the placeholder or defer full fallback, but the requirement is not fully satisfiable until Studio/Postcard upload exists.

## 3. Medium Risks and Debt

### R-11 — Missing direct dependencies (`vite`, `globals`)

`package.json` does not list `vite` or `globals` directly. `npm ls` shows they resolve transitively through `@vitejs/plugin-react`/`vitest` and `eslint`. A transitive update could change or remove the binaries/config package.

**Fix:** Add them to `devDependencies` with explicit versions when dependency changes are approved.

### R-12 — Formatting check fails

`npm run format:check` exits 1 for:

- `src/features/photobooth/services/CameraService.ts`
- `src/stores/photoboothStore.ts`

**Fix:** Run Prettier on those files during Phase 05 work, then rerun the check.

### R-13 — No version control repository

The workspace has no `.git` directory. There is no commit history, diff baseline, or easy rollback.

**Risk:** Changes cannot be reviewed through git or restored easily. Confirm with the owner where version control lives before implementation.

### R-14 — Documentation drift

- `docs/05_camera_photobooth/ARCHITECTURE_AUDIT.md` is stale relative to the partial engine.
- Phase 04 summary claims zero warnings; current format check fails and tests emit warnings.
- README lacks Phase 04/05 links.
- Absolute `file:///h:/noelw4ang/...` links are not portable.
- Architecture folder paths differ from actual source paths.

**Impact:** Future work can follow outdated assumptions. Update docs as part of Phase 05 completion, with owner approval where existing docs are affected.

### R-15 — Architecture layer deviation

`CameraService`, `PhotoCaptureService`, and `PhotoStripRenderer` live under `src/features/photobooth/services/`, while Phase 02 places camera/canvas/export adapters under `src/services/`. `usePhotoboothSession` imports infrastructure directly.

**Risk:** Layer boundaries are less clear. Do not duplicate services in a new `src/services/` tree without an explicit architectural decision. Either document the feature-local placement or move services with approval.

### R-16 — Missing shared and creative components

No `BottomSheet`, `ConfirmDialog`, `ExportModal`, `PhotoStripPreview`, `FrameThumbnail`, `PolaroidCard`, `FilterPreview`, `StickerItem`, `PostcardPreview`, or dedicated navigation components exist. `AppShell` contains navigation inline.

**Impact:** Phase 05 and later phases will need to build reusable pieces. Avoid duplicating primitives.

### R-17 — Storage limitations

- No `QuotaService` class; only `estimateStorageUsage()`.
- No quota warning banner in UI.
- No transaction abstraction for multi-store writes.
- No orphan photo cleanup.
- No draft auto-save.
- In-memory fallback is communicated in the shell banner and `common.json`, but not yet in Photobooth save UI.
- `listMemories` has a limit but no cursor pagination UI.

### R-18 — i18n test is weaker than documented

`src/test/i18n.test.ts` compares keys only. It does not check non-empty values, interpolation placeholder parity, or unused keys. Documented testing strategy says it should.

### R-19 — Test coverage gaps

- No tests for frames, memories, postcards, export routes beyond placeholders.
- No `axe-core` accessibility tests.
- Playwright only covers Chromium and Pixel 5 mobile Chrome. No WebKit project despite `TESTING_STRATEGY.md` naming Chromium + WebKit.
- No fake camera flags or permission-denied tests.
- No real-device iOS Safari or Android Chrome QA record.
- No Vietnamese diacritic visual clipping audit.
- No contrast test.
- No storage quota failure test.
- No canvas/renderer test.

### R-20 — Accessibility gaps

- LanguageSwitcher controls are 32px high, below the 44px touch target guideline.
- No focus move to page `h1` on route change; only scroll-to-top.
- Modal focus trap only wraps first/last elements; focus outside the dialog is not fully guarded.
- Camera countdown live announcements and keyboard controls are not implemented yet (strings exist).
- No screen-reader walkthrough record.

### R-21 — External font dependency

Google Fonts are loaded from `index.html`. This requires network access, can affect offline use, and needs CSP/font-src allowances. The performance docs suggest self-hosting/preloading, but that is not implemented.

### R-22 — Home hard-coded colors

Several Home elements use raw hex values and custom classes instead of semantic tokens. This is small but makes future theme changes less consistent.

### R-23 — ErrorBoundary fallback behavior

The error fallback button label is "Reload Studio" but it calls `window.location.assign("/")`, which navigates home rather than reloading the current studio. Review copy or behavior later.

## 4. Low Risks and Cleanup

- Tests emit React Router v7 future-flag warnings.
- Storage fallback test emits a console warning in dev mode (expected test behavior).
- `tsconfig.tsbuildinfo` is present in the root.
- `dist/` and `test-results/` are generated artifacts.
- `PhotoCaptureService` may not clean up a thumbnail canvas if no 2D context is available.
- `useCountdown` clears its interval on unmount but does not resolve a pending promise.
- `CameraService.stopAll()` does not clear `activeDeviceId` or `activeFacing`.
- `CameraService` devicechange handler clears the stream on disconnect but leaves `activeDeviceId`.
- `File` upload validation (MIME, size, SVG XSS) is not implemented yet because upload UI is not implemented.
- No CSP headers are configured in the app; only recommendations exist in docs.

## 5. Debt Prioritization for Phase 05

1. Fix `R-01`, `R-04`, `R-05` before exposing the camera.
2. Add `R-03` tests around the fixed lifecycle.
3. Build the missing UI and route (`R-02`) and synchronize stores (`R-09`).
4. Fix renderer compatibility and bounds (`R-06`).
5. Harden persistence and draft handling (`R-07`, `R-08`).
6. Resolve upload fallback dependency (`R-10`).
7. Clean formatting (`R-12`) and confirm dependency/version-control setup (`R-11`, `R-13`).
8. Update stale Phase 05 documentation and add missing tests (`R-14`, `R-18`, `R-19`).
