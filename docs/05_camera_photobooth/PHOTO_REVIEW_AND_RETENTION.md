# Photo Review and Retention

## Files

- `src/features/photobooth/components/PhotoReview.tsx`
- `src/features/photobooth/components/PhotoStripPreview.tsx`
- `src/features/photobooth/components/CaptureProgress.tsx`
- `src/features/photobooth/components/ConfirmDialog.tsx`
- `src/features/photobooth/PhotoboothPage.tsx`

## Review Experience

Review opens when all required slots are filled. The screen shows:

- selected photo in a large `object-contain` preview;
- previous/next navigation with accessible labels;
- “Photo X of Y” counter;
- thumbnail strip for direct selection with `aria-current` on the selected thumbnail;
- **Render Strip Preview**;
- **Save to Christmas Memories**;
- **Retake This Photo**;
- **Remove Photo**;
- **Back to Camera**;
- **Start New Session**;
- strip preview card;
- storage fallback warning when applicable;
- dismissible error alert when a session error exists.

The save button is disabled unless every slot is filled and no compose/save is running.

## Capture Progress Panel

The capture stage also shows `CaptureProgress`:

- one card per slot with a numbered badge;
- thumbnail when filled, “Empty” when not;
- **Retake** and **Remove** actions on filled slots;
- actions disabled during capture, countdown, or save.

This allows retaking or removing a photo without waiting for the review screen.

## Retake

`Retake` sets the selected retake index, returns to the capture stage, and updates the primary button label to “Retake Photo N”. The next capture replaces only that slot. Retake does not require confirmation because the previous photo is already persisted and the flow is explicit.

## Remove

Removing a photo opens `ConfirmDialog` with a destructive confirm button. On confirm:

- the slot becomes empty;
- the stored photo asset is deleted;
- status returns to `preparing`;
- review closes if it was open.

## Restart

Restart opens `ConfirmDialog` explaining that current session photos will be cleared and saved memories are not affected. On confirm, the session resets, the draft is deleted, and unsaved stored photos are removed.

## Back to Camera

**Back to Camera** returns to the capture stage without clearing photos. The page sets a user-backed flag so the automatic review effect does not immediately reopen review while the user is capturing remaining slots.

## Retention Rules

- Captured photos remain in the store while moving between capture and review.
- Photos are persisted immediately to `StorageRepository`.
- A debounced draft keeps the session recoverable across reloads/mounts.
- Stopping the camera does not clear session photos.
- Saving creates a memory and sets status `completed`; the saved strip and workspace draft remain available for the memories flow.
- Restarting after a save does not delete the saved memory.
- If IndexedDB is unavailable, the in-memory repository is used and the UI explains that data will not survive page closure.

## Tests

Component tests cover review navigation callbacks, retake/remove/back/restart/compose/save callbacks, error alert dismissal, memory fallback warning, and save confirmation actions.

Session tests cover removal asset deletion, save flow, quota failure recovery, draft restore, and layout locking.

E2E tests cover capture → review → retake → render → save, and multi-photo review navigation.
