# Photo Capture Engine

## Files

- `src/features/photobooth/services/PhotoCaptureService.ts`
- `src/features/photobooth/hooks/usePhotoboothSession.ts` (capture lock and persistence)
- `src/features/photobooth/domain/photobooth.types.ts`

## Capture API

```ts
captureVideoFrame({
  video: HTMLVideoElement,
  sessionId: string,
  mirror: boolean,
  maxLongEdge?: number,
}): Promise<CapturedPhoto>
```

`captureVideoFrame` draws the active video element into an offscreen canvas and encodes a real image Blob.

## Validation Before Capture

Capture is rejected with `CAPTURE_FAILED` when:

- `video.videoWidth` or `video.videoHeight` is not finite or is zero or negative;
- `video.readyState < 2`;
- the 2D canvas context is unavailable;
- `canvas.toBlob` is unavailable;
- both WebP and JPEG encoding fail or return an empty Blob.

The session hook checks `video.videoWidth > 0` and `video.videoHeight > 0` before calling the service. Capture errors set the session status to `error` and show the localized `CAPTURE_FAILED` message.

## Dimensions and Bounding

- The source frame is first **center-cropped to the viewfinder aspect ratio** (4:3, `PHOTOBOOTH_QUALITY.captureAspectRatio`), so the stored photo is exactly what the viewfinder showed. A 1920×1080 stream becomes a 1440×1080 photo (240px trimmed from each side).
- Default maximum long edge is `PHOTOBOOTH_QUALITY.captureMaxLongEdge` (2560px). This profile is Photobooth-specific and separate from `APP_CONFIG.exportBounds`, which belongs to the Export module and the still-pending decision AUDIT-04.
- If the cropped source is larger, both dimensions scale down proportionally; the long edge becomes the cap.
- Dimensions are rounded to whole pixels and never fall below 1px.
- High-quality image smoothing is enabled before drawing.

## Mirroring

If `mirror` is true, the canvas context translates by the output width and scales X by `-1` before `drawImage`. The context is restored after drawing. `PhotoboothPage` passes `effectiveMirror`, which is false for rear camera and the stored preference for front camera.

## MIME Type and Encoding

1. Try `image/webp` at quality `0.95` (`PHOTOBOOTH_QUALITY.captureEncoderQuality`).
2. Accept it only if the Blob is non-empty and its type is `image/webp`.
3. Otherwise encode `image/jpeg` at quality `0.95`.
4. If both fail, throw `CAPTURE_FAILED`.

## Thumbnail Generation

- Thumbnail long edge is capped at 400px with proportional scaling.
- The thumbnail is drawn from the main capture canvas.
- Thumbnail encoding uses the same WebP → JPEG fallback at quality `0.8`.
- If thumbnail generation fails, the full Blob is used as the thumbnail.
- Both canvases are reset to `0 × 0` in `finally` blocks to release memory.

## CapturedPhoto Metadata

```ts
interface CapturedPhoto {
  id: string;          // crypto.randomUUID()
  blob: Blob;          // original captured frame
  thumbnail: Blob;     // <= 400px thumbnail or fallback blob
  width: number;       // output width
  height: number;      // output height
  mimeType: string;    // image/webp or image/jpeg
  fileSize: number;    // blob.size
  createdAt: number;   // Date.now()
  sessionId: string;   // current photobooth session ID
}
```

## Duplicate Capture Protection

- `usePhotoboothSession` holds `captureLockRef`. A second `captureSlot` call while a capture is in progress returns `null` immediately.
- `PhotoboothPage` also guards the capture button with `status === "ready"`, `!isCapturing`, `!isCountingDown`, and `!isSaving`.
- The camera service status moves to `capturing` during the capture and returns to `ready` after the hook releases the lock.
- `usePhotoboothStore.isCapturing` drives disabled states in the UI.

## Persistence on Capture

After a successful frame capture, the hook:

1. clears any previous composed strip and saved-memory state;
2. writes the photo into the store slot;
3. stores the original and thumbnail through `StorageRepository.putPhoto()`;
4. shows a localized storage error if persistence fails, while keeping the captured photo in the session for retry/draft recovery.

## Tests

`src/test/photoboothEngine.test.ts` covers:

- mirrored capture with metadata and thumbnail;
- WebP → JPEG fallback;
- rejection for zero dimensions or unready video;
- long-edge bounding;
- center-crop of a 16:9 stream to 4:3 (source rectangle and output size asserted).

`src/test/photoboothSession.test.ts` covers capture persistence and overlapping capture prevention.
