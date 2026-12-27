# Camera Engine

## Files

- `src/features/photobooth/services/CameraService.ts`
- `src/features/photobooth/hooks/useCamera.ts`
- `src/features/photobooth/domain/camera.types.ts`

## Status Model

`CameraStatus` values:

`idle` → `requesting` → `initializing` → `ready` ↔ `capturing`

Additional states: `stopping`, `error`, `unsupported`.

`getUserMedia()` resolving does **not** make the camera ready. `CameraService` stays at `initializing` until `useCamera` verifies the bound video element has non-zero dimensions and `readyState >= 2`, then calls `markReady()`.

## Explicit Start Only

`CameraService.startCamera()` is called only from user actions in the UI. It is never called by `AppProviders`, route components on mount, or store initialization.

`isSupported()` checks `navigator.mediaDevices.getUserMedia`. If it is missing, `startCamera()` sets `status: "unsupported"` and error code `UNSUPPORTED`.

## Single-Flight Initialization

`startCamera()` uses a monotonically increasing `requestSequence` and a `pendingStart` promise:

1. A new request increments the sequence, stops any current stream, clears the snapshot stream, and sets `requesting`.
2. If a previous start is pending, the new request awaits it before starting its own `getUserMedia`.
3. If a request is superseded while `getUserMedia` is pending, its resolved stream is stopped immediately and the call returns `false`.
4. A superseded request never overwrites a newer stream.
5. `pendingStart` is cleared only when it still refers to the finished run.

This makes two rapid starts deterministic: the older stream is stopped, and only the newest request can become active.

## Cancellation Safety

If the user leaves the Photobooth or stops the camera while `getUserMedia` is pending:

- `stopAll()` increments `requestSequence`, stops current tracks, and resets to `idle`.
- A stream returned later by the cancelled request fails the sequence check and is stopped track-by-track.
- The cancelled start returns `false` and does not transition state back to `ready`.
- Cleanup is safe to call repeatedly.

## Readiness and Playback

`useCamera` binds `snapshot.stream` to the `<video>` element and:

- sets `muted = true`, `playsInline = true`, `autoplay = true`;
- attaches `loadedmetadata` and `canplay` listeners;
- checks `videoWidth > 0`, `videoHeight > 0`, and `readyState >= 2`;
- calls `video.play()` and handles rejection;
- sets an 8-second readiness timeout; if the video is still unusable, it calls `reportPlaybackError()`;
- clears timers and listeners, pauses the video, and clears `srcObject` on cleanup.

If the stream or video element is absent, the previous video binding is cleaned up and the video source is cleared.

## Cleanup

- All tracks from the active stream are stopped through `stream.getTracks()`.
- The active track `ended` listener is removed before stopping.
- Device-change listeners are attached only while a stream is active and removed on stop/error.
- The `<video>` object URL is not used; `srcObject` is cleared directly.
- Temporary object URLs created by the review/preview UI are revoked by `useObjectUrl`.
- `useCamera` unsubscribes from the service and calls `cameraService.stopAll()` on unmount.
- The camera is also stopped when the page is hidden (`visibilitychange`) or unloaded (`pagehide`).

## Device Management

- `enumerateCameras()` filters `videoinput` devices and maps them to `{ deviceId, label, facing }`.
- Labels fall back to `Camera 1`, `Camera 2`, and so on before permission exposes real labels.
- Facing is inferred from labels (`front`, `user`, `facetime`, `back`, `rear`, `environment`); otherwise it uses `getSettings().facingMode` or `unknown` mapped to the active request.
- `switchCamera()` picks the next enumerated device when more than one exists. With one device it requests the opposite `facingMode`.
- On `devicechange`, the device list refreshes. If the active device disappears, the stream stops and the camera reports `DISCONNECTED`.
- If the active video track fires `ended`, the stream is stopped and the camera reports `DISCONNECTED`.

## Stop Behavior

`stopAll()` is idempotent. It stops the current stream, detaches listeners, and resets the snapshot to `idle` with no active device or error. Repeated calls do not throw and do not re-stop tracks that are already gone.

## Verification

`src/test/cameraService.test.ts` covers:

- explicit start and `markReady` gating;
- cancellation while pending (late stream is stopped);
- concurrent start serialization;
- device switching with previous stream cleanup;
- permission denial mapping;
- unsupported browser detection;
- disconnected track handling;
- repeated `stopAll` idempotency.

`e2e/photobooth.spec.ts` also verifies that the camera is not requested on page load and that clicking “Enable Camera” makes exactly one request.
