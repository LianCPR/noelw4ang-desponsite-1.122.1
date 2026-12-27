# Local Photo Persistence

## Files

- `src/infrastructure/repositories/indexedDbStorageRepository.ts`
- `src/infrastructure/database/noelDb.ts`
- `src/features/photobooth/hooks/usePhotoboothSession.ts`
- `src/domain/models/creative.ts`
- `src/stores/uiStore.ts`

## Storage Backend

- Primary: IndexedDB database `noelw4ang_db` through `IndexedDbStorageRepository`.
- Fallback: `InMemoryStorageRepository` when IndexedDB is unavailable.
- Repository is provided by `useStorageRepository()` from `src/app/storageContext.ts`.
- No external upload or network persistence exists.

Existing object stores used:

- `photos` — original captured frame + thumbnail.
- `memories` — saved strip, project snapshot, session metadata.
- `drafts` — active photobooth draft with ID `"active-photobooth"`.

## What Is Saved

### On each capture

`PhotoAssetRecord` written through `putPhoto`:

- `id` — captured photo UUID
- `originalBlob` — encoded original frame
- `thumbnailBlob` — ≤ 400px thumbnail
- `width`, `height`
- `source: "camera"`
- `createdAt`

### On save

`MemoryItemRecord` written through `putMemory`:

- `id` — memory UUID
- `title` — localized default title passed by the page
- `caption` — empty string
- `projectSnapshot` — `CreativeProject` with layout, frame/filter/background IDs, slots, and photo asset IDs
- `renderedPreviewBlob` — composed strip Blob
- `createdAt`, `updatedAt`
- `sessionMetadata`:
  - `sessionId`
  - `layout`
  - `photoCount`
  - `capturedAt`
  - `mimeTypes`

The project snapshot is also written to `useSessionDraftStore.setProject(project)` for other modules.

### Drafts

`DraftRecord` with `id: "active-photobooth"` stores the current project snapshot. It is written by a 500ms debounce after captured-photo changes and flushed on unmount.

## Save Flow and Failure Safety

`confirmAndSaveLocally`:

- re-puts each photo asset before writing the memory;
- tracks photo IDs that did not already exist;
- writes the memory only after the strip and photo assets succeed;
- deletes the active draft after a successful memory write;
- on failure, if the project exists, attempts to write a recovery draft;
- if that draft write also fails, deletes newly written photo assets to prevent orphans;
- maps quota errors to `errors:storage.quotaExceeded` and other failures to `errors:storage.unavailable`.

Capture-time storage failure does not discard the frame from the session. The localized error is shown and the user can retry saving or continue.

## Quota Handling

- `QuotaExceededStorageError` is detected in `IndexedDbStorageRepository` from `QuotaExceededError` / `NS_ERROR_DOM_QUOTA_REACHED`.
- The hook maps it to the quota error message.
- Recovery is preserved through the draft when possible.
- The page can show storage status from `useUiStore.storageStatus`.

## Memory Fallback

When IndexedDB cannot be opened, storage bootstrap selects `InMemoryStorageRepository`. The app still functions in the current page session, but data does not survive page closure.

`PhotoReview` and `SessionCompleteView` show a warning when `storageStatus.mode === "memory-fallback"`:

> Browser storage is unavailable—your strip is kept in temporary session memory until you export or reload.

## Draft Restore

- On mount, the hook reads `active-photobooth`.
- Photos are resolved by asset ID. Missing assets become empty slots.
- The layout is restored only for valid P0 layout IDs.
- A draft with no resolved photos is deleted.
- Restoring does not request camera permission.

## Cleanup

- Removing a photo deletes its photo asset.
- Restarting deletes unsaved photo assets and the active draft.
- Saving deletes the active draft.
- Resetting layout replaces the session; the page only permits this when no photos exist.
- Failed unmount draft writes delete referenced photos through the cleanup path.

## Verification

`src/test/photoboothSession.test.ts` covers:

- immediate photo persistence after capture;
- photo asset deletion after remove;
- memory save with `sessionMetadata`;
- draft deletion after save;
- quota failure keeping a recoverable draft and zero saved memories;
- draft auto-save and restore on remount.

E2E “captures, reviews, retakes, and saves a single photo strip” runs the full save flow in Chromium with IndexedDB available.
