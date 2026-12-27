> **OBSOLETE: this describes the project before Phase 05 was finished.** See `docs/08_release/`.

# Architecture Understanding

## 1. Architectural Style

The project is a **client-side, local-first modular monolith SPA** built with React 18, TypeScript, Vite, Tailwind CSS, React Router, Zustand, Framer Motion, i18next, and IndexedDB via `idb`. It has no backend, no account system, no server database, and no photo upload path.

The documented dependency direction is:

```text
Presentation -> Application -> Domain <- Infrastructure
```

In the current source tree this is mostly true for the implemented foundation:

- **Presentation:** `src/app/`, `src/components/`, `src/features/home/`, `src/features/errors/`, `src/features/shared/`
- **Application:** `src/stores/`, `src/features/photobooth/hooks/` (and planned module hooks)
- **Domain:** `src/domain/`, `src/features/photobooth/domain/`, `src/features/photobooth/utils/`
- **Infrastructure:** `src/infrastructure/`, `src/features/photobooth/services/` (camera/capture/render are placed in the feature folder rather than a shared `src/services/` infrastructure folder)

## 2. Runtime Composition

```text
main.tsx
  -> initI18n()
  -> ReactDOM.createRoot(#root)
     -> StrictMode
        -> App
           -> AppProviders
              -> ErrorBoundary
              -> MotionConfig reducedMotion="user"
              -> I18nextProvider
              -> StorageContext.Provider (repository)
              -> RouterProvider
                 -> AppShell
                    -> Header / DesktopNav / MobileBottomNav / Footer
                    -> RouteSuspense
                       -> ErrorBoundary
                       -> Suspense
                       -> PageTransition
                       -> Route page
              -> ToastRegion
```

`initializeStorage()` runs asynchronously after first render. The repository starts as `InMemoryStorageRepository` and is replaced by `IndexedDbStorageRepository` when the database opens. This means early consumers must tolerate the repository reference changing after mount.

## 3. Routing and Layout Architecture

- Single root route with `AppShell` layout.
- `HomePage` and `NotFoundPage` are lazy-loaded.
- All other routes currently use `ModuleShellPage`.
- `AppShell` provides a persistent header, footer, mobile bottom navigation, skip link, storage fallback notice, and scroll-to-top on pathname change.
- Phase 01/02 specify a `StageLayout` for Photobooth live mode and a `WorkspaceLayout` for Studio/Postcards. Neither exists yet.

Implications for Phase 05:

- A photobooth page can mount inside the existing `AppShell`, but the design specification asks for a dark Warm Espresso stage for live capture and a Warm Cream review surface. The current `AppShell` has a fixed Warm Cream header/footer and mobile bottom navigation; Phase 05 must decide whether to add a nested stage shell or adapt the page inside the existing shell without breaking navigation.
- Route-level camera cleanup must be added when `PhotoboothPage` is introduced.

## 4. State Architecture

Four focused Zustand stores exist:

| Store | Scope | Persistence | Current use |
| :--- | :--- | :--- | :--- |
| `sessionDraftStore` | Active `CreativeProject`, 25-step undo/redo, selected frame, dirty flag | Memory only | Store exists; no Studio/Photobooth UI writes to it except the partial `usePhotoboothSession` save path |
| `photoboothStore` | Permission, layout, device, mirror, countdown, capture flag, captured asset IDs | Memory only | Store exists; partial engine does not sync most fields |
| `preferencesStore` | Language, explicit-choice flag, export format, audio cues | `localStorage` (`noelw4ang-preferences`) | Used by i18n and LanguageSwitcher |
| `uiStore` | Toasts, export modal flag, mobile More drawer, storage status | Memory only | Toasts, drawer, and storage status are used |

Documented intent:

- `sessionDraftStore` should eventually auto-save to IndexedDB `drafts` after a debounce.
- `photoboothStore` should be ephemeral and cleared on exit.
- `preferencesStore` contains only small settings.
- `uiStore` contains global overlays and notifications.

## 5. Data and Storage Architecture

### Two-tier persistence

- **IndexedDB (`noelw4ang_db`, version 1):** photos, memories, albums, drafts.
- **`localStorage`:** preferences only.

### Repository boundary

`StorageRepository` is the domain contract. `IndexedDbStorageRepository` and `InMemoryStorageRepository` implement it. The app provides the active repository through React context.

### Current data flow for implemented features

```text
Home / navigation
  -> AppShell
  -> preferencesStore / i18n
  -> uiStore toasts / drawer / storage status
  -> StorageRepository (only initialization and fallback status today)
```

### Intended creative data flow (from Phase 02)

```text
Capture/upload
  -> PhotoAsset records in IndexedDB
  -> Photobooth session / CreativeProject in sessionDraftStore
  -> Non-destructive edits
  -> MemoryItem with rendered preview
  -> Export via CanvasRenderer
```

### Current partial photobooth data flow

```text
usePhotoboothSession
  -> captureVideoFrame(video, mirror)
     -> CapturedPhoto { blob, thumbnail, dimensions, mime, size, sessionId }
  -> local React state capturedPhotos[]
  -> photoboothStore.capturedAssetIds (IDs only)
  -> composeStrip()
     -> renderPhotoStrip(layout, photos)
     -> PNG Blob
  -> confirmAndSaveLocally()
     -> storageRepo.putPhoto() for each photo
     -> storageRepo.putMemory({ projectSnapshot, renderedPreviewBlob })
     -> sessionDraftStore.setProject(project)
```

Notable gaps:

- Captured blobs live only in hook state until the user saves; reload or unmount loses them.
- `putPhoto` loop and `putMemory` are not atomic; a partial failure can leave orphan photos.
- The saved `CreativeProject` uses `frameId: "classic-01"`, `filterId: "original"`, `backgroundId: "cream"`, empty stickers/text, and no frame theme application.
- No draft record is written.
- No orphan cleanup exists.

## 6. Camera Engine Architecture (Implemented Partial)

`src/features/photobooth/services/CameraService.ts` is a singleton with an internal snapshot and subscriber set.

### States

`idle -> requesting -> initializing -> ready -> capturing -> stopping -> idle`

Also: `error`, `unsupported`.

### Current lifecycle

1. `startCamera(options?)`
   - Checks `navigator.mediaDevices.getUserMedia`.
   - Sets `requesting`.
   - Stops any existing stream first.
   - Calls `getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 960 }, deviceId or facingMode }, audio: false })`.
   - Sets `initializing`, attaches `devicechange`, enumerates devices.
   - Reads active track settings for device ID and facing mode.
   - Adds an `ended` listener to the track.
   - Sets `ready`.
   - On error, maps DOM error to a friendly error and sets `error`.
2. `switchCamera()`
   - Cycles to next device if multiple devices and an active ID exist.
   - Otherwise toggles `facingMode` between `user` and `environment`.
3. `stopAll()`
   - Stops all tracks, detaches devicechange, sets `idle`.
4. `useCamera()` adds `pagehide` and `visibilitychange` cleanup and stops on unmount.

### Current engine strengths

- Permission is never requested automatically by the service.
- Old tracks are stopped before requesting a new stream.
- Multiple DOMException names are mapped to friendly bilingual keys.
- Device change and track ended events are handled.
- Hook cleanup covers route unmount, page hide, and tab hiding.

### Current engine risks

- **Pending-request race:** If `stopAll()` runs while `getUserMedia()` is still pending, the later resolution still sets the stream to ready. The camera can remain active after the user leaves.
- **Concurrent request race:** Two rapid `startCamera()` calls can overlap; the older resolution can overwrite or leak a stream.
- **Playback readiness:** Service sets `ready` immediately after enumeration; it does not wait for the `<video>` element to have metadata or a rendered frame. UI must verify `videoWidth > 0` and handle `loadedmetadata`/`canplay`.
- **Device-change state:** Disconnection clears the stream but does not clear `activeDeviceId`.
- **Facing detection:** Mostly label-based; labels may be empty or localized.
- **Feature placement:** Camera service is inside `features/photobooth/services`, not a shared infrastructure service.

## 7. Photobooth Session Architecture (Implemented Partial)

`usePhotoboothSession` owns local session state:

- `sessionId`
- `selectedLayout`
- `capturedPhotos[]`
- `currentCaptureIndex`
- `createdAt`
- `status`

It exposes:

- `changeLayout(layout)`
- `captureSlot({ video, slotIndex, mirror })`
- `removeSlot(slotIndex)`
- `restartSession()`
- `composeStrip(dateLabel?)`
- `confirmAndSaveLocally(title)`

It integrates with:

- `photoboothStore` for layout and captured slot IDs
- `CameraService` for capturing flag
- `PhotoCaptureService` for frame capture
- `PhotoStripRenderer` for composition
- `StorageRepository` for photo/memory persistence
- `sessionDraftStore` for project handoff
- `uiStore` for storage status

Missing integration:

- No UI calls any of these functions.
- `photoboothStore.permissionState`, `activeDeviceId`, `mirrorPreview`, `isCapturing`, and `countdownSeconds` are not synchronised.
- `useCountdown` exists but is not called by `usePhotoboothSession`; the UI must orchestrate countdown and capture.
- No upload fallback hook or Studio handoff.

## 8. Rendering Architecture (Implemented Partial)

`PhotoStripRenderer.ts` is a Canvas 2D renderer for fixed photobooth layouts:

- Layout specs define canvas size, columns, rows, padding, gap, footer, and colors.
- Draws background, border, cover-cropped photo slots, footer brand, and date.
- Uses `document.fonts.ready` before drawing text.
- Uses `ctx.roundRect` for slot clipping and strokes.
- Uses a main-thread canvas and `canvas.toBlob("image/png")`.

Documented target architecture adds:

- Normalized coordinates and deterministic layer ordering
- Safari-safe filter pipeline
- OffscreenCanvas/worker export
- Device-aware long-edge caps (2400 desktop / 1920 mobile)
- Frame overlays, stickers, text layers, and postcard composition

Current renderer covers only a basic strip composition and does not implement the broader engine.

## 9. i18n Architecture

- One i18next instance with static bundled resources.
- Five namespaces: `common`, `navigation`, `errors`, `home`, `photobooth`.
- `en` and `vi` have identical keys for all five namespaces (verified by test).
- Default language: `en`.
- Explicit user choice persisted in `preferencesStore` and overrides default.
- Browser detection is disabled by `APP_CONFIG.detectBrowserLanguage = false` (`OPEN-01` pending).
- `<html lang>` is synchronised on init and on switch.
- Photobooth copy and camera error copy already exist, waiting for UI.

## 10. Design System Integration

- CSS custom properties in `tokens.css` are the source of truth for colors, fonts, spacing, radii, shadows, z-index, and motion.
- Tailwind maps semantic utilities to those variables.
- Shared UI primitives use those utilities.
- `MotionConfig reducedMotion="user"` and `useReducedMotion()` implement reduced-motion behavior.
- `index.html` loads Google Fonts externally.

## 11. Architectural Constraints for Phase 05

Phase 05 must reuse, not duplicate:

- `CameraService` / `useCamera` for camera lifecycle
- `useCountdown` for timing
- `PhotoCaptureService` for frame capture
- `PhotoStripRenderer` for strip composition
- `StorageRepository` via `useStorageRepository()` for persistence
- `sessionDraftStore` for handoff
- `photoboothStore` for ephemeral session state
- `photobooth` and `errors` i18n namespaces
- Existing UI primitives and `--noel-*` tokens
- Existing `AppShell` and routing

Before Phase 05 UI is built, the camera lifecycle race and state-sync gaps should be fixed. The current engine is a useful scaffold, but it is not safe to expose as-is.

## 12. Architectural Acceptance Boundary

- No new backend, database, camera library, state library, or i18n library is needed.
- No duplicate storage repository or camera service should be introduced.
- Pending product decisions must not be silently resolved in architecture or UI.
- Architecture changes that deviate from Phase 02 (for example, keeping camera/capture services under `features/photobooth/services` instead of moving them) should be documented and approved if they become permanent.
