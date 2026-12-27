# Camera Error Handling

## Files

- `src/features/photobooth/utils/cameraErrors.ts`
- `src/features/photobooth/domain/camera.types.ts`
- `src/features/photobooth/components/PhotoboothErrorState.tsx`
- `src/features/photobooth/components/CameraPreview.tsx`
- `src/features/photobooth/components/CameraPermissionScreen.tsx`
- `src/features/photobooth/PhotoboothPage.tsx`
- `src/i18n/locales/en/errors.json`
- `src/i18n/locales/vi/errors.json`

## Error Shape

```ts
interface CameraErrorInfo {
  code: CameraErrorCode;
  messageKey: string;
  recoveryAction: "retry" | "upload_fallback" | "switch_camera" | "manage_storage";
}
```

## Error Mapping

| Trigger | Code | Message key | Recovery |
| --- | --- | --- | --- |
| `NotAllowedError` / `PermissionDeniedError` | `NOT_ALLOWED` | `errors:camera.notAllowed` | `upload_fallback` |
| `NotFoundError` / `DevicesNotFoundError` | `NOT_FOUND` | `errors:camera.notFound` | `upload_fallback` |
| `NotReadableError` / `TrackStartError` | `NOT_READABLE` | `errors:camera.notReadable` | `retry` |
| `OverconstrainedError` / `ConstraintNotSatisfiedError` | `OVERCONSTRAINED` | `errors:camera.overconstrained` | `switch_camera` |
| `AbortError` | `ABORTED` | `errors:camera.aborted` | `retry` |
| `SecurityError` | `SECURITY_ERROR` | `errors:camera.securityError` | `upload_fallback` |
| `NotSupportedError` or missing API | `UNSUPPORTED` | `errors:camera.unsupported` | `upload_fallback` |
| Active video track ended / active device removed | `DISCONNECTED` | `errors:camera.disconnected` | `retry` |
| Video readiness timeout or `play()` rejection | `PLAYBACK_FAILED` | `errors:camera.playbackFailed` | `retry` |
| Capture validation/encoding failure | `CAPTURE_FAILED` | `errors:camera.captureFailed` | `retry` |
| Strip render failure | `RENDER_FAILED` | `errors:camera.renderFailed` | `retry` |
| Storage quota exceeded | `QUOTA_EXCEEDED` | `errors:storage.quotaExceeded` | `manage_storage` |
| Other storage failure | `STORAGE_FAILED` | `errors:storage.unavailable` | `retry` |
| Unknown error | `UNKNOWN` | `errors:camera.unknown` | `retry` |

## Camera Lifecycle Errors

- `startCamera` catches `getUserMedia` rejection and maps it unless the request was superseded.
- `useCamera` reports `PLAYBACK_FAILED` if the video is not usable within 8 seconds or `video.play()` rejects.
- Track `ended` and `devicechange` removal of the active device stop the stream and report `DISCONNECTED`.
- `startCamera`/`stopAll` reset prior error state when a new attempt starts or cleanup runs.
- `NotSupportedError` is mapped to `UNSUPPORTED` so an unsupported media pipeline does not show a generic unknown error.

## UI Presentation

`PhotoboothErrorState`:

- `role="alert"`;
- localized title `errors:camera.title` (“Camera unavailable” / “Camera không khả dụng”);
- localized message from the error key;
- **Try Again** button when retry is provided;
- **Switch Camera** button when recovery is `switch_camera` and a handler exists;
- **Upload Photos Instead** button when a fallback handler exists.

The permission screen shows the error state in place of Enable Camera. The preview shows the same error state over the video when a camera error occurs after start.

Session/storage errors use inline `role="alert"` banners in capture and review views with a dismiss action.

## Countdown and Capture Errors

- Cancelled countdown returns to `cancelled`; no frame is captured.
- Capture failure sets session status `error` and `CAPTURE_FAILED`.
- Capture storage failure shows quota/unavailable error but keeps the photo in the session.
- Render failure leaves review open with `RENDER_FAILED`.
- Save failure keeps the session recoverable and shows quota/unavailable error.

## Tests

- `src/test/cameraService.test.ts`: permission denial, unsupported API, disconnected track, cancellation.
- `src/test/photoboothUi.test.tsx`: error alert, retry, fallback upload, review error dismissal, memory fallback warning.
- `src/test/photoboothSession.test.ts`: quota error keeps draft recoverable.
- E2E: permission denial and unsupported browser scenarios with recovery buttons.
