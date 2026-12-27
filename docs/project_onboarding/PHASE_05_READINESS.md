> **OBSOLETE: this describes the project before Phase 05 was finished.** See `docs/08_release/`.

# Phase 05 Readiness — Camera Engine & Vintage Photobooth

## 1. Phase 05 Expected Scope

Per the onboarding brief, Phase 05 should deliver:

- Camera permission management
- Camera device discovery
- Live camera preview
- Front/rear camera switching
- Camera controls
- Photo capture
- Countdown
- Photobooth sessions
- Single photo
- 2-photo strip
- 3-photo strip
- 4-photo strip
- 6-photo strip
- Photo review
- Retake
- Photo strip composition
- Local photo persistence
- Error handling
- Responsive camera experience

## 2. Existing Reusable Infrastructure

| Area | Existing asset | Reuse assessment |
| :--- | :--- | :--- |
| Routing shell | `AppShell`, `RouteSuspense`, `ErrorBoundary` | Reuse; add `/photobooth` page route and decide stage layout behavior |
| Camera lifecycle | `CameraService`, `useCamera` | Reuse after fixing pending-request and concurrency races |
| Camera errors | `cameraErrors.ts`, `errors.json` camera keys | Reuse; add tests |
| Countdown | `useCountdown` | Reuse; fix unmount promise resolution; add tests |
| Capture | `PhotoCaptureService` | Reuse; consider bounded capture/downscale; add tests |
| Strip composition | `PhotoStripRenderer`, `photobooth.layouts.ts` | Reuse as starting point; fix Safari `roundRect`, bounds, localization; add tests |
| Session orchestration | `usePhotoboothSession` | Reuse as starting point; fix persistence, store sync, save atomicity |
| Ephemeral state | `photoboothStore` | Reuse; synchronize all fields with engine |
| Draft handoff | `sessionDraftStore` | Reuse; set project on save/handoff |
| Persistence | `StorageRepository`, IndexedDB/in-memory, `useStorageRepository` | Reuse; add atomic save/orphan handling as needed |
| Object URL cleanup | `useObjectUrl` | Reuse for preview blobs/thumbnails |
| i18n | `photobooth` namespace, camera errors | Reuse; add any missing keys and parity checks |
| Design system | `--noel-*` tokens, Button, IconButton, Card, Surface, Typography, ErrorState, EmptyState, Modal, ToastRegion | Reuse; add Photobooth-specific components |
| Motion/a11y | `MotionConfig`, `useReducedMotion`, focus-visible, skip link, live-region pattern | Reuse; add countdown/capture announcements and reduced-motion flash alternative |
| Testing | Vitest, RTL, fake-indexeddb, Playwright | Reuse; add camera/canvas/session/UI tests |

## 3. Missing Components and Integration Work

### UI components

- `PhotoboothPage`
- Permission screen with privacy explanation, Enable Camera, Upload Photos Instead, retry
- Live camera stage with `<video autoPlay playsInline muted>`
- Video readiness/loading state and playback error state
- Camera switch control
- Mirror toggle
- Countdown selector (`Off / 3s / 5s / 10s`)
- Layout selector (`1 / 2 / 3 / 4 / 6`)
- Capture/shutter button with disabled states
- Countdown overlay with `aria-live`
- Capture flash overlay with reduced-motion alternative
- Strip progress slots with thumbnails, filled/empty states, retake/remove
- Session controls: restart, stop camera
- Review screen with composed strip preview
- Review actions: retake frame, restart, save to Memories, open Studio, make Postcard, export (destinations may be placeholders until later phases)
- Upload fallback UI
- Permission denied/unavailable/unsupported/security/disconnected error views
- Responsive desktop/tablet/mobile layouts and dark stage

### Routing and layout

- Replace `/photobooth` `ModuleShellPage` with lazy `PhotoboothPage`.
- Add query parameter support for `?frame=` and `?layout=` if in scope.
- Add a dark stage layout or page state that works with the existing `AppShell`.
- Ensure route leave unmounts and stops the camera.
- Add route-level error boundary coverage (already via `RouteSuspense`).

### Store and session synchronization

- `permissionState` from camera snapshot
- `activeDeviceId` from camera snapshot
- `isCapturing` from session/capture
- `mirrorPreview` consumed by preview and capture
- `countdownSeconds` consumed by countdown
- `capturedAssetIds` and session photo state kept in sync
- Clear/reset session on exit
- Handoff project into `sessionDraftStore`

### Persistence

- Decide whether capture persists `PhotoAsset` immediately or only on save.
- Make save failure-safe and avoid orphan photos.
- Handle `QuotaExceededStorageError` with bilingual recovery UI.
- Show in-memory fallback warning when storage mode is `memory-fallback`.
- Add draft persistence if required by Phase 02 contract.
- Add orphan cleanup if photo assets are persisted before memory save.

### Testing

- Unit tests for `CameraService` with mocked `navigator.mediaDevices`:
  - explicit permission request
  - unsupported
  - denial, not found, not readable, overconstrained, aborted, security error
  - device enumeration
  - switch device/facing
  - old stream stopped before new request
  - stop on unmount/pagehide/visibility hidden
  - pending request cancellation race
  - concurrent start race
  - device disconnect
- Unit tests for `useCamera` cleanup and snapshot updates
- Unit tests for `useCountdown` (0, 3, cancellation, unmount)
- Unit tests for `PhotoCaptureService` (readyState, dimensions, mirror, encoding fallback, thumbnail, failure)
- Unit tests for layout math and `PhotoStripRenderer` (canvas mock, roundRect fallback, cleanup, localization, bounds)
- Unit tests for `usePhotoboothSession` (capture slot, retake/remove, restart, compose, save success, quota failure, storage failure)
- Component tests for permission, live stage, countdown, layout selector, review, error states, accessibility labels
- E2E tests with Chromium fake camera flags:
  - grant permission and complete 1/2/3/4/6 captures
  - retake one frame
  - switch camera
  - deny permission and see fallback
  - no camera device
  - camera stops on route exit
  - save to Memories and verify persistence (if Memories UI exists; otherwise repository-level check)
- Responsive overflow and touch checks at mobile/tablet/desktop widths
- Accessibility checks for focus order, labels, live regions, reduced motion
- Real-device manual QA for iOS Safari and Android Chrome

## 4. Browser Compatibility and iOS Safari Concerns

- `getUserMedia` requires a secure context (`https://` or `localhost`).
- iOS Safari requires `playsInline`, `autoPlay`, and `muted` on the video element.
- Camera switching on iOS/Android must stop old tracks before opening a new device stream.
- `video.videoWidth` can be 0 until metadata/frame readiness; shutter must wait.
- Tab hide/pagehide must stop tracks to release the camera indicator.
- `CanvasRenderingContext2D.roundRect` needs a fallback path.
- Canvas memory limits on iOS Safari: apply device-aware bounds; avoid oversized captures and strip renders.
- `createImageBitmap` support varies; need fallback when it is absent or rejects.
- `canvas.toBlob` WebP support varies; current code falls back to JPEG, verify MIME behavior.
- Device labels may be empty before permission and may not reveal front/rear reliably; use track settings/capabilities where available and provide a clear switch control.
- `devicechange` event support varies; handle missing listener gracefully.
- `navigator.mediaDevices` may be absent on older browsers or insecure contexts; show unsupported/security error states.
- `navigator.share` is not part of Phase 05 but future export must feature-detect.
- Memory/performance: avoid mirrored CSS-only mismatch between preview and capture; keep preview and captured frame mirror behavior consistent.
- Vietnamese diacritics in strip footer/date: date currently hard-coded `en-US`; localize and verify fonts.

## 5. Architectural Risks

1. **Camera stream leak race** on pending permission and unmount.
2. **Concurrent start race** on double-click/switch.
3. **No UI/route integration**, so engine cannot be tested in the app.
4. **Store/engine split state** can cause UI disagreements.
5. **Save is non-atomic**; partial writes leave orphan photos.
6. **No draft persistence**; captured sessions are lost on refresh/navigation.
7. **Renderer Safari and mobile memory risks**; no OffscreenCanvas yet.
8. **Upload fallback destination** depends on Studio/Postcard, which are not implemented.
9. **Architecture placement deviation**: camera/capture services live in the feature folder instead of shared infrastructure. Do not duplicate them; decide whether to keep or move.
10. **Stale Phase 05 audit** and missing tests.

## 6. Implementation Dependencies

- Phase 03 storage and repository foundation (exists).
- Phase 04 shell, navigation, responsive layout, motion, and accessibility (exists).
- Design tokens and UI primitives (exists).
- i18n `photobooth` namespace and camera errors (exists).
- `useObjectUrl` (exists, unused).
- Creative Studio for full upload fallback and post-edit handoff (not implemented).
- Christmas Memories UI for save/view verification (not implemented; repository exists).
- Postcard Studio for handoff (not implemented).
- Export & Share for final download (not implemented).
- `AssetRegistry`/frame assets for frame pre-selection (not implemented; Phase 05 P0 can use neutral strip styling, frame pre-select is P1).

Phase 05 can be implemented without Studio/Memories/Export UI by saving through the repository and navigating to placeholder destinations, but end-to-end handoff verification must be clearly scoped and reported as partial.

## 7. Recommended Implementation Order

1. **Confirm Phase 05 start approval and relevant decisions.**
   - Minimum decisions affecting Phase 05: `AUDIT-01` brand/tagline, `OPEN-01` language default, `OPEN-05` audio cues.
   - `AUDIT-02`, `AUDIT-03` affect navigation/handoff/free collage; keep provisional defaults unless approved.
2. **Harden `CameraService` and `useCamera`.**
   - Add generation/cancellation guard.
   - Add single-flight start lock.
   - Clear state on stop/disconnect.
   - Add video readiness contract for UI.
   - Add tests for lifecycle, errors, switching, and cleanup.
3. **Harden utility/engine layer.**
   - `useCountdown` unmount resolution and tests.
   - `PhotoCaptureService` bounded capture, encoding, cleanup tests.
   - `PhotoStripRenderer` `roundRect` fallback, locale-aware date, bounds, image fallback, tests.
   - `usePhotoboothSession` store sync, save atomicity/orphan handling, draft decision, tests.
4. **Build Photobooth UI components.**
   - Permission screen.
   - Dark stage and live video.
   - Controls, layout selector, timer, mirror, switch camera.
   - Countdown, flash, progress slots.
   - Error/fallback states.
   - Review screen and actions.
   - Responsive mobile/desktop layouts.
5. **Wire `/photobooth` route and query params.**
   - Lazy load `PhotoboothPage`.
   - Add stage layout behavior.
   - Stop camera on route leave/unmount.
   - Connect store fields.
6. **Complete local persistence path.**
   - Save photos + memory safely.
   - Quota and storage-failure recovery UI.
   - In-memory fallback notice.
   - Handoff project to `sessionDraftStore`.
   - Verify saved memory through repository tests (and Memories UI when available).
7. **Accessibility and responsive validation.**
   - Live-region countdown and capture announcements.
   - Keyboard controls, focus behavior, touch targets.
   - Reduced-motion flash alternative.
   - Mobile/tablet/desktop layout checks.
8. **Testing gate.**
   - Add Vitest/RTL tests for all new logic and UI.
   - Add Playwright fake-camera and permission-denied tests.
   - Run typecheck, lint, format:check, test, build, test:e2e.
   - Manual real-device iOS Safari/Android Chrome QA.
9. **Documentation.**
   - Update/replace `docs/05_camera_photobooth/ARCHITECTURE_AUDIT.md`.
   - Add Phase 05 implementation and test reports.
   - Record any owner decisions.
   - Do not rewrite Phase 00–04 docs without approval.

## 8. Readiness Assessment

**Readiness: Conditionally ready after owner approval, not ready to claim complete.**

Strengths:

- Phase 03/04 foundation is real and passes typecheck, lint, unit tests, build, and E2E smoke tests.
- Storage, i18n, tokens, app shell, and several photobooth engine pieces already exist.
- Photobooth translations and error mapping are prepared.

Blocking concerns:

- A partial Phase 05 scaffold exists but is not wired and is not tested.
- The camera lifecycle has a critical pending-request leak race.
- No Photobooth UI or route exists.
- Renderer has Safari/mobile compatibility gaps.
- Persistence save is not failure-safe.
- Pending product decisions remain unresolved.

Phase 05 should start only after the owner gives explicit approval and confirms the decisions that affect brand, language, and audio. The first implementation task should be camera lifecycle hardening and tests, not UI polish.
