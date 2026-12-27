# Photobooth Session System

## Files

- `src/stores/photoboothStore.ts`
- `src/features/photobooth/hooks/usePhotoboothSession.ts`
- `src/features/photobooth/PhotoboothPage.tsx`
- `src/features/photobooth/domain/photobooth.types.ts`

## Source of Truth

`usePhotoboothStore` holds the active `session: PhotoboothSession`:

```ts
interface PhotoboothSession {
  sessionId: string;
  selectedLayout: PhotoboothLayoutId;
  capturedPhotos: (CapturedPhoto | null)[];
  currentCaptureIndex: number;
  createdAt: number;
  status: SessionStatus;
}
```

Existing store compatibility fields (`selectedLayout`, `capturedAssetIds`, `isCapturing`, `permissionState`, `activeDeviceId`, `mirrorPreview`, `countdownSeconds`) remain available. `capturedAssetIds` is kept in sync when photos are added, removed, or reset.

`CameraService` does not store session photos. `photoboothStore` does not own MediaStreams. The hook coordinates both.

## Session States

`idle | preparing | countdown | capturing | reviewing | completed | cancelled | error`

Current transitions:

- `idle`: initial session state.
- `preparing`: camera becomes ready and `startSession()` runs; also used for a partially filled session.
- `countdown`: set by `PhotoboothPage` before `startCountdown`.
- `capturing`: set by `captureSlot` while a frame is being captured.
- `reviewing`: set when all slots are filled (by `setCapturedPhoto`) or when a full draft is restored.
- `completed`: set after a successful local save.
- `cancelled`: set when the user cancels an active countdown or the countdown resolves false.
- `error`: set when a capture fails.

## Hook API

`usePhotoboothSession(service = cameraService)` returns:

- `session`
- `composedStripBlob`
- `isComposing`
- `isSaving`
- `savedMemoryId`
- `sessionErrorKey`
- `clearError()`
- `changeLayout(layout): boolean`
- `startSession()`
- `captureSlot({ video, slotIndex, mirror }): Promise<CapturedPhoto | null>`
- `removeSlot(index)`
- `restartSession()`
- `composeStrip(dateLabel?): Promise<Blob | null>`
- `confirmAndSaveLocally(title): Promise<string | null>`

## Actions

### Start

`startSession()` runs only when no photo is present. It sets store status to `preparing` without replacing `sessionId` or clearing slots.

### Capture and Retake

`captureSlot` captures into a specific slot. Retake uses the same action with `slotIndex` set to the selected review index. Retaking replaces the slot, clears any old composed strip, and persists the new photo.

`PhotoboothPage` tracks `retakeIndex` for the button label and resets it after a successful capture.

### Remove

`removeSlot(index)`:

- is ignored while a capture is in progress or after a memory has been saved;
- sets the slot to `null`;
- sets status to `preparing` and recomputes `currentCaptureIndex`;
- clears composed strip and saved-memory state;
- deletes the photo asset from storage.

The review UI opens a confirmation dialog before removing.

### Restart

`restartSession()`:

- is ignored while a capture is in progress;
- deletes stored photos when the session has not been saved as a memory;
- deletes the `active-photobooth` draft;
- resets the store session (same layout, all slots empty);
- clears composed strip, saved memory, and error state.

The UI opens a confirmation dialog before restarting. A saved memory is not deleted.

### Layout Change

`changeLayout(layout)` returns `false` when a capture is in progress, photos exist, or the session is counting down/capturing. This prevents mismatched slot counts and accidental loss of captured photos. On success it resets the session for the new layout.

### Compose

`composeStrip(dateLabel?)`:

- requires all layout slots to be filled;
- calls `renderPhotoStrip` with the current layout, locale (`vi-VN` for Vietnamese, `en-US` otherwise), and mobile long-edge cap;
- stores the resulting Blob in `composedStripBlob`;
- reports `RENDER_FAILED` on failure.

### Confirm and Save

`confirmAndSaveLocally(title)`:

1. Prevents overlapping saves with `savingRef`.
2. Returns the existing memory ID if already saved.
3. Requires all slots to be filled.
4. Uses the composed strip, or composes one first.
5. Re-writes each photo asset and records newly written IDs.
6. Builds the `CreativeProject` snapshot.
7. Creates a `MemoryItemRecord` with `renderedPreviewBlob` (the strip) and `sessionMetadata`.
8. Writes the memory, deletes the draft, updates the draft store, and sets status `completed`.
9. Refreshes storage usage estimates.
10. On failure, keeps or writes a recovery draft. If that draft also fails, newly written photo assets are removed to avoid orphans.

## Camera and Session Sync

- When camera status becomes `ready` or `capturing` and session status is `idle`, `PhotoboothPage` calls `startSession()`.
- When camera status leaves `ready`/`capturing` while a countdown is active, the countdown is cancelled.
- `PhotoboothPage` calls `service.setCapturing` through the hook, keeping camera status and store `isCapturing` aligned.
- Stopping the camera returns to the permission screen but does not clear captured photos.

## Draft Restore and Auto-Save

- Draft ID: `"active-photobooth"`.
- Auto-save runs 500ms after session changes when at least one photo exists and no memory is saved.
- On unmount, a final draft is flushed. If that write fails, referenced photos are deleted by the hook’s cleanup path.
- On mount, the hook reads the draft, restores photos whose assets still exist, pads missing slots with `null`, restores layout, and sets status to `reviewing` (all filled) or `preparing` (partial).
- Drafts with layout `"free"` are ignored.
- Drafts with no resolvable photos are deleted.

## Tests

`src/test/photoboothSession.test.ts` covers capture persistence, duplicate capture prevention, removal and asset deletion, compose/save with session metadata, quota failure recovery, auto-save and restore, and layout locking.

`src/test/photoboothUi.test.tsx` covers review navigation/actions and save confirmation.
