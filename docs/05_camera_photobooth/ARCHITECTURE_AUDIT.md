# Phase 05.1 — Architecture Audit (Camera Engine & Vintage Photobooth)

## Scope

This audit records the actual Phase 05 implementation against the existing Phase 00–04 architecture. The source code is the source of truth where earlier planning notes differ.

## Existing Architecture Reused

- **Routing (`src/app/router/routes.tsx`)**: The `/photobooth` route now lazy-loads `src/features/photobooth/PhotoboothPage.tsx` inside the existing `RouteSuspense` and `AppShell`. Other module routes remain on `ModuleShellPage`.
- **Stores (`src/stores/photoboothStore.ts`)**: Extended into the Phase 05 session source of truth. Existing compatibility fields (`selectedLayout`, `captureCountdown`, `isCapturing`, `capturedAssetIds`) remain. The store now also owns `session: PhotoboothSession`.
- **Draft store (`src/stores/sessionDraftStore.ts`)**: Reused without duplication. Saving a strip writes the project snapshot through `setProject(project)`.
- **Storage (`src/infrastructure/repositories/indexedDbStorageRepository.ts`)**: Reused `IndexedDbStorageRepository` and `InMemoryStorageRepository` through `useStorageRepository()` from `src/app/storageContext.ts`.
- **Database (`noelw4ang_db`)**: No new database or object store was created. Existing `photos`, `memories`, and `drafts` stores are used.
- **Camera engine (`src/features/photobooth/services/CameraService.ts`)**: Hardened in place. It is still a singleton export (`cameraService`) with a class export for tests.
- **Capture and rendering services**: `PhotoCaptureService.ts` and `PhotoStripRenderer.ts` were extended, not replaced by a second pipeline.
- **i18n**: The `photobooth` namespace already existed in `src/i18n/index.ts`; only keys were added to `en` and `vi` JSON files. The earlier audit note that the namespace still needed registration was outdated.
- **Object URLs**: `src/hooks/useObjectUrl.ts` already existed and is reused by preview/review/progress components; it revokes URLs on change and unmount.
- **UI primitives and tokens**: `Button`, `IconButton`, `Card`, `Container`, `Modal`, `Typography`, and existing `--noel-*` / Tailwind tokens are reused.

## Domain and Model Changes

- `src/domain/models/creative.ts`
  - Added `PhotoboothSessionMetadata`.
  - Added optional `sessionMetadata` to `MemoryItemRecord` (backward-compatible).
  - Extended `DraftRecord["id"]` with `"active-photobooth"` for the photobooth draft.
- `src/features/photobooth/domain/photobooth.types.ts`
  - `PhotoboothLayoutId = Exclude<StripLayout, "free">`.
  - `CountdownOption = 0 | 3 | 5 | 10` (widened from the earlier `3 | 5` store type).
  - Added `SessionStatus`, `CapturedPhoto`, and `PhotoboothSession`.

## Integration Decisions

1. **No automatic camera permission request**: Camera startup only runs from the explicit “Enable Camera” action.
2. **Single camera state owner**: `CameraService` owns MediaStream lifecycle; `photoboothStore` owns session data; `useCamera` bridges the service to the `<video>` element.
3. **Single-flight initialization**: `CameraService.startCamera()` serializes requests and stops stale streams returned after cancellation or supersession.
4. **Readiness requires video verification**: `getUserMedia` resolution leaves status at `initializing`. `useCamera` calls `markReady()` only after the video has usable dimensions and `readyState >= 2`.
5. **Immediate photo persistence**: Each captured frame is written to `StorageRepository` when captured. A debounced draft (`active-photobooth`) keeps the session recoverable.
6. **Draft restore**: On mount, a saved draft is restored with its layout, photos, and reviewing/preparing status. If a draft references a missing photo asset, that slot becomes empty.
7. **No external upload**: All camera frames, thumbnails, and composed strips stay in browser memory or IndexedDB.
8. **No Free Collage**: The layout selector exposes only 1, 2, 3, 4, and 6-photo layouts. `"free"` is rejected by `PhotoboothLayoutId` and draft restore skips it.

## Discrepancies Resolved

| Earlier note | Actual resolution |
| --- | --- |
| `photobooth` i18n namespace needed registration | Namespace already existed; keys extended and parity preserved. |
| `countdownSeconds` only supported `3 | 5` | Widened to `0 | 3 | 5 | 10` via `CountdownOption`. |
| `useObjectUrl` did not exist | Hook already existed and was reused. |
| `/photobooth` mounted `ModuleShellPage` | Route now lazy-loads `PhotoboothPage`. |
| Formatting failed in `CameraService.ts` and `photoboothStore.ts` | Both files were rewritten and Prettier passes for the repository. |
| `vite` and `globals` missing as direct dev dependencies | Added `vite ^5.4.21` and `globals ^14.0.0` to `devDependencies` and refreshed the lockfile. |

## Preserved Product Rules

- Pending owner decisions `AUDIT-01`, `AUDIT-02`, `AUDIT-03`, `OPEN-01`, `OPEN-03`, `OPEN-04`, and `OPEN-05` were not finalized or silently changed.
- Application shell, Home page, navigation, and provisional product identity were not redesigned.
- No Git repository exists in the workspace. No baseline backup was created by this implementation.

## Implementation Surface

### Modified source files

- `src/domain/models/creative.ts`
- `src/stores/photoboothStore.ts`
- `src/app/router/routes.tsx`
- `src/features/photobooth/services/CameraService.ts`
- `src/features/photobooth/services/PhotoCaptureService.ts`
- `src/features/photobooth/services/PhotoStripRenderer.ts`
- `src/features/photobooth/hooks/useCamera.ts`
- `src/features/photobooth/hooks/useCountdown.ts`
- `src/features/photobooth/hooks/usePhotoboothSession.ts`
- `src/features/photobooth/domain/photobooth.layouts.ts`
- `src/features/photobooth/domain/photobooth.types.ts`
- `src/features/photobooth/utils/cameraErrors.ts`
- `src/i18n/locales/en/photobooth.json`
- `src/i18n/locales/vi/photobooth.json`
- `src/i18n/locales/en/errors.json`
- `src/i18n/locales/vi/errors.json`
- `package.json`, `package-lock.json`, `playwright.config.ts`, `src/test/setup.ts`

### Created source files

- `src/features/photobooth/PhotoboothPage.tsx`
- `src/features/photobooth/components/CameraPermissionScreen.tsx`
- `src/features/photobooth/components/CameraPreview.tsx`
- `src/features/photobooth/components/CameraControls.tsx`
- `src/features/photobooth/components/CameraStatus.tsx`
- `src/features/photobooth/components/CountdownOverlay.tsx`
- `src/features/photobooth/components/LayoutSelector.tsx`
- `src/features/photobooth/components/CaptureProgress.tsx`
- `src/features/photobooth/components/PhotoReview.tsx`
- `src/features/photobooth/components/PhotoStripPreview.tsx`
- `src/features/photobooth/components/SessionCompleteView.tsx`
- `src/features/photobooth/components/PhotoboothErrorState.tsx`
- `src/features/photobooth/components/ConfirmDialog.tsx`
